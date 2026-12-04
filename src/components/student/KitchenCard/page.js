import Link from 'next/link';
import { rupees } from '@/lib/money';
import { RatingBadge, cx } from '@/components/ui/page';
import { Cover, mealsLabel } from '../Cover/page';
export { Cover };
import CompareToggle from '../CompareToggle/page';
/** Kitchen card: image-first, no box. On phones it turns into a row (120px image left). */
export default function KitchenCard({ k, compare = true, priority, row = true, className }) {
  return (
    <article
      className={cx(
        'group relative min-w-0 transition-transform duration-200 ease-out active:scale-95 motion-reduce:transform-none sm:hover:scale-95',
        row ? 'flex gap-4 sm:block' : 'block',
        className,
      )}
    >
      <div
        className={cx(
          'relative shrink-0 overflow-hidden rounded-2xl bg-subtle',
          row ? 'h-32 w-[120px] sm:h-auto sm:w-full sm:aspect-[3/2]' : 'aspect-[3/2] w-full',
        )}
      >
        <Cover
          src={k.coverImage}
          name={k.name}
          cuisine={k.cuisines[0]}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 120px"
          priority={priority}
        />
        {k.perMeal !== null && (
          <>
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-[rgb(27_30_36/0.9)]" />
            <p
              className={cx(
                'absolute bottom-2 left-3 font-extrabold tracking-[-0.3px] text-white uppercase',
                row ? 'text-sm sm:text-xl' : 'text-xl',
              )}
            >
              {rupees(k.perMeal)}/meal
            </p>
          </>
        )}
        {compare && (
          <div className="absolute top-2 right-2 z-10">
            <CompareToggle item={{ id: k._id, slug: k.slug, name: k.name }} />
          </div>
        )}
      </div>
      <div className={cx('min-w-0', row ? 'flex-1 py-1 sm:px-3 sm:pt-3' : 'px-3 pt-3')}>
        <h3 className="truncate text-lg leading-6 font-bold">
          {/* Stretched link: the whole card is clickable; the compare chip sits above it. */}
          <Link href={`/kitchens/${k.slug}`} className="after:absolute after:inset-0">
            {k.name}
          </Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-md font-semibold">
          <RatingBadge value={k.ratingAvg} count={k.ratingCount} />
          {k.meals.length > 0 && (
            <>
              <span aria-hidden="true">•</span>
              <span>{mealsLabel(k.meals)}</span>
            </>
          )}
        </p>
        <p className="mt-0.5 truncate text-md text-muted">{k.cuisines.join(', ')}</p>
        <p className="truncate text-md text-muted">
          {k.area}
          {k.fromPrice !== null && <span className="sm:hidden"> · from {rupees(k.fromPrice)}/mo</span>}
        </p>
      </div>
    </article>
  );
}
export function KitchenCardSkeleton() {
  return (
    <div className="flex gap-4 sm:block" aria-hidden="true">
      <div className="h-32 w-[120px] shrink-0 animate-pulse rounded-2xl bg-subtle sm:aspect-[3/2] sm:h-auto sm:w-full" />
      <div className="flex-1 space-y-2 py-1 sm:px-3 sm:pt-3">
        <div className="h-5 w-2/3 animate-pulse rounded bg-subtle" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-subtle" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-subtle" />
      </div>
    </div>
  );
}
