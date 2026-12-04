// Applies a confirmed payment exactly once, whichever arrives first: the browser's verify call or the gateway webhook.
import { Payment, Subscription } from '@/models';
import { renewedEnd } from '@/lib/subscription';
/**
 * created|failed|pending_review → paid, then activates (new) or extends (renewal) the subscription.
 * The status filter makes the claim atomic, so a replay or a racing webhook gets applied:false and changes nothing.
 * 'failed' is claimable because gateways let a student retry the same order after a failed attempt.
 */
export async function fulfil(paymentId, { providerPaymentId, method }) {
  let payment;
  try {
    payment = await Payment.findOneAndUpdate(
      { _id: paymentId, status: { $in: ['created', 'failed', 'pending_review'] } },
      { $set: { status: 'paid', paidAt: new Date(), providerPaymentId, ...(method && { method }) }, $unset: { failureReason: 1 } },
      { returnDocument: 'after' },
    );
  } catch (err) {
    // Unique index on providerPaymentId: this gateway payment already credited another Payment.
    if (err.code === 11000) return { applied: false };
    throw err;
  }
  if (!payment) return { applied: false };
  // ponytail: two writes without a transaction; a crash between them leaves a paid Payment with the subscription untouched.
  // Wrap both in session.withTransaction() once Mongo runs as a replica set.
  if (payment.purpose === 'renewal') {
    // Compare-and-set on endDate so a concurrent skip/resume can't be overwritten.
    for (let attempt = 0; attempt < 3; attempt++) {
      const sub = await Subscription.findById(payment.subscriptionId);
      if (!sub) break;
      const res = await Subscription.updateOne(
        { _id: sub._id, endDate: sub.endDate },
        { endDate: renewedEnd({ ...sub.toObject(), skips: sub.skips ?? [] }) },
      );
      if (res.modifiedCount) break;
    }
  } else {
    await Subscription.updateOne({ _id: payment.subscriptionId, status: 'pending_payment' }, { status: 'active' });
  }
  return { applied: true, payment };
}
/** Only an unpaid Payment can fail; a late failure event never undoes a success. The subscription stays pending_payment for a retry. */
export function markFailed(paymentId, failureReason) {
  return Payment.updateOne({ _id: paymentId, status: 'created' }, { status: 'failed', failureReason });
}
