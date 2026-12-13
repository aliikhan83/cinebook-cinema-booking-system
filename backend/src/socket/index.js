const { SeatLockManager } = require('./seatLockManager');

function setupSockets(io) {
  const lockManager = new SeatLockManager();

  io.on('connection', (socket) => {
    socket.on('join-screening', (screeningId) => {
      if (!screeningId) return;
      socket.join(`screening:${screeningId}`);
      const state = lockManager.joinRoom(screeningId, socket.id);
      io.to(`screening:${screeningId}`).emit('room-state', state);
    });

    socket.on('leave-screening', (screeningId) => {
      if (!screeningId) return;
      socket.leave(`screening:${screeningId}`);
      const state = lockManager.leaveRoom(screeningId, socket.id);
      io.to(`screening:${screeningId}`).emit('room-state', state);
    });

    socket.on('select-seat', ({ screeningId, seatId }) => {
      if (!screeningId || !seatId) return;
      const result = lockManager.lockSeat(screeningId, seatId, socket.id);
      if (result.ok) {
        io.to(`screening:${screeningId}`).emit('room-state', result.state);
      } else {
        socket.emit('seat-conflict', {
          screeningId,
          seatId,
          message: `Seat ${seatId} is currently held by another viewer.`
        });
      }
    });

    socket.on('release-seat', ({ screeningId, seatId }) => {
      if (!screeningId || !seatId) return;
      const state = lockManager.releaseSeat(screeningId, seatId, socket.id);
      io.to(`screening:${screeningId}`).emit('room-state', state);
    });

    socket.on('disconnect', () => {
      const affected = lockManager.disconnectSocket(socket.id);
      for (const screeningId of affected) {
        io.to(`screening:${screeningId}`).emit(
          'room-state',
          lockManager.getRoomState(screeningId)
        );
      }
    });
  });

  return lockManager;
}

module.exports = { setupSockets };
