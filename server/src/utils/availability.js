import Booking from '../models/Booking.js';

// Normalises any date to midnight UTC so a "travel date" is just a calendar day.
export const toDay = (d) => {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

// Seats already taken on a given day (pending + confirmed bookings hold seats).
export async function seatsBooked(packageId, day, excludeBookingId) {
  const match = { package: packageId, travelDate: day, status: { $in: ['pending', 'confirmed'] } };
  if (excludeBookingId) match._id = { $ne: excludeBookingId };
  const [r] = await Booking.aggregate([{ $match: match }, { $group: { _id: null, seats: { $sum: '$travellers' } } }]);
  return r ? r.seats : 0;
}
