import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Trip title is required'], trim: true, maxlength: 100 },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
    travellers: { type: Number, default: 1, min: 1, max: 50 },
    budget: { type: Number, min: 0 },
    notes: { type: String, maxlength: 1000 },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  },
  { timestamps: true }
);

tripSchema.pre('validate', function () {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be on or after start date');
  }
});

tripSchema.virtual('days').get(function () {
  if (!this.startDate || !this.endDate) return 0;
  return Math.round((this.endDate - this.startDate) / 86400000) + 1;
});
tripSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Trip', tripSchema);
