// keeps track of held seats and viewers for each screening room
class SeatLockManager {
  constructor() {
    this.roomLocks = new Map();
    this.roomViewers = new Map();
  }

  joinRoom(screeningId, socketId) {
    if (!this.roomViewers.has(screeningId)) {
      this.roomViewers.set(screeningId, new Set());
    }
    this.roomViewers.get(screeningId).add(socketId);
    return this.getRoomState(screeningId);
  }

  leaveRoom(screeningId, socketId) {
    const viewers = this.roomViewers.get(screeningId);
    if (viewers) {
      viewers.delete(socketId);
      if (viewers.size === 0) {
        this.roomViewers.delete(screeningId);
      }
    }
    this.releaseAllForSocketInRoom(screeningId, socketId);
    return this.getRoomState(screeningId);
  }

  lockSeat(screeningId, seatId, socketId) {
    if (!this.roomLocks.has(screeningId)) {
      this.roomLocks.set(screeningId, new Map());
    }
    const locks = this.roomLocks.get(screeningId);
    const currentHolder = locks.get(seatId);

    if (currentHolder && currentHolder !== socketId) {
      return { ok: false, holder: currentHolder };
    }

    locks.set(seatId, socketId);
    return { ok: true, state: this.getRoomState(screeningId) };
  }

  releaseSeat(screeningId, seatId, socketId) {
    const locks = this.roomLocks.get(screeningId);
    if (!locks) return this.getRoomState(screeningId);

    if (locks.get(seatId) === socketId) {
      locks.delete(seatId);
    }
    if (locks.size === 0) {
      this.roomLocks.delete(screeningId);
    }
    return this.getRoomState(screeningId);
  }

  releaseBookedSeats(screeningId, bookedSeats) {
    const locks = this.roomLocks.get(screeningId);
    if (!locks) return this.getRoomState(screeningId);
    for (let i = 0; i < bookedSeats.length; i++) {
      locks.delete(bookedSeats[i]);
    }
    return this.getRoomState(screeningId);
  }

  releaseAllForSocketInRoom(screeningId, socketId) {
    const locks = this.roomLocks.get(screeningId);
    if (!locks) return;
    for (const [seatId, holder] of locks.entries()) {
      if (holder === socketId) {
        locks.delete(seatId);
      }
    }
    if (locks.size === 0) {
      this.roomLocks.delete(screeningId);
    }
  }

  disconnectSocket(socketId) {
    const affectedRooms = [];
    for (const [screeningId, viewers] of this.roomViewers.entries()) {
      if (viewers.has(socketId)) {
        viewers.delete(socketId);
        if (viewers.size === 0) {
          this.roomViewers.delete(screeningId);
        }
        this.releaseAllForSocketInRoom(screeningId, socketId);
        affectedRooms.push(screeningId);
      }
    }
    return affectedRooms;
  }

  getRoomState(screeningId) {
    const locks = this.roomLocks.get(screeningId);
    const heldSeats = {};
    if (locks) {
      for (const [seatId, holder] of locks.entries()) {
        heldSeats[seatId] = holder;
      }
    }
    const viewers = this.roomViewers.get(screeningId);
    return {
      screeningId,
      heldSeats,
      viewerCount: viewers ? viewers.size : 0
    };
  }
}

module.exports = { SeatLockManager };
