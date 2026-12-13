const http = require('http');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Server } = require('socket.io');
const { io: ioClient } = require('socket.io-client');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { createApp } = require('../src/app');
const { setupSockets } = require('../src/socket');
const User = require('../src/models/User');
const Movie = require('../src/models/Movie');
const Screening = require('../src/models/Screening');

let mongoServer;
let httpServer;
let port;
let customerToken;
let screeningId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const app = createApp();
  httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }
  });
  const lockManager = setupSockets(io);
  app.set('io', io);
  app.set('lockManager', lockManager);

  await new Promise((resolve) => {
    httpServer.listen(0, () => {
      port = httpServer.address().port;
      resolve();
    });
  });

  await User.create({
    name: 'System Tester',
    email: 'sys@test.local',
    passwordHash: await bcrypt.hash('User123!', 10),
    role: 'customer'
  });

  const loginRes = await request(httpServer)
    .post('/api/auth/login')
    .send({ email: 'sys@test.local', password: 'User123!' });
  customerToken = loginRes.body.token;

  const movie = await Movie.create({
    title: 'Real-Time Test Film',
    genre: 'Thriller',
    durationMins: 110,
    description: 'Used to verify WebSocket + REST end-to-end flow.'
  });

  const screening = await Screening.create({
    movie: movie._id,
    hallName: 'Screen 1',
    startTime: new Date(Date.now() + 7200000),
    ticketPrice: 12
  });
  screeningId = screening._id.toString();
});

afterAll(async () => {
  await new Promise((resolve) => httpServer.close(resolve));
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('End-to-end System Test: Multi-client WebSocket seat locking + booking', () => {
  test('Client B sees live seat hold from Client A and live booking update via WebSockets', async () => {
    const clientA = ioClient(`http://127.0.0.1:${port}`);
    const clientB = ioClient(`http://127.0.0.1:${port}`);

    await Promise.all([
      new Promise((res) => clientA.on('connect', res)),
      new Promise((res) => clientB.on('connect', res))
    ]);

    clientA.emit('join-screening', screeningId);
    clientB.emit('join-screening', screeningId);

    const holdObservedByB = new Promise((resolve) => {
      clientB.on('room-state', (state) => {
        if (state.heldSeats && state.heldSeats.B5) {
          resolve(state);
        }
      });
    });

    clientA.emit('select-seat', { screeningId, seatId: 'B5' });
    const holdState = await holdObservedByB;
    expect(holdState.heldSeats.B5).toBeDefined();

    const bookingObservedByB = new Promise((resolve) => {
      clientB.on('seats-updated', (payload) => {
        if (payload.bookedSeats.includes('B5')) {
          resolve(payload);
        }
      });
    });

    const bookRes = await request(httpServer)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ screeningId, seats: ['B5'] });

    expect(bookRes.status).toBe(201);

    const updatePayload = await bookingObservedByB;
    expect(updatePayload.bookedSeats).toContain('B5');

    clientA.disconnect();
    clientB.disconnect();
  });
});
