import mongoose from 'mongoose';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'];

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    travelDate: { type: Date, required: [true, 'Travel date is required'] },
    travellers: { type: Number, required: true, min: [1, 'At least 1 traveller'], max: 20 },
    contactName: { type: String, required: [true, 'Contact name is required'], trim: true },
    contactPhone: { type: String, required: [true, 'Contact phone is required'], match: [/^[0-9+\-\s]{7,15}$/, 'Invalid phone number'] },
    specialRequests: { type: String, maxlength: 500 },
    unitPrice: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
    paymentRef: { type: String }, // mock transaction id – no card data is ever stored
    paidAt: Date,
    statusNote: { type: String, maxlength: 300 },
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Generate a human-friendly booking reference like WND-7K3F9Q
bookingSchema.pre('save', function () {
  if (!this.bookingRef) {
    this.bookingRef = 'WND-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }
});

export default mongoose.model('Booking', bookingSchema);
