import mongoose from 'mongoose';
import Package, { PACKAGE_TYPES } from '../models/Package.js';
import Destination from '../models/Destination.js';
import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, escapeRegex, pick } from '../utils/helpers.js';
import { toDay, seatsBooked } from '../utils/availability.js';

const FIELDS = ['destination', 'title', 'type', 'description', 'durationDays', 'price', 'capacity',
  'inclusions', 'exclusions', 'images', 'availableFrom', 'availableTo', 'status'];

const SORTS = { price_asc: 'price', price_desc: '-price', rating: '-ratingAvg', newest: '-createdAt' };

// Only the provider who owns the package or an admin may manage it.
const assertCanManage = (pkg, user) => {
  if (user.role !== 'admin' && !pkg.provider.equals(user._id)) {
    throw new ApiError(403, 'You can only manage your own packages');
  }
};

// GET /api/packages – public catalogue (active packages only)
export const listPackages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 9);
  const filter = { status: 'active' };
  const { search, destination, type, minPrice, maxPrice, sort } = req.query;

  if (destination && mongoose.isValidObjectId(destination)) filter.destination = destination;
  if (type && PACKAGE_TYPES.includes(type)) filter.type = type;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const dests = await Destination.find({ $or: [{ name: rx }, { country: rx }] }).select('_id');
    filter.$or = [{ title: rx }, { description: rx }, { destination: { $in: dests.map((d) => d._id) } }];
  }

  const [packages, total] = await Promise.all([
    Package.find(filter)
      .populate('destination', 'name country slug')
      .populate('provider', 'name companyName')
      .sort(SORTS[sort] || '-createdAt')
      .skip(skip)
      .limit(limit),
    Package.countDocuments(filter),
  ]);
  res.json({ success: true, packages, page, pages: Math.ceil(total / limit) || 1, total, types: PACKAGE_TYPES });
});

// GET /api/packages/manage – provider sees own packages, admin sees all
export const managePackages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = req.user.role === 'admin' ? {} : { provider: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = new RegExp(escapeRegex(req.query.search), 'i');
  const [packages, total] = await Promise.all([
    Package.find(filter).populate('destination', 'name').populate('provider', 'name companyName')
      .sort('-createdAt').skip(skip).limit(limit),
    Package.countDocuments(filter),
  ]);
  res.json({ success: true, packages, page, pages: Math.ceil(total / limit) || 1, total });
});

// GET /api/packages/:id
export const getPackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id)
    .populate('destination', 'name country slug bestSeason images')
    .populate('provider', 'name companyName email phone');
  if (!pkg) throw new ApiError(404, 'Package not found');
  // Inactive packages are hidden from the public.
  if (pkg.status !== 'active') {
    const canSee = req.user && (req.user.role === 'admin' || pkg.provider._id.equals(req.user._id));
    if (!canSee) throw new ApiError(404, 'Package not found');
  }
  res.json({ success: true, package: pkg });
});

// GET /api/packages/:id/availability?date=YYYY-MM-DD
export const getAvailability = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw new ApiError(404, 'Package not found');
  const day = toDay(req.query.date);
  if (!day) throw new ApiError(400, 'A valid date is required');
  const inWindow = day >= toDay(pkg.availableFrom) && day <= toDay(pkg.availableTo);
  const booked = await seatsBooked(pkg._id, day);
  res.json({ success: true, date: day, available: inWindow ? Math.max(pkg.capacity - booked, 0) : 0, capacity: pkg.capacity, inWindow });
});

// POST /api/packages (provider/admin)
export const createPackage = asyncHandler(async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (!data.destination || !mongoose.isValidObjectId(data.destination) || !(await Destination.exists({ _id: data.destination }))) {
    throw new ApiError(400, 'Please choose a valid destination');
  }
  data.provider = req.user._id;
  const pkg = await Package.create(data);
  res.status(201).json({ success: true, package: pkg });
});

// PUT /api/packages/:id (owner/admin)
export const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw new ApiError(404, 'Package not found');
  assertCanManage(pkg, req.user);
  const data = pick(req.body, FIELDS);
  if (data.destination && !(await Destination.exists({ _id: data.destination }))) throw new ApiError(400, 'Invalid destination');
  Object.assign(pkg, data);
  await pkg.save();
  res.json({ success: true, package: pkg });
});

// DELETE /api/packages/:id (owner/admin) – blocked while open bookings exist
export const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw new ApiError(404, 'Package not found');
  assertCanManage(pkg, req.user);
  const open = await Booking.countDocuments({ package: pkg._id, status: { $in: ['pending', 'confirmed'] } });
  if (open > 0) throw new ApiError(409, `Cannot delete: ${open} open booking(s). Deactivate the package instead.`);
  await pkg.deleteOne();
  res.json({ success: true, message: 'Package deleted' });
});
