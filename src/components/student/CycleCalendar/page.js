'use client';
import { cx } from '@/components/ui/page';
import { dateParts, useSkip } from '../useSkip';
const cell = {
  delivered: 'text-ink',
  missed: 'text-danger',
  past: 'text-faint',
  today: 'font-bold ring-2 ring-go',
  skipped: 'text-muted line-through',
  paused: 'text-faint bg-[repeating-linear-gradient(135deg,transparent_0_4px,var(--line)_4px_5px)]',
  upcoming: 'text-ink bg-subtle',
};
const dot = { delivered: 'bg-go', skipped: 'bg-brand-300', missed: 'bg-danger' };
const legend = [
  ['delivered', 'Delivered'],
  ['skipped', 'Skipped'],
  ['missed', 'Missed'],
  ['paused', 'Paused'],
];
const longDate = (iso) => dateParts(iso).long;
/** The whole cycle, Monday-first, 40px cells. When `canSkip`, tapping a future day skips or restores it. */
export default function CycleCalendar({ id, days, canSkip }) {
  const { busy, toggle } = useSkip(id);
  const lead = days.length ? (new Date(`${days[0].date}T00:00:00Z`).getUTCDay() + 6) % 7 : 0;
  return (
    <div className="max-w-[22rem]">
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <ul className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <li key={`pad${i}`} aria-hidden="true" />
        ))}
        {days.map(({ date, state }) => {
          const n = Number(date.slice(8));
          const clickable = canSkip && (state === 'upcoming' || state === 'skipped');
          const cls = cx('relative flex size-9 flex-col items-center justify-center rounded-full text-sm num sm:size-10', cell[state]);
          const body = (
            <>
              {(n === 1 || date === days[0].date) && (
                <span className="absolute -top-0.5 text-[9px] text-muted uppercase">{dateParts(date).mon}</span>
              )}
              {n}
              {dot[state] && <span aria-hidden="true" className={cx('absolute bottom-1 size-1.5 rounded-full', dot[state])} />}
            </>
          );
          return (
            <li key={date}>
              {clickable ? (
                <button
                  onClick={() => toggle(date, state === 'skipped')}
                  disabled={busy !== null}
                  aria-label={`${longDate(date)}, ${state}. ${state === 'skipped' ? 'Restore this day' : 'Skip this day'}`}
                  aria-pressed={state === 'skipped'}
                  className={cx(cls, 'hover:bg-subtle', busy === date && 'animate-pulse')}
                >
                  {body}
                </button>
              ) : (
                <span className={cls} aria-label={`${longDate(date)}, ${state}`}>
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {legend.map(([s, l]) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className={cx('size-1.5 rounded-full', dot[s] ?? 'bg-line-strong')} />
            {l}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-full ring-2 ring-go" />
          Today
        </li>
      </ul>
      {canSkip && (
        <p className="mt-2 text-xs text-muted">Tap a future day to skip it; your plan ends a day later. Tap again to restore it.</p>
      )}
    </div>
  );
}
