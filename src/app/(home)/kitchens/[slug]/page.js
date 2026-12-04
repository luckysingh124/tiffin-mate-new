import Link from 'next/link';
import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import { CalendarX2, PauseCircle, Smartphone } from 'lucide-react';
import { RatingBadge, ScrollRow } from '@/components/ui/page';
import HeroBand from '@/components/student/HeroBand/page';
import { Cover } from '@/components/student/KitchenCard/page';
import CompareToggle from '@/components/student/CompareToggle/page';
import KitchenMenu from '@/components/student/KitchenMenu/page';
import { rupees } from '@/lib/money';
import { getSession, roleOf } from '@/lib/session';
import { todayISO } from '@/lib/subscription';
import { Review, Subscription } from '@/models';
import { kitchenWithPlans, weekdayOf } from '@/app/(site)/kitchens/queries';
export async function generateMetadata({ params }) {
  const data = await kitchenWithPlans({ slug: (await params).slug });
  return data ? { title: `${data.kitchen.name}, ${data.kitchen.area}`, description: data.kitchen.tagline ?? undefined } : {};
}
const perks = [
  { icon: CalendarX2, title: 'Skip any day', body: 'Your month extends by a day' },
  { icon: PauseCircle, title: 'Pause anytime', body: 'Going home? Paused days come back' },
  { icon: Smartphone, title: 'Pay once by UPI', body: 'One payment covers 30 days' },
];
const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
export default async function Page({ params }) {
  const { slug } = await params;
  const data = await kitchenWithPlans({ slug });
  if (!data) notFound();
  const { kitchen: k, plans } = data;
  const [session, reviews, popular] = await Promise.all([
    getSession(),
    Review.find({ kitchenId: k._id, hidden: false }).sort({ updatedAt: -1 }).limit(12).lean(),
    Subscription.aggregate([
      { $match: { kitchenId: new mongoose.Types.ObjectId(k._id), status: { $ne: 'pending_payment' } } },
      { $group: { _id: '$planId', n: { $sum: 1 } } },
      { $sort: { n: -1 } },
      { $limit: 1 },
    ]),
  ]);
  const role = session && roleOf(session.user);
  const checkoutBase = session ? '/student/subscribe/' : `/login?next=${encodeURIComponent('/student/subscribe/')}`;
  const popularId = popular[0] && popular[0].n >= 2 ? String(popular[0]._id) : undefined;
  const slots = k.deliverySlots ?? {};
  return (
    <>
      <HeroBand
        eyebrow={
          <nav aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">
              Home
            </Link>{' '}
            /{' '}
            <Link href={`/kitchens?area=${encodeURIComponent(k.area)}`} className="hover:text-white">
              {k.area}
            </Link>{' '}
            / <span className="text-white">{k.name}</span>
          </nav>
        }
        title={k.name}
        subtitle={k.tagline}
        inner="grid gap-x-10 lg:grid-cols-[1fr_420px] lg:content-end lg:[&>*]:col-start-1"
      >
        <div className="mt-4 space-y-3">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-md font-bold">
            <span className="rounded-lg bg-white px-2 py-1 text-[#0c0a09]">
              <RatingBadge value={k.ratingAvg} count={k.ratingCount} />
            </span>
            {k.ratingCount >= 3 && <span className="num">{k.ratingCount} ratings</span>}
            {plans[0] && (
              <>
                <span aria-hidden="true">•</span>
                <span className="num">{rupees(plans[0].pricePerMonth)}/month onwards</span>
              </>
            )}
          </p>
          <p className="flex flex-wrap gap-x-3 text-sm font-semibold">
            {k.cuisines.map((c) => (
              <Link
                key={c}
                href={`/kitchens?cuisine=${encodeURIComponent(c)}`}
                className="underline decoration-white/50 underline-offset-2 hover:decoration-white"
              >
                {c}
              </Link>
            ))}
          </p>
          <p className="num flex flex-wrap gap-x-4 text-sm text-white/85">
            <span>Kitchen in {k.area}</span>
            <span>Delivery {[slots.lunch, slots.dinner].filter(Boolean).join(' · ')}</span>
          </p>
          <CompareToggle item={{ id: k._id, slug: k.slug, name: k.name }} />
        </div>
        <div className="relative order-first mb-6 aspect-[4/3] overflow-hidden rounded-[32px] bg-brand-700 lg:order-none lg:col-start-2! lg:row-span-4 lg:row-start-1 lg:mb-0">
          <Cover
            src={k.coverImage}
            name={k.name}
            cuisine={k.cuisines[0]}
            sizes="(min-width: 1024px) 420px, 100vw"
            priority
            className="text-white/80"
          />
        </div>
      </HeroBand>

      <div className="mx-auto max-w-[800px] px-4 pt-8">
        <section aria-labelledby="perks-h" className="mt-6">
          <h2 id="perks-h" className="mb-3 text-lg font-extrabold">
            Why students like it
          </h2>
          <ul className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {perks.map(({ icon: Icon, title, body }) => (
              <li
                key={title}
                className="flex h-[76px] w-[280px] shrink-0 snap-start items-center gap-3 rounded-3xl border border-line bg-surface p-3 sm:w-auto sm:min-w-0 sm:flex-1"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-go-wash text-go">
                  <Icon className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block text-md font-bold">{title}</span>
                  <span className="block truncate text-sm text-muted">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {plans.length ? (
          <KitchenMenu
            photo={k.coverImage}
            plans={plans}
            popularId={popularId}
            menu={k.weeklyMenu}
            today={weekdayOf(todayISO())}
            slots={slots}
            checkoutBase={checkoutBase}
            canBuy={!session || role === 'student'}
          />
        ) : (
          <p className="mt-10 rounded-3xl border border-line bg-surface p-4 text-center text-md text-muted">
            This kitchen has no open plans right now. Check back soon.
          </p>
        )}

        <div className="py-10">
          {reviews.length ? (
            <ScrollRow title={k.ratingCount >= 3 ? `Reviews · ${k.ratingAvg.toFixed(1)} from ${k.ratingCount}` : 'Reviews'} gap="gap-4">
              {reviews.map((r) => (
                <article
                  key={String(r._id)}
                  className="flex h-[190px] w-[300px] shrink-0 snap-start flex-col rounded-3xl border border-line p-5 sm:w-[360px]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate font-bold">{r.studentName ?? 'Student'}</p>
                    <RatingBadge value={r.rating} />
                  </div>
                  <p className="text-xs text-muted">{fmt(r.updatedAt)}</p>
                  {r.comment && <p className="mt-2 line-clamp-2 text-md">{r.comment}</p>}
                  {r.vendorReply && (
                    <p className="mt-auto line-clamp-2 border-l-2 border-line-strong pl-2 text-sm text-muted">
                      <span className="font-semibold text-ink">Kitchen:</span> {r.vendorReply}
                    </p>
                  )}
                </article>
              ))}
            </ScrollRow>
          ) : (
            <p className="text-md text-muted">No reviews yet. Students who have subscribed and paid can leave one.</p>
          )}
        </div>
      </div>
    </>
  );
}
