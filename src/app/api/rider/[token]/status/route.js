import { z } from 'zod';
import { route } from '@/lib/api';
import { Delivery } from '@/models';
import { activeByToken } from '../../../track/payload';
// "Picked up / On the way" and "Delivered" from the rider page.
export const POST = route('public', async ({ req, params }) => {
  const { status } = z.object({ status: z.enum(['out_for_delivery', 'delivered']) }).parse(await req.json());
  const d = await activeByToken(params.token);
  const now = new Date();
  await Delivery.updateOne(
    { _id: d._id },
    status === 'delivered'
      ? { status, deliveredAt: now, ...(d.outAt ? {} : { outAt: now }) }
      : { status, ...(d.outAt ? {} : { outAt: now }) },
  );
  return { status };
});
