import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { refreshKitchenRating } from '@/lib/ratings';
import { Payment, Review } from '@/models';
const body = z.object({
  kitchenId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid kitchen'),
  rating: z.number().int().min(1, 'Pick a rating').max(5),
  comment: z.string().trim().max(1000).optional(),
});
/** Create or edit the student's one review of a kitchen they have paid for at least once. */
export const PUT = route(['student'], async ({ req, session }) => {
  const { kitchenId, rating, comment } = body.parse(await req.json());
  const subscribed = await Payment.exists({ studentId: session.user.id, kitchenId, status: 'paid' });
  if (!subscribed) throw new HttpError(403, 'You can only review kitchens you have subscribed to');
  const review = await Review.findOneAndUpdate(
    { kitchenId, studentId: session.user.id },
    { $set: { rating, comment: comment ?? '', studentName: session.user.name } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  ).lean();
  await refreshKitchenRating(kitchenId);
  return { review };
});
