import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { addDays, deliversOn, todayISO } from '@/lib/subscription';
import { Delivery, Subscription } from '@/models';
import { allowedFrom, kitchenOf, oid } from '@/app/vendor/_lib';
const isoDate = z.iso.date();
// Generate the run for a date: one Delivery per subscription and meal. Upserts make it safe to press twice,
// and $setOnInsert never resets a status the vendor already advanced.
export const POST = route(['vendor'], async ({ req, session }) => {
  const { date } = z.object({ date: isoDate }).parse(await req.json());
  const today = todayISO();
  if (date < today || date > addDays(today, 7)) throw new HttpError(400, 'You can prepare runs for today and the next 7 days');
  const kitchen = await kitchenOf(session);
  const subs = await Subscription.find({
    kitchenId: kitchen._id,
    status: 'active',
    startDate: { $lte: date },
    endDate: { $gte: date },
  }).lean();
  const ops = subs
    .filter((s) => deliversOn({ ...s, pausedAt: s.pausedAt ?? null }, date))
    .flatMap((s) =>
      (s.plan?.meals ?? []).map((meal) => ({
        updateOne: {
          filter: { subscriptionId: s._id, date, meal: meal },
          update: { $setOnInsert: { kitchenId: kitchen._id, studentId: s.studentId, status: 'preparing' } },
          upsert: true,
        },
      })),
    );
  const res = ops.length ? await Delivery.bulkWrite(ops) : null;
  return { created: res?.upsertedCount ?? 0, total: ops.length };
});
// Advance one or many deliveries. Only rows in this kitchen and in a valid "from" state are touched.
export const PATCH = route(['vendor'], async ({ req, session }) => {
  const { ids, status } = z
    .object({ ids: z.array(z.string()).min(1).max(500), status: z.enum(['out_for_delivery', 'delivered', 'missed']) })
    .parse(await req.json());
  const kitchen = await kitchenOf(session);
  const now = new Date();
  // Pipeline update so each row keeps its own first outAt, and is only simulated when no rider phone has sent GPS.
  const stamp =
    status === 'out_for_delivery'
      ? { outAt: { $ifNull: ['$outAt', now] }, simulated: { $cond: [{ $ifNull: ['$liveLocation.lat', false] }, false, true] } }
      : status === 'delivered'
        ? { outAt: { $ifNull: ['$outAt', now] }, deliveredAt: now }
        : {};
  const res = await Delivery.updateMany(
    { _id: { $in: ids.map(oid) }, kitchenId: kitchen._id, status: { $in: allowedFrom[status] } },
    [{ $set: { status, ...stamp } }],
    { updatePipeline: true },
  );
  if (!res.matchedCount) throw new HttpError(404, 'Nothing to update');
  return { updated: res.modifiedCount };
});
