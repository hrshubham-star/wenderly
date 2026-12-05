import mongoose from 'mongoose';

export const PACKAGE_TYPES = ['Tour', 'Hotel', 'Activity'];

const packageSchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: [true, 'Destination is required'] },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
    type: { type: String, enum: PACKAGE_TYPES, default: 'Tour' },
    description: { type: String, required: [true, 'Description is required'], minlength: 20 },
    durationDays: { type: Number, required: true, min: [1, 'Duration must be at least 1 day'], max: 60 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be positive'] }, // per traveller
    capacity: { type: Number, required: true, min: [1, 'Capacity must be at least 1'] }, // seats per departure date
    inclusions: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],
    images: {
      type: [String],
      validate: { validator: (v) => v.length > 0, message: 'At least one image URL is required' },
    },
    availableFrom: { type: Date, required: true },
    availableTo: { type: Date, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

packageSchema.pre('validate', function () {
  if (this.availableFrom && this.availableTo && this.availableTo < this.availableFrom) {
    this.invalidate('availableTo', 'Available-to date must be after available-from date');
  }
});

export default mongoose.model('Package', packageSchema);
