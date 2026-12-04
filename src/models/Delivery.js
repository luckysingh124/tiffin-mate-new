import mongoose, { Schema } from 'mongoose';
// One row per subscription, date and meal, created when the vendor starts the day's run.
const deliverySchema = new Schema(
  {
    subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription', required: true },
    kitchenId: { type: Schema.Types.ObjectId, ref: 'Kitchen', required: true, index: true },
    studentId: { type: String, required: true, index: true },
    date: { type: String, required: true }, // ISO yyyy-mm-dd
    meal: { type: String, enum: ['lunch', 'dinner'], required: true },
    status: { type: String, enum: ['preparing', 'out_for_delivery', 'delivered', 'missed'], default: 'preparing' },
    // Live tracking. The rider page /rider/[trackToken] is authorised by the token alone.
    rider: { name: String, phone: String },
    trackToken: { type: String, unique: true, sparse: true },
    outAt: Date,
    deliveredAt: Date,
    liveLocation: { lat: Number, lng: Number, at: Date },
    // true until a rider shares real GPS; the map then interpolates kitchen → drop instead.
    simulated: { type: Boolean, default: true },
  },
  { timestamps: true },
);
deliverySchema.index({ subscriptionId: 1, date: 1, meal: 1 }, { unique: true });
export const Delivery = mongoose.models.Delivery ?? mongoose.model('Delivery', deliverySchema);
