'use client';
import Link from 'next/link';
/**
 * Underline tabs (page sections) or a segmented control (small mode switches).
 * Items with `href` render as links (URL-driven tabs); otherwise pass `onChange`.
 */
export function Tabs({ items, value, onChange, variant = 'underline', label, className = '' }) {
  const seg = variant === 'segmented';
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`${seg ? 'inline-flex gap-0.5 rounded-lg bg-subtle p-0.5' : 'scrollbar-none flex gap-4 overflow-x-auto border-b border-line'} ${className}`}
    >
      {items.map((t) => {
        const on = t.value === value;
        const cls = seg
          ? `inline-flex h-[26px] items-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap ${on ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-line' : 'text-muted hover:text-ink'}`
          : `-mb-px inline-flex h-control-lg items-center gap-1.5 border-b-2 text-sm font-medium whitespace-nowrap ${on ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`;
        const body = (
          <>
            {t.label}
            {t.count !== undefined && <span className={`num text-xs ${on ? 'text-muted' : 'text-faint'}`}>{t.count}</span>}
          </>
        );
        return t.href ? (
          <Link key={t.value} href={t.href} role="tab" aria-selected={on} className={cls} scroll={false}>
            {body}
          </Link>
        ) : (
          <button key={t.value} type="button" role="tab" aria-selected={on} className={cls} onClick={() => onChange?.(t.value)}>
            {body}
          </button>
        );
      })}
    </div>
  );
}
