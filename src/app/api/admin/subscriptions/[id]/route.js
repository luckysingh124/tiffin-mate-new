import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { Subscription } from '@/models';
const body = z.object({ action: z.literal('cancel') });
export const POST = route(['admin'], async ({ req, params }) => {
  if (!isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  body.parse(await req.json());
  const res = await Subscription.updateOne(
    { _id: params.id, status: { $in: ['pending_payment', 'active', 'paused'] } },
    { status: 'cancelled' },
  );
  if (!res?.modifiedCount) throw new HttpError(409, 'Only pending, active or paused subscriptions can be cancelled');
  return { ok: true };
});
