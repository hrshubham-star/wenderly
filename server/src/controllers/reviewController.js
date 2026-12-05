import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import notify from '../utils/notify.js';
import { getPagination, requireFields } from '../utils/helpers.js';

// GET /api/reviews/package/:packageId – public
export const packageReviews = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.packageId)) throw new ApiError(400, 'Invalid package id');
  const reviews = await Review.find({ package: req.params.packageId }).populate('user', 'name avatar').sort('-createdAt');
  res.json({ success: true, reviews });
});

// GET /api/reviews/mine – traveller
export const myReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id }).populate('package', 'title').sort('-createdAt');
  res.json({ success: true, reviews });
});

// GET /api/reviews – admin: all reviews
export const allReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const [reviews, total] = await Promise.all([
    Review.find().populate('user', 'name email').populate('package', 'title').sort('-createdAt').skip(skip).limit(limit),
    Review.countDocuments(),
  ]);
  res.json({ success: true, reviews, page, pages: Math.ceil(total / limit) || 1, total });
});

// POST /api/reviews – only for the traveller's own COMPLETED booking, once
export const createReview = asyncHandler(async (req, res) => {
  requireFields(req.body, ['bookingId', 'rating', 'comment']);
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, 'Rating must be 1 to 5');

  const booking = await Booking.findById(req.body.bookingId).populate('package', 'title');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!booking.user.equals(req.user._id)) throw new ApiError(403, 'You can only review your own bookings');
  if (booking.status !== 'completed') throw new ApiError(400, 'You can review a trip only after it is completed');
  if (booking.reviewed) throw new ApiError(409, 'You have already reviewed this booking');

  const review = await Review.create({
    user: req.user._id,
    package: booking.package._id,
    booking: booking._id,
    rating,
    comment: req.body.comment,
  });
  booking.reviewed = true;
  await booking.save();
  await Review.updatePackageRating(booking.package._id);
  await notify(booking.provider, `New ${rating}★ review on "${booking.package.title}"`, `/packages/${booking.package._id}`);
  res.status(201).json({ success: true, review });
});

// DELETE /api/reviews/:id – author or admin
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (req.user.role !== 'admin' && !review.user.equals(req.user._id)) throw new ApiError(403, 'Not allowed');
  await review.deleteOne();
  await Booking.updateOne({ _id: review.booking }, { reviewed: false });
  await Review.updatePackageRating(review.package);
  res.json({ success: true, message: 'Review deleted' });
});
