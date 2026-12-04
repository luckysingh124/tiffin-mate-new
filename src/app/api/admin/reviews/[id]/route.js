import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { refreshKitchenRating } from '@/lib/ratings';
import { Review } from '@/models';
const body = z.object({ action: z.enum(['hide', 'unhide']) });
export const POST = route(['admin'], async ({ req, params }) => {
  if (!isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  const { action } = body.parse(await req.json());
  const review = await Review.findByIdAndUpdate(params.id, { hidden: action === 'hide' }, { returnDocument: 'after' });
  if (!review) throw new HttpError(404, 'Review not found');
  await refreshKitchenRating(review.kitchenId);
  return { ok: true };
});
