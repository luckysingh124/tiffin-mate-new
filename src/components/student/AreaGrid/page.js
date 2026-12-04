import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
const btn =
  'flex h-14 items-center justify-center rounded-2xl border border-line px-3 text-center text-sm font-medium text-ink hover:bg-subtle';
/** Bordered 56px area buttons, 4 across; beyond 8 the rest sit behind "Show more" (native details, no JS). */
export default function AreaGrid({ title, prefix, areas }) {
  if (!areas.length) return null;
  const link = (a) => (
    <Link key={a.area} href={`/kitchens?area=${encodeURIComponent(a.area)}`} className={btn}>
      <span className="line-clamp-2">
        {prefix} {a.area}
      </span>
    </Link>
  );
  return (
    <section aria-labelledby="areas-h">
      <h2 id="areas-h" className="mb-4 text-xl font-extrabold tracking-tight">
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">{areas.slice(0, 8).map(link)}</div>
      {areas.length > 8 && (
        <details className="group mt-3 sm:mt-4">
          <summary
            className={`${btn} w-full cursor-pointer list-none gap-1 font-semibold text-accent-text group-open:hidden sm:w-[calc(25%-12px)] [&::-webkit-details-marker]:hidden`}
          >
            Show more <ChevronDown className="size-4" />
          </summary>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">{areas.slice(8).map(link)}</div>
        </details>
      )}
    </section>
  );
}
