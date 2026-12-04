import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { Payment, Subscription } from '@/models';
const body = z.object({ action: z.literal('refund') });
// Marks the payment refunded (the money moves in the gateway dashboard) and stops the subscription it paid for.
export const POST = route(['admin'], async ({ req, params }) => {
  if (!isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  body.parse(await req.json());
  // The status filter makes this atomic: two clicks can't both refund.
  const payment = await Payment.findOneAndUpdate({ _id: params.id, status: 'paid' }, { status: 'refunded' }, { returnDocument: 'after' });
  if (!payment) throw new HttpError(409, 'Only paid payments can be refunded');
  // Paused counts as live too: otherwise the student could resume a refunded month.
  await Subscription.updateOne(
    { _id: payment.subscriptionId, status: { $in: ['pending_payment', 'active', 'paused'] } },
    { status: 'cancelled' },
  );
  return { ok: true };
});
