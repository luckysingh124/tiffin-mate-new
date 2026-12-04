import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
export const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/tiffinmate';
// Next.js dev reloads modules on every edit; caching on globalThis keeps one pool instead of leaking a new one per reload.
const cache = globalThis;
/** Mongoose connection for app models. Await it at the top of every server handler that touches a model. */
export function connectDB() {
  cache.mongoose ??= mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).catch((err) => {
    cache.mongoose = null;
    throw err;
  });
  return cache.mongoose;
}
/** Native client for better-auth's adapter (it manages the user, session and account collections itself). */
export const mongoClient = (cache.mongoClient ??= new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 }));
