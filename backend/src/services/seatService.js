// helper functions for seats and ticket prices

function generateSeatGrid(rows = 6, seatsPerRow = 8) {
  const seats = [];
  for (let r = 0; r < rows; r++) {
    const rowLetter = String.fromCharCode(65 + r);
    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push(rowLetter + s);
    }
  }
  return seats;
}

function validateSeatSelection(requestedSeats, screening) {
  if (!Array.isArray(requestedSeats) || requestedSeats.length === 0) {
    return { valid: false, reason: 'Please choose at least one seat.' };
  }

  if (requestedSeats.length > 8) {
    return { valid: false, reason: 'You can book up to 8 seats per transaction.' };
  }

  const uniqueSeats = [...new Set(requestedSeats)];
  if (uniqueSeats.length !== requestedSeats.length) {
    return { valid: false, reason: 'Duplicate seats were provided.' };
  }

  const allSeats = generateSeatGrid(screening.rows, screening.seatsPerRow);
  for (let i = 0; i < uniqueSeats.length; i++) {
    const seat = uniqueSeats[i];
    if (!allSeats.includes(seat)) {
      return { valid: false, reason: 'Seat ' + seat + ' does not exist in this hall.' };
    }
  }

  const booked = screening.bookedSeats || [];
  const conflicts = [];
  for (let i = 0; i < uniqueSeats.length; i++) {
    if (booked.includes(uniqueSeats[i])) {
      conflicts.push(uniqueSeats[i]);
    }
  }
  if (conflicts.length > 0) {
    return {
      valid: false,
      reason: 'Seat(s) already booked: ' + conflicts.join(', ')
    };
  }

  return { valid: true, seats: uniqueSeats };
}

function calculateBookingTotal(seats, basePrice) {
  // rows E and F cost 2 pounds extra
  let total = 0;
  for (let i = 0; i < seats.length; i++) {
    const rowLetter = seats[i].charAt(0).toUpperCase();
    if (rowLetter >= 'E') {
      total = total + basePrice + 2;
    } else {
      total = total + basePrice;
    }
  }
  return Math.round(total * 100) / 100;
}

function generateBookingRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CB-';
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * chars.length);
    code += chars.charAt(idx);
  }
  return code;
}

module.exports = {
  generateSeatGrid,
  validateSeatSelection,
  calculateBookingTotal,
  generateBookingRef
};
