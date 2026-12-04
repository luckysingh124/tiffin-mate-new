'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { CircleCheck } from 'lucide-react';
import { ButtonLink } from '@/components/ui/page';
import { RiderCard, TrackingTimeline, useTracking } from '@/components/tracking';
import { etaMin, timeOf } from '@/components/student/TrackEta/page';
/** The side column of the tracking page: ETA, rider, timeline, and the delivered state. Refreshes the page when the status moves. */
export default function TrackPanel({ deliveryId, initialStatus }) {
  const { data: t } = useTracking(deliveryId);
  const router = useRouter();
  const seen = useRef(initialStatus);
  useEffect(() => {
    if (t && t.status !== seen.current) {
      seen.current = t.status;
      router.refresh(); // the hero title follows the status
    }
  }, [t, router]);
  if (!t) return <div className="skeleton h-48 rounded-[24px]" aria-busy="true" aria-label="Loading tracking" />;
  const deliveredAt = t.timeline.find((e) => e.status === 'delivered')?.at ?? t.updatedAt;
  return (
    <div className="space-y-4">
      {t.status === 'delivered' ? (
        <div role="status" className="rounded-[24px] bg-go-wash p-5">
          <CircleCheck aria-hidden="true" className="size-7 text-go" />
          <p className="mt-2 text-xl font-extrabold tracking-tight">Delivered at {timeOf(deliveredAt)}</p>
          <p className="mt-0.5 text-sm text-muted">Enjoy your {t.meal}. How was it?</p>
          <ButtonLink href="/student/reviews" variant="go" className="mt-4">
            Rate this meal
          </ButtonLink>
        </div>
      ) : t.status === 'missed' ? (
        <div role="status" className="rounded-[24px] bg-danger/10 p-5 text-danger">
          <p className="text-lg font-extrabold">The kitchen marked this meal as missed</p>
          <p className="mt-1 text-sm">Call them if that’s wrong.</p>
        </div>
      ) : (
        <div className="rounded-[24px] bg-subtle p-5">
          <p className="text-sm font-semibold text-muted">{t.status === 'preparing' ? 'Being prepared · expected in' : 'Arriving in'}</p>
          <p className="num mt-1 text-3xl font-extrabold tracking-[-0.03em]">~{etaMin(t.position.etaMinutes)} min</p>
          <p className="mt-0.5 text-sm text-muted">
            to {t.drop.label}
            {t.position.source === 'simulated' && ' · estimated'}
          </p>
        </div>
      )}
      {t.rider && t.status !== 'delivered' && <RiderCard rider={t.rider} />}
      <TrackingTimeline timeline={t.timeline} />
    </div>
  );
}
