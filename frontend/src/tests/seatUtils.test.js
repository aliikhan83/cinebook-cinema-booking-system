import { buildSeatRows, calculatePrice } from '../services/seatUtils';

describe('seatUtils unit tests', () => {
  test('buildSeatRows marks rows E and F as premium', () => {
    // Arrange
    const rows = 6;
    const seatsPerRow = 8;

    // Act
    const layout = buildSeatRows(rows, seatsPerRow);

    // Assert
    expect(layout).toHaveLength(6);
    expect(layout[0].isPremium).toBe(false);
    expect(layout[4].rowLetter).toBe('E');
    expect(layout[4].isPremium).toBe(true);
  });

  test('calculatePrice adds £2 surcharge for premium seats', () => {
    // Arrange & Act
    const standardPrice = calculatePrice(['A1', 'B2'], 10);
    const mixedPrice = calculatePrice(['A1', 'E2'], 10);

    // Assert
    expect(standardPrice).toBe(20);
    expect(mixedPrice).toBe(22);
  });
});
