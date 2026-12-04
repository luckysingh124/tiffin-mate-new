import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { pause, resume, todayISO, toggleSkip } from '@/lib/subscription';
import { Subscription } from '@/models';
const body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('skip'), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
  z.object({ action: z.enum(['pause', 'resume', 'cancel']) }),
]);
// Scoped by studentId, so another student's id is a plain 404.
async function own(id, studentId) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(404, 'Subscription not found');
  const sub = await Subscription.findOne({ _id: id, studentId }).lean();
  if (!sub) throw new HttpError(404, 'Subscription not found');
  return sub;
}
export const GET = route(['student'], async ({ params, session }) => ({ subscription: await own(params.id, session.user.id) }));
export const PATCH = route(['student'], async ({ req, params, session }) => {
  const input = body.parse(await req.json());
  const sub = await own(params.id, session.user.id);
  const today = todayISO();
  const dates = { status: sub.status, startDate: sub.startDate, endDate: sub.endDate, skips: sub.skips, pausedAt: sub.pausedAt };
  let next;
  try {
    if (input.action === 'skip') next = toggleSkip(dates, input.date, today);
    else if (input.action === 'pause') next = pause(dates, today);
    else if (input.action === 'resume') next = resume(dates, today);
    else {
      if (!['active', 'paused', 'pending_payment'].includes(sub.status)) throw new Error('This subscription has already ended');
      next = { ...dates, status: 'cancelled' };
    }
  } catch (err) {
    throw new HttpError(400, err.message);
  }
  // Only writes if nothing changed since we read it (e.g. a payment webhook or a double click).
  const { matchedCount } = await Subscription.updateOne({ _id: sub._id, status: sub.status, endDate: sub.endDate }, { $set: next });
  if (!matchedCount) throw new HttpError(409, 'Your subscription just changed, please refresh and try again');
  return { subscription: { ...sub, ...next } };
});
