import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { Review } from '@/models';
import { kitchenOf, oid } from '@/app/vendor/_lib';
// Save (or clear, with an empty string) the kitchen's public reply to a review.
export const PATCH = route(['vendor'], async ({ req, params, session }) => {
  const { reply } = z.object({ reply: z.string().trim().max(600) }).parse(await req.json());
  const kitchen = await kitchenOf(session);
  const review = await Review.findOneAndUpdate(
    { _id: oid(params.id), kitchenId: kitchen._id, hidden: false },
    { vendorReply: reply || undefined },
  );
  if (!review) throw new HttpError(404, 'Review not found');
  return { ok: true };
});
