import mongoose, { Schema } from 'mongoose';
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const menuDay = new Schema({ day: { type: String, enum: DAYS, required: true }, lunch: String, dinner: String }, { _id: false });
const kitchenSchema = new Schema(
  {
    vendorId: { type: String, required: true, index: true }, // better-auth user id
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    tagline: String,
    description: String,
    cuisines: [String], // e.g. "North Indian", "South Indian", "Bengali"
    diet: { type: String, enum: ['veg', 'nonveg', 'both'], default: 'veg' },
    area: { type: String, required: true, index: true }, // neighbourhood used for browse filters
    address: String,
    phone: String,
    upiId: String, // where payouts go
    coverImage: String,
    location: { lat: Number, lng: Number }, // where riders pick up; used for live tracking
    deliverySlots: { lunch: { type: String, default: '12:30–13:30' }, dinner: { type: String, default: '19:30–20:30' } },
    weeklyMenu: [menuDay],
    // Only approved kitchens are listed; admin moves pending → approved/rejected and can suspend.
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending', index: true },
    statusNote: String,
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const Kitchen = mongoose.models.Kitchen ?? mongoose.model('Kitchen', kitchenSchema);
