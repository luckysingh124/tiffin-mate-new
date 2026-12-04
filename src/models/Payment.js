import mongoose, { Schema } from 'mongoose';
const paymentSchema = new Schema(
  {
    subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription', required: true, index: true },
    studentId: { type: String, required: true, index: true },
    kitchenId: { type: Schema.Types.ObjectId, ref: 'Kitchen', required: true, index: true },
    purpose: { type: String, enum: ['new', 'renewal'], default: 'new' },
    amount: { type: Number, required: true }, // paise
    commission: { type: Number, required: true }, // paise, snapshotted when the order is created
    vendorPayout: { type: Number, required: true },
    provider: { type: String, enum: ['mock', 'razorpay', 'manual'], required: true },
    providerOrderId: { type: String, required: true, unique: true },
    providerPaymentId: { type: String, sparse: true, unique: true }, // unique: a replayed webhook can't double-credit
    method: String, // upi, card, netbanking…
    status: { type: String, enum: ['created', 'pending_review', 'paid', 'failed', 'refunded'], default: 'created', index: true },
    paidAt: Date,
    failureReason: String,
    // Manual UPI only: the 12-digit bank reference the student typed in, and who approved or rejected it.
    utr: { type: String, index: true },
    submittedAt: Date,
    reviewedBy: String,
    reviewedAt: Date,
  },
  { timestamps: true },
);
export const Payment = mongoose.models.Payment ?? mongoose.model('Payment', paymentSchema);
