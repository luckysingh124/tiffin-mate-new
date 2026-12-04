import Image from 'next/image';
import { cx } from '@/components/ui/page';
// Client-safe helpers (no server imports), shared by server pages and client components.
export const mealsLabel = (meals) =>
  meals.length === 2 ? 'Lunch & dinner' : meals[0] === 'dinner' ? 'Dinner' : meals.length ? 'Lunch' : '';
/**
 * A kitchen's cover photo, or a monogram tile when it has none (never a borrowed stock photo).
 * next/image only optimises allow-listed hosts; vendors may paste any URL, so those load as-is.
 */
export function Cover({ src, name, cuisine, sizes, priority, className }) {
  if (!src)
    return (
      <div
        aria-hidden="true"
        className={cx('absolute inset-0 flex flex-col items-center justify-center gap-1 bg-subtle text-muted', className)}
      >
        <span className="text-[40px] leading-none font-semibold tracking-tight">{monogram(name)}</span>
        {cuisine && <span className="text-xs">{cuisine}</span>}
      </div>
    );
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!src.startsWith('https://images.unsplash.com/')}
      className={cx('object-cover', className)}
    />
  );
}
const monogram = (name) =>
  name
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
