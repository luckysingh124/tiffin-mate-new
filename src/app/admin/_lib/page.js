import 'server-only';
import Link from 'next/link';
import mongoose from 'mongoose';
import { Tabs, cx } from '@/components/ui/page';
import { Kitchen, User } from '@/models';
// Shared bits for the admin pages. Lists are capped; past that, filter or search.
export const LIMIT = 200;
export const one = (v) => (Array.isArray(v) ? v[0] : v) ?? '';
/** A case-insensitive "contains" regex from untrusted input. */
export const contains = (q) => new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
export const isId = (id) => mongoose.isValidObjectId(id);
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '—';
export const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
    : '—';
/** 'YYYY-MM-DD' calendar dates, without a timezone shift. */
export const fmtDay = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
/** /path?a=1&b=2, dropping empty values. */
export function withQuery(path, params) {
  const qs = new URLSearchParams(Object.entries(params).filter((e) => !!e[1])).toString();
  return qs ? `${path}?${qs}` : path;
}
export async function usersById(ids) {
  const users = await User.find({ _id: { $in: [...new Set(ids)].filter(isId) } }).lean();
  return new Map(users.map((u) => [String(u._id), u]));
}
export async function kitchensById(ids) {
  const kitchens = await Kitchen.find({ _id: { $in: [...new Set(ids.map(String))] } }, { name: 1, slug: 1, status: 1 }).lean();
  return new Map(kitchens.map((k) => [String(k._id), k]));
}
/** URL-driven underline tabs, so filters work without JS and stay shareable. */
export function UrlTabs({ label, path, param, current, items, keep }) {
  return (
    <Tabs label={label} value={current} items={items.map((it) => ({ ...it, href: withQuery(path, { ...keep, [param]: it.value }) }))} />
  );
}
/** A name with muted secondary text: on one line in tables (keeps rows at 40px), stacked in mobile rows. */
export function Who({ name, sub, href, stacked = false }) {
  const title = href ? (
    <Link href={href} className="truncate font-medium hover:underline">
      {name}
    </Link>
  ) : (
    <span className="truncate font-medium">{name}</span>
  );
  return (
    <div className={cx('min-w-0', stacked ? 'flex flex-col' : 'flex items-baseline gap-2')}>
      {title}
      {sub && <span className={cx('min-w-0 truncate text-xs text-muted', !stacked && 'shrink-[2]')}>{sub}</span>}
    </div>
  );
}
export function Truncated({ shown, total }) {
  if (total <= shown) return null;
  return (
    <p className="border-t border-line px-3 py-2 text-xs text-muted">
      Showing the latest {shown} of {total}. Narrow the filters to see the rest.
    </p>
  );
}
/**
 * Phone layout for a table: one stacked row per record instead of a sideways-scrolling grid.
 * Pages render it next to <Table className="max-md:hidden"> with the same data.
 */
export function MobileList({ children, empty }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface md:hidden">
      <ul className="divide-y divide-line">{children}</ul>
      {empty}
    </div>
  );
}
export function MobileRow({ title, sub, meta, aside, actions, href }) {
  return (
    <li className="flex items-start gap-3 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <Who name={title} sub={sub} href={href} stacked />
        {meta && <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">{meta}</div>}
      </div>
      {aside && <div className="shrink-0 text-right text-sm">{aside}</div>}
      {actions && <div className="-mr-1 shrink-0">{actions}</div>}
    </li>
  );
}
// Founder words, not raw enum values.
export const PAYMENT_STATUS = { created: 'Awaiting payment', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', expired: 'Expired' };
export const PURPOSE = { new: 'New subscription', renewal: 'Renewal' };
export const DIET = { veg: 'Veg', nonveg: 'Non-veg', both: 'Veg and non-veg' };
