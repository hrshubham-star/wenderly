import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    rating: { type: Number, required: [true, 'Rating is required'], min: 1, max: 5 },
    comment: { type: String, required: [true, 'Comment is required'], trim: true, minlength: 5, maxlength: 1000 },
  },
  { timestamps: true }
);

// Recalculate the package's average rating after a review is added or removed.
reviewSchema.statics.updatePackageRating = async function (packageId) {
  const [stats] = await this.aggregate([
    { $match: { package: packageId } },
    { $group: { _id: '$package', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await mongoose.model('Package').findByIdAndUpdate(packageId, {
    ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0,
    ratingCount: stats ? stats.count : 0,
  });
};

export default mongoose.model('Review', reviewSchema);
