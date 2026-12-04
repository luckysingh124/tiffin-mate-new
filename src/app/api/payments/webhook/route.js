import { NextResponse } from 'next/server';
import { route } from '@/lib/api';
import { fulfil, markFailed } from '@/lib/payments/fulfil';
import { getProvider } from '@/lib/payments/provider';
import { Payment } from '@/models';
// Gateway → us. Signed over the raw body (header x-razorpay-signature, for the mock too); safe to deliver any number of times.
export const POST = route('public', async ({ req }) => {
  const raw = await req.text();
  let event;
  try {
    event = getProvider().verifyWebhook(raw, req.headers.get('x-razorpay-signature'));
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  const payment = await Payment.findOne({ providerOrderId: event.orderId });
  // Unknown orders and other events get a 200 so the gateway stops retrying.
  if (!payment) return { ok: true, ignored: 'unknown order' };
  if (event.type === 'payment.captured') {
    if (event.amount !== payment.amount) {
      console.error(`Webhook amount ${event.amount} ≠ order amount ${payment.amount} for ${payment._id}`);
      await markFailed(String(payment._id), 'Captured amount did not match the order');
      return { ok: true, ignored: 'amount mismatch' };
    }
    const { applied } = await fulfil(String(payment._id), { providerPaymentId: event.paymentId, method: event.method });
    return { ok: true, applied };
  }
  if (event.type === 'payment.failed') {
    await markFailed(String(payment._id), event.error ?? 'Payment failed');
    return { ok: true };
  }
  return { ok: true, ignored: event.type };
});
