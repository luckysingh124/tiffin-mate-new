// Pure subscription date logic shared by the student and vendor sides. Dates are 'YYYY-MM-DD'; math runs in UTC so DST never shifts a day.
export const CYCLE_DAYS = 30;
export const RENEW_WINDOW_DAYS = 7;
/** Today in India, regardless of the server's timezone. */
export const todayISO = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const diffDays = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
/** A cycle is 30 delivery days, start and end inclusive. */
export const cycleEnd = (startDate) => addDays(startDate, CYCLE_DAYS - 1);
/** Does this subscription get food on `date`? Used to build the vendor's daily delivery run. */
export const deliversOn = (sub, date) =>
  sub.status === 'active' && sub.startDate <= date && date <= sub.endDate && !sub.skips.includes(date);
// Renewal only opens in the last 7 days of a live cycle, so nobody stacks months by accident.
export const canRenew = (sub, today) => ['active', 'paused'].includes(sub.status) && diffDays(today, sub.endDate) <= RENEW_WINDOW_DAYS;
/** Paid renewal: the next cycle starts the day after the current end. */
export const renewedEnd = (sub) => addDays(sub.endDate, CYCLE_DAYS);
// Skipping a future day pushes the end date out by one, so no paid meal is lost. Calling again un-skips.
export function toggleSkip(sub, date, today) {
  if (sub.status !== 'active') throw new Error('Only active subscriptions can skip days');
  if (date <= today) throw new Error('You can only skip from tomorrow onwards');
  if (sub.skips.includes(date)) return { ...sub, skips: sub.skips.filter((d) => d !== date), endDate: addDays(sub.endDate, -1) };
  if (date < sub.startDate || date > sub.endDate) throw new Error('That date is outside your subscription');
  return { ...sub, skips: [...sub.skips, date].sort(), endDate: addDays(sub.endDate, 1) };
}
export function pause(sub, today) {
  if (sub.status !== 'active') throw new Error('Subscription is not active');
  return { ...sub, status: 'paused', pausedAt: today };
}
// Days spent paused (from the later of pause date and start date) are added back to the end.
export function resume(sub, today) {
  if (sub.status !== 'paused' || !sub.pausedAt) throw new Error('Subscription is not paused');
  const from = sub.pausedAt > sub.startDate ? sub.pausedAt : sub.startDate;
  const lost = Math.max(0, diffDays(from, today));
  return { ...sub, status: 'active', pausedAt: null, endDate: addDays(sub.endDate, lost) };
}
/** Delivery days remaining after today (or from the start, if it hasn't begun), minus skipped days. */
export function daysLeft(sub, today) {
  const from = sub.startDate > today ? sub.startDate : addDays(today, 1);
  if (from > sub.endDate) return 0;
  return diffDays(from, sub.endDate) + 1 - sub.skips.filter((d) => d >= from && d <= sub.endDate).length;
}
