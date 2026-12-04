// Payment gateway behind one interface; PAYMENT_PROVIDER=mock|razorpay picks it. The mock signs exactly like Razorpay,
// so verify, webhook and fulfil code paths are identical in both modes. Amounts are integer paise.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { validatePaymentVerification, validateWebhookSignature } from 'razorpay/dist/utils/razorpay-utils';
export const hmac = (message, secret) => createHmac('sha256', secret).update(message).digest('hex');
/** Constant-time compare; a length mismatch is just false, never a throw. */
export function safeEqual(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
const env = (key) => {
  const v = process.env[key];
  if (!v) throw new Error(`${key} is not set`);
  return v;
};
export const randomId = (prefix) => `${prefix}_${randomBytes(9).toString('base64url')}`;
/** Razorpay's checkout signature: HMAC-SHA256 of "order_id|payment_id". */
export const paymentSignature = (orderId, paymentId, secret) => hmac(`${orderId}|${paymentId}`, secret);
function parseEvent(rawBody) {
  const body = JSON.parse(rawBody);
  const p = body.payload?.payment?.entity;
  if (!body.event || !p) throw new Error('Not a payment event');
  return {
    type: body.event,
    orderId: String(p.order_id ?? ''),
    paymentId: String(p.id ?? ''),
    amount: Number(p.amount),
    method: p.method ? String(p.method) : undefined,
    error: p.error_description ? String(p.error_description) : undefined,
  };
}
export const mockProvider = {
  name: 'mock',
  async createOrder() {
    return { providerOrderId: randomId('order_mock') };
  },
  verifyPayment({ orderId, paymentId, signature }) {
    return safeEqual(paymentSignature(orderId, paymentId, env('MOCK_PAYMENT_SECRET')), signature);
  },
  verifyWebhook(rawBody, signatureHeader) {
    if (!signatureHeader || !safeEqual(hmac(rawBody, env('MOCK_PAYMENT_SECRET')), signatureHeader))
      throw new Error('Bad webhook signature');
    return parseEvent(rawBody);
  },
};
// Manual UPI: the student pays the vendor's QR directly and submits the UTR; a person approves it, so there is nothing to sign.
export const manualProvider = {
  name: 'manual',
  async createOrder() {
    return { providerOrderId: randomId('order_manual') };
  },
  verifyPayment() {
    return false;
  },
  verifyWebhook() {
    throw new Error('Manual payments have no webhook');
  },
};
let rzp;
export const razorpayProvider = {
  name: 'razorpay',
  async createOrder({ amount, receipt, notes }) {
    rzp ??= new Razorpay({ key_id: env('RAZORPAY_KEY_ID'), key_secret: env('RAZORPAY_KEY_SECRET') });
    const order = await rzp.orders.create({ amount, currency: 'INR', receipt, notes });
    return { providerOrderId: order.id };
  },
  verifyPayment({ orderId, paymentId, signature }) {
    try {
      return validatePaymentVerification({ order_id: orderId, payment_id: paymentId }, signature, env('RAZORPAY_KEY_SECRET'));
    } catch {
      return false; // the SDK throws on missing params
    }
  },
  verifyWebhook(rawBody, signatureHeader) {
    let ok = false;
    try {
      ok = validateWebhookSignature(rawBody, signatureHeader ?? '', env('RAZORPAY_WEBHOOK_SECRET'));
    } catch {}
    if (!ok) throw new Error('Bad webhook signature');
    return parseEvent(rawBody);
  },
};
export const providerName = () => {
  const v = process.env.PAYMENT_PROVIDER;
  return v === 'razorpay' || v === 'manual' ? v : 'mock';
};
export const getProvider = () => ({ razorpay: razorpayProvider, manual: manualProvider, mock: mockProvider })[providerName()];
