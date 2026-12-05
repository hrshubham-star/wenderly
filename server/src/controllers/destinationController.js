import Destination, { DESTINATION_CATEGORIES } from '../models/Destination.js';
import Package from '../models/Package.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, escapeRegex, pick, slugify } from '../utils/helpers.js';
import mongoose from 'mongoose';

const FIELDS = ['name', 'country', 'state', 'description', 'category', 'bestSeason', 'images', 'highlights', 'isFeatured'];

// GET /api/destinations?search=&category=&featured=&page=&limit=
export const listDestinations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 9);
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { country: rx }, { state: rx }, { description: rx }];
  }
  const [destinations, total] = await Promise.all([
    Destination.find(filter).sort(req.query.sort === 'name' ? 'name' : '-createdAt').skip(skip).limit(limit),
    Destination.countDocuments(filter),
  ]);
  res.json({ success: true, destinations, page, pages: Math.ceil(total / limit) || 1, total, categories: DESTINATION_CATEGORIES });
});

// GET /api/destinations/:idOrSlug – details + active packages
export const getDestination = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const destination = await Destination.findOne(query);
  if (!destination) throw new ApiError(404, 'Destination not found');
  const packages = await Package.find({ destination: destination._id, status: 'active' })
    .populate('provider', 'name companyName')
    .sort('price');
  res.json({ success: true, destination, packages });
});

const uniqueSlug = async (name, excludeId) => {
  const base = slugify(name);
  let slug = base;
  let n = 1;
  while (await Destination.exists({ slug, _id: { $ne: excludeId } })) slug = `${base}-${++n}`;
  return slug;
};

// POST /api/destinations (admin)
export const createDestination = asyncHandler(async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (!data.name) throw new ApiError(400, 'Name is required');
  data.slug = await uniqueSlug(data.name);
  data.createdBy = req.user._id;
  const destination = await Destination.create(data);
  res.status(201).json({ success: true, destination });
});

// PUT /api/destinations/:id (admin)
export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) throw new ApiError(404, 'Destination not found');
  const data = pick(req.body, FIELDS);
  if (data.name && data.name !== destination.name) data.slug = await uniqueSlug(data.name, destination._id);
  Object.assign(destination, data);
  await destination.save();
  res.json({ success: true, destination });
});

// DELETE /api/destinations/:id (admin) – blocked while packages still use it
export const deleteDestination = asyncHandler(async (req, res) => {
  const count = await Package.countDocuments({ destination: req.params.id });
  if (count > 0) throw new ApiError(409, `Cannot delete: ${count} package(s) are linked to this destination`);
  const destination = await Destination.findByIdAndDelete(req.params.id);
  if (!destination) throw new ApiError(404, 'Destination not found');
  res.json({ success: true, message: 'Destination deleted' });
});
