import { SearchX } from 'lucide-react';
import { ButtonLink, DineCard, EmptyState } from '@/components/ui/page';
import AreaGrid from '@/components/student/AreaGrid/page';
import CompareToggle from '@/components/student/CompareToggle/page';
import CuisineTiles from '@/components/student/CuisineTiles/page';
import FilterChips from '@/components/student/FilterChips/page';
import HeroBand from '@/components/student/HeroBand/page';
import HeroSearch from '@/components/student/HeroSearch/page';
import VendorBand from '@/components/student/VendorBand/page';
import { mealsLabel } from '@/components/student/Cover/page';
import { rupees } from '@/lib/money';
import { browseKitchens, parseFilters, popularAreas } from '@/app/(site)/kitchens/queries';
export const metadata = { title: 'Tiffin services near you' };
export default async function Page({ searchParams }) {
  const f = parseFilters(await searchParams);
  const [kitchens, areas] = await Promise.all([browseKitchens(f), popularAreas()]);
  const only = Object.entries(f).filter(([k, v]) => v && k !== 'sort');
  const noResults =
    only.length === 1 && f.q
      ? { title: `No kitchens match “${f.q}”`, description: 'Check the spelling, or search for an area or a dish.', action: 'Clear search' }
      : { title: 'No kitchens match these filters', description: 'Remove a filter or two to see more kitchens.', action: 'Clear filters' };
  return (
    <>
      <HeroBand
        title={<>Tiffin services in {f.area ?? 'New Delhi'}</>}
        subtitle={`${kitchens.length} home ${kitchens.length === 1 ? 'kitchen' : 'kitchens'} delivering lunch and dinner by the month.`}
      >
        <HeroSearch areas={areas.map((a) => a.area)} area={f.area} q={f.q} />
      </HeroBand>

      <div className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto max-w-[1200px] px-4 py-3 sm:px-6">
          <FilterChips key={JSON.stringify(f)} f={f} areas={areas.map((a) => a.area)} />
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] space-y-14 px-4 py-8 sm:space-y-20 sm:px-6 sm:py-12">
        <section aria-labelledby="list-h" id="list" className="scroll-mt-24">
          <h2 id="list-h" className="sr-only">
            Kitchens
          </h2>
          <p className="mb-5 text-sm text-muted" aria-live="polite">
            {kitchens.length} {kitchens.length === 1 ? 'kitchen' : 'kitchens'}
          </p>
          {kitchens.length ? (
            // DineCard has a fixed rail width; in the grid it fills its column instead.
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 [&>*]:w-full!">
              {kitchens.map((k) => (
                <DineCard
                  key={k._id}
                  href={`/kitchens/${k.slug}`}
                  image={k.coverImage}
                  name={k.name}
                  rating={k.ratingAvg}
                  ratingCount={k.ratingCount}
                  meta={[
                    [k.cuisines.join(' · '), k.fromPrice !== null ? `${rupees(k.fromPrice)}/month` : ''],
                    [k.area, k.perMeal !== null ? `${mealsLabel(k.meals)} · ${rupees(k.perMeal)}/meal` : mealsLabel(k.meals)],
                  ]}
                  offers={['Skip any day, your month extends']}
                  topRight={<CompareToggle item={{ id: k._id, slug: k.slug, name: k.name }} />}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title={noResults.title}
              description={noResults.description}
              action={
                <ButtonLink href="/kitchens" variant="secondary">
                  {noResults.action}
                </ButtonLink>
              }
            />
          )}
        </section>

        <CuisineTiles title="What’s on your mind?" />
        <VendorBand />
        <AreaGrid title="Best kitchens by area" prefix="Kitchens in" areas={areas} />
      </div>
    </>
  );
}
