import { z } from 'zod';
import { route } from '@/lib/api';
import { Delivery } from '@/models';
import { activeByToken } from '../../../track/payload';
// The rider's phone posts a GPS fix every few seconds while sharing.
export const POST = route('public', async ({ req, params }) => {
  const { lat, lng } = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).parse(await req.json());
  const d = await activeByToken(params.token);
  await Delivery.updateOne({ _id: d._id }, { liveLocation: { lat, lng, at: new Date() }, simulated: false });
  return { ok: true };
});
