import Trip from '../models/Trip.js';
import ItineraryItem from '../models/ItineraryItem.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { pick, requireFields } from '../utils/helpers.js';

const TRIP_FIELDS = ['title', 'destination', 'startDate', 'endDate', 'travellers', 'budget', 'notes'];
const ITEM_FIELDS = ['dayNumber', 'title', 'location', 'time', 'notes'];

// Loads a trip and makes sure it belongs to the logged-in user.
async function getOwnTrip(id, user) {
  const trip = await Trip.findById(id).populate('destination', 'name country slug images');
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (!trip.user.equals(user._id)) throw new ApiError(403, 'This trip does not belong to you');
  return trip;
}

const assertDayInTrip = (trip, day) => {
  const n = Number(day);
  if (!Number.isInteger(n) || n < 1 || n > trip.days) throw new ApiError(400, `Day must be between 1 and ${trip.days}`);
};

// GET /api/trips
export const listTrips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ user: req.user._id }).populate('destination', 'name country images').sort('startDate');
  res.json({ success: true, trips });
});

// POST /api/trips
export const createTrip = asyncHandler(async (req, res) => {
  requireFields(req.body, ['title', 'startDate', 'endDate']);
  const data = pick(req.body, TRIP_FIELDS);
  if (!data.destination) delete data.destination;
  const trip = await Trip.create({ ...data, user: req.user._id });
  res.status(201).json({ success: true, trip });
});

// GET /api/trips/:id – trip with itinerary grouped by day
export const getTrip = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  await trip.populate({ path: 'booking', select: 'bookingRef status package', populate: { path: 'package', select: 'title' } });
  const items = await ItineraryItem.find({ trip: trip._id }).sort({ dayNumber: 1, order: 1, time: 1 });
  res.json({ success: true, trip, items });
});

// PUT /api/trips/:id
export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  const data = pick(req.body, TRIP_FIELDS);
  if (data.destination === '') data.destination = undefined;
  Object.assign(trip, data);
  await trip.save();
  // Remove activities that now fall outside the (possibly shortened) trip.
  await ItineraryItem.deleteMany({ trip: trip._id, dayNumber: { $gt: trip.days } });
  res.json({ success: true, trip });
});

// DELETE /api/trips/:id – also deletes its itinerary
export const deleteTrip = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  await ItineraryItem.deleteMany({ trip: trip._id });
  await trip.deleteOne();
  res.json({ success: true, message: 'Trip deleted' });
});

// POST /api/trips/:id/items
export const addItem = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  requireFields(req.body, ['dayNumber', 'title']);
  assertDayInTrip(trip, req.body.dayNumber);
  const last = await ItineraryItem.findOne({ trip: trip._id, dayNumber: req.body.dayNumber }).sort('-order');
  const item = await ItineraryItem.create({ ...pick(req.body, ITEM_FIELDS), trip: trip._id, order: last ? last.order + 1 : 0 });
  res.status(201).json({ success: true, item });
});

// PUT /api/trips/:id/items/:itemId
export const updateItem = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  const item = await ItineraryItem.findOne({ _id: req.params.itemId, trip: trip._id });
  if (!item) throw new ApiError(404, 'Activity not found');
  const data = pick(req.body, ITEM_FIELDS);
  if (data.dayNumber !== undefined) assertDayInTrip(trip, data.dayNumber);
  Object.assign(item, data);
  await item.save();
  res.json({ success: true, item });
});

// DELETE /api/trips/:id/items/:itemId
export const deleteItem = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  const item = await ItineraryItem.findOneAndDelete({ _id: req.params.itemId, trip: trip._id });
  if (!item) throw new ApiError(404, 'Activity not found');
  res.json({ success: true, message: 'Activity removed' });
});

// PUT /api/trips/:id/reorder  { dayNumber, orderedIds: [itemId, ...] }
export const reorderItems = asyncHandler(async (req, res) => {
  const trip = await getOwnTrip(req.params.id, req.user);
  const { dayNumber, orderedIds } = req.body;
  if (!Array.isArray(orderedIds)) throw new ApiError(400, 'orderedIds must be an array');
  assertDayInTrip(trip, dayNumber);
  await Promise.all(
    orderedIds.map((id, index) =>
      ItineraryItem.updateOne({ _id: id, trip: trip._id }, { order: index, dayNumber: Number(dayNumber) })
    )
  );
  const items = await ItineraryItem.find({ trip: trip._id }).sort({ dayNumber: 1, order: 1 });
  res.json({ success: true, items });
});
