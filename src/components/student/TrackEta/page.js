'use client';
import { useTracking } from '@/components/tracking';
export const timeOf = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
export const etaMin = (m) => Math.max(1, Math.round(m));
/** One line under a meal card, polled every 10s: "Arriving in ~8 min · Ravi". */
export function TrackEta({ deliveryId, className }) {
  const { data: t } = useTracking(deliveryId, { pollMs: 10_000 });
  if (!t) return <p className={className}>Checking where your tiffin is…</p>;
  if (t.status === 'delivered') return <p className={className}>Delivered</p>;
  if (t.status === 'preparing') return <p className={className}>Being prepared at {t.kitchen.name}</p>;
  return (
    <p className={className}>
      Arriving in <span className="num font-bold text-ink">~{etaMin(t.position.etaMinutes)} min</span>
      {t.rider && <> · {t.rider.name}</>}
    </p>
  );
}
