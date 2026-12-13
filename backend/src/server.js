require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const { createApp } = require('./app');
const { connectDB } = require('./config/db');
const { setupSockets } = require('./socket');
const { seedIfEmpty } = require('./seed');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    await seedIfEmpty();

    const app = createApp();
    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
        methods: ['GET', 'POST', 'PUT', 'DELETE']
      }
    });

    const lockManager = setupSockets(io);
    app.set('io', io);
    app.set('lockManager', lockManager);

    server.listen(PORT, () => {
      console.log(`CineBook backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend:', err);
    process.exit(1);
  }
}

start();
