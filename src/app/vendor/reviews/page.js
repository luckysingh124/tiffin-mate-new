import { MessageSquareReply, Star } from 'lucide-react';
import { Avatar, EmptyState, HeroStat, Tabs } from '@/components/ui/page';
import { Review } from '@/models';
import { requireMyKitchen } from '../_lib';
import { VendorHero } from '../_ui/page';
import ReplyBox from './_ReplyBox/page';
export default async function ReviewsPage({ searchParams }) {
  const { kitchen } = await requireMyKitchen();
  const all = await Review.find({ kitchenId: kitchen._id, hidden: false }).sort({ createdAt: -1 }).lean();
  const unanswered = all.filter((r) => !r.vendorReply);
  const show = (await searchParams).show === 'unanswered' ? 'unanswered' : 'all';
  const reviews = show === 'unanswered' ? unanswered : all;
  const dist = [5, 4, 3, 2, 1].map((star) => ({ star, n: all.filter((r) => r.rating === star).length }));
  return (
    <>
      <VendorHero
        title="Reviews"
        subtitle="Your replies are public. A kind, specific reply wins students over."
        kitchen={kitchen}
        stats={
          all.length > 0 && (
            <>
              <HeroStat
                icon={<Star />}
                label="Rating"
                value={kitchen.ratingAvg.toFixed(1)}
                hint={`${kitchen.ratingCount} review${kitchen.ratingCount === 1 ? '' : 's'}`}
              />
              <HeroStat
                icon={<MessageSquareReply />}
                label="Needs a reply"
                value={unanswered.length}
                hint={unanswered.length ? 'Reply to keep students' : 'All caught up'}
              />
            </>
          )
        }
      />
      {all.length === 0 ? (
        <div className="rounded-[24px] border border-line bg-surface">
          <EmptyState icon={Star} title="No reviews yet" description="Subscribers can review your kitchen once they’ve had your food." />
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[24px] border border-line bg-surface px-6 py-5">
            <div>
              <p className="num inline-flex items-center gap-1.5 rounded-full bg-go px-3 py-1 text-2xl font-extrabold text-white">
                {kitchen.ratingAvg.toFixed(1)} <Star className="size-5 fill-current" strokeWidth={0} />
              </p>
              <p className="text-xs text-muted">
                {kitchen.ratingCount} review{kitchen.ratingCount === 1 ? '' : 's'}
              </p>
            </div>
            <ul className="min-w-48 flex-1 space-y-1" aria-label="Rating breakdown">
              {dist.map(({ star, n }) => (
                <li key={star} className="flex items-center gap-2 text-xs">
                  <span className="num w-3 text-muted">{star}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-subtle">
                    <span className="block h-full rounded-full bg-go" style={{ width: `${(n / all.length) * 100}%` }} />
                  </span>
                  <span className="num w-5 text-right text-muted">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          <Tabs
            label="Filter reviews"
            value={show}
            className="mb-4"
            items={[
              { value: 'all', label: 'All', href: '/vendor/reviews', count: all.length },
              { value: 'unanswered', label: 'Needs a reply', href: '/vendor/reviews?show=unanswered', count: unanswered.length },
            ]}
          />
          {reviews.length === 0 ? (
            <EmptyState icon={Star} title="You’ve replied to every review" />
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {reviews.map((r) => (
                <li key={String(r._id)} className="rounded-[24px] border border-line bg-surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Avatar
                      name={r.studentName ?? 'Student'}
                      size="lg"
                      className="border-0 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200"
                    />
                    <p className="text-md font-bold">{r.studentName ?? 'Student'}</p>
                    <span
                      className="num inline-flex items-center gap-1 rounded-full bg-go px-2 py-0.5 text-sm font-bold text-white"
                      aria-label={`${r.rating} out of 5 stars`}
                    >
                      {r.rating} <Star className="size-3 fill-current" strokeWidth={0} aria-hidden="true" />
                    </span>
                    <time className="ml-auto text-xs text-muted" dateTime={r.createdAt.toISOString()}>
                      {r.createdAt.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        timeZone: 'Asia/Kolkata',
                      })}
                    </time>
                  </div>
                  <p className="mt-3 text-base">{r.comment || <span className="text-muted">No comment, just a rating.</span>}</p>
                  <ReplyBox id={String(r._id)} reply={r.vendorReply ?? ''} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
