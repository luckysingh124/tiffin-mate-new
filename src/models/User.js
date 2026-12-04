import mongoose, { Schema } from 'mongoose';
const userSchema = new Schema({}, { strict: false, collection: 'user' });
export const User = mongoose.models.User ?? mongoose.model('User', userSchema);
