import Link from 'next/link';
import { Check, CircleAlert } from 'lucide-react';
import { PageHero, Photo, cx } from '@/components/ui/page';
import { rupees } from '@/lib/money';
/** The green band every vendor page opens with: page title, kitchen name and its cover as a thumbnail. Pass HeroStats as `stats`. */
export function VendorHero({ title, kitchen, subtitle, actions, stats }) {
  return (
    <PageHero
      compact
      className={stats ? undefined : 'mb-6'} // with stats, PageHero adds its own bottom space
      title={title}
      subtitle={subtitle ?? kitchen?.name}
      image={kitchen?.coverImage ? <Photo src={kitchen.coverImage} alt="" sizes="64px" /> : undefined}
      actions={actions}
      stats={stats}
    />
  );
}
/** Dashboards show whole rupees; exact paise belong on receipts. */
export const inr = (paise) => rupees(Math.round(paise / 100) * 100);
/** "Wed, 3 Dec" for an ISO date, without timezone surprises. */
export const shortDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
export const dayMonth = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export function SectionHeader({ title, description, action }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div>
        <h2 className="text-md font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Checklist({ items }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((c) => (
        <li key={c.label}>
          <Link href={c.href} className="flex h-12 items-center gap-3 px-5 text-base hover:bg-subtle">
            <span
              aria-hidden="true"
              className={cx(
                'grid size-5 shrink-0 place-items-center rounded-full',
                c.done ? 'bg-go text-white' : 'border-2 border-line-strong',
              )}
            >
              {c.done && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span className={c.done ? 'text-muted' : 'font-medium'}>{c.label}</span>
            <span className="sr-only">{c.done ? '(done)' : '(to do)'}</span>
            {!c.done && <span className="ml-auto text-sm font-semibold text-go">Set up →</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
/**
 * The one state a pending or rejected kitchen sees on Today: where it is in review, plus what to prepare meanwhile.
 * No KPIs and no delivery run, since nothing can be sold yet.
 */
export function ReviewState({ status, note, submitted, checklist }) {
  const rejected = status === 'rejected';
  const steps = [
    { label: 'Submitted', hint: submitted, state: 'done' },
    {
      label: rejected ? 'Changes needed' : 'Under review',
      hint: rejected ? 'Update your profile and we’ll look again' : 'Usually within a day',
      state: rejected ? 'error' : 'current',
    },
    { label: 'Live', hint: 'Students can find and subscribe', state: 'todo' },
  ];
  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-[24px] border border-line bg-surface">
        <div className="p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight">
            {rejected ? 'Your kitchen needs a few changes' : 'Your kitchen is under review'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {rejected
              ? 'Students can’t see your kitchen until it’s approved.'
              : 'Students can’t see your kitchen yet. We’ll approve it once we’ve checked your details.'}
          </p>
          {note && (
            <p className="mt-4 flex gap-2 rounded-lg bg-subtle px-3 py-2.5 text-sm">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <span>
                <span className="font-medium">Note from TiffinMate:</span> {note}
              </span>
            </p>
          )}
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.label} className="flex gap-3 sm:flex-col sm:gap-2">
                <div className="flex items-center gap-2 sm:w-full">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold',
                      s.state === 'done' && 'bg-go text-white',
                      s.state === 'current' && 'border-2 border-go text-go',
                      s.state === 'error' && 'border-2 border-danger text-danger',
                      s.state === 'todo' && 'border border-line-strong text-faint',
                    )}
                  >
                    {s.state === 'done' ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                  </span>
                  {i < steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-line sm:block" />}
                </div>
                <div>
                  <p className={cx('text-sm font-medium', s.state === 'todo' && 'text-muted')}>{s.label}</p>
                  <p className="text-xs text-muted">{s.hint}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        {rejected && (
          <div className="border-t border-line px-5 py-3 sm:px-6">
            <Link
              href="/vendor/kitchen"
              className="inline-flex h-9 items-center rounded-full bg-go px-4 text-sm font-bold text-white hover:bg-go-hover"
            >
              Edit kitchen profile
            </Link>
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          title="Get ready to go live"
          description={
            checklist.every((c) => c.done)
              ? 'All done. Students can subscribe the moment you’re approved.'
              : 'Finish these while you wait, so students can subscribe the moment you’re approved.'
          }
        />
        <div className="overflow-hidden rounded-[24px] border border-line bg-surface">
          <Checklist items={checklist} />
        </div>
      </div>
    </div>
  );
}
