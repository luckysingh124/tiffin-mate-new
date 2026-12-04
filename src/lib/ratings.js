import mongoose from 'mongoose';
import { Kitchen, Review } from '@/models';
/** Recomputes the denormalised rating on a kitchen. Call after any review create, edit, hide or unhide. */
export async function refreshKitchenRating(kitchenId) {
  const id = new mongoose.Types.ObjectId(String(kitchenId));
  const [agg] = await Review.aggregate([
    { $match: { kitchenId: id, hidden: false } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Kitchen.updateOne({ _id: id }, { ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0, ratingCount: agg?.n ?? 0 });
}
