'use client';
import { cx } from '@/components/ui/page';
import { dateParts, useSkip } from '../useSkip';
/** The next 7 days as 40px pills. Future delivery days toggle a skip. */
export default function WeekStrip({ id, days, canSkip }) {
  const { busy, toggle } = useSkip(id);
  return (
    <ul className="grid grid-cols-7 gap-1.5 sm:gap-3">
      {days.map((d) => {
        const { short: wd, day: n, long } = dateParts(d.date);
        const clickable = canSkip && (d.state === 'on' || d.state === 'skipped');
        // Sits on the green band: delivery days are white pills, skipped ones go see-through and struck out.
        const cls = cx(
          'flex h-16 w-full flex-col items-center justify-center rounded-full text-xs font-semibold motion-safe:transition-transform motion-safe:duration-200',
          d.state === 'today' && 'bg-surface text-ink ring-4 ring-white/35',
          d.state === 'on' && 'bg-surface text-ink motion-safe:hover:scale-95',
          d.state === 'skipped' && 'border-2 border-dashed border-white/60 text-white motion-safe:hover:scale-95',
          d.state === 'off' && 'bg-white/10 text-white/60',
          busy === d.date && 'animate-pulse',
        );
        const body = (
          <>
            <span>{wd}</span>
            <span className={cx('num text-md font-semibold', d.state === 'skipped' && 'line-through')}>{n}</span>
          </>
        );
        const label = `${long}: ${d.state === 'skipped' ? 'skipped' : d.state === 'off' ? 'no delivery' : 'delivery'}`;
        return (
          <li key={d.date}>
            {clickable ? (
              <button
                onClick={() => toggle(d.date, d.state === 'skipped')}
                disabled={busy !== null}
                aria-pressed={d.state === 'skipped'}
                aria-label={`${label}. ${d.state === 'skipped' ? 'Restore' : 'Skip'} this day`}
                className={cls}
              >
                {body}
              </button>
            ) : (
              <span aria-label={label} className={cls}>
                {body}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
