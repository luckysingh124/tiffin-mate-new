import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { fulfil } from '@/lib/payments/fulfil';
import { Kitchen, Payment } from '@/models';
const body = z.object({
  paymentId: z.string(),
  decision: z.enum(['accept', 'reject']),
  reason: z.string().trim().max(120).optional(),
});
// The vendor who owns the kitchen (or an admin) accepts or rejects a manual UPI payment after checking their bank app.
export const POST = route(['vendor', 'admin'], async ({ req, session }) => {
  const { paymentId, decision, reason } = body.parse(await req.json());
  const payment = isValidObjectId(paymentId) ? await Payment.findById(paymentId) : null;
  if (!payment || payment.provider !== 'manual') throw new HttpError(404, 'Payment not found');
  if (session.user.role !== 'admin') {
    const mine = await Kitchen.exists({ _id: payment.kitchenId, vendorId: session.user.id });
    if (!mine) throw new HttpError(404, 'Payment not found');
  }
  if (payment.status !== 'pending_review') throw new HttpError(409, 'This payment is not waiting for approval');
  const reviewed = { reviewedBy: session.user.id, reviewedAt: new Date() };
  if (decision === 'reject') {
    await Payment.updateOne(
      { _id: payment._id, status: 'pending_review' },
      { status: 'failed', failureReason: reason || 'The vendor could not find this payment', ...reviewed },
    );
    return { ok: true, status: 'failed' };
  }
  const { applied } = await fulfil(payment._id, { providerPaymentId: `utr_${payment.utr}`, method: 'upi' });
  if (!applied) throw new HttpError(409, 'This payment was already handled');
  await Payment.updateOne({ _id: payment._id }, reviewed);
  return { ok: true, status: 'paid' };
});
