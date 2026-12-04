import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
const cx = (...c) => c.filter(Boolean).join(' ');
/**
 * The landing-style green band. Full-bleed on public pages; `compact` is a rounded band for inside dashboards.
 * `stats` (HeroStat cards) sit in a row overlapping the band's bottom edge.
 */
export function PageHero({ title, subtitle, description, eyebrow, image, actions, stats, compact = false, className, children }) {
  return (
    <div className={cx(!!stats && (compact ? 'mb-16' : 'mb-20'), className)}>
      {/* flow-root stops the stats row's negative bottom margin collapsing through the band, so the cards hang over its edge instead of stretching it. */}
      <section
        className={cx(
          'relative flow-root bg-brand-600 text-white dark:bg-[#06301c]',
          compact ? 'rounded-[24px] px-5 pt-6 sm:px-8 sm:pt-8' : 'px-4 pt-10 sm:px-6 sm:pt-14',
          stats ? '' : compact ? 'pb-6 sm:pb-8' : 'pb-10 sm:pb-14',
        )}
      >
        {/* Only the decoration is clipped: the stats row overlaps the band's bottom edge and must not be. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="absolute -top-24 -right-24 size-72 rounded-full bg-white/5" />
        </span>
        <div className={cx('relative', !compact && 'mx-auto max-w-[1200px]')}>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="flex min-w-0 max-w-[720px] items-center gap-4">
              {image && <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-white/10 sm:size-16">{image}</span>}
              <div className="min-w-0">
                {eyebrow && <p className="mb-2 text-sm font-semibold text-white/90">{eyebrow}</p>}
                <h1
                  className={cx(
                    'font-extrabold tracking-[-0.03em] text-balance',
                    compact ? 'text-2xl sm:text-[32px] sm:leading-[38px]' : 'text-[32px] leading-[1.15] sm:text-3xl',
                  )}
                >
                  {title}
                </h1>
                {(subtitle ?? description) && (
                  <p className={cx('mt-2 text-white/90', compact ? 'text-base' : 'text-md')}>{subtitle ?? description}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {children && <div className={compact ? 'mt-5' : 'mt-8'}>{children}</div>}
          {/* auto-fit: 2, 3 or 4 stat cards always span the full band width (2 per row on phones). */}
          {stats && (
            <div
              className={cx(
                'relative z-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-3 max-sm:[&>*:last-child:nth-child(odd)]:col-span-full sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] sm:gap-4',
                compact ? 'mt-6 -mb-10' : 'mt-10 -mb-12',
              )}
            >
              {stats}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
/** A white radius-24 number card. Put 2–4 in PageHero's `stats`, or in any grid. */
export function HeroStat({ label, value, hint, icon }) {
  return (
    <div className="min-w-0 rounded-[24px] bg-surface p-4 text-ink shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)] sm:p-5 dark:border dark:border-line">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-muted">{label}</p>
        {icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
            {icon}
          </span>
        )}
      </div>
      <p className="num mt-2 truncate text-2xl font-extrabold tracking-[-0.02em]">{value}</p>
      {hint && <p className="mt-0.5 truncate text-sm text-muted">{hint}</p>}
    </div>
  );
}
/** A radius-24 white panel with a bold title and an optional action on the right. */
export function SectionCard({ title, description, action, className, children }) {
  return (
    <section className={cx('rounded-[24px] border border-line bg-surface p-5 sm:p-6', className)}>
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
/**
 * The landing's rounded-32 card, reusable: bold uppercase title, subtitle, an optional brand pill,
 * a round green arrow when it's a link, and an optional icon or image in the corner.
 */
export function FeatureCard({ href, title, subtitle, badge, icon, image, className, children }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-lg leading-tight font-extrabold tracking-tight uppercase">{title}</p>
          {subtitle && <p className="mt-1 text-sm font-semibold text-muted">{subtitle}</p>}
          {badge && (
            <span className="mt-2 inline-block rounded-md bg-brand-600 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white uppercase">
              {badge}
            </span>
          )}
        </div>
        {icon && (
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200 [&>svg]:size-5">
            {icon}
          </span>
        )}
      </div>
      {children && <div className="mt-4">{children}</div>}
      {href && (
        <span aria-hidden="true" className="mt-5 grid size-9 place-items-center rounded-full bg-brand-600 text-white">
          <ArrowRight className="size-5" strokeWidth={2.25} />
        </span>
      )}
      {image && <span className="absolute -right-6 -bottom-6 size-32 overflow-hidden rounded-full">{image}</span>}
    </>
  );
  const cls = cx(
    'relative block overflow-hidden rounded-[32px] border border-line bg-surface p-6 text-ink',
    href && 'motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[0.97]',
    className,
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
