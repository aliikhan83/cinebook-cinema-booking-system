const { SeatLockManager } = require('../src/socket/seatLockManager');

describe('SeatLockManager unit tests', () => {
  test('locks a seat for a socket and prevents a second socket from stealing it', () => {
    // Arrange
    const manager = new SeatLockManager();
    manager.joinRoom('scr-1', 'sock-A');
    manager.joinRoom('scr-1', 'sock-B');

    // Act
    const lockA = manager.lockSeat('scr-1', 'C4', 'sock-A');
    const lockB = manager.lockSeat('scr-1', 'C4', 'sock-B');

    // Assert
    expect(lockA.ok).toBe(true);
    expect(lockA.state.heldSeats.C4).toBe('sock-A');
    expect(lockA.state.viewerCount).toBe(2);
    expect(lockB.ok).toBe(false);
    expect(lockB.holder).toBe('sock-A');
  });

  test('releases held seats automatically when a client disconnects', () => {
    // Arrange
    const manager = new SeatLockManager();
    manager.joinRoom('scr-1', 'sock-A');
    manager.lockSeat('scr-1', 'D2', 'sock-A');

    // Act
    const affected = manager.disconnectSocket('sock-A');
    const state = manager.getRoomState('scr-1');

    // Assert
    expect(affected).toEqual(['scr-1']);
    expect(state.heldSeats).toEqual({});
    expect(state.viewerCount).toBe(0);
  });

  test('clears locks when seats become permanently booked', () => {
    // Arrange
    const manager = new SeatLockManager();
    manager.joinRoom('scr-2', 'sock-A');
    manager.lockSeat('scr-2', 'B1', 'sock-A');
    manager.lockSeat('scr-2', 'B2', 'sock-A');

    // Act
    const state = manager.releaseBookedSeats('scr-2', ['B1']);

    // Assert
    expect(state.heldSeats).toEqual({ B2: 'sock-A' });
  });

  test('allows another socket to lock a seat after the holder releases it', () => {
    // Arrange
    const manager = new SeatLockManager();
    manager.joinRoom('scr-3', 'sock-A');
    manager.joinRoom('scr-3', 'sock-B');
    manager.lockSeat('scr-3', 'A3', 'sock-A');

    // Act
    manager.releaseSeat('scr-3', 'A3', 'sock-A');
    const lockB = manager.lockSeat('scr-3', 'A3', 'sock-B');

    // Assert
    expect(lockB.ok).toBe(true);
    expect(lockB.state.heldSeats.A3).toBe('sock-B');
  });
});
