'use client';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import { rupees } from '@/lib/money';
import { Accordion, AddButton, Badge, StickyActionBar, VegMark, cx } from '@/components/ui/page';
/**
 * The kitchen page's menu: plans as menu-item rows (SUBSCRIBE over a tile), then the week as day accordions.
 * The search box filters both. Choosing a plan slides up the Continue bar to checkout.
 */
export default function KitchenMenu({ plans, popularId, menu, today, slots, checkoutBase, canBuy, photo }) {
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState(null);
  const needle = q.trim().toLowerCase();
  const has = (...s) => !needle || s.some((x) => x?.toLowerCase().includes(needle));
  const shownPlans = plans.filter((p) => has(p.name, p.description, p.meals.join(' ')));
  const days = useMemo(
    () =>
      menu
        .map((d) => ({ ...d, lunch: has(d.lunch, 'lunch') ? d.lunch : null, dinner: has(d.dinner, 'dinner') ? d.dinner : null }))
        .filter((d) => d.lunch || d.dinner),
    [menu, needle],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const plan = plans.find((p) => p._id === chosen);
  return (
    <>
      <p
        className="mt-8 mb-4 flex items-center justify-center gap-3 text-sm font-medium tracking-[0.3em] text-muted uppercase"
        aria-hidden="true"
      >
        <span className="h-px w-6 bg-line-strong" />
        Menu
        <span className="h-px w-6 bg-line-strong" />
      </p>
      <label className="relative block">
        <span className="sr-only">Search in this kitchen’s menu</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
          placeholder="Search in this kitchen’s menu"
          className="h-12 w-full rounded-xl border border-line bg-surface pr-12 pl-4 text-md text-ink placeholder:text-muted focus:outline-2 focus:outline-ink"
        />
        <Search aria-hidden="true" className="absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted" />
      </label>

      <section aria-labelledby="plans-h" className="mt-6">
        <h2 id="plans-h" className="text-lg font-extrabold">
          Monthly plans ({shownPlans.length})
        </h2>
        {shownPlans.length === 0 && <p className="py-6 text-md text-muted">No plan matches “{q}”.</p>}
        <ul className="mt-4 space-y-4">
          {shownPlans.map((p, i) => (
            <li key={p._id} className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 sm:gap-6 sm:p-5">
              <div className="min-w-0 flex-1">
                <VegMark diet={p.diet ?? 'veg'} />
                {p._id === popularId && (
                  <Badge tone="accent" className="ml-2 align-middle">
                    Most popular
                  </Badge>
                )}
                <h3 className="mt-1 text-lg font-bold">{p.name}</h3>
                <p className="num text-md font-semibold">
                  {rupees(p.pricePerMonth)}
                  <span className="font-normal text-muted">/month</span>
                </p>
                <p className="num mt-0.5 text-sm font-semibold text-go">
                  ≈ {rupees(Math.round(p.pricePerMonth / (30 * p.meals.length) / 100) * 100)} a meal · 30 days
                </p>
                <p className="mt-2 line-clamp-2 text-md text-muted">
                  {p.description ?? `${p.meals.join(' and ')} delivered daily for 30 days.`}
                </p>
              </div>
              <div className="relative flex w-[120px] shrink-0 flex-col items-center sm:w-[144px]">
                {/* The kitchen's own photo, cropped differently per plan, rather than a stock dish it may not cook. */}
                <span className="relative size-[112px] overflow-hidden rounded-full bg-subtle sm:size-[136px]">
                  {photo ? (
                    <Image
                      src={photo}
                      alt=""
                      fill
                      sizes="136px"
                      unoptimized={!photo.startsWith('https://images.unsplash.com/')}
                      className={cx('object-cover', ['object-center', 'object-left', 'object-right'][i % 3])}
                    />
                  ) : (
                    <span aria-hidden="true" className="flex h-full items-center justify-center gap-2 text-muted">
                      {p.meals.includes('lunch') && <Sun className="size-7" />}
                      {p.meals.includes('dinner') && <Moon className="size-7" />}
                    </span>
                  )}
                </span>
                {canBuy && (
                  <AddButton
                    added={chosen === p._id}
                    label="Subscribe"
                    addedLabel="Added"
                    aria-label={`${chosen === p._id ? 'Remove' : 'Choose'} ${p.name}`}
                    onClick={() => setChosen(chosen === p._id ? null : p._id)}
                    className="-mt-5 w-[112px] text-base sm:w-[120px] sm:text-lg"
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
        {!canBuy && <p className="rounded-xl bg-subtle p-3 text-center text-sm text-muted">Log in with a student account to subscribe.</p>}
      </section>

      <section aria-labelledby="week-h" className="mt-8 rounded-3xl border border-line bg-surface px-5 pb-2">
        <h2 id="week-h" className="pt-6 text-lg font-extrabold">
          This week’s menu
        </h2>
        {days.length === 0 && (
          <p className="py-6 text-md text-muted">{menu.length ? `No dish matches “${q}”.` : 'This kitchen hasn’t published a menu yet.'}</p>
        )}
        {days.map((d) => (
          <Accordion
            key={`${d.day}${needle}`}
            defaultOpen={d.day === today || !!needle}
            title={
              <>
                {d.day} <span className="font-normal text-muted">({[d.lunch, d.dinner].filter(Boolean).length})</span>
              </>
            }
            badge={d.day === today ? <Badge tone="accent">Today</Badge> : undefined}
          >
            <ul className="space-y-3">
              {['lunch', 'dinner'].map((m) =>
                d[m] ? (
                  <li key={m} className="flex gap-3">
                    {m === 'lunch' ? (
                      <Sun aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
                    ) : (
                      <Moon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
                    )}
                    <div>
                      <p className="text-md font-medium">{d[m]}</p>
                      <p className="text-sm text-muted capitalize">
                        {m}
                        {slots[m] && ` · ${slots[m]}`}
                      </p>
                    </div>
                  </li>
                ) : null,
              )}
            </ul>
          </Accordion>
        ))}
      </section>

      <div className={cx('transition-[height] duration-200', plan ? 'h-16' : 'h-0')} aria-hidden="true" />
      <StickyActionBar
        open={!!plan}
        summary={plan ? `${plan.name} · ${rupees(plan.pricePerMonth)}/month` : ''}
        href={plan ? `${checkoutBase}${plan._id}` : undefined}
      />
    </>
  );
}
