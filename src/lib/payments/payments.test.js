import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { hmac, mockProvider, paymentSignature, razorpayProvider, safeEqual } from './provider';
import { isExpired, PAYMENT_LINK_TTL_MS } from './expiry';
import { fulfil, markFailed } from './fulfil';
import { Payment, Subscription } from '../../models';
process.env.MOCK_PAYMENT_SECRET = 'test-secret';
const S = process.env.MOCK_PAYMENT_SECRET;
test('a payment signature verifies only for its own order, payment and secret', () => {
  const sig = paymentSignature('order_mock_a', 'pay_mock_b', S);
  assert.ok(mockProvider.verifyPayment({ orderId: 'order_mock_a', paymentId: 'pay_mock_b', signature: sig }));
  assert.ok(!mockProvider.verifyPayment({ orderId: 'order_mock_X', paymentId: 'pay_mock_b', signature: sig }));
  assert.ok(!mockProvider.verifyPayment({ orderId: 'order_mock_a', paymentId: 'pay_mock_X', signature: sig }));
  assert.ok(
    !mockProvider.verifyPayment({
      orderId: 'order_mock_a',
      paymentId: 'pay_mock_b',
      signature: paymentSignature('order_mock_a', 'pay_mock_b', 'wrong'),
    }),
  );
});
test("the mock signs exactly like Razorpay, so the SDK's own verifier accepts it", () => {
  process.env.RAZORPAY_KEY_SECRET = S;
  process.env.RAZORPAY_WEBHOOK_SECRET = S;
  const sig = paymentSignature('order_1', 'pay_1', S);
  assert.ok(razorpayProvider.verifyPayment({ orderId: 'order_1', paymentId: 'pay_1', signature: sig }));
  assert.ok(!razorpayProvider.verifyPayment({ orderId: 'order_1', paymentId: 'pay_2', signature: sig }));
  const body = '{"event":"payment.failed","payload":{"payment":{"entity":{"id":"pay_1","order_id":"order_1","amount":100}}}}';
  assert.equal(razorpayProvider.verifyWebhook(body, hmac(body, S)).type, 'payment.failed');
});
test('constant-time compare rejects wrong, short and empty signatures without throwing', () => {
  const sig = paymentSignature('o', 'p', S);
  assert.ok(safeEqual(sig, sig));
  assert.ok(!safeEqual(sig, sig.slice(0, -1) + (sig.endsWith('0') ? '1' : '0')));
  assert.ok(!safeEqual(sig, sig.slice(0, 10)));
  assert.ok(!safeEqual(sig, ''));
  assert.ok(!mockProvider.verifyPayment({ orderId: 'o', paymentId: 'p', signature: 'x' }));
});
test('a webhook with a tampered amount fails its signature', () => {
  const body = JSON.stringify({
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1', amount: 350000, method: 'upi' } } },
  });
  const sig = hmac(body, S);
  assert.deepEqual(mockProvider.verifyWebhook(body, sig), {
    type: 'payment.captured',
    orderId: 'order_1',
    paymentId: 'pay_1',
    amount: 350000,
    method: 'upi',
    error: undefined,
  });
  assert.throws(() => mockProvider.verifyWebhook(body.replace('350000', '100'), sig));
  assert.throws(() => mockProvider.verifyWebhook(body, null));
});
/* ---------- fulfil, against a throwaway database on the local mongod ---------- */
const dbName = `tiffinmate_paytest_${process.pid}`;
let mongoUp = true;
before(async () => {
  try {
    await mongoose.connect(`mongodb://localhost:27017/${dbName}`, { serverSelectionTimeoutMS: 1500 });
  } catch {
    mongoUp = false;
  }
});
after(async () => {
  if (mongoUp) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
async function setup(purpose, status, endDate = '2026-03-30') {
  const sub = await Subscription.create({
    studentId: 's1',
    kitchenId: new mongoose.Types.ObjectId(),
    planId: new mongoose.Types.ObjectId(),
    plan: { name: 'Lunch', pricePerMonth: 300000 },
    status,
    startDate: '2026-03-01',
    endDate,
    address: 'Hostel',
  });
  const payment = await Payment.create({
    subscriptionId: sub._id,
    studentId: 's1',
    kitchenId: sub.kitchenId,
    purpose,
    amount: 300000,
    commission: 30000,
    vendorPayout: 270000,
    provider: 'mock',
    providerOrderId: `order_mock_${new mongoose.Types.ObjectId()}`,
  });
  return { sub, id: String(payment._id) };
}
test('fulfil activates a new subscription once; a replay is a no-op', async (t) => {
  if (!mongoUp) return t.skip('mongod not running on :27017');
  const { sub, id } = await setup('new', 'pending_payment');
  const [a, b] = await Promise.all([
    fulfil(id, { providerPaymentId: 'pay_x1', method: 'upi' }),
    fulfil(id, { providerPaymentId: 'pay_x1', method: 'upi' }),
  ]);
  assert.equal([a.applied, b.applied].filter(Boolean).length, 1, 'exactly one concurrent call wins');
  assert.equal((await fulfil(id, { providerPaymentId: 'pay_x1' })).applied, false);
  const p = await Payment.findById(id);
  assert.equal(p?.status, 'paid');
  assert.equal(p?.method, 'upi');
  assert.ok(p?.paidAt);
  assert.equal((await Subscription.findById(sub._id))?.status, 'active');
});
test('fulfil extends a renewal by one cycle, never twice', async (t) => {
  if (!mongoUp) return t.skip('mongod not running on :27017');
  const { sub, id } = await setup('renewal', 'active');
  await fulfil(id, { providerPaymentId: 'pay_r1' });
  await fulfil(id, { providerPaymentId: 'pay_r1' });
  assert.equal((await Subscription.findById(sub._id))?.endDate, '2026-04-29');
});
test('the same gateway payment cannot credit two orders', async (t) => {
  if (!mongoUp) return t.skip('mongod not running on :27017');
  await Payment.init(); // make sure the unique index exists before relying on it
  const one = await setup('new', 'pending_payment');
  const two = await setup('new', 'pending_payment');
  assert.equal((await fulfil(one.id, { providerPaymentId: 'pay_dup' })).applied, true);
  assert.equal((await fulfil(two.id, { providerPaymentId: 'pay_dup' })).applied, false);
  assert.equal((await Subscription.findById(two.sub._id))?.status, 'pending_payment');
});
test('a failure keeps the subscription pending and never undoes a success', async (t) => {
  if (!mongoUp) return t.skip('mongod not running on :27017');
  const { sub, id } = await setup('new', 'pending_payment');
  await markFailed(id, 'declined');
  assert.equal((await Payment.findById(id))?.status, 'failed');
  assert.equal((await Subscription.findById(sub._id))?.status, 'pending_payment');
  // A later successful attempt on the same order still goes through, then a late failure is ignored.
  assert.equal((await fulfil(id, { providerPaymentId: 'pay_retry' })).applied, true);
  await markFailed(id, 'late failure event');
  const p = await Payment.findById(id);
  assert.equal(p?.status, 'paid');
  assert.equal(p?.failureReason, undefined);
});
test('only unpaid links older than 24h expire', () => {
  const now = Date.parse('2026-12-03T12:00:00Z');
  const ago = (h) => new Date(now - h * 3_600_000);
  assert.equal(isExpired({ status: 'created', createdAt: ago(23.9) }, now), false);
  assert.equal(isExpired({ status: 'created', createdAt: ago(24.1) }, now), true);
  assert.equal(isExpired({ status: 'created', createdAt: ago(24.1).toISOString() }, now), true, 'accepts JSON dates');
  assert.equal(isExpired({ status: 'paid', createdAt: ago(100) }, now), false);
  assert.equal(isExpired({ status: 'failed', createdAt: ago(100) }, now), false);
  assert.equal(PAYMENT_LINK_TTL_MS, 86_400_000);
});
