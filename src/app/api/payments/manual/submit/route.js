import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { isExpired } from '@/lib/payments/expiry';
import { Payment } from '@/models';
const body = z.object({
  paymentId: z.string(),
  utr: z
    .string()
    .trim()
    .regex(/^\d{12}$/, 'Enter the 12-digit UTR / reference number from your UPI app'),
});
// Manual UPI: the student paid the vendor's QR and now hands in the bank reference (UTR). A person approves it from there.
export const POST = route(['student'], async ({ req, session }) => {
  const { paymentId, utr } = body.parse(await req.json());
  const payment = isValidObjectId(paymentId) ? await Payment.findById(paymentId) : null;
  if (!payment || payment.studentId !== session.user.id || payment.provider !== 'manual') throw new HttpError(404, 'Payment not found');
  if (payment.status === 'paid') throw new HttpError(409, 'Already paid');
  if (isExpired(payment)) throw new HttpError(410, 'This payment link expired. Start again');
  // One bank transaction can only back one payment.
  const reused = await Payment.exists({ utr, _id: { $ne: payment._id }, status: { $in: ['pending_review', 'paid'] } });
  if (reused) throw new HttpError(409, 'That reference number was already used for another payment');
  const res = await Payment.updateOne(
    { _id: payment._id, status: { $in: ['created', 'failed'] } },
    { status: 'pending_review', utr, method: 'upi', submittedAt: new Date(), $unset: { failureReason: 1 } },
  );
  if (!res.modifiedCount) throw new HttpError(409, 'This payment is already waiting for approval');
  return { ok: true };
});
