import { Types, isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { splitCommission } from '@/lib/money';
import { PAYMENT_LINK_TTL_MS } from '@/lib/payments/expiry';
import { getProvider } from '@/lib/payments/provider';
import { canRenew, todayISO } from '@/lib/subscription';
import { Payment, Subscription } from '@/models';
const body = z.object({ subscriptionId: z.string(), purpose: z.enum(['new', 'renewal']) });
// Starts a checkout: snapshots amount and commission onto a Payment, opens a gateway order, and returns our hosted page.
export const POST = route(['student'], async ({ req, session }) => {
  const { subscriptionId, purpose } = body.parse(await req.json());
  const sub = isValidObjectId(subscriptionId) ? await Subscription.findById(subscriptionId) : null;
  if (!sub || sub.studentId !== session.user.id) throw new HttpError(404, 'Subscription not found');
  if (purpose === 'new' && sub.status !== 'pending_payment') throw new HttpError(409, 'This subscription is already paid');
  if (purpose === 'renewal' && !canRenew({ ...sub.toObject(), skips: sub.skips ?? [] }, todayISO())) {
    throw new HttpError(409, 'Renewal opens in the last 7 days of an active or paused subscription');
  }
  const amount = sub.plan?.pricePerMonth;
  if (!amount) throw new HttpError(400, 'This plan has no price');
  const provider = getProvider();
  // Reuse an open link for the same checkout instead of piling up 'created' payments.
  const open = await Payment.findOne({
    subscriptionId: sub._id,
    studentId: session.user.id,
    purpose,
    amount,
    provider: provider.name,
    status: 'created',
    createdAt: { $gt: new Date(Date.now() - PAYMENT_LINK_TTL_MS) },
  }).sort({ createdAt: -1 });
  if (open) return { checkoutUrl: `/pay/${open._id}` };
  const _id = new Types.ObjectId();
  const { providerOrderId } = await provider.createOrder({
    amount,
    receipt: `dd_${_id}`,
    notes: { paymentId: String(_id), subscriptionId, purpose },
  });
  await Payment.create({
    _id,
    subscriptionId: sub._id,
    studentId: session.user.id,
    kitchenId: sub.kitchenId,
    purpose,
    amount,
    ...splitCommission(amount),
    provider: provider.name,
    providerOrderId,
  });
  return { checkoutUrl: `/pay/${_id}` };
});
