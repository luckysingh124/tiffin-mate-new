import { Bike, Phone } from 'lucide-react';
const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
/** Preparing → On the way → Delivered, with times. */
export function TrackingTimeline({ timeline }) {
  return (
    <ol className="space-y-0">
      {timeline.map((s, i) => (
        <li key={s.status} className="relative flex gap-3 pb-4 last:pb-0">
          {i < timeline.length - 1 && (
            <span aria-hidden="true" className={`absolute top-5 bottom-0 left-[9px] w-0.5 ${timeline[i + 1].done ? 'bg-go' : 'bg-line'}`} />
          )}
          <span
            aria-hidden="true"
            className={`relative mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${s.done ? (s.status === 'missed' ? 'border-danger bg-danger' : 'border-go bg-go') : 'border-line-strong bg-surface'}`}
          >
            {s.done && <span className="size-1.5 rounded-full bg-white" />}
          </span>
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${s.done ? 'text-ink' : 'text-muted'}`}>{s.label}</p>
            {s.at && s.done && <p className="num text-xs text-muted">{time(s.at)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
/** The rider's name with a call button. */
export function RiderCard({ rider }) {
  if (!rider) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-go text-white">
        <Bike aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{rider.name}</p>
        <p className="text-xs text-muted">Your delivery partner</p>
      </div>
      {rider.phone && (
        <a
          href={`tel:${rider.phone}`}
          className="inline-flex h-control-md items-center gap-1.5 rounded-full bg-go px-3 text-sm font-semibold text-white hover:bg-go-hover"
        >
          <Phone aria-hidden="true" className="size-4" />
          Call
        </a>
      )}
    </div>
  );
}
