import { HttpError, route } from '@/lib/api';
import { roleOf } from '@/lib/session';
import { oid } from '@/app/vendor/_lib';
import { loadDelivery, trackPayload } from '../payload';
// The student who owns the delivery, the vendor whose kitchen cooks it, or an admin. Anyone else gets a 404.
export const GET = route(['student', 'vendor', 'admin'], async ({ params, session }) => {
  const d = await loadDelivery({ _id: oid(params.deliveryId) });
  if (!d) throw new HttpError(404, 'Delivery not found');
  const role = roleOf(session.user);
  if (role === 'student' && d.studentId !== session.user.id) throw new HttpError(404, 'Delivery not found');
  const { vendorId, ...data } = await trackPayload(d);
  if (role === 'vendor' && vendorId !== session.user.id) throw new HttpError(404, 'Delivery not found');
  return data;
});
