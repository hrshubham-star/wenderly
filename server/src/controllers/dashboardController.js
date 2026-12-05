import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import Trip from '../models/Trip.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toDay } from '../utils/availability.js';

const statusCounts = async (match) => {
  const rows = await Booking.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  return rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});
};

const revenue = async (match) => {
  const [r] = await Booking.aggregate([
    { $match: { ...match, paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  return r ? r.total : 0;
};

const recent = (filter) =>
  Booking.find(filter).populate('package', 'title').populate('user', 'name').sort('-createdAt').limit(5);

// GET /api/dashboard – returns a different summary per role
export const getDashboard = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;

  if (role === 'traveller') {
    const today = toDay(new Date());
    const [trips, upcoming, byStatus, saved] = await Promise.all([
      Trip.countDocuments({ user: _id }),
      Booking.find({ user: _id, status: { $in: ['pending', 'confirmed'] }, travelDate: { $gte: today } })
        .populate('package', 'title images').sort('travelDate').limit(5),
      statusCounts({ user: _id }),
      User.findById(_id).select('savedDestinations'),
    ]);
    return res.json({ success: true, role, stats: { trips, saved: saved.savedDestinations.length, byStatus }, upcoming });
  }

  if (role === 'provider') {
    const [packages, activePackages, byStatus, earned, latest] = await Promise.all([
      Package.countDocuments({ provider: _id }),
      Package.countDocuments({ provider: _id, status: 'active' }),
      statusCounts({ provider: _id }),
      revenue({ provider: _id }),
      recent({ provider: _id }),
    ]);
    return res.json({ success: true, role, stats: { packages, activePackages, byStatus, revenue: earned }, recent: latest });
  }

  // admin
  const [users, roles, destinations, packages, reviews, byStatus, total, latest, topPackages] = await Promise.all([
    User.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Destination.countDocuments(),
    Package.countDocuments(),
    Review.countDocuments(),
    statusCounts({}),
    revenue({}),
    recent({}),
    Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: '$package', bookings: { $sum: 1 }, revenue: { $sum: '$total' } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'packages', localField: '_id', foreignField: '_id', as: 'package' } },
      { $unwind: '$package' },
      { $project: { bookings: 1, revenue: 1, title: '$package.title' } },
    ]),
  ]);
  res.json({
    success: true,
    role,
    stats: {
      users,
      roles: roles.reduce((a, r) => ({ ...a, [r._id]: r.count }), {}),
      destinations, packages, reviews, byStatus, revenue: total,
    },
    recent: latest,
    topPackages,
  });
});
