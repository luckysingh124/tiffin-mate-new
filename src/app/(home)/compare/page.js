import Link from 'next/link';
import { ArrowLeft, Scale } from 'lucide-react';
import { ButtonLink, EmptyState, RatingBadge, VegMark, cx } from '@/components/ui/page';
import HeroBand from '@/components/student/HeroBand/page';
import { Cover } from '@/components/student/KitchenCard/page';
import { rupees } from '@/lib/money';
import { todayISO } from '@/lib/subscription';
import { kitchenWithPlans, mealsLabel, weekdayOf } from '@/app/(site)/kitchens/queries';
export const metadata = { title: 'Compare kitchens' };
const dietLabel = (d) => (d === 'nonveg' ? 'Non-veg' : d === 'both' ? 'Veg and non-veg' : 'Pure veg');
export default async function Page({ searchParams }) {
  const raw = (await searchParams).ids;
  const ids = [...new Set(String(raw ?? '').split(','))].filter((id) => /^[a-f\d]{24}$/i.test(id)).slice(0, 3);
  const rows = (await Promise.all(ids.map((_id) => kitchenWithPlans({ _id })))).filter((r) => r !== null);
  const today = weekdayOf(todayISO());
  if (rows.length < 2)
    return (
      <>
        <HeroBand title="Compare kitchens" subtitle="Tick “Compare” on up to three kitchen cards to see them side by side." />
        <div className="mx-auto max-w-3xl px-4 py-12">
          <EmptyState
            icon={Scale}
            title="Pick at least two kitchens"
            description="Use the Compare chip on any kitchen card, then open the compare bar at the bottom."
            action={
              <ButtonLink href="/kitchens" variant="go">
                Browse kitchens
              </ButtonLink>
            }
          />
        </div>
      </>
    );
  // `text` is what we compare to spot rows that are the same for every kitchen.
  const spec = [
    {
      label: 'Starts at',
      text: ({ plans }) => (plans[0] ? `${rupees(plans[0].pricePerMonth)}/month` : '—'),
      cell: ({ plans }) =>
        plans[0] ? (
          <>
            <span className="num text-lg font-extrabold">{rupees(plans[0].pricePerMonth)}</span>
            <span className="text-muted">/month</span>
            <span className="block text-xs text-muted">{plans[0].name}</span>
          </>
        ) : (
          '—'
        ),
    },
    {
      label: 'Rating',
      text: ({ kitchen: k }) => `${k.ratingAvg}/${k.ratingCount}`,
      cell: ({ kitchen: k }) => <RatingBadge value={k.ratingAvg} count={k.ratingCount} showCount />,
    },
    {
      label: 'Diet',
      text: ({ kitchen: k }) => dietLabel(k.diet),
      cell: ({ kitchen: k }) => (
        <span className="inline-flex items-center gap-2">
          <VegMark diet={k.diet ?? 'veg'} />
          {dietLabel(k.diet)}
        </span>
      ),
    },
    { label: 'Cuisines', text: ({ kitchen: k }) => k.cuisines.join(', ') },
    { label: 'Meals', text: ({ plans }) => mealsLabel([...new Set(plans.flatMap((p) => p.meals))]) || '—' },
    {
      label: 'Plans',
      text: ({ plans }) => plans.map((p) => p.name + p.pricePerMonth).join(),
      cell: ({ plans }) => (
        <ul className="space-y-0.5">
          {plans.map((p) => (
            <li key={p._id}>
              {p.name} · <span className="num">{rupees(p.pricePerMonth)}</span>
            </li>
          ))}
        </ul>
      ),
    },
    { label: 'Area', text: ({ kitchen: k }) => k.area },
    {
      label: 'Delivery',
      text: ({ kitchen: k }) => `Lunch ${k.deliverySlots?.lunch} · Dinner ${k.deliverySlots?.dinner}`,
      cell: ({ kitchen: k }) => (
        <span className="num">
          Lunch {k.deliverySlots?.lunch}
          <br />
          Dinner {k.deliverySlots?.dinner}
        </span>
      ),
    },
    {
      label: `${today}’s menu`,
      text: ({ kitchen: k }) => JSON.stringify(k.weeklyMenu.find((m) => m.day === today) ?? null),
      cell: ({ kitchen: k }) => {
        const d = k.weeklyMenu.find((m) => m.day === today);
        return d ? (
          <>
            Lunch: {d.lunch ?? '—'}
            <br />
            Dinner: {d.dinner ?? '—'}
          </>
        ) : (
          '—'
        );
      },
    },
  ];
  return (
    <>
      <HeroBand
        title="Compare kitchens"
        subtitle={`${rows.map((r) => r.kitchen.name).join(', ')}. Rows that are the same for every kitchen are dimmed.`}
      />
      <div className="mx-auto max-w-[1200px] overflow-x-clip px-4 sm:px-6">
        <div className="scrollbar-none -mx-4 -mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {rows.map((r) => (
            <article
              key={r.kitchen._id}
              className="w-[300px] shrink-0 snap-start overflow-hidden rounded-[32px] border border-line bg-surface shadow-sm lg:w-auto"
            >
              <div className="relative aspect-[3/2] bg-subtle">
                <Cover
                  src={r.kitchen.coverImage}
                  name={r.kitchen.name}
                  cuisine={r.kitchen.cuisines[0]}
                  sizes="(min-width: 1024px) 400px, 300px"
                />
              </div>
              <div className="p-5">
                <Link href={`/kitchens/${r.kitchen.slug}`} className="text-lg font-extrabold hover:underline">
                  {r.kitchen.name}
                </Link>
                <p className="text-sm text-muted">{r.kitchen.tagline}</p>
                <dl className="mt-4 divide-y divide-line text-sm">
                  {spec.map((s) => {
                    const same = new Set(rows.map(s.text)).size === 1;
                    return (
                      <div key={s.label} className={cx('grid grid-cols-[6.5rem_1fr] gap-3 py-2.5', same && 'text-muted')}>
                        <dt className="text-xs font-semibold text-muted">
                          {s.label}
                          {same && <span className="block font-normal">Same for all</span>}
                        </dt>
                        <dd className="min-w-0">{(s.cell ?? s.text)(r)}</dd>
                      </div>
                    );
                  })}
                </dl>
                <ButtonLink href={`/kitchens/${r.kitchen.slug}`} variant="go" className="mt-4 w-full">
                  See plans
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>
        <Link href="/kitchens" className="mt-6 mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" />
          Back to kitchens
        </Link>
      </div>
    </>
  );
}
