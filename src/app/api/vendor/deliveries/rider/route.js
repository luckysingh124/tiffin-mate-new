import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { newTrackToken } from '@/lib/tracking';
import { Delivery } from '@/models';
import { kitchenOf, oid } from '@/app/vendor/_lib';
// Assign a rider to one or more of this kitchen's deliveries. Each delivery gets its own trackToken
// (the secret in the rider's /rider/<token> link) the first time it has a rider.
export const PATCH = route(['vendor'], async ({ req, session }) => {
  const { ids, rider } = z
    .object({
      ids: z.array(z.string()).min(1).max(200),
      rider: z.object({
        name: z.string().trim().min(2, 'Add the rider’s name').max(60),
        phone: z
          .string()
          .transform((s) => s.replace(/[\s-]/g, '').replace(/^\+91/, ''))
          .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number')),
      }),
    })
    .parse(await req.json());
  const kitchen = await kitchenOf(session);
  const rows = await Delivery.find({
    _id: { $in: ids.map(oid) },
    kitchenId: kitchen._id,
    status: { $in: ['preparing', 'out_for_delivery'] },
  });
  if (!rows.length) throw new HttpError(404, 'Nothing to assign');
  for (const d of rows) {
    d.set({ rider, trackToken: d.trackToken || newTrackToken() });
    await d.save();
  }
  return { updated: rows.length };
});
