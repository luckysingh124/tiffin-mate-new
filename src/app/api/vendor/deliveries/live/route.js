import { z } from 'zod';
import { route } from '@/lib/api';
import { todayISO } from '@/lib/subscription';
import { positionOf } from '@/lib/tracking';
import { Delivery, Subscription, User } from '@/models';
import { kitchenOf } from '@/app/vendor/_lib';
// Positions of this kitchen's out-for-delivery boxes for a date, for the Today map (polled every few seconds).
export const GET = route(['vendor'], async ({ req, session }) => {
  const date = z.iso
    .date()
    .catch(todayISO())
    .parse(new URL(req.url).searchParams.get('date') ?? undefined);
  const kitchen = await kitchenOf(session);
  const out = await Delivery.find({ kitchenId: kitchen._id, date, status: 'out_for_delivery' }).lean();
  const [subs, users] = await Promise.all([
    Subscription.find({ _id: { $in: out.map((d) => d.subscriptionId) } }, { dropLocation: 1, address: 1 }).lean(),
    User.find({ _id: { $in: out.map((d) => d.studentId) } }, { name: 1 }).lean(),
  ]);
  const subById = new Map(subs.map((s) => [String(s._id), s]));
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));
  const k = kitchen.location?.lat != null ? { lat: kitchen.location.lat, lng: kitchen.location.lng } : null;
  const now = new Date();
  const riders = out.map((d) => {
    const s = subById.get(String(d.subscriptionId));
    const drop =
      s?.dropLocation?.lat != null ? { lat: s.dropLocation.lat, lng: s.dropLocation.lng, label: s.dropLocation.label ?? s.address } : null;
    const pos =
      k && drop
        ? positionOf({
            kitchen: k,
            drop,
            outAt: d.outAt ?? null,
            liveLocation:
              d.liveLocation?.lat != null && d.liveLocation.lng != null
                ? { lat: d.liveLocation.lat, lng: d.liveLocation.lng, at: d.liveLocation.at }
                : null,
            status: d.status,
            now,
          })
        : null;
    return {
      id: String(d._id),
      student: nameById.get(d.studentId) ?? 'Student',
      rider: d.rider?.name ? { name: d.rider.name, phone: d.rider.phone ?? '' } : null,
      drop,
      pos,
    };
  });
  return { kitchen: k && { name: kitchen.name, ...k }, riders };
});
