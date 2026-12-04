import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { markFailed } from '@/lib/payments/fulfil';
import { isExpired } from '@/lib/payments/expiry';
import { paymentSignature, providerName, randomId } from '@/lib/payments/provider';
import { Payment } from '@/models';
const body = z.object({
  paymentId: z.string(),
  outcome: z.enum(['success', 'failure']),
  method: z.enum(['upi', 'card']).default('upi'),
  reason: z.string().max(120).optional(),
});
// Stands in for the gateway's servers in test mode: signs a success exactly like Razorpay would. Never available with real keys.
export const POST = route(['student'], async ({ req, session }) => {
  if (providerName() !== 'mock') throw new HttpError(404, 'Not found');
  const { paymentId, outcome, method, reason } = body.parse(await req.json());
  const payment = isValidObjectId(paymentId) ? await Payment.findById(paymentId) : null;
  if (!payment || payment.studentId !== session.user.id || payment.provider !== 'mock') throw new HttpError(404, 'Payment not found');
  if (payment.status === 'paid') throw new HttpError(409, 'Already paid');
  if (isExpired(payment)) throw new HttpError(410, 'This payment link expired. Start again');
  if (outcome === 'failure') {
    await markFailed(paymentId, reason ?? 'Payment declined by the bank (test mode)');
    return { failed: true };
  }
  const providerPaymentId = randomId('pay_mock');
  return {
    providerOrderId: payment.providerOrderId,
    providerPaymentId,
    signature: paymentSignature(payment.providerOrderId, providerPaymentId, process.env.MOCK_PAYMENT_SECRET),
    method,
  };
});
