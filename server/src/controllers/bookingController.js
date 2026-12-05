import crypto from 'crypto';
import mongoose from 'mongoose';
import Booking, { BOOKING_STATUSES } from '../models/Booking.js';
import Package from '../models/Package.js';
import Trip from '../models/Trip.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import notify from '../utils/notify.js';
import { getPagination, requireFields } from '../utils/helpers.js';
import { toDay, seatsBooked } from '../utils/availability.js';

const populateBooking = (q) =>
  q.populate({ path: 'package', select: 'title images price durationDays destination', populate: { path: 'destination', select: 'name country' } })
    .populate('user', 'name email phone')
    .populate('provider', 'name companyName email phone');

// Traveller who booked, the package's provider, or an admin may view a booking.
const canView = (booking, user) =>
  user.role === 'admin' || booking.user._id.equals(user._id) || booking.provider._id.equals(user._id);

// POST /api/bookings – traveller submits a booking request
export const createBooking = asyncHandler(async (req, res) => {
  requireFields(req.body, ['packageId', 'travelDate', 'travellers', 'contactName', 'contactPhone']);
  const { packageId, travelDate, contactName, contactPhone, specialRequests, tripId } = req.body;
  const travellers = Number(req.body.travellers);
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > 20) throw new ApiError(400, 'Travellers must be between 1 and 20');
  if (!mongoose.isValidObjectId(packageId)) throw new ApiError(400, 'Invalid package');

  const pkg = await Package.findById(packageId);
  if (!pkg || pkg.status !== 'active') throw new ApiError(404, 'This package is not available for booking');

  const day = toDay(travelDate);
  if (!day) throw new ApiError(400, 'Invalid travel date');
  if (day < toDay(new Date())) throw new ApiError(400, 'Travel date cannot be in the past');
  if (day < toDay(pkg.availableFrom) || day > toDay(pkg.availableTo)) {
    throw new ApiError(400, 'Selected date is outside the package availability window');
  }

  // Prevent duplicate open booking for the same package and date.
  const duplicate = await Booking.exists({ user: req.user._id, package: pkg._id, travelDate: day, status: { $in: ['pending', 'confirmed'] } });
  if (duplicate) throw new ApiError(409, 'You already have an open booking for this package on this date');

  const booked = await seatsBooked(pkg._id, day);
  const left = pkg.capacity - booked;
  if (travellers > left) throw new ApiError(409, left > 0 ? `Only ${left} seat(s) left on this date` : 'This date is fully booked');

  const booking = await Booking.create({
    user: req.user._id,
    package: pkg._id,
    provider: pkg.provider,
    travelDate: day,
    travellers,
    contactName,
    contactPhone,
    specialRequests,
    unitPrice: pkg.price,
    total: pkg.price * travellers,
  });

  // Optionally link to one of the traveller's own trips.
  if (tripId && mongoose.isValidObjectId(tripId)) {
    await Trip.updateOne({ _id: tripId, user: req.user._id }, { booking: booking._id });
  }

  await notify(pkg.provider, `New booking request ${booking.bookingRef} for "${pkg.title}"`, `/bookings/${booking._id}`);
  res.status(201).json({ success: true, booking });
});

// POST /api/bookings/:id/pay – MOCK payment (no real card data is accepted or stored)
export const payBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('package', 'title');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!booking.user.equals(req.user._id)) throw new ApiError(403, 'You can only pay for your own bookings');
  if (booking.paymentStatus === 'paid') throw new ApiError(409, 'This booking is already paid');
  if (!['pending', 'confirmed'].includes(booking.status)) throw new ApiError(400, `Cannot pay for a ${booking.status} booking`);

  const method = ['card', 'upi', 'netbanking'].includes(req.body.method) ? req.body.method : 'card';
  // Lets the demo show a failed payment: send { simulate: "fail" }
  if (req.body.simulate === 'fail') {
    return res.status(402).json({ success: false, message: 'Test payment declined (simulated failure). No money was charged.' });
  }

  booking.paymentStatus = 'paid';
  booking.paymentRef = `TEST-${method.toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  booking.paidAt = new Date();
  await booking.save();

  await notify(booking.provider, `Payment received for booking ${booking.bookingRef}`, `/bookings/${booking._id}`);
  res.json({ success: true, booking });
});

// GET /api/bookings/mine – traveller's bookings
export const myBookings = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  const bookings = await populateBooking(Booking.find(filter)).sort('-createdAt');
  res.json({ success: true, bookings });
});

// GET /api/bookings/manage – provider: bookings of own packages; admin: all
export const manageBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = req.user.role === 'admin' ? {} : { provider: req.user._id };
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) filter.bookingRef = new RegExp(req.query.search.replace(/[^A-Za-z0-9-]/g, ''), 'i');
  const [bookings, total] = await Promise.all([
    populateBooking(Booking.find(filter)).sort('-createdAt').skip(skip).limit(limit),
    Booking.countDocuments(filter),
  ]);
  res.json({ success: true, bookings, page, pages: Math.ceil(total / limit) || 1, total });
});

// GET /api/bookings/:id
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await populateBooking(Booking.findById(req.params.id));
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!canView(booking, req.user)) throw new ApiError(403, 'You do not have access to this booking');
  res.json({ success: true, booking });
});

// PATCH /api/bookings/:id/cancel – traveller cancels own upcoming booking
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!booking.user.equals(req.user._id)) throw new ApiError(403, 'You can only cancel your own bookings');
  if (!['pending', 'confirmed'].includes(booking.status)) throw new ApiError(400, `A ${booking.status} booking cannot be cancelled`);
  if (booking.travelDate <= toDay(new Date())) throw new ApiError(400, 'Bookings can only be cancelled before the travel date');

  booking.status = 'cancelled';
  booking.statusNote = req.body.reason || 'Cancelled by traveller';
  if (booking.paymentStatus === 'paid') booking.paymentStatus = 'refunded';
  await booking.save();

  await notify(booking.provider, `Booking ${booking.bookingRef} was cancelled by the traveller`, `/bookings/${booking._id}`);
  res.json({ success: true, booking });
});

// Allowed status transitions for provider/admin
const TRANSITIONS = {
  pending: ['confirmed', 'rejected'],
  confirmed: ['completed', 'cancelled'],
};

// PATCH /api/bookings/:id/status – provider (own packages) or admin
export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (req.user.role !== 'admin' && !booking.provider.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage bookings for your own packages');
  }
  if (!(TRANSITIONS[booking.status] || []).includes(status)) {
    throw new ApiError(400, `Cannot change status from "${booking.status}" to "${status}"`);
  }
  if (['confirmed', 'completed'].includes(status) && booking.paymentStatus !== 'paid') {
    throw new ApiError(400, 'Booking must be paid before it can be confirmed or completed');
  }

  booking.status = status;
  booking.statusNote = note || '';
  if (['rejected', 'cancelled'].includes(status) && booking.paymentStatus === 'paid') booking.paymentStatus = 'refunded';
  await booking.save();

  const messages = {
    confirmed: `Your booking ${booking.bookingRef} has been confirmed! 🎉`,
    rejected: `Your booking ${booking.bookingRef} was rejected${note ? `: ${note}` : ''}`,
    completed: `Trip ${booking.bookingRef} marked completed – share a review!`,
    cancelled: `Your booking ${booking.bookingRef} was cancelled by the provider${note ? `: ${note}` : ''}`,
  };
  await notify(booking.user, messages[status], `/bookings/${booking._id}`);
  res.json({ success: true, booking });
});
