import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DELIVERY_MINUTES, positionOf, routePoint, statusTimeline } from './tracking';
const kitchen = { lat: 28.6817, lng: 77.2052 };
const drop = { lat: 28.695, lng: 77.22 };
const now = new Date('2026-12-03T07:00:00Z');
const minsAgo = (m) => new Date(now.getTime() - m * 60_000);
test('route starts at the kitchen and ends at the drop, bowed in the middle', () => {
  assert.deepEqual(routePoint(kitchen, drop, 0), kitchen);
  const end = routePoint(kitchen, drop, 1);
  assert.ok(Math.abs(end.lat - drop.lat) < 1e-12 && Math.abs(end.lng - drop.lng) < 1e-12);
  const mid = routePoint(kitchen, drop, 0.5);
  assert.notEqual(mid.lat, (kitchen.lat + drop.lat) / 2);
});
test('preparing sits at the kitchen, delivered at the drop', () => {
  assert.deepEqual(positionOf({ kitchen, drop, status: 'preparing', now }), {
    ...kitchen,
    progress: 0,
    etaMinutes: DELIVERY_MINUTES,
    source: 'simulated',
  });
  const d = positionOf({ kitchen, drop, status: 'delivered', now });
  assert.equal(d.progress, 1);
  assert.equal(d.etaMinutes, 0);
  assert.equal(d.lat, drop.lat);
});
test('simulated: progress follows time since outAt and never reaches the door', () => {
  const p = positionOf({ kitchen, drop, status: 'out_for_delivery', outAt: minsAgo(9), now });
  assert.ok(Math.abs(p.progress - 9 / DELIVERY_MINUTES) < 1e-9);
  assert.equal(p.etaMinutes, 16);
  assert.equal(p.source, 'simulated');
  const late = positionOf({ kitchen, drop, status: 'out_for_delivery', outAt: minsAgo(90), now });
  assert.equal(late.progress, 0.97);
  assert.equal(late.etaMinutes, 1);
  const noOut = positionOf({ kitchen, drop, status: 'out_for_delivery', now });
  assert.equal(noOut.progress, 0);
});
test('a fresh live fix wins; a stale one falls back to the simulation', () => {
  const near = { lat: 28.694, lng: 77.219 };
  const live = positionOf({
    kitchen,
    drop,
    status: 'out_for_delivery',
    outAt: minsAgo(2),
    liveLocation: { ...near, at: new Date(now.getTime() - 10_000) },
    now,
  });
  assert.equal(live.source, 'live');
  assert.equal(live.lat, near.lat);
  assert.ok(live.progress > 0.9);
  const stale = positionOf({
    kitchen,
    drop,
    status: 'out_for_delivery',
    outAt: minsAgo(2),
    liveLocation: { ...near, at: minsAgo(5) },
    now,
  });
  assert.equal(stale.source, 'simulated');
  assert.notEqual(stale.lat, near.lat);
});
test('timeline marks steps done in order, and missed replaces delivered', () => {
  const t = statusTimeline({ status: 'out_for_delivery', createdAt: minsAgo(30), outAt: minsAgo(9) });
  assert.deepEqual(
    t.map((s) => [s.status, s.done]),
    [
      ['preparing', true],
      ['out_for_delivery', true],
      ['delivered', false],
    ],
  );
  assert.equal(t[1].at, minsAgo(9).toISOString());
  assert.deepEqual(
    statusTimeline({ status: 'missed', updatedAt: now }).map((s) => s.status),
    ['preparing', 'out_for_delivery', 'missed'],
  );
});
