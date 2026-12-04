// Live delivery tracking: where the rider is and when they'll arrive. Pure functions, no I/O.
export const DELIVERY_MINUTES = 25;
/** Rough centres of the areas we serve, for kitchens or addresses without a pin. */
export const AREA_COORDS = {
  'Kamla Nagar': { lat: 28.6817, lng: 77.2052 },
  'Mukherjee Nagar': { lat: 28.7062, lng: 77.2104 },
  'Laxmi Nagar': { lat: 28.6304, lng: 77.2777 },
  Kalkaji: { lat: 28.549, lng: 77.2588 },
  'Hauz Khas': { lat: 28.5494, lng: 77.2001 },
  Saket: { lat: 28.5245, lng: 77.2066 },
};
export const DEFAULT_COORDS = { lat: 28.6139, lng: 77.209 }; // central New Delhi
/** An unguessable token for /rider/[token]. Works in Node and the browser. */
export const newTrackToken = () => crypto.randomUUID().replaceAll('-', '');
const LIVE_FRESH_MS = 60_000;
/** A point on a gently curved path from a to b (quadratic Bézier, bowed 15% of the length to one side). */
export function routePoint(a, b, t) {
  const dLat = b.lat - a.lat;
  const dLng = b.lng - a.lng;
  const c = { lat: (a.lat + b.lat) / 2 - dLng * 0.15, lng: (a.lng + b.lng) / 2 + dLat * 0.15 };
  const u = 1 - t;
  return { lat: u * u * a.lat + 2 * u * t * c.lat + t * t * b.lat, lng: u * u * a.lng + 2 * u * t * c.lng + t * t * b.lng };
}
/** The whole route as n+1 points, for drawing the line. */
export const route = (a, b, n = 32) => Array.from({ length: n + 1 }, (_, i) => routePoint(a, b, i / n));
// Equirectangular distance is plenty for a few km.
const dist = (a, b) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180));
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
/**
 * Where the rider is now. A live GPS fix under 60s old wins; otherwise the position is simulated along the route
 * over DELIVERY_MINUTES from outAt. Preparing sits at the kitchen; delivered sits at the drop.
 */
export function positionOf({ kitchen, drop, outAt, liveLocation, status, now = new Date() }) {
  const live =
    liveLocation?.lat != null && liveLocation.at && now.getTime() - new Date(liveLocation.at).getTime() < LIVE_FRESH_MS
      ? liveLocation
      : null;
  const source = live ? 'live' : 'simulated';
  if (status === 'delivered') return { ...pick(drop), progress: 1, etaMinutes: 0, source };
  if (status !== 'out_for_delivery')
    return { ...pick(kitchen), progress: 0, etaMinutes: status === 'missed' ? 0 : DELIVERY_MINUTES, source };
  if (live) {
    const total = dist(kitchen, drop) || 1;
    const progress = clamp(1 - dist(live, drop) / total, 0, 0.99);
    return { ...pick(live), progress, etaMinutes: Math.max(1, Math.ceil(DELIVERY_MINUTES * (1 - progress))), source };
  }
  const elapsed = outAt ? (now.getTime() - new Date(outAt).getTime()) / 60_000 : 0;
  // Stop just short of the door: only the rider (or vendor) marks it delivered.
  const progress = clamp(elapsed / DELIVERY_MINUTES, 0, 0.97);
  return { ...routePoint(kitchen, drop, progress), progress, etaMinutes: Math.max(1, Math.ceil(DELIVERY_MINUTES - elapsed)), source };
}
const pick = (p) => ({ lat: p.lat, lng: p.lng });
/** Preparing → On the way → Delivered (or Missed), with when each happened. */
export function statusTimeline(d) {
  const at = (x) => (x ? new Date(x).toISOString() : null);
  const out = d.status === 'out_for_delivery' || d.status === 'delivered';
  const steps = [
    // A row can be created after it went out (generated late, or seeded), so preparing never shows after On the way.
    {
      status: 'preparing',
      label: 'Preparing',
      at: at(d.outAt && d.createdAt && new Date(d.outAt) < new Date(d.createdAt) ? d.outAt : d.createdAt),
      done: true,
    },
    { status: 'out_for_delivery', label: 'On the way', at: out ? at(d.outAt) : null, done: out },
  ];
  if (d.status === 'missed') steps.push({ status: 'missed', label: 'Missed', at: at(d.updatedAt), done: true });
  else
    steps.push({
      status: 'delivered',
      label: 'Delivered',
      at: d.status === 'delivered' ? at(d.deliveredAt ?? d.updatedAt) : null,
      done: d.status === 'delivered',
    });
  return steps;
}
