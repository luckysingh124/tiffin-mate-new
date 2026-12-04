import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHero } from '@/components/ui/page';
import { LiveTrackingMap } from '@/components/tracking';
import { Cover } from '@/components/student/Cover/page';
import TrackPanel from './_TrackPanel/page';
import { connectDB } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { Delivery, Kitchen } from '@/models';
import { weekdayOf } from '@/app/(site)/kitchens/queries';
export const metadata = { title: 'Track your tiffin' };
const headline = {
  preparing: (m) => `Your ${m} is being prepared`,
  out_for_delivery: (m) => `Your ${m} is on the way`,
  delivered: (m) => `Your ${m} was delivered`,
  missed: (m) => `Your ${m} was missed`,
};
export default async function Page({ params }) {
  const { user } = await requireRole('student');
  const { deliveryId } = await params;
  if (!/^[a-f\d]{24}$/i.test(deliveryId)) notFound();
  await connectDB();
  // Only the student it's for can watch a delivery.
  const d = await Delivery.findOne({ _id: deliveryId, studentId: user.id }).lean();
  if (!d) notFound();
  const k = await Kitchen.findById(d.kitchenId).select('name coverImage weeklyMenu').lean();
  const dish = k?.weeklyMenu?.find((m) => m.day === weekdayOf(d.date))?.[d.meal];
  const status = d.status ?? 'preparing';
  return (
    <div className="max-w-6xl">
      <PageHero
        compact
        className="mb-6"
        image={<Cover src={k?.coverImage} name={k?.name ?? ''} sizes="64px" className="[&>span:first-child]:text-lg" />}
        eyebrow={
          <Link href="/student" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Today
          </Link>
        }
        title={(headline[status] ?? headline.preparing)(d.meal)}
        subtitle={[dish, k?.name].filter(Boolean).join(' · ')}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Live map" className="overflow-hidden rounded-[32px] border border-line bg-surface">
          <LiveTrackingMap deliveryId={deliveryId} pollMs={4000} height={420} />
        </section>
        <aside>
          <TrackPanel deliveryId={deliveryId} initialStatus={status} />
        </aside>
      </div>
    </div>
  );
}
