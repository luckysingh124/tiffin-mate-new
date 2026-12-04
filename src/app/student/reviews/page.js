import Link from 'next/link';
import { Star, UtensilsCrossed } from 'lucide-react';
import { ButtonLink, EmptyState, HeroStat, PageHero } from '@/components/ui/page';
import { Pill } from '@/components/student/Band/page';
import { Cover } from '@/components/student/Cover/page';
import ReviewForm from '@/components/student/ReviewForm/page';
import { connectDB } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { Kitchen, Payment, Review } from '@/models';
export const metadata = { title: 'My reviews' };
export default async function Page() {
  const { user } = await requireRole('student');
  await connectDB();
  // Only kitchens the student has paid for can be reviewed (the API checks the same).
  const kitchenIds = await Payment.distinct('kitchenId', { studentId: user.id, status: 'paid' });
  const [kitchens, reviews] = await Promise.all([
    Kitchen.find({ _id: { $in: kitchenIds } })
      .select('name slug coverImage area')
      .lean(),
    Review.find({ studentId: user.id }).lean(),
  ]);
  const mine = new Map(reviews.map((r) => [String(r.kitchenId), r]));
  return (
    <>
      <PageHero
        compact
        className="mb-8"
        title="My reviews"
        subtitle="One review per kitchen. Your rating helps other students choose."
        stats={
          kitchens.length > 0 && (
            <>
              <HeroStat label="Kitchens to review" value={kitchens.length} icon={<UtensilsCrossed className="size-4" />} />
              <HeroStat
                label="Reviewed"
                value={reviews.length}
                hint={reviews.length < kitchens.length ? `${kitchens.length - reviews.length} waiting` : 'All done'}
                icon={<Star className="size-4" />}
              />
            </>
          )
        }
      />
      {kitchens.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Nothing to review yet"
          description="Once you’ve paid for a month with a kitchen, you can rate it here."
          action={
            <ButtonLink href="/kitchens" variant="go">
              Explore kitchens
            </ButtonLink>
          }
        />
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {kitchens.map((k) => {
            const r = mine.get(String(k._id));
            return (
              <li key={String(k._id)} className="rounded-[32px] border border-line bg-surface p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-subtle">
                    <Cover src={k.coverImage} name={k.name} sizes="56px" className="[&>span:first-child]:text-base" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/kitchens/${k.slug}`} className="block truncate text-lg font-extrabold tracking-tight hover:underline">
                      {k.name}
                    </Link>
                    <p className="truncate text-sm text-muted">
                      {r ? `Reviewed ${new Date(r.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : k.area}
                      {r?.hidden && ' · hidden by moderators'}
                    </p>
                  </div>
                  {!r && <Pill>Rate it</Pill>}
                </div>
                <ReviewForm kitchenId={String(k._id)} initial={r ? { rating: r.rating, comment: r.comment } : undefined} />
                {r?.vendorReply && (
                  <p className="mt-4 rounded-[20px] bg-subtle p-4 text-sm text-muted">
                    <span className="font-bold text-ink">Reply from {k.name}:</span> {r.vendorReply}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
