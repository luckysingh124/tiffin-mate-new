import { ChevronDown, MapPin, Search } from 'lucide-react';
import { cx } from '@/components/ui/page';
const field =
  'flex h-14 items-center gap-3 rounded-2xl bg-white px-4 text-[#0c0a09] shadow-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white';
/** The white area select + search inputs from the landing hero. A plain GET form to /kitchens. */
export default function HeroSearch({ areas, area, q, className }) {
  return (
    <form action="/kitchens" role="search" className={cx('mt-6 flex max-w-[780px] flex-col gap-3 sm:mt-8 sm:flex-row', className)}>
      <label className={`${field} relative sm:w-[300px]`}>
        <MapPin aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
        <span className="sr-only">Area</span>
        <select
          name="area"
          defaultValue={area ?? ''}
          className="h-full min-w-0 flex-1 appearance-none bg-transparent pr-6 text-md focus:outline-none"
        >
          <option value="">All areas, New Delhi</option>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 size-5 text-[#57534e]" />
      </label>
      <label className={`${field} flex-1`}>
        <span className="sr-only">Search for a kitchen, cuisine or dish</span>
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search for a kitchen, cuisine or dish"
          className="h-full min-w-0 flex-1 bg-transparent text-md placeholder:text-[#78716c] focus:outline-none"
        />
        <button aria-label="Search" className="grid size-9 shrink-0 place-items-center rounded-full text-[#57534e] hover:bg-[#f5f5f4]">
          <Search className="size-5" />
        </button>
      </label>
    </form>
  );
}
