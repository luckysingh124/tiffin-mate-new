import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
/** next/image for our photos: Unsplash goes through the optimiser, anything else (vendor uploads, links) is served as is. */
export function Photo({ src, alt = '', sizes, className = 'object-cover', priority }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!src.startsWith('https://images.unsplash.com/')}
      className={className}
    />
  );
}
/** Landing-page entry card: radius 32, uppercase title, grey subtitle, brand offer pill, round arrow, circular photo. */
export function EntryCard({ href, title, subtitle, offer, image }) {
  return (
    <Link
      href={href}
      className="group relative flex h-[190px] w-[200px] shrink-0 snap-start flex-col overflow-hidden rounded-[32px] bg-white p-6 text-[#0c0a09] motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-95 sm:w-[260px]"
    >
      <span className="text-lg leading-tight font-extrabold tracking-tight uppercase">{title}</span>
      <span className="mt-1 text-sm font-semibold text-[#57534e]">{subtitle}</span>
      {offer && (
        <span className="mt-2 w-fit rounded-md bg-brand-600 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white uppercase">
          {offer}
        </span>
      )}
      <span aria-hidden="true" className="absolute bottom-5 left-6 grid size-9 place-items-center rounded-full bg-brand-600 text-white">
        <ArrowRight className="size-5" strokeWidth={2.25} />
      </span>
      {image && (
        <span className="absolute -right-6 -bottom-6 size-32 overflow-hidden rounded-full sm:size-36">
          <Photo src={image} sizes="144px" />
        </span>
      )}
    </Link>
  );
}
/** Round photo with a label under it, for the "What are you craving?" two-row carousel. */
export function CuisineTile({ href, label, image }) {
  return (
    <Link href={href} className="group flex w-[120px] snap-start flex-col items-center gap-2 sm:w-[144px]">
      <span className="relative size-[120px] overflow-hidden rounded-full bg-subtle motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-95 sm:size-[144px]">
        <Photo src={image} sizes="144px" />
      </span>
      <span className="text-center text-base font-medium text-muted sm:text-lg">{label}</span>
    </Link>
  );
}
/**
 * Photo-first kitchen card (dine-out shape): 160px photo with a dark gradient, name and rating over it,
 * meta rows underneath, then green offer strips (the first filled, the rest light).
 */
export function DineCard({ href, image, name, rating, ratingCount = 0, meta, offers = [], topRight }) {
  const isNew = ratingCount < 3;
  return (
    <div className="relative w-[300px] shrink-0 snap-start sm:w-[330px]">
      <Link
        href={href}
        className="group block overflow-hidden rounded-2xl border border-line bg-surface motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[0.97]"
      >
        <div className="relative h-40 bg-subtle">
          {image ? (
            <Photo src={image} sizes="330px" />
          ) : (
            <span className="grid h-full place-items-center text-3xl font-semibold text-faint">{name[0]}</span>
          )}
          <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[rgb(27_30_36/0.9)] to-transparent" />
          <span className="absolute bottom-3 left-3 right-20 truncate text-lg font-bold text-white">{name}</span>
          <span className="absolute right-3 bottom-3 inline-flex h-6 items-center gap-1 rounded-md bg-rating px-1.5 text-sm font-bold text-white">
            {isNew ? 'New' : <span className="num">{rating.toFixed(1)}</span>}
            <Star aria-hidden="true" className="size-3 fill-current" strokeWidth={0} />
          </span>
        </div>
        <div className="space-y-1 px-3 pt-3 pb-3 text-sm text-muted">
          {meta.map(([l, r], i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate">{l}</span>
              <span className="num shrink-0">{r}</span>
            </div>
          ))}
        </div>
        {offers.length > 0 && (
          <div className="space-y-1.5 px-3 pb-3">
            {offers.map((o, i) => (
              <p
                key={o}
                className={
                  i === 0
                    ? 'rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white'
                    : 'rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-200'
                }
              >
                {o}
              </p>
            ))}
          </div>
        )}
      </Link>
      {topRight && <div className="absolute top-3 right-3">{topRight}</div>}
    </div>
  );
}
