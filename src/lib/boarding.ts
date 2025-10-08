import type { Booking, BoardingSequenceItem } from '@/lib/types';

/**
 * Extracts the numeric part of a seat label (e.g., 'A20' -> 20).
 * @param seat The seat label string.
 * @returns The numeric part of the seat, or 0 if not found.
 */
export function extractSeatNumber(seat: string): number {
  if (typeof seat !== 'string') return 0;
  const match = seat.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

/**
 * Finds the highest seat number in a comma-separated list of seats.
 * @param seats A string of comma-separated seat labels.
 * @returns The highest seat number found.
 */
function getFarthestSeat(seats: string): number {
  if (!seats || typeof seats !== 'string') return 0;
  const seatNumbers = seats
    .split(',')
    .map(s => s.trim())
    .map(extractSeatNumber);
  return Math.max(0, ...seatNumbers);
}

/**
 * Generates the boarding sequence based on booking data.
 * @param bookings An array of booking objects.
 * @returns An array of sorted boarding sequence items.
 */
export function generateBoardingSequence(bookings: Booking[]): BoardingSequenceItem[] {
  if (!bookings || bookings.length === 0) return [];

  const bookingsWithFarthestSeat = bookings.map(booking => ({
    ...booking,
    farthestSeat: getFarthestSeat(booking.Seats),
  }));

  bookingsWithFarthestSeat.sort((a, b) => {
    // Sort by farthest seat, descending
    if (a.farthestSeat !== b.farthestSeat) {
      return b.farthestSeat - a.farthestSeat;
    }
    // If farthest seat is the same, sort by Booking_ID, ascending
    return a.Booking_ID - b.Booking_ID;
  });

  return bookingsWithFarthestSeat.map((booking, index) => ({
    seq: index + 1,
    Booking_ID: booking.Booking_ID,
  }));
}
