import User from '../models/User.js';
import Destination from '../models/Destination.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, escapeRegex, pick } from '../utils/helpers.js';

// PUT /api/users/me – update own profile (only whitelisted fields)
export const updateMe = asyncHandler(async (req, res) => {
  const updates = pick(req.body, ['name', 'phone', 'avatar', 'bio', 'companyName', 'preferences']);
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
});

// GET /api/users/me/saved – saved destinations
export const getSaved = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedDestinations');
  res.json({ success: true, destinations: user.savedDestinations });
});

// POST /api/users/me/saved/:destinationId – toggle save/unsave
export const toggleSaved = asyncHandler(async (req, res) => {
  const dest = await Destination.findById(req.params.destinationId);
  if (!dest) throw new ApiError(404, 'Destination not found');

  const user = await User.findById(req.user._id);
  const idx = user.savedDestinations.findIndex((d) => d.equals(dest._id));
  let saved;
  if (idx >= 0) {
    user.savedDestinations.splice(idx, 1);
    saved = false;
  } else {
    user.savedDestinations.push(dest._id);
    saved = true;
  }
  await user.save();
  res.json({ success: true, saved, savedDestinations: user.savedDestinations });
});

// ---------- Admin ----------

// GET /api/users?search=&role=&page=
export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, users, page, pages: Math.ceil(total / limit) || 1, total });
});

// PATCH /api/users/:id – admin changes role / activates / deactivates
export const adminUpdateUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role or status');
  const updates = pick(req.body, ['role', 'isActive']);
  if (updates.role && !['traveller', 'provider', 'admin'].includes(updates.role)) throw new ApiError(400, 'Invalid role');
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, user });
});

// DELETE /api/users/:id
export const adminDeleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot delete your own account');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, message: 'User deleted' });
});
