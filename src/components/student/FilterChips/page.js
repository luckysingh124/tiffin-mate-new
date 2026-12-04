'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowDownUp, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button, Dialog, Field, FilterChip, Input, Menu, MenuItem, Select, chipClass } from '@/components/ui/page';
const SORTS = [
  { value: '', label: 'Relevance' },
  { value: 'rating', label: 'Rating' },
  { value: 'price', label: 'Price: low to high' },
  { value: 'newest', label: 'Newest' },
];
/** Builds a /kitchens URL from the current filters with some keys changed (undefined removes a key). */
export function hrefWith(f, patch) {
  const next = { ...f, ...patch };
  const p = new URLSearchParams(Object.entries(next).filter(([, v]) => v));
  return `/kitchens${p.size ? `?${p}` : ''}#list`;
}
/** Swiggy-style chip bar: Filters (dialog), Sort (menu), then one-tap quick filters. All state lives in the URL. */
export default function FilterChips({ f, areas }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const is = (patch) => Object.entries(patch).every(([k, v]) => f[k] === v);
  // Quick chips toggle their own keys: tapping an active one clears them.
  const quick = (label, patch) => {
    const active = is(patch);
    const clear = Object.fromEntries(Object.keys(patch).map((k) => [k, undefined]));
    return (
      <FilterChip key={label} active={active} href={hrefWith(f, active ? clear : { ...clear, ...patch })}>
        {label}
      </FilterChip>
    );
  };
  const count = ['area', 'cuisine', 'diet', 'meals', 'minPrice', 'maxPrice', 'minRating', 'q'].filter((k) => f[k]).length;
  const sortLabel = SORTS.find((s) => s.value === (f.sort ?? ''))?.label ?? 'Relevance';
  const apply = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setOpen(false);
    router.push(hrefWith({ sort: f.sort }, data), { scroll: false });
  };
  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <FilterChip icon={SlidersHorizontal} active={false} onClick={() => setOpen(true)} className="shrink-0">
        Filters{count > 0 && <span className="num grid size-5 place-items-center rounded-full bg-ink text-xs text-on-ink">{count}</span>}
      </FilterChip>
      <Menu
        label="Sort kitchens"
        align="start"
        triggerClassName={chipClass(!!f.sort, 'shrink-0')}
        trigger={
          <>
            <ArrowDownUp className="size-4" />
            {f.sort ? sortLabel : 'Sort by'}
            <ChevronDown className="size-4" />
          </>
        }
      >
        {SORTS.map((s) => (
          <MenuItem key={s.value} checked={(f.sort ?? '') === s.value} href={hrefWith(f, { sort: s.value || undefined })}>
            {s.label}
          </MenuItem>
        ))}
      </Menu>
      {f.q && (
        <FilterChip active href={hrefWith(f, { q: undefined })} className="shrink-0">
          “{f.q}”
        </FilterChip>
      )}
      {f.area && (
        <FilterChip active href={hrefWith(f, { area: undefined })} className="shrink-0">
          {f.area}
        </FilterChip>
      )}
      {f.cuisine && (
        <FilterChip active href={hrefWith(f, { cuisine: undefined })} className="shrink-0">
          {f.cuisine}
        </FilterChip>
      )}
      {quick('Pure veg', { diet: 'veg' })}
      {quick('Ratings 4.0+', { minRating: '4' })}
      {quick('Lunch only', { meals: 'lunch' })}
      {quick('Lunch + dinner', { meals: 'both' })}
      {quick('Under ₹2,500', { minPrice: undefined, maxPrice: '2500' })}
      {quick('₹2,500–₹4,000', { minPrice: '2500', maxPrice: '4000' })}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setOpen(false);
                router.push(hrefWith({ sort: f.sort }, {}), { scroll: false });
              }}
            >
              Clear all
            </Button>
            <Button variant="go" type="submit" form="filters">
              Apply
            </Button>
          </>
        }
      >
        <form id="filters" onSubmit={apply} className="grid gap-4 sm:grid-cols-2">
          <Field label="Search" className="sm:col-span-2">
            <Input name="q" type="search" defaultValue={f.q} placeholder="Kitchen, cuisine or dish" />
          </Field>
          <Field label="Area">
            <Select name="area" defaultValue={f.area ?? ''}>
              <option value="">All areas</option>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </Select>
          </Field>
          <Field label="Diet">
            <Select name="diet" defaultValue={f.diet ?? ''}>
              <option value="">Veg & non-veg</option>
              <option value="veg">Pure veg</option>
              <option value="nonveg">Non-veg</option>
            </Select>
          </Field>
          <Field label="Meals">
            <Select name="meals" defaultValue={f.meals ?? ''}>
              <option value="">Any</option>
              <option value="lunch">Lunch only</option>
              <option value="dinner">Dinner only</option>
              <option value="both">Lunch + dinner</option>
            </Select>
          </Field>
          <Field label="Rating">
            <Select name="minRating" defaultValue={f.minRating ?? ''}>
              <option value="">Any rating</option>
              <option value="4.5">4.5+</option>
              <option value="4">4.0+</option>
              <option value="3.5">3.5+</option>
            </Select>
          </Field>
          <Field label="Min ₹/month">
            <Input name="minPrice" type="number" inputMode="numeric" min={0} step={100} defaultValue={f.minPrice} placeholder="0" />
          </Field>
          <Field label="Max ₹/month">
            <Input name="maxPrice" type="number" inputMode="numeric" min={0} step={100} defaultValue={f.maxPrice} placeholder="Any" />
          </Field>
          <input type="hidden" name="cuisine" value={f.cuisine ?? ''} />
        </form>
      </Dialog>
    </div>
  );
}
