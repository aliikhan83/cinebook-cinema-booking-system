import { buildSeatRows } from '../services/seatUtils';

export default function SeatMap({
  rows,
  seatsPerRow,
  bookedSeats = [],
  heldSeats = {},
  myClientId,
  selectedSeats = [],
  onToggleSeat,
  venueType = 'Cinema'
}) {
  const layout = buildSeatRows(rows, seatsPerRow);
  const bookedSet = new Set(bookedSeats);
  const selectedSet = new Set(selectedSeats);

  return (
    <div>
      <div className="screen-bar">
        {venueType === 'Theatre' ? 'MAIN STAGE' : 'SCREEN'}
      </div>

      <div className="seat-grid-wrap" role="grid" aria-label="Hall seat map">
        {layout.map((row) => (
          <div className="seat-row" key={row.rowLetter} role="row">
            <span className="row-label">{row.rowLetter}</span>
            {row.seats.map((seatId) => {
              const isBooked = bookedSet.has(seatId);
              const holder = heldSeats[seatId];
              const isHeldByOther = Boolean(holder && holder !== myClientId && !isBooked);
              const isSelected = selectedSet.has(seatId);

              let cls = 'seat-btn';
              if (row.isPremium) cls += ' premium';
              if (isBooked) cls += ' booked';
              else if (isHeldByOther) cls += ' held';
              else if (isSelected) cls += ' selected';

              const statusText = isBooked
                ? 'Booked'
                : isHeldByOther
                ? 'Held by another viewer'
                : isSelected
                ? 'Selected'
                : row.isPremium
                ? 'Available (Premium +£2)'
                : 'Available';

              return (
                <button
                  key={seatId}
                  type="button"
                  className={cls}
                  disabled={isBooked || isHeldByOther}
                  onClick={() => onToggleSeat(seatId)}
                  aria-label={`Seat ${seatId} ${statusText}`}
                  title={`Seat ${seatId} — ${statusText}`}
                >
                  {seatId}
                </button>
              );
            })}
            <span className="row-label">{row.rowLetter}</span>
          </div>
        ))}
      </div>

      <div className="seat-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#ffffff' }} /> Standard
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#edf5fc', borderColor: '#2b5b84' }} />{' '}
          Premium (Rows E–F, +£2)
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#1f2933' }} /> Selected
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#fff3cd', borderColor: '#d39e00' }} />{' '}
          Held
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#d6d8db' }} /> Booked
        </span>
      </div>
    </div>
  );
}
