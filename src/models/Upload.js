import mongoose, { Schema } from 'mongoose';

const uploadSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export const Upload = mongoose.models.Upload ?? mongoose.model('Upload', uploadSchema);
