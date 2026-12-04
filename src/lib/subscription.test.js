import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, canRenew, cycleEnd, daysLeft, deliversOn, pause, resume, todayISO, toggleSkip } from './subscription';
const sub = { status: 'active', startDate: '2026-03-01', endDate: cycleEnd('2026-03-01'), skips: [], pausedAt: null };
test('a cycle is 30 inclusive days and crosses month ends', () => {
  assert.equal(sub.endDate, '2026-03-30');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});
test('todayISO uses India time', () => {
  assert.equal(todayISO(new Date('2026-03-01T20:00:00Z')), '2026-03-02'); // 01:30 IST next day
});
test('skip extends the end date and un-skip restores it', () => {
  const skipped = toggleSkip(sub, '2026-03-10', '2026-03-05');
  assert.deepEqual(skipped.skips, ['2026-03-10']);
  assert.equal(skipped.endDate, '2026-03-31');
  assert.equal(deliversOn(skipped, '2026-03-10'), false);
  assert.equal(toggleSkip(skipped, '2026-03-10', '2026-03-05').endDate, '2026-03-30');
  assert.throws(() => toggleSkip(sub, '2026-03-05', '2026-03-05'), /tomorrow/);
});
test('pause stops deliveries and resume adds the paused days back', () => {
  const paused = pause(sub, '2026-03-10');
  assert.equal(deliversOn(paused, '2026-03-11'), false);
  const resumed = resume(paused, '2026-03-14');
  assert.equal(resumed.endDate, '2026-04-03');
  assert.equal(resumed.status, 'active');
});
test('renewal opens only in the last 7 days; daysLeft ignores past skips', () => {
  assert.equal(canRenew(sub, '2026-03-22'), false);
  assert.equal(canRenew(sub, '2026-03-23'), true);
  assert.equal(daysLeft({ ...sub, skips: ['2026-03-02', '2026-03-20'] }, '2026-03-10'), 19);
});
