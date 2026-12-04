import { cx } from '@/components/ui/page';
/** The landing cards' green offer pill ("27 DAYS LEFT"). `soft` is the pale variant for use on white. */
export function Pill({ soft, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-extrabold tracking-wide uppercase',
        soft ? 'bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200' : 'bg-brand-600 text-white',
        className,
      )}
    >
      {children}
    </span>
  );
}
