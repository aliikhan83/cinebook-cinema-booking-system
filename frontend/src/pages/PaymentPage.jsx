import { useState } from 'react';
import { api } from '../services/api';
import { calculatePrice, formatShowtime } from '../services/seatUtils';
import {
  formatCardNumber,
  formatExpiry,
  validateCardDetails
} from '../services/validation';

export default function PaymentPage({
  screening,
  selectedSeats,
  onBackToSeats,
  onPaymentComplete,
  onViewBookings
}) {
  const [method, setMethod] = useState('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [postcode, setPostcode] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);

  if (!screening || !selectedSeats || selectedSeats.length === 0) {
    return (
      <div className="panel" style={{ maxWidth: '520px', margin: '1rem auto' }}>
        <h2>Checkout</h2>
        <p>No seats are currently selected for checkout.</p>
        <button className="btn btn-secondary" onClick={onBackToSeats}>
          Return to Seat Selection
        </button>
      </div>
    );
  }

  const total = calculatePrice(selectedSeats, screening.ticketPrice);
  const movie = screening.movie || {};

  async function handlePay(e) {
    e.preventDefault();
    setServerError('');

    if (method === 'card') {
      const errs = validateCardDetails({ cardName, cardNumber, expiry, cvv, postcode });
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) return;
    }

    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const booking = await api.createBooking(screening._id, selectedSeats);
      setReceipt({
        ...booking,
        paymentMethod:
          method === 'card'
            ? `Card ending •••• ${cardNumber.replace(/\s/g, '').slice(-4)}`
            : 'Pay at Box Office Counter'
      });
      if (onPaymentComplete) {
        onPaymentComplete(booking);
      }
    } catch (err) {
      setServerError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  if (receipt) {
    return (
      <div className="panel" style={{ maxWidth: '620px', margin: '1rem auto' }}>
        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
          <strong>Booking Confirmed!</strong> Your e-tickets have been issued and your seats are
          reserved.
        </div>

        <div className="ticket-card" style={{ marginTop: 0 }}>
          <div style={{ fontSize: '0.8rem', color: '#15803d', fontWeight: 700 }}>
            DIGITAL E-TICKET RECEIPT
          </div>
          <div className="ticket-ref" style={{ fontSize: '1.35rem', margin: '0.25rem 0 0.75rem' }}>
            {receipt.bookingRef}
          </div>
          <div className="summary-row">
            <span>Film / Show</span>
            <strong>{movie.title}</strong>
          </div>
          <div className="summary-row">
            <span>Auditorium</span>
            <span>{screening.hallName}</span>
          </div>
          <div className="summary-row">
            <span>Showtime</span>
            <span>{formatShowtime(screening.startTime)}</span>
          </div>
          <div className="summary-row">
            <span>Seats</span>
            <strong>{receipt.seats.join(', ')}</strong>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <span>{receipt.paymentMethod}</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>£{Number(receipt.totalPrice).toFixed(2)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1.15rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={onViewBookings}>
            Go to My Bookings
          </button>
          <button className="btn btn-secondary" onClick={onBackToSeats}>
            Back to Showtime
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={onBackToSeats} disabled={processing}>
          &larr; Change Seats
        </button>
      </div>

      <div className="booking-layout">
        <section className="panel">
          <h2>Secure Checkout &amp; Payment</h2>
          <p style={{ fontSize: '0.86rem', color: '#5b6677', marginTop: '-0.35rem' }}>
            Encrypted payment processing &middot; Instant e-ticket confirmation
          </p>

          <div className="tabs-row">
            <button
              type="button"
              className={`btn btn-sm ${method === 'card' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setMethod('card')}
            >
              Debit / Credit Card
            </button>
            <button
              type="button"
              className={`btn btn-sm ${method === 'counter' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setMethod('counter');
                setFieldErrors({});
              }}
            >
              Pay at Box Office Counter
            </button>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form className="form-stack" onSubmit={handlePay} noValidate>
            {method === 'card' ? (
              <>
                <div className="field">
                  <label htmlFor="pay-name">Cardholder Name</label>
                  <input
                    id="pay-name"
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Name as shown on card"
                    autoComplete="cc-name"
                  />
                  {fieldErrors.cardName && (
                    <span className="field-error">{fieldErrors.cardName}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="pay-number">Card Number</label>
                  <input
                    id="pay-number"
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    autoComplete="cc-number"
                  />
                  {fieldErrors.cardNumber && (
                    <span className="field-error">{fieldErrors.cardNumber}</span>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="pay-expiry">Expiry Date (MM/YY)</label>
                    <input
                      id="pay-expiry"
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      autoComplete="cc-exp"
                    />
                    {fieldErrors.expiry && (
                      <span className="field-error">{fieldErrors.expiry}</span>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="pay-cvv">Security Code (CVV)</label>
                    <input
                      id="pay-cvv"
                      type="password"
                      inputMode="numeric"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="3 digits"
                      maxLength={3}
                      autoComplete="cc-csc"
                    />
                    {fieldErrors.cvv && <span className="field-error">{fieldErrors.cvv}</span>}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="pay-postcode">Billing Postcode / City</label>
                  <input
                    id="pay-postcode"
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                    placeholder="e.g. PL4 8AA"
                  />
                  {fieldErrors.postcode && (
                    <span className="field-error">{fieldErrors.postcode}</span>
                  )}
                </div>
              </>
            ) : (
              <p style={{ fontSize: '0.92rem', color: '#334155' }}>
                Your selected seats will be reserved under your account. Please present your
                booking reference at the cinema box office at least 15 minutes before the showtime
                to complete payment in person.
              </p>
            )}

            <button className="btn btn-primary" type="submit" disabled={processing}>
              {processing
                ? 'Processing Payment...'
                : method === 'card'
                ? `Pay £${total.toFixed(2)} & Book Tickets`
                : `Reserve Seats (£${total.toFixed(2)} due at Box Office)`}
            </button>
          </form>
        </section>

        <aside className="panel">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Show</span>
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
            <span>Seats ({selectedSeats.length})</span>
            <strong>{selectedSeats.join(', ')}</strong>
          </div>
          <div className="summary-total">
            <span>Total Due</span>
            <span>£{total.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
