import { INITIAL_MOVIES, INITIAL_SCREENINGS } from '../data/seedData';
import { calculatePrice } from './seatUtils';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const STORAGE_KEY = 'cinebook_prototype_state_v1';
const TOKEN_KEY = 'cinebook_token';
const USER_KEY = 'cinebook_user';

let detectedMode = null; // 'live' | 'prototype'
let detectPromise = null;

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  const initial = {
    movies: INITIAL_MOVIES,
    screenings: INITIAL_SCREENINGS,
    bookings: [
      {
        _id: 'bk-demo-1',
        bookingRef: 'CB-7K2M9P',
        user: { id: 'usr-alex', name: 'Alex Morgan', email: 'alex@cinebook.local', role: 'customer' },
        screeningId: 'scr-1',
        seats: ['C4', 'C5'],
        totalPrice: 25.0,
        status: 'confirmed',
        createdAt: new Date().toISOString()
      }
    ],
    users: [
      {
        id: 'usr-admin',
        name: 'Cinema Staff Admin',
        email: 'admin@cinebook.local',
        password: 'Admin123!',
        role: 'admin'
      },
      {
        id: 'usr-alex',
        name: 'Alex Morgan',
        email: 'alex@cinebook.local',
        password: 'User123!',
        role: 'customer'
      }
    ]
  };
  saveLocalState(initial);
  return initial;
}

function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function populateScreening(scr, movies) {
  const movieObj = movies.find((m) => m._id === scr.movie) || null;
  return { ...scr, movie: movieObj };
}

function populateBooking(bk, state) {
  const scr = state.screenings.find((s) => s._id === bk.screeningId);
  return {
    ...bk,
    screening: scr ? populateScreening(scr, state.movies) : null
  };
}

function makeRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'CB-';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function detectBackendMode() {
  if (detectedMode) return detectedMode;
  if (detectPromise) return detectPromise;

  detectPromise = (async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1400);
      const res = await fetch(`${API_BASE}/api/health`, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.status === 'ok' && data.service === 'cinebook-backend') {
          detectedMode = 'live';
          return detectedMode;
        }
      }
    } catch {
      // Fallback to standalone browser prototype mode (used on Vercel static deployments)
    }
    detectedMode = 'prototype';
    return detectedMode;
  })();

  return detectPromise;
}

export function getStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const userRaw = localStorage.getItem(USER_KEY);
    return {
      token: token || null,
      user: userRaw ? JSON.parse(userRaw) : null
    };
  } catch {
    return { token: null, user: null };
  }
}

export function setStoredAuth(token, user) {
  if (token && user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

async function apiFetch(path, options = {}) {
  const { token } = getStoredAuth();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  async login(email, password) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    }
    const state = loadLocalState();
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('Invalid email or password.');
    }
    const safeUser = { id: found.id, name: found.name, email: found.email, role: found.role };
    return { token: `demo-token-${found.id}`, user: safeUser };
  },

  async register(name, email, password) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
    }
    const state = loadLocalState();
    const normalized = email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with that email already exists.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalized,
      password,
      role: 'customer'
    };
    state.users.push(newUser);
    saveLocalState(state);
    const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    return { token: `demo-token-${newUser.id}`, user: safeUser };
  },

  async getMovies(params = {}) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      const qs = new URLSearchParams();
      if (params.search) qs.set('search', params.search);
      if (params.genre && params.genre !== 'All') qs.set('genre', params.genre);
      if (params.type && params.type !== 'All') qs.set('type', params.type);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      return apiFetch(`/api/movies${suffix}`);
    }
    // filter movies by genre, format and search text
    const state = loadLocalState();
    return state.movies.filter((m) => {
      if (params.genre && params.genre !== 'All' && m.genre !== params.genre) return false;
      if (params.type && params.type !== 'All' && m.type !== params.type) return false;
      if (params.search && !m.title.toLowerCase().includes(params.search.toLowerCase())) {
        return false;
      }
      return true;
    });
  },

  async createMovie(payload) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/movies', { method: 'POST', body: JSON.stringify(payload) });
    }
    const state = loadLocalState();
    const movie = {
      _id: `mov-${Date.now()}`,
      ...payload,
      durationMins: Number(payload.durationMins),
      active: true
    };
    state.movies.unshift(movie);
    saveLocalState(state);
    return movie;
  },

  async updateMovie(id, payload) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch(`/api/movies/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    }
    const state = loadLocalState();
    const idx = state.movies.findIndex((m) => m._id === id);
    if (idx === -1) throw new Error('Movie not found.');
    state.movies[idx] = { ...state.movies[idx], ...payload, durationMins: Number(payload.durationMins) };
    saveLocalState(state);
    return state.movies[idx];
  },

  async deleteMovie(id) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch(`/api/movies/${id}`, { method: 'DELETE' });
    }
    const state = loadLocalState();
    state.movies = state.movies.filter((m) => m._id !== id);
    state.screenings = state.screenings.filter((s) => s.movie !== id);
    saveLocalState(state);
    return { message: 'Movie deleted.' };
  },

  async getScreenings() {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/screenings');
    }
    const state = loadLocalState();
    return state.screenings.map((s) => populateScreening(s, state.movies));
  },

  async getScreeningById(id) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch(`/api/screenings/${id}`);
    }
    const state = loadLocalState();
    const scr = state.screenings.find((s) => s._id === id);
    if (!scr) throw new Error('Screening not found.');
    return populateScreening(scr, state.movies);
  },

  async createScreening(payload) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/screenings', { method: 'POST', body: JSON.stringify(payload) });
    }
    const state = loadLocalState();
    const scr = {
      _id: `scr-${Date.now()}`,
      movie: payload.movie,
      hallName: payload.hallName,
      startTime: new Date(payload.startTime).toISOString(),
      ticketPrice: Number(payload.ticketPrice),
      rows: Number(payload.rows || 6),
      seatsPerRow: Number(payload.seatsPerRow || 8),
      bookedSeats: []
    };
    state.screenings.push(scr);
    saveLocalState(state);
    return populateScreening(scr, state.movies);
  },

  async deleteScreening(id) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch(`/api/screenings/${id}`, { method: 'DELETE' });
    }
    const state = loadLocalState();
    state.screenings = state.screenings.filter((s) => s._id !== id);
    saveLocalState(state);
    return { message: 'Screening deleted.' };
  },

  async getMyBookings() {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/bookings/my');
    }
    const { user } = getStoredAuth();
    if (!user) return [];
    const state = loadLocalState();
    return state.bookings
      .filter((b) => b.user && b.user.id === user.id)
      .map((b) => populateBooking(b, state));
  },

  async getAllBookings() {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/bookings');
    }
    const state = loadLocalState();
    return state.bookings.map((b) => populateBooking(b, state));
  },

  async createBooking(screeningId, seats) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({ screeningId, seats })
      });
    }
    const { user } = getStoredAuth();
    if (!user) throw new Error('Please sign in to complete your booking.');
    const state = loadLocalState();
    const scr = state.screenings.find((s) => s._id === screeningId);
    if (!scr) throw new Error('Screening not found.');

    const conflict = seats.find((seat) => scr.bookedSeats.includes(seat));
    if (conflict) {
      throw new Error(`Seat ${conflict} is already booked.`);
    }

    scr.bookedSeats = [...scr.bookedSeats, ...seats];
    const booking = {
      _id: `bk-${Date.now()}`,
      bookingRef: makeRef(),
      user,
      screeningId,
      seats,
      totalPrice: calculatePrice(seats, scr.ticketPrice),
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };
    state.bookings.unshift(booking);
    saveLocalState(state);
    return populateBooking(booking, state);
  },

  async cancelBooking(id) {
    const mode = await detectBackendMode();
    if (mode === 'live') {
      return apiFetch(`/api/bookings/${id}`, { method: 'DELETE' });
    }
    const state = loadLocalState();
    const bk = state.bookings.find((b) => b._id === id);
    if (!bk) throw new Error('Booking not found.');
    const scr = state.screenings.find((s) => s._id === bk.screeningId);
    if (scr) {
      scr.bookedSeats = scr.bookedSeats.filter((s) => !bk.seats.includes(s));
    }
    state.bookings = state.bookings.filter((b) => b._id !== id);
    saveLocalState(state);
    return { message: 'Booking cancelled and seats released.', screeningId: bk.screeningId, bookedSeats: scr ? scr.bookedSeats : [] };
  }
};
