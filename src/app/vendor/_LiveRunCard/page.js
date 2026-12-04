'use client';
import dynamic from 'next/dynamic';
import { Bike, Radio } from 'lucide-react';
import { SectionCard, Skeleton, cx } from '@/components/ui/page';
// Leaflet touches `window`, so the map only renders in the browser.
const LiveRunMap = dynamic(() => import('../_LiveRunMap/page'), { ssr: false, loading: () => <Skeleton className="size-full rounded-2xl" /> });
/** Every box on the road right now: one map with the kitchen, riders and drops, and a list with ETAs. */
export default function LiveRunCard({ data }) {
  const riders = data?.riders ?? [];
  return (
    <SectionCard
      title="Live map"
      description={
        data ? `${riders.length} box${riders.length === 1 ? '' : 'es'} on the way · updates every 5 seconds` : 'Finding your riders…'
      }
      className="no-print mb-6"
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="h-72 overflow-hidden rounded-2xl border border-line bg-subtle sm:h-96">
          {data?.kitchen ? (
            <LiveRunMap data={data} />
          ) : data ? (
            <p className="grid size-full place-items-center px-6 text-center text-sm text-muted">
              Add your kitchen’s location in Kitchen profile to see riders on the map.
            </p>
          ) : (
            <Skeleton className="size-full" />
          )}
        </div>
        <ul className="divide-y divide-line overflow-y-auto lg:max-h-96">
          {riders.map((r) => (
            <li key={r.id} className="flex items-center gap-3 py-3 first:pt-0 lg:first:pt-1">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-go text-white">
                <Bike className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold">{r.student}</p>
                <p className="truncate text-sm text-muted">{r.rider ? r.rider.name : 'No rider assigned'}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num text-base font-extrabold text-go">{r.pos ? `${r.pos.etaMinutes} min` : '—'}</p>
                <p
                  className={cx(
                    'inline-flex items-center gap-1 text-xs',
                    r.pos?.source === 'live' ? 'font-semibold text-go' : 'text-muted',
                  )}
                >
                  {r.pos?.source === 'live' && <Radio className="size-3" />}
                  {r.pos ? (r.pos.source === 'live' ? 'Live GPS' : 'Simulated') : 'No drop pin'}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SectionCard>
  );
}
