import mongoose, { Schema } from 'mongoose';
const reviewSchema = new Schema(
  {
    kitchenId: { type: Schema.Types.ObjectId, ref: 'Kitchen', required: true, index: true },
    studentId: { type: String, required: true },
    studentName: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 1000 },
    vendorReply: String,
    hidden: { type: Boolean, default: false }, // admin moderation; hidden reviews don't count toward the rating
  },
  { timestamps: true },
);
reviewSchema.index({ kitchenId: 1, studentId: 1 }, { unique: true }); // one review per student per kitchen, editable
export const Review = mongoose.models.Review ?? mongoose.model('Review', reviewSchema);
