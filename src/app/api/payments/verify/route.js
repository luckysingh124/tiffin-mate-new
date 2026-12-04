import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { isExpired } from '@/lib/payments/expiry';
import { fulfil } from '@/lib/payments/fulfil';
import { getProvider } from '@/lib/payments/provider';
import { Payment } from '@/models';
const body = z.object({
  paymentId: z.string(),
  providerOrderId: z.string(),
  providerPaymentId: z.string().min(1),
  signature: z.string().min(1),
  method: z.string().max(20).optional(),
});
// The browser's half of confirmation. The signature is checked against the order id we stored, never the client's amount.
export const POST = route(['student'], async ({ req, session }) => {
  const { paymentId, providerOrderId, providerPaymentId, signature, method } = body.parse(await req.json());
  const payment = isValidObjectId(paymentId) ? await Payment.findById(paymentId) : null;
  if (!payment || payment.studentId !== session.user.id) throw new HttpError(404, 'Payment not found');
  // The webhook still records a capture that lands late (money moved); this only stops the browser path.
  if (isExpired(payment)) throw new HttpError(410, 'This payment link expired. Start again');
  const provider = getProvider();
  if (
    payment.provider !== provider.name ||
    payment.providerOrderId !== providerOrderId ||
    !provider.verifyPayment({ orderId: payment.providerOrderId, paymentId: providerPaymentId, signature })
  ) {
    throw new HttpError(400, 'Payment signature did not match');
  }
  await fulfil(paymentId, { providerPaymentId, method });
  // A replay lands here too; it's harmless, so answer the same way.
  return { redirect: `/student/subscriptions/${payment.subscriptionId}?paid=1` };
});
