import mongoose from 'mongoose';

export const DESTINATION_CATEGORIES = ['Beach', 'Mountains', 'Heritage', 'City', 'Adventure', 'Wildlife', 'Spiritual'];

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    slug: { type: String, unique: true, lowercase: true },
    country: { type: String, required: [true, 'Country is required'], trim: true },
    state: { type: String, trim: true },
    description: { type: String, required: [true, 'Description is required'], minlength: 20 },
    category: { type: String, enum: { values: DESTINATION_CATEGORIES, message: 'Invalid category' }, required: true },
    bestSeason: { type: String, required: [true, 'Best time to visit is required'], trim: true },
    images: {
      type: [String],
      validate: { validator: (v) => v.length > 0, message: 'At least one image URL is required' },
    },
    highlights: [{ type: String, trim: true }],
    isFeatured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', description: 'text', country: 'text' });

export default mongoose.model('Destination', destinationSchema);
