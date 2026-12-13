import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { formatShowtime } from '../services/seatUtils';
import { useAuth } from '../context/AuthContext';

export default function MyBookingsPage({ onGoAuth, onBrowse }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      const list = await api.getMyBookings();
      setBookings(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadBookings();
    else setLoading(false);
  }, [user]);

  async function handleCancel(id) {
    setMessage('');
    setError('');
    try {
      await api.cancelBooking(id);
      setBookings((prev) => prev.filter((b) => b._id !== id));
      setMessage('Booking cancelled and seats have been released back to the hall.');
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <div className="panel" style={{ maxWidth: '520px', margin: '1rem auto', textAlign: 'center' }}>
        <h2>My Bookings</h2>
        <p>Sign in with your account to view or cancel your cinema and theatre tickets.</p>
        <button className="btn btn-primary" onClick={onGoAuth}>
          Sign In / Register
        </button>
      </div>
    );
  }

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>My Bookings</h2>
        <button className="btn btn-secondary btn-sm" onClick={onBrowse}>
          Book Another Show
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading your bookings...</p>
      ) : bookings.length === 0 ? (
        <p style={{ color: '#5b6677' }}>You have no active bookings yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Title</th>
                <th>Hall &amp; Time</th>
                <th>Seats</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((bk) => (
                <tr key={bk._id}>
                  <td>
                    <span className="ticket-ref" style={{ fontSize: '0.9rem' }}>
                      {bk.bookingRef}
                    </span>
                  </td>
                  <td>{bk.screening?.movie?.title || 'Show'}</td>
                  <td>
                    {bk.screening
                      ? `${bk.screening.hallName} — ${formatShowtime(bk.screening.startTime)}`
                      : 'N/A'}
                  </td>
                  <td>
                    <strong>{bk.seats.join(', ')}</strong>
                  </td>
                  <td>£{Number(bk.totalPrice).toFixed(2)}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(bk._id)}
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
