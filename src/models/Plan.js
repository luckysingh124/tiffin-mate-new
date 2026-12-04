import mongoose, { Schema } from 'mongoose';
const planSchema = new Schema(
  {
    kitchenId: { type: Schema.Types.ObjectId, ref: 'Kitchen', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: String,
    meals: { type: [String], enum: ['lunch', 'dinner'], required: true }, // which meals are delivered daily
    diet: { type: String, enum: ['veg', 'nonveg'], default: 'veg' },
    pricePerMonth: { type: Number, required: true, min: 0 }, // paise for a 30-day cycle
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const Plan = mongoose.models.Plan ?? mongoose.model('Plan', planSchema);
