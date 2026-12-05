import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    dayNumber: { type: Number, required: [true, 'Day number is required'], min: 1 },
    title: { type: String, required: [true, 'Activity title is required'], trim: true, maxlength: 100 },
    location: { type: String, trim: true, maxlength: 100 },
    time: { type: String, trim: true, match: [/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'] },
    notes: { type: String, maxlength: 500 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('ItineraryItem', itineraryItemSchema);
