import SiteHeader from '@/components/SiteHeader/page';
import HeroSearch from '@/components/student/HeroSearch/page';
import VendorBand from '@/components/student/VendorBand/page';
import { DineCard, EntryCard, ScrollRow } from '@/components/ui/page';
import AreaGrid from '@/components/student/AreaGrid/page';
import CuisineTiles from '@/components/student/CuisineTiles/page';
import { ENTRY_PHOTOS } from '@/lib/images';
import { rupees } from '@/lib/money';
import { browseKitchens, cheapestPerMeal, mealsLabel, popularAreas } from '@/app/(site)/kitchens/queries';
export default async function Home() {
  const [top, areas, perMeal] = await Promise.all([browseKitchens({}, 8), popularAreas(), cheapestPerMeal()]);
  return (
    <>
      <section className="bg-brand-600 pb-10 text-white sm:pb-14 dark:bg-[#06301c]">
        <SiteHeader variant="hero" />
        <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 sm:pt-10">
          <h1 className="mx-auto max-w-[640px] text-center text-[32px] leading-[1.15] font-extrabold tracking-tight sm:text-4xl">
            Ghar ka khana, delivered daily. Subscribe in a minute.
          </h1>
          <HeroSearch areas={areas.map((a) => a.area)} className="mx-auto" />
          <div className="scrollbar-none -mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 sm:mt-10 sm:justify-center sm:gap-6">
            <EntryCard
              href="/kitchens"
              title="Tiffin plans"
              subtitle="From home kitchens"
              offer={perMeal ? `From ${rupees(perMeal)} a meal` : undefined}
              image={ENTRY_PHOTOS.plans}
            />
            <EntryCard href="/compare" title="Compare" subtitle="Up to 3 kitchens" offer="Side by side" image={ENTRY_PHOTOS.compare} />
            <EntryCard
              href="/signup?as=vendor"
              title="For kitchens"
              subtitle="Start your tiffin service"
              offer="Zero listing fee"
              image={ENTRY_PHOTOS.kitchens}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-14 px-4 py-12 sm:space-y-20 sm:px-6 sm:py-16">
        <CuisineTiles title="What are you craving?" rows={2} />

        {top.length > 0 && (
          <ScrollRow title="Top-rated kitchens near you" gap="gap-4 sm:gap-6">
            {top.map((k) => (
              <DineCard
                key={k._id}
                href={`/kitchens/${k.slug}`}
                image={k.coverImage}
                name={k.name}
                rating={k.ratingAvg}
                ratingCount={k.ratingCount}
                meta={[
                  [k.cuisines.join(' · '), k.fromPrice !== null ? `${rupees(k.fromPrice)}/month` : ''],
                  [k.area, mealsLabel(k.meals)],
                ]}
                offers={['Skip any day, your month extends', 'Pay once a month by UPI']}
              />
            ))}
          </ScrollRow>
        )}

        <VendorBand />

        <AreaGrid title="Areas we deliver in" prefix="Tiffin services in" areas={areas} />
      </div>
    </>
  );
}
