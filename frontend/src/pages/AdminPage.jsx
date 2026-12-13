import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { formatShowtime } from '../services/seatUtils';
import { useAuth } from '../context/AuthContext';

const EMPTY_MOVIE = {
  title: '',
  type: 'Cinema',
  genre: 'Drama',
  durationMins: 120,
  rating: '12A',
  language: 'English',
  description: '',
  posterColor: '#1b365d'
};

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [screenings, setScreenings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [screeningForm, setScreeningForm] = useState({
    movie: '',
    hallName: 'Screen 1 (IMAX)',
    startTime: '',
    ticketPrice: 12.0,
    rows: 6,
    seatsPerRow: 8
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  async function refreshAll() {
    setError('');
    try {
      const [m, s, b] = await Promise.all([
        api.getMovies(),
        api.getScreenings(),
        api.getAllBookings()
      ]);
      setMovies(m);
      setScreenings(s);
      setBookings(b);
      if (m.length > 0 && !screeningForm.movie) {
        setScreeningForm((prev) => ({ ...prev, movie: m[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user && user.role === 'admin') {
      refreshAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="panel">
        <h2>Staff Administration</h2>
        <p>You must sign in with a Staff Admin account to manage titles, showtimes, and bookings.</p>
      </div>
    );
  }

  async function handleSaveMovie(e) {
    e.preventDefault();
    setStatusMsg('');
    setError('');
    if (movieForm.title.trim().length < 2) {
      setError('Title must be at least 2 characters.');
      return;
    }
    if (!/^[A-Za-z\s-]{2,40}$/.test(movieForm.genre.trim())) {
      setError('Genre should contain letters, spaces, or hyphens only.');
      return;
    }
    const mins = Number(movieForm.durationMins);
    if (!Number.isInteger(mins) || mins < 20 || mins > 360) {
      setError('Duration must be a whole number between 20 and 360 minutes.');
      return;
    }
    if (movieForm.description.trim().length < 15) {
      setError('Synopsis must be at least 15 characters.');
      return;
    }
    try {
      const payload = {
        ...movieForm,
        title: movieForm.title.trim(),
        genre: movieForm.genre.trim(),
        description: movieForm.description.trim(),
        durationMins: mins
      };
      if (editingMovieId) {
        await api.updateMovie(editingMovieId, payload);
        setStatusMsg('Updated title successfully.');
      } else {
        await api.createMovie(payload);
        setStatusMsg('Added new movie/theatre title.');
      }
      setMovieForm(EMPTY_MOVIE);
      setEditingMovieId(null);
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditMovie(m) {
    setEditingMovieId(m._id);
    setMovieForm({
      title: m.title,
      type: m.type || 'Cinema',
      genre: m.genre,
      durationMins: m.durationMins,
      rating: m.rating,
      language: m.language || 'English',
      description: m.description,
      posterColor: m.posterColor || '#1b365d'
    });
  }

  async function handleDeleteMovie(id) {
    setStatusMsg('');
    setError('');
    try {
      await api.deleteMovie(id);
      setStatusMsg('Deleted title and its scheduled showtimes.');
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddScreening(e) {
    e.preventDefault();
    setStatusMsg('');
    setError('');
    if (!screeningForm.hallName.trim() || screeningForm.hallName.trim().length < 2) {
      setError('Please enter a valid hall or auditorium name.');
      return;
    }
    const chosenDate = new Date(screeningForm.startTime);
    if (!screeningForm.startTime || Number.isNaN(chosenDate.getTime()) || chosenDate <= new Date()) {
      setError('Showtime must be set to a future date and time.');
      return;
    }
    const price = Number(screeningForm.ticketPrice);
    if (Number.isNaN(price) || price < 1 || price > 200) {
      setError('Ticket price must be between £1.00 and £200.00.');
      return;
    }
    try {
      await api.createScreening({
        ...screeningForm,
        hallName: screeningForm.hallName.trim(),
        ticketPrice: Math.round(price * 100) / 100
      });
      setStatusMsg('Scheduled new showtime.');
      setScreeningForm((prev) => ({ ...prev, startTime: '' }));
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteScreening(id) {
    setStatusMsg('');
    setError('');
    try {
      await api.deleteScreening(id);
      setStatusMsg('Deleted showtime.');
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCancelBooking(id) {
    setStatusMsg('');
    setError('');
    try {
      await api.cancelBooking(id);
      setStatusMsg('Cancelled customer booking and released seats.');
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="panel">
      <h2>Staff Box Office Administration</h2>
      <div className="tabs-row">
        <button
          className={`btn btn-sm ${tab === 'movies' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('movies')}
        >
          Movies &amp; Plays ({movies.length})
        </button>
        <button
          className={`btn btn-sm ${tab === 'screenings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('screenings')}
        >
          Showtimes ({screenings.length})
        </button>
        <button
          className={`btn btn-sm ${tab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('bookings')}
        >
          All Bookings ({bookings.length})
        </button>
      </div>

      {statusMsg && <div className="alert alert-success">{statusMsg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {tab === 'movies' && (
        <div>
          <h3>{editingMovieId ? 'Edit Title' : 'Add New Film or Stage Production'}</h3>
          <form className="form-stack" onSubmit={handleSaveMovie} style={{ marginBottom: '1.5rem' }}>
            <div className="form-grid-2">
              <div className="field">
                <label>Title</label>
                <input
                  required
                  value={movieForm.title}
                  onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Format</label>
                <select
                  value={movieForm.type}
                  onChange={(e) => setMovieForm({ ...movieForm, type: e.target.value })}
                >
                  <option value="Cinema">Cinema</option>
                  <option value="Theatre">Theatre</option>
                </select>
              </div>
              <div className="field">
                <label>Genre</label>
                <input
                  required
                  value={movieForm.genre}
                  onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Duration (mins)</label>
                <input
                  type="number"
                  min={20}
                  max={360}
                  required
                  value={movieForm.durationMins}
                  onChange={(e) => setMovieForm({ ...movieForm, durationMins: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Certificate</label>
                <select
                  value={movieForm.rating}
                  onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
                >
                  <option value="U">U</option>
                  <option value="PG">PG</option>
                  <option value="12A">12A</option>
                  <option value="15">15</option>
                  <option value="18">18</option>
                </select>
              </div>
              <div className="field">
                <label>Banner Colour</label>
                <input
                  type="color"
                  value={movieForm.posterColor}
                  onChange={(e) => setMovieForm({ ...movieForm, posterColor: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Synopsis</label>
              <textarea
                rows={2}
                required
                value={movieForm.description}
                onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">
                {editingMovieId ? 'Save Changes' : 'Add Title'}
              </button>
              {editingMovieId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingMovieId(null);
                    setMovieForm(EMPTY_MOVIE);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Format</th>
                  <th>Genre</th>
                  <th>Duration</th>
                  <th>Cert</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m._id}>
                    <td>
                      <strong>{m.title}</strong>
                    </td>
                    <td>{m.type}</td>
                    <td>{m.genre}</td>
                    <td>{m.durationMins}m</td>
                    <td>{m.rating}</td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEditMovie(m)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteMovie(m._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'screenings' && (
        <div>
          <h3>Schedule New Screening / Performance</h3>
          <form
            className="form-stack"
            onSubmit={handleAddScreening}
            style={{ marginBottom: '1.5rem' }}
          >
            <div className="form-grid-2">
              <div className="field">
                <label>Film / Stage Play</label>
                <select
                  required
                  value={screeningForm.movie}
                  onChange={(e) => setScreeningForm({ ...screeningForm, movie: e.target.value })}
                >
                  {movies.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Hall / Auditorium</label>
                <input
                  required
                  value={screeningForm.hallName}
                  onChange={(e) => setScreeningForm({ ...screeningForm, hallName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Date &amp; Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={screeningForm.startTime}
                  onChange={(e) => setScreeningForm({ ...screeningForm, startTime: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Base Ticket Price (£)</label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  required
                  value={screeningForm.ticketPrice}
                  onChange={(e) =>
                    setScreeningForm({ ...screeningForm, ticketPrice: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <button type="submit" className="btn btn-primary">
                Add Showtime
              </button>
            </div>
          </form>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Hall</th>
                  <th>Start Time</th>
                  <th>Price</th>
                  <th>Booked</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {screenings.map((s) => (
                  <tr key={s._id}>
                    <td>{s.movie?.title || 'Unknown'}</td>
                    <td>{s.hallName}</td>
                    <td>{formatShowtime(s.startTime)}</td>
                    <td>£{Number(s.ticketPrice).toFixed(2)}</td>
                    <td>
                      {s.bookedSeats?.length || 0} / {(s.rows || 6) * (s.seatsPerRow || 8)}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteScreening(s._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Show</th>
                <th>Seats</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.bookingRef}</td>
                  <td>{b.user?.name || 'Customer'}</td>
                  <td>{b.screening?.movie?.title || 'Show'}</td>
                  <td>{b.seats.join(', ')}</td>
                  <td>£{Number(b.totalPrice).toFixed(2)}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancelBooking(b._id)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
