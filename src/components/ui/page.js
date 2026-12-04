import Link from 'next/link';
import { createElement, isValidElement } from 'react';
import { Check, ChevronDown, Inbox, Loader2, Star, X } from 'lucide-react';
import { rupees } from '@/lib/money';
import { Tooltip } from './Tooltip/page';
// Client primitives, re-exported so everything comes from '@/components/ui/page'.
export { Tooltip } from './Tooltip/page';
export { Menu } from './Menu/page';
export { Dialog, Sheet, ConfirmProvider, useConfirm } from './Dialog/page';
export { Tabs } from './Tabs/page';
export { ScrollRow } from './ScrollRow/page';
export { Photo, EntryCard, CuisineTile, DineCard } from './FoodCards/page';
export { PageHero, HeroStat, SectionCard, FeatureCard } from './Hero/page';
const cx = (...c) => c.filter(Boolean).join(' ');
export { cx };
export function renderIcon(icon, className) {
  if (icon == null || typeof icon === 'string' || typeof icon === 'number' || typeof icon === 'boolean') return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in icon))
    return createElement(icon, { className, 'aria-hidden': true });
  return null;
}
/* ---------- Button ---------- */
const variants = {
  /** The one solid button per view: black in light mode, white in dark. */
  primary: 'bg-ink text-on-ink hover:bg-ink/85',
  /** Green action for food flows: ADD, Subscribe, Continue, Pay. */
  go: 'bg-go text-white font-bold hover:bg-go-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-subtle',
  quiet: 'text-ink hover:bg-subtle',
  'danger-quiet': 'text-danger hover:bg-danger/10',
  danger: 'bg-[#b91c1c] text-white hover:bg-[#991b1b]',
  /** Marigold, for offers only. */
  accent: 'bg-accent text-[#0c0a09] font-semibold hover:bg-accent/85',
  // Legacy names, kept so old call sites compile. Prefer the names above.
  ghost: 'text-ink hover:bg-subtle',
  subtleDanger: 'text-danger hover:bg-danger/10',
  light: 'bg-white text-[#0c0a09] hover:bg-white/90',
};
const sizes = {
  sm: 'h-control-sm px-2.5 text-sm gap-1.5',
  md: 'h-control-md px-3 text-sm gap-1.5',
  lg: 'h-control-lg px-4 text-base gap-2',
};
/** Class string for anything that should look like a button (e.g. a Menu trigger). */
export const buttonClass = ({ variant = 'primary', size = 'md' } = {}, className) =>
  cx(
    'relative inline-flex items-center justify-center rounded-md whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40',
    variants[variant],
    !/font-(bold|semibold)/.test(variants[variant]) && 'font-medium',
    sizes[size],
    className,
  );
function ButtonBody({ icon, iconRight, loading, children }) {
  return (
    <>
      <span className={cx('inline-flex items-center gap-[inherit]', loading && 'invisible')}>
        {renderIcon(icon)}
        {children}
        {renderIcon(iconRight)}
      </span>
      {loading && <Loader2 aria-hidden="true" className="absolute animate-spin" />}
    </>
  );
}
export function Button({ variant, size, className, icon, iconRight, loading, blocked, children, onClick, type = 'button', ...p }) {
  const el = (
    <button
      // A blocked/loading button drops its handler and can't submit, without needing an inline function,
      // so it also renders from Server Components (they can't pass event handlers).
      type={blocked || loading ? 'button' : type}
      className={buttonClass({ variant, size }, className)}
      aria-disabled={blocked ? true : undefined}
      aria-busy={loading || undefined}
      onClick={blocked || loading ? undefined : onClick}
      {...p}
    >
      <ButtonBody icon={icon} iconRight={iconRight} loading={loading}>
        {children}
        {blocked && <span className="sr-only">. {blocked}</span>}
      </ButtonBody>
    </button>
  );
  return blocked ? <Tooltip content={blocked}>{el}</Tooltip> : el;
}
export function ButtonLink({ variant, size, className, icon, iconRight, children, ...p }) {
  return (
    <Link className={buttonClass({ variant, size }, className)} {...p}>
      <ButtonBody icon={icon} iconRight={iconRight}>
        {children}
      </ButtonBody>
    </Link>
  );
}
const iconSizes = { sm: 'size-control-sm', md: 'size-control-md', lg: 'size-control-lg' };
/** Square icon-only button. `label` is the aria-label and the tooltip. Pass `href` for a link. */
export function IconButton({ icon, label, size = 'md', variant = 'quiet', href, className, tooltip = true, ...p }) {
  const cls = cx(buttonClass({ variant }), iconSizes[size], 'px-0', variant === 'quiet' && 'text-muted hover:text-ink', className);
  const el = href ? (
    <Link href={href} aria-label={label} className={cls}>
      {renderIcon(icon)}
    </Link>
  ) : (
    <button type="button" aria-label={label} className={cls} {...p}>
      {renderIcon(icon)}
    </button>
  );
  return tooltip ? <Tooltip content={label}>{el}</Tooltip> : el;
}
/* ---------- Surfaces ---------- */
/** A bordered object (a subscription, a kitchen). Not a section wrapper: use headings and dividers for sections. */
export function Card({ className, ...p }) {
  return <div className={cx('rounded-xl border border-line bg-surface p-4', className)} {...p} />;
}
export function PageHeader({ title, description, actions, back }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-1 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
/** One bordered strip of numbers, divided by hairlines. 2-up on mobile, one row from sm. */
export function KpiStrip({ items, className }) {
  return (
    <dl
      style={{ '--n': items.length }}
      className={cx(
        'grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]',
        className,
      )}
    >
      {items.map((k, i) => (
        <div key={i} className="min-w-0 bg-surface px-4 py-3">
          <dt className="truncate text-xs text-muted">{k.label}</dt>
          <dd className="num mt-1 text-xl font-semibold tracking-tight">{k.value}</dd>
          {k.hint && <dd className="mt-0.5 truncate text-xs text-muted">{k.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
/** @deprecated Use KpiStrip. Kept so old pages compile; the icon is ignored. */
export function Stat({ label, value, hint }) {
  return <KpiStrip items={[{ label, value, hint }]} className="grid-cols-1 sm:grid-cols-1" />;
}
export function EmptyState({ icon = Inbox, title, description, action, className }) {
  return (
    <div className={cx('flex flex-col items-center px-6 py-12 text-center', className)}>
      <span className="grid size-10 place-items-center rounded-full bg-subtle text-muted">
        {renderIcon(icon, 'size-5') ?? <Inbox className="size-5" aria-hidden="true" />}
      </span>
      <h3 className="mt-3 text-md font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function Skeleton({ className, ...p }) {
  return <div aria-hidden="true" className={cx('skeleton rounded-md', className)} {...p} />;
}
const avatarSizes = { sm: 'size-6 text-[11px]', md: 'size-8 text-xs', lg: 'size-10 text-sm' };
export function Avatar({ name, size = 'md', className }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '?';
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-grid shrink-0 place-items-center rounded-full border border-line bg-subtle font-semibold text-ink',
        avatarSizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
/* ---------- Badges, status, food marks ---------- */
const tones = {
  neutral: '',
  green: 'bg-success',
  amber: 'bg-warning',
  red: 'bg-danger',
  blue: 'bg-info',
};
/** A small label. Coloured tones get a dot, never a coloured fill. `accent` is the marigold NEW/offer tag. */
export function Badge({ tone = 'neutral', caps = true, className, children, ...p }) {
  if (tone === 'accent')
    return (
      <span
        className={cx(
          'inline-flex h-5 items-center rounded-sm bg-accent px-1.5 text-[11px] font-bold tracking-wide text-[#0c0a09] uppercase',
          className,
        )}
        {...p}
      >
        {children}
      </span>
    );
  return (
    <span
      className={cx(
        'inline-flex h-5 items-center gap-1.5 rounded-md bg-subtle px-1.5 text-xs font-medium whitespace-nowrap text-ink',
        caps && 'capitalize',
        className,
      )}
      {...p}
    >
      {tones[tone] && <span aria-hidden="true" className={cx('size-1.5 shrink-0 rounded-full', tones[tone])} />}
      {children}
    </span>
  );
}
// One mapping for every status in the app, so "active" looks the same on every dashboard.
const statusTone = {
  active: 'green',
  approved: 'green',
  paid: 'green',
  delivered: 'green',
  pending: 'amber',
  pending_payment: 'amber',
  paused: 'amber',
  created: 'amber',
  preparing: 'amber',
  out_for_delivery: 'blue',
  rejected: 'red',
  suspended: 'red',
  failed: 'red',
  cancelled: 'neutral',
  expired: 'neutral',
  refunded: 'blue',
  missed: 'red',
  banned: 'red',
};
const statusLabel = { created: 'Awaiting payment', pending_payment: 'Awaiting payment' };
/** Status as a 6px dot plus text. */
export function Status({ status, label }) {
  const text = label ?? statusLabel[status] ?? status.replaceAll('_', ' ');
  const tone = statusTone[status] ?? 'neutral';
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-ink">
      <span aria-hidden="true" className={cx('size-1.5 shrink-0 rounded-full', tones[tone] || 'bg-faint')} />
      {text[0].toUpperCase() + text.slice(1)}
    </span>
  );
}
export const StatusBadge = Status;
/** FSSAI veg / non-veg mark: a square with a dot. Green and red are kept on purpose. */
export function VegMark({ diet, className }) {
  const label = diet === 'nonveg' ? 'Non-veg' : diet === 'both' ? 'Veg and non-veg' : 'Pure veg';
  const mark = (c) => (
    <span
      aria-hidden="true"
      className={cx('grid size-3.5 place-items-center rounded-[3px] border-[1.5px]', c === 'veg' ? 'border-veg' : 'border-nonveg')}
    >
      <span className={cx('size-1.5 rounded-full', c === 'veg' ? 'bg-veg' : 'bg-nonveg')} />
    </span>
  );
  return (
    <Tooltip content={label}>
      <span className={cx('inline-flex items-center gap-1', className)}>
        {mark(diet === 'nonveg' ? 'nonveg' : 'veg')}
        {diet === 'both' && mark('nonveg')}
        <span className="sr-only">{label}</span>
      </span>
    </Tooltip>
  );
}
/** A 20px green circle with a star, then the score. Under 3 reviews it says "New". Text size follows the parent. */
export function RatingBadge({ value, count, showCount = false, className }) {
  const isNew = count !== undefined && count < 3;
  return (
    <span
      className={cx('inline-flex items-center gap-1 font-semibold whitespace-nowrap', className)}
      aria-label={
        isNew ? 'New kitchen, not enough ratings yet' : `Rated ${value.toFixed(1)} out of 5${count ? ` from ${count} reviews` : ''}`
      }
    >
      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-rating text-white">
        <Star className="size-3 fill-current" strokeWidth={0} />
      </span>
      <span aria-hidden="true" className="num">
        {isNew ? 'New' : value.toFixed(1)}
      </span>
      {showCount && !isNew && count !== undefined && (
        <span aria-hidden="true" className="num font-normal text-muted">
          ({count})
        </span>
      )}
    </span>
  );
}
/** @deprecated Use RatingBadge. */
export function Rating({ value, count }) {
  return <RatingBadge value={value} count={count ?? 0} showCount className="text-sm" />;
}
/** Money from paise. Whole rupees by default (₹1,799); `exact` keeps paise for receipts. */
export function Price({ paise, per, exact = false, className }) {
  return (
    <span className={cx('num', className)}>
      {rupees(exact ? paise : Math.round(paise / 100) * 100)}
      {per && <span className="font-normal text-muted">/{per}</span>}
    </span>
  );
}
/* ---------- Chips ---------- */
/** Class for a 36px pill filter chip; use it to style a Menu trigger as a chip. */
export const chipClass = (active = false, className) =>
  cx(
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-base font-medium whitespace-nowrap text-ink shadow-[0_2px_12px_rgb(0_0_0/0.04)]',
    active ? 'border-line-strong bg-subtle' : 'border-line bg-surface hover:bg-subtle',
    className,
  );
/** A filter pill. Active shows a grey fill and a ×. Pass `href` for URL filters or `onClick`. */
export function FilterChip({ active = false, icon, href, className, children, ...p }) {
  const body = (
    <>
      {renderIcon(icon)}
      {children}
      {active && <X aria-hidden="true" className="-mr-0.5 size-3.5 text-muted" />}
    </>
  );
  return href ? (
    <Link href={href} scroll={false} aria-pressed={active} className={chipClass(active, className)}>
      {body}
    </Link>
  ) : (
    <button type="button" aria-pressed={active} className={chipClass(active, className)} {...p}>
      {body}
    </button>
  );
}
/** A static small tag, e.g. a cuisine. */
export function Chip({ className, ...p }) {
  return (
    <span className={cx('inline-flex h-6 items-center rounded-full bg-subtle px-2.5 text-xs font-medium text-ink', className)} {...p} />
  );
}
/* ---------- Menu items (server-safe; the Menu container is client) ---------- */
const itemCls = 'flex h-control-md w-full items-center gap-2 rounded-md px-2 text-left text-sm outline-none';
export function MenuItem({ icon, hint, checked, danger, blocked, href, className, children, ...p }) {
  const cls = cx(
    itemCls,
    danger ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/10' : 'text-ink hover:bg-subtle focus-visible:bg-subtle',
    blocked && 'opacity-40',
    className,
  );
  const body = (
    <>
      <span className={cx('contents', !danger && '[&>svg]:text-muted')}>{renderIcon(icon)}</span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
      {checked && <Check aria-hidden="true" className="text-ink" />}
    </>
  );
  const el =
    href && !blocked ? (
      <Link href={href} role="menuitem" tabIndex={-1} className={cls}>
        {body}
      </Link>
    ) : (
      <button
        type="button"
        role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
        aria-checked={checked}
        aria-disabled={blocked ? true : undefined}
        tabIndex={-1}
        className={cls}
        {...p}
      >
        {body}
      </button>
    );
  return blocked ? <Tooltip content={blocked}>{el}</Tooltip> : el;
}
export const MenuSeparator = () => <div role="separator" className="-mx-1 my-1 h-px bg-line" />;
export const MenuLabel = ({ children }) => <div className="truncate px-2 pt-1.5 pb-1 text-xs text-muted">{children}</div>;
/* ---------- Food-flow pieces ---------- */
/** The white 120×38 button that overlaps a dish photo's bottom edge. Green 800 label; filled green when added. */
export function AddButton({ added = false, label = 'ADD', addedLabel = 'ADDED', className, ...p }) {
  return (
    <button
      type="button"
      aria-pressed={added}
      className={cx(
        'relative z-10 inline-flex h-[38px] w-[120px] items-center justify-center gap-1 rounded-lg border text-lg font-extrabold uppercase shadow-[0_3px_8px_rgb(0_0_0/0.12)] motion-safe:active:scale-95 motion-safe:transition-transform',
        added ? 'border-go bg-go text-white' : 'border-line bg-surface text-go hover:bg-go-wash',
        className,
      )}
      {...p}
    >
      {added ? (
        <>
          {addedLabel}
          <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        </>
      ) : (
        label
      )}
    </button>
  );
}
/** Green bottom bar that slides up once something is chosen ("View cart"). Max 800px wide, centred. */
export function StickyActionBar({ open, summary, label = 'Continue', href, onClick }) {
  const inner = (
    <>
      <span className="min-w-0 truncate">{summary}</span>
      <span className="inline-flex shrink-0 items-center gap-1.5 uppercase">
        {label}
        <span aria-hidden="true">→</span>
      </span>
    </>
  );
  const cls =
    'mx-auto flex h-12 w-full max-w-[800px] items-center justify-between gap-4 bg-go px-4 text-base font-bold text-white hover:bg-go-hover sm:rounded-t-lg';
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx(
        'fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out',
        open ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      {href ? (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
    </div>
  );
}
/** Checkout steps joined by a dashed line, each with a 40px icon square. */
export function Timeline({ className, children }) {
  return (
    <ol
      className={cx(
        'relative space-y-4 before:absolute before:top-5 before:bottom-5 before:left-5 before:border-l before:border-dashed before:border-line-strong',
        className,
      )}
    >
      {children}
    </ol>
  );
}
export function TimelineStep({ icon, done = false, children }) {
  return (
    <li className="relative grid grid-cols-[40px_1fr] gap-4">
      <span
        className={cx(
          'relative grid size-10 place-items-center rounded-lg shadow-[0_3px_8px_rgb(0_0_0/0.12)]',
          done ? 'bg-ink text-on-ink' : 'bg-surface text-ink',
        )}
      >
        {renderIcon(icon, 'size-5')}
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}
/** Native <details> accordion: no JS. Use `defaultOpen` for today's menu. */
export function Accordion({ title, badge, defaultOpen, className, children }) {
  return (
    <details open={defaultOpen} className={cx('group border-b border-line', className)}>
      <summary className="flex cursor-pointer list-none items-center gap-2 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">{title}</span>
        {badge}
        <ChevronDown aria-hidden="true" className="size-5 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
/* ---------- Forms ---------- */
const control =
  'mt-1.5 block w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-faint hover:border-faint focus:border-ink focus:outline-none disabled:opacity-50 aria-invalid:border-danger';
const controlSizes = { md: 'h-control-md', lg: 'h-control-lg' };
export function Field({ label, hint, error, children, className }) {
  return (
    <label className={cx('block text-sm font-medium text-ink', className)}>
      {label}
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-normal text-danger">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
      )}
    </label>
  );
}
export const Input = ({ className, controlSize = 'md', ...p }) => (
  <input className={cx(control, controlSizes[controlSize], className)} {...p} />
);
const chevron = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2378716c' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;
export const Select = ({ className, controlSize = 'md', style, ...p }) => (
  <select
    className={cx(
      control,
      controlSizes[controlSize],
      'appearance-none bg-[length:16px] bg-[position:right_8px_center] bg-no-repeat pr-8',
      className,
    )}
    style={{ backgroundImage: chevron, ...style }}
    {...p}
  />
);
export const Textarea = ({ className, ...p }) => <textarea className={cx(control, 'min-h-24 py-2', className)} {...p} />;
const isHeadObj = (h) => typeof h === 'object' && h !== null && !isValidElement(h) && 'label' in h;
/** Dense table: 32px header, 40px rows, hover fill. Right-align numbers with `{ label, align: 'right' }` and `<Td className="num text-right">`. */
export function Table({ head, children, empty, className }) {
  return (
    <div className={cx('overflow-x-auto rounded-xl border border-line bg-surface', className)}>
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            {head.map((h, i) => {
              const o = isHeadObj(h) ? h : { label: h };
              return (
                <th
                  key={i}
                  scope="col"
                  className={cx(
                    'relative h-8 px-3 font-medium whitespace-nowrap',
                    o.align === 'right' && 'text-right',
                    o.align === 'center' && 'text-center',
                    o.className,
                  )}
                >
                  {o.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&>tr]:transition-colors [&>tr:hover]:bg-subtle/60">{children}</tbody>
      </table>
      {empty}
    </div>
  );
}
export const Td = ({ className, ...p }) => <td className={cx('h-10 px-3 py-1.5 align-middle', className)} {...p} />;
