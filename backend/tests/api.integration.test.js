const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { createApp } = require('../src/app');
const User = require('../src/models/User');

let mongoServer;
let app;
let adminToken;
let customerToken;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();

  await User.create({
    name: 'Admin User',
    email: 'admin@test.local',
    passwordHash: await bcrypt.hash('Admin123!', 10),
    role: 'admin'
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.local', password: 'Admin123!' });
  adminToken = adminLogin.body.token;

  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Test Customer',
    email: 'customer@test.local',
    password: 'User123!'
  });
  customerToken = regRes.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('API integration tests (Auth, Movies, Screenings, Bookings)', () => {
  let movieId;
  let screeningId;
  let bookingId;

  test('GET /api/health responds with status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('Rejects unauthenticated or non-admin movie creation', async () => {
    const noAuth = await request(app).post('/api/movies').send({ title: 'Test' });
    expect(noAuth.status).toBe(401);

    const asCustomer = await request(app)
      .post('/api/movies')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'Blocked Movie',
        genre: 'Drama',
        durationMins: 100,
        description: 'Should be rejected'
      });
    expect(asCustomer.status).toBe(403);
  });

  test('Admin performs Movie CRUD (create, read, update)', async () => {
    const createRes = await request(app)
      .post('/api/movies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Macbeth Live',
        type: 'Theatre',
        genre: 'Tragedy',
        durationMins: 135,
        rating: '12A',
        description: 'Live stage adaptation of Macbeth.'
      });
    expect(createRes.status).toBe(201);
    movieId = createRes.body._id;

    const listRes = await request(app).get('/api/movies?search=Macbeth');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    const updateRes = await request(app)
      .put(`/api/movies/${movieId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ durationMins: 140 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.durationMins).toBe(140);
  });

  test('Admin creates a screening and customer books, modifies, and cancels seats', async () => {
    const scrRes = await request(app)
      .post('/api/screenings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        movie: movieId,
        hallName: 'Main Stage',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        ticketPrice: 15
      });
    expect(scrRes.status).toBe(201);
    screeningId = scrRes.body._id;

    // Create booking
    const bookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ screeningId, seats: ['C3', 'C4'] });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.totalPrice).toBe(30);
    bookingId = bookRes.body._id;

    // Duplicate seat booking should be rejected
    const dupRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ screeningId, seats: ['C4', 'C5'] });
    expect(dupRes.status).toBe(400);

    // Update booking to premium row E
    const updRes = await request(app)
      .put(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ seats: ['E3', 'E4'] });
    expect(updRes.status).toBe(200);
    expect(updRes.body.totalPrice).toBe(34);

    // Cancel booking and confirm seats are released
    const delRes = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send();
    expect(delRes.status).toBe(200);

    const refreshedScreening = await request(app).get(`/api/screenings/${screeningId}`);
    expect(refreshedScreening.body.bookedSeats).toEqual([]);
  });
});
