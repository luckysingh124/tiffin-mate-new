import { route } from '@/lib/api';
import { activeByToken, trackPayload } from '../../track/payload';
export const GET = route('public', async ({ params }) => {
  const { vendorId, ...data } = await trackPayload(await activeByToken(params.token));
  void vendorId;
  return data;
});
