import { Star } from 'lucide-react';
const initials = (s) =>
  s
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
// A stable, made-up looking pass number from the name, so it changes as they type.
const passNo = (s) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100000000;
  return String(h)
    .padStart(8, '0')
    .replace(/(\d{4})(\d{4})/, '$1 $2');
};
const since = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
/** Student: a metro-card style "tiffin pass" that fills in as they type. */
export function PassCard({ name, college }) {
  return (
    <div className="relative aspect-[1.586] w-full overflow-hidden rounded-2xl bg-[#fbf7ee] p-5 text-[#0c0a09] shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)]">
      {/* pattern: little tiffin tiers */}
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-[0.07]">
        <defs>
          <pattern id="pass-pat" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
            <rect x="6" y="6" width="16" height="5" rx="2.5" fill="#0b7a43" />
            <rect x="6" y="13" width="16" height="5" rx="2.5" fill="#0b7a43" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pass-pat)" />
      </svg>
      <span aria-hidden="true" className="absolute -top-10 -right-10 size-36 rounded-full bg-accent/90" />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md bg-brand-600 text-base leading-none font-extrabold text-white">d</span>
          <span className="text-sm font-bold tracking-tight">TiffinMate tiffin pass</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xl font-extrabold tracking-tight">{name.trim() || 'Your name'}</p>
            <p className="truncate text-sm text-[#57534e]">{college.trim() || 'Your college'}</p>
            <p className="mt-2 font-mono text-xs tracking-wider text-[#57534e]">
              {passNo(name + college)} · since {since}
            </p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#0c0a09] text-base font-bold text-[#fbf7ee]">
            {initials(name) || '?'}
          </span>
        </div>
      </div>
    </div>
  );
}
/** Tiffin service: how their card will look on /kitchens. */
export function KitchenPreview({ name }) {
  const title = name.trim() ? `${name.trim().split(/\s+/)[0]}'s Kitchen` : 'Your kitchen';
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-surface text-ink shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)]">
      <div className="relative grid aspect-[2.2] place-items-center bg-brand-50 dark:bg-brand-900/60">
        <span className="text-[44px] leading-none font-extrabold tracking-tight text-brand-700 dark:text-brand-200">{initials(title)}</span>
        <span className="absolute top-3 left-3 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-[#0c0a09] uppercase">
          New
        </span>
      </div>
      <div className="px-4 pt-3 pb-4">
        <p className="truncate text-lg font-bold">{title}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-base font-semibold">
          <span className="grid size-5 place-items-center rounded-full bg-rating text-white">
            <Star aria-hidden="true" className="size-3 fill-current" strokeWidth={0} />
          </span>
          New · Lunch &amp; dinner
        </p>
        <p className="mt-0.5 truncate text-base text-muted">Your cuisines · your area</p>
      </div>
    </div>
  );
}
