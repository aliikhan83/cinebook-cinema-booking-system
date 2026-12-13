// build row layout for seat map (A, B, C...)
export function buildSeatRows(rows = 6, seatsPerRow = 8) {
  const layout = [];
  for (let r = 0; r < rows; r++) {
    const rowLetter = String.fromCharCode(65 + r);
    const seats = [];
    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push(rowLetter + s);
    }
    layout.push({
      rowLetter,
      isPremium: rowLetter >= 'E',
      seats
    });
  }
  return layout;
}

// rows E and F add 2 pounds extra per seat
export function calculatePrice(seats, basePrice) {
  let sum = 0;
  for (let i = 0; i < seats.length; i++) {
    const rowChar = seats[i].charAt(0).toUpperCase();
    if (rowChar >= 'E') {
      sum = sum + basePrice + 2;
    } else {
      sum = sum + basePrice;
    }
  }
  return Math.round(sum * 100) / 100;
}

export function formatShowtime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}
