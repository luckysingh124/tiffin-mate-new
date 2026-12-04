import mongoose, { Schema } from 'mongoose';
export const CYCLE_DAYS = 30;
const subscriptionSchema = new Schema(
  {
    studentId: { type: String, required: true, index: true },
    kitchenId: { type: Schema.Types.ObjectId, ref: 'Kitchen', required: true, index: true },
    planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
    // Snapshot at purchase time so later plan edits never change what a student already paid for.
    plan: { name: String, meals: [String], diet: String, pricePerMonth: Number },
    // pending_payment until the gateway confirms; expired once endDate passes without renewal.
    status: {
      type: String,
      enum: ['pending_payment', 'active', 'paused', 'cancelled', 'expired'],
      default: 'pending_payment',
      index: true,
    },
    startDate: { type: String, required: true }, // ISO yyyy-mm-dd, delivery days are calendar dates
    endDate: { type: String, required: true },
    pausedAt: String,
    skips: [String], // ISO dates the student skipped; each one extends endDate by a day
    address: { type: String, required: true },
    dropLocation: { lat: Number, lng: Number, label: String }, // map pin for the address, used for live tracking
    phone: String,
    notes: String, // spice level, Jain, allergies
  },
  { timestamps: true },
);
export const Subscription = mongoose.models.Subscription ?? mongoose.model('Subscription', subscriptionSchema);
