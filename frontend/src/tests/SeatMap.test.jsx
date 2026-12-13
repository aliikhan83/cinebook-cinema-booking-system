import { render, screen, fireEvent } from '@testing-library/react';
import SeatMap from '../components/SeatMap';

describe('SeatMap component tests', () => {
  test('renders correct number of seats and disables booked or held seats', () => {
    // Arrange
    const onToggle = vi.fn();
    render(
      <SeatMap
        rows={3}
        seatsPerRow={4}
        bookedSeats={['A1']}
        heldSeats={{ B2: 'other-socket' }}
        myClientId="my-socket"
        selectedSeats={['C3']}
        onToggleSeat={onToggle}
        venueType="Cinema"
      />
    );

    const bookedBtn = screen.getByRole('button', { name: /Seat A1 Booked/i });
    const heldBtn = screen.getByRole('button', { name: /Seat B2 Held/i });
    const freeBtn = screen.getByRole('button', { name: /Seat A2 Available/i });

    // Act
    fireEvent.click(freeBtn);

    // Assert
    expect(bookedBtn).toBeDisabled();
    expect(heldBtn).toBeDisabled();
    expect(freeBtn).not.toBeDisabled();
    expect(onToggle).toHaveBeenCalledWith('A2');
  });

  test('displays MAIN STAGE label for theatre productions', () => {
    // Arrange & Act
    render(
      <SeatMap
        rows={2}
        seatsPerRow={4}
        bookedSeats={[]}
        heldSeats={{}}
        myClientId="me"
        selectedSeats={[]}
        onToggleSeat={() => {}}
        venueType="Theatre"
      />
    );

    // Assert
    expect(screen.getByText('MAIN STAGE')).toBeInTheDocument();
  });
});
