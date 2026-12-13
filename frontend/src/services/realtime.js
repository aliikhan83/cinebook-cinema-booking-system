import { io } from 'socket.io-client';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// live seat sync using socket.io, or BroadcastChannel when running without a backend
export function createScreeningChannel(mode, screeningId, handlers) {
  if (mode === 'live') {
    const socket = io(API_BASE || window.location.origin, {
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      socket.emit('join-screening', screeningId);
    });

    socket.on('room-state', (state) => {
      if (state.screeningId === screeningId && handlers.onRoomState) {
        handlers.onRoomState(state, socket.id);
      }
    });

    socket.on('seats-updated', (payload) => {
      if (payload.screeningId === screeningId && handlers.onSeatsUpdated) {
        handlers.onSeatsUpdated(payload.bookedSeats);
      }
    });

    socket.on('seat-conflict', (payload) => {
      if (handlers.onConflict) {
        handlers.onConflict(payload.message);
      }
    });

    return {
      getClientId: () => socket.id,
      selectSeat: (seatId) => socket.emit('select-seat', { screeningId, seatId }),
      releaseSeat: (seatId) => socket.emit('release-seat', { screeningId, seatId }),
      broadcastBookedSeats: () => {},
      close: () => {
        socket.emit('leave-screening', screeningId);
        socket.disconnect();
      }
    };
  }

  // Prototype mode (Vercel standalone): BroadcastChannel syncs live across open browser tabs
  const clientId = `tab-${Math.random().toString(36).slice(2, 9)}`;
  const heldSeats = {};
  const peers = new Set([clientId]);
  const channel =
    typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(`cinebook-screening-${screeningId}`)
      : null;

  const emitState = () => {
    if (handlers.onRoomState) {
      handlers.onRoomState(
        {
          screeningId,
          heldSeats: { ...heldSeats },
          viewerCount: peers.size
        },
        clientId
      );
    }
  };

  if (channel) {
    channel.onmessage = (event) => {
      const msg = event.data || {};
      if (msg.type === 'hello') {
        peers.add(msg.clientId);
        channel.postMessage({ type: 'welcome', clientId, heldSeats });
        emitState();
      } else if (msg.type === 'welcome') {
        peers.add(msg.clientId);
        Object.assign(heldSeats, msg.heldSeats || {});
        emitState();
      } else if (msg.type === 'select') {
        heldSeats[msg.seatId] = msg.clientId;
        emitState();
      } else if (msg.type === 'release') {
        if (heldSeats[msg.seatId] === msg.clientId) {
          delete heldSeats[msg.seatId];
        }
        emitState();
      } else if (msg.type === 'booked') {
        for (const s of msg.bookedSeats || []) {
          delete heldSeats[s];
        }
        if (handlers.onSeatsUpdated) {
          handlers.onSeatsUpdated(msg.bookedSeats);
        }
        emitState();
      } else if (msg.type === 'bye') {
        peers.delete(msg.clientId);
        for (const [seat, holder] of Object.entries(heldSeats)) {
          if (holder === msg.clientId) delete heldSeats[seat];
        }
        emitState();
      }
    };
    channel.postMessage({ type: 'hello', clientId });
  }

  setTimeout(emitState, 50);

  return {
    getClientId: () => clientId,
    selectSeat: (seatId) => {
      heldSeats[seatId] = clientId;
      if (channel) channel.postMessage({ type: 'select', clientId, seatId });
      emitState();
    },
    releaseSeat: (seatId) => {
      if (heldSeats[seatId] === clientId) delete heldSeats[seatId];
      if (channel) channel.postMessage({ type: 'release', clientId, seatId });
      emitState();
    },
    broadcastBookedSeats: (bookedSeats) => {
      for (const s of bookedSeats) delete heldSeats[s];
      if (channel) channel.postMessage({ type: 'booked', clientId, bookedSeats });
      emitState();
    },
    close: () => {
      if (channel) {
        channel.postMessage({ type: 'bye', clientId });
        channel.close();
      }
    }
  };
}
