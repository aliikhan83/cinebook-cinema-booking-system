import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { createScreeningChannel } from '../services/realtime';
import { calculatePrice, formatShowtime } from '../services/seatUtils';
import { useAuth } from '../context/AuthContext';
import SeatMap from '../components/SeatMap';

export default function BookingPage({ screeningId, onBack, onNeedAuth, onProceedToPayment }) {
  const { user, mode } = useAuth();
  const [screening, setScreening] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [heldSeats, setHeldSeats] = useState({});
  const [myClientId, setMyClientId] = useState(null);
  const [viewerCount, setViewerCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const channelRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getScreeningById(screeningId);
        if (active) setScreening(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [screeningId]);

  useEffect(() => {
    if (!screeningId || mode === 'checking') return undefined;

    const channel = createScreeningChannel(mode, screeningId, {
      onRoomState: (state, clientId) => {
        setHeldSeats(state.heldSeats || {});
        setViewerCount(state.viewerCount || 1);
        setMyClientId(clientId);
      },
      onSeatsUpdated: (bookedSeats) => {
        setScreening((prev) => (prev ? { ...prev, bookedSeats } : prev));
        setSelectedSeats((prev) => prev.filter((s) => !bookedSeats.includes(s)));
      },
      onConflict: (message) => {
        setNotice(message);
      }
    });

    channelRef.current = channel;
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [screeningId, mode]);

  function handleToggleSeat(seatId) {
    setError('');
    setNotice('');
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId));
      channelRef.current?.releaseSeat(seatId);
    } else {
      if (selectedSeats.length >= 8) {
        setError('You can select up to 8 seats in a single booking.');
        return;
      }
      setSelectedSeats((prev) => [...prev, seatId]);
      channelRef.current?.selectSeat(seatId);
    }
  }

  function handleCheckoutClick() {
    if (selectedSeats.length === 0) return;
    if (!user) {
      onNeedAuth();
      return;
    }
    onProceedToPayment(screening, selectedSeats);
  }

  if (loading) return <p>Loading hall layout...</p>;
  if (!screening) {
    return (
      <div className="panel">
        <p>{error || 'Showtime could not be loaded.'}</p>
        <button className="btn btn-secondary" onClick={onBack}>
          Back to Listings
        </button>
      </div>
    );
  }

  const total = calculatePrice(selectedSeats, screening.ticketPrice);
  const movie = screening.movie || {};

  return (
    <div>
      <div style={{ marginBottom: '12px' }}>
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          &larr; Back to What&apos;s On
        </button>
      </div>

      <div className="booking-layout">
        <section className="panel">
          <div style={{ marginBottom: '10px' }}>
            <h2 style={{ marginBottom: '4px' }}>{movie.title}</h2>
            <div className="movie-meta">
              {screening.hallName} &middot; {formatShowtime(screening.startTime)} &middot; Standard
              ticket £{Number(screening.ticketPrice).toFixed(2)}
            </div>
          </div>

          <div className="viewer-note">
            {viewerCount} {viewerCount === 1 ? 'person' : 'people'} currently viewing this showtime.
            Click seats below to select.
          </div>

          {notice && <div className="alert alert-info">{notice}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <SeatMap
            rows={screening.rows}
            seatsPerRow={screening.seatsPerRow}
            bookedSeats={screening.bookedSeats}
            heldSeats={heldSeats}
            myClientId={myClientId}
            selectedSeats={selectedSeats}
            onToggleSeat={handleToggleSeat}
            venueType={movie.type}
          />
        </section>

        <aside className="panel">
          <h3>Booking Summary</h3>
          <div className="summary-row">
            <span>Title</span>
            <strong>{movie.title}</strong>
          </div>
          <div className="summary-row">
            <span>Hall</span>
            <span>{screening.hallName}</span>
          </div>
          <div className="summary-row">
            <span>Date &amp; Time</span>
            <span>{formatShowtime(screening.startTime)}</span>
          </div>
          <div className="summary-row">
            <span>Selected Seats ({selectedSeats.length})</span>
            <strong>{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</strong>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>£{total.toFixed(2)}</span>
          </div>

          {!user && (
            <div className="alert alert-info">
              Please sign in to proceed to checkout and complete your booking.
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={selectedSeats.length === 0}
            onClick={handleCheckoutClick}
          >
            {user ? `Proceed to Payment (£${total.toFixed(2)})` : 'Sign In to Proceed to Payment'}
          </button>
        </aside>
      </div>
    </div>
  );
}
