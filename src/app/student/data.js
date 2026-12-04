import 'server-only';
import { connectDB } from '@/lib/db';
import { Kitchen, Subscription } from '@/models';
/** The student's subscriptions, newest first, each with the bits of its kitchen the dashboard shows. */
export async function mySubscriptions(studentId, filter = {}) {
  await connectDB();
  const subs = await Subscription.find({ studentId, ...filter })
    .sort({ createdAt: -1 })
    .lean();
  const kitchens = await Kitchen.find({ _id: { $in: subs.map((s) => s.kitchenId) } })
    .select('name slug coverImage area weeklyMenu deliverySlots phone')
    .lean();
  const byId = new Map(kitchens.map((k) => [String(k._id), k]));
  return subs.map((s) => ({ ...s, id: String(s._id), kitchen: byId.get(String(s.kitchenId)) }));
}
export const fmtDate = (iso, opts = { day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
