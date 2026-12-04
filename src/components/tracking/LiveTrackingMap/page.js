'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Navigation, Radio } from 'lucide-react';
const MapView = dynamic(() => import('../MapView/page'), { ssr: false, loading: () => <div className="skeleton size-full" /> });
/** Polls the tracking payload. `src` overrides the endpoint (the rider page uses its token URL). */
export function useTracking(deliveryId, { pollMs = 4000, src } = {}) {
  const url = src ?? `/api/track/${deliveryId}`;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    let timer;
    const tick = async () => {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        const body = await res.json();
        if (!alive) return;
        if (!res.ok) throw new Error(body.error ?? 'Tracking is unavailable');
        setData(body);
        setError('');
        if (body.status === 'delivered' || body.status === 'missed') return; // nothing more will move
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Tracking is unavailable');
      }
      if (alive) timer = setTimeout(tick, pollMs);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [url, pollMs]);
  return { data, error };
}
const eta = (d) =>
  d.status === 'delivered'
    ? 'Delivered'
    : d.status === 'missed'
      ? 'Missed today'
      : d.status === 'preparing'
        ? 'Being prepared'
        : `Arriving in ~${d.position.etaMinutes} min`;
/** Live map: kitchen, home, the rider gliding along the route, an ETA chip and a Live GPS / Simulated badge. */
export function LiveTrackingMap({ deliveryId, src, pollMs = 4000, height = 320, className = '' }) {
  const { data, error } = useTracking(deliveryId, { pollMs, src });
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl border border-line bg-subtle ${className}`} style={{ height }}>
      {data ? <MapView data={data} glideMs={Math.round(pollMs * 0.9)} height={height} /> : <div className="skeleton size-full" />}
      {data && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex flex-wrap items-start justify-between gap-2">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-go px-3 text-sm font-bold text-white shadow-[0_4px_12px_rgb(0_0_0/0.25)]">
            <Navigation aria-hidden="true" className="size-4" />
            <span aria-live="polite">{eta(data)}</span>
          </span>
          {data.status === 'out_for_delivery' && (
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white px-2.5 text-xs font-semibold text-[#0c0a09] shadow-[0_4px_12px_rgb(0_0_0/0.2)]">
              {data.position.source === 'live' ? (
                <>
                  <Radio aria-hidden="true" className="size-3.5 text-go" /> Live GPS
                </>
              ) : (
                'Simulated'
              )}
            </span>
          )}
        </div>
      )}
      {error && !data && <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted">{error}</p>}
    </div>
  );
}
