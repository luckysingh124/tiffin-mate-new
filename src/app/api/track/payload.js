import 'server-only';
import { ObjectId } from 'mongodb';
import { HttpError } from '@/lib/api';
import { mongoClient } from '@/lib/db';
import { AREA_COORDS, DEFAULT_COORDS, positionOf, statusTimeline } from '@/lib/tracking';
import { Delivery, Kitchen, Subscription } from '@/models';
export const loadDelivery = (filter) => Delivery.findOne(filter).lean();
/** The rider page has no login: the unguessable token is the auth, and it stops working once the drop is done. */
export async function activeByToken(token) {
  const d = token.length >= 16 ? await loadDelivery({ trackToken: token, status: { $in: ['preparing', 'out_for_delivery'] } }) : null;
  if (!d) throw new HttpError(404, 'This rider link has expired');
  return d;
}
const hasPin = (p) => p?.lat != null && p?.lng != null;
/** Everything a tracking map needs for one delivery. Callers check access first. */
export async function trackPayload(d) {
  const [kitchen, sub, user] = await Promise.all([
    Kitchen.findById(d.kitchenId, { name: 1, area: 1, address: 1, location: 1, vendorId: 1 }).lean(),
    Subscription.findById(d.subscriptionId, { address: 1, dropLocation: 1 }).lean(),
    ObjectId.isValid(d.studentId)
      ? mongoClient
          .db()
          .collection('user')
          .findOne({ _id: new ObjectId(d.studentId) }, { projection: { name: 1 } })
      : null,
  ]);
  const k = hasPin(kitchen?.location) ? kitchen.location : (AREA_COORDS[kitchen?.area ?? ''] ?? DEFAULT_COORDS);
  // No pin for the address: put it a little north-east of the kitchen so the map still makes sense.
  const drop = hasPin(sub?.dropLocation) ? sub.dropLocation : { lat: k.lat + 0.012, lng: k.lng + 0.012 };
  // The vendor's bulk "out for delivery" doesn't stamp outAt; the last status change is close enough.
  const outAt = d.outAt ?? (d.status === 'out_for_delivery' ? d.updatedAt : null);
  return {
    id: String(d._id),
    status: d.status,
    meal: d.meal,
    date: d.date,
    rider: d.rider?.name ? { name: d.rider.name, phone: d.rider.phone ?? '' } : null,
    kitchen: { name: kitchen?.name ?? 'Kitchen', address: kitchen?.address ?? '', lat: k.lat, lng: k.lng },
    drop: { lat: drop.lat, lng: drop.lng, label: sub?.dropLocation?.label || sub?.address || 'Drop' },
    position: positionOf({
      kitchen: k,
      drop,
      outAt,
      liveLocation: d.liveLocation?.lat != null ? { lat: d.liveLocation.lat, lng: d.liveLocation.lng, at: d.liveLocation.at } : null,
      status: d.status,
    }),
    timeline: statusTimeline({ ...d, outAt }),
    studentName: user?.name ?? 'Student',
    simulated: d.simulated !== false,
    updatedAt: new Date(d.updatedAt).toISOString(),
    vendorId: kitchen?.vendorId,
  };
}
