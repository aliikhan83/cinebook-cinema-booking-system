const {
  generateSeatGrid,
  validateSeatSelection,
  calculateBookingTotal,
  generateBookingRef
} = require('../src/services/seatService');

describe('seatService unit tests', () => {
  test('generateSeatGrid creates expected row/column labels', () => {
    // Arrange
    const rows = 3;
    const cols = 4;

    // Act
    const grid = generateSeatGrid(rows, cols);

    // Assert
    expect(grid).toHaveLength(12);
    expect(grid[0]).toBe('A1');
    expect(grid[grid.length - 1]).toBe('C4');
  });

  test('validateSeatSelection accepts valid unbooked seats', () => {
    // Arrange
    const screening = { rows: 6, seatsPerRow: 8, bookedSeats: ['A1', 'B2'] };

    // Act
    const result = validateSeatSelection(['C3', 'C4'], screening);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.seats).toEqual(['C3', 'C4']);
  });

  test('validateSeatSelection rejects already booked seats', () => {
    // Arrange
    const screening = { rows: 6, seatsPerRow: 8, bookedSeats: ['C3'] };

    // Act
    const result = validateSeatSelection(['C3', 'C4'], screening);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/already booked/i);
  });

  test('validateSeatSelection rejects out-of-range seats and >8 seats', () => {
    // Arrange
    const screening = { rows: 4, seatsPerRow: 6, bookedSeats: [] };
    const tooManySeats = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'B1', 'B2', 'B3'];

    // Act
    const outOfRange = validateSeatSelection(['Z9'], screening);
    const overLimit = validateSeatSelection(tooManySeats, screening);

    // Assert
    expect(outOfRange.valid).toBe(false);
    expect(overLimit.valid).toBe(false);
  });

  test('calculateBookingTotal applies £2 premium to rows E and above', () => {
    // Arrange & Act
    const standardTotal = calculateBookingTotal(['B3', 'B4'], 10);
    const mixedTotal = calculateBookingTotal(['B3', 'E4'], 10);
    const premiumTotal = calculateBookingTotal(['E1', 'F2'], 12.5);

    // Assert
    expect(standardTotal).toBe(20);
    expect(mixedTotal).toBe(22);
    expect(premiumTotal).toBe(29);
  });

  test('generateBookingRef follows CB-XXXXXX format', () => {
    // Act
    const ref = generateBookingRef();

    // Assert
    expect(ref).toMatch(/^CB-[A-Z0-9]{6}$/);
  });

  test('validateSeatSelection rejects empty seat list and duplicate seat IDs', () => {
    // Arrange
    const screening = { rows: 6, seatsPerRow: 8, bookedSeats: [] };

    // Act
    const emptyResult = validateSeatSelection([], screening);
    const dupResult = validateSeatSelection(['C2', 'C2'], screening);

    // Assert
    expect(emptyResult.valid).toBe(false);
    expect(dupResult.valid).toBe(false);
    expect(dupResult.reason).toMatch(/duplicate/i);
  });
});
