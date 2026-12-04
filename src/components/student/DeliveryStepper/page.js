import { MapPin, Moon, Sun } from 'lucide-react';
import { ButtonLink, cx } from '@/components/ui/page';
import { TrackEta } from '../TrackEta/page';
import { Cover } from '../Cover/page';
import { Pill } from '../Band/page';
const steps = [
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'On the way' },
  { key: 'delivered', label: 'Delivered' },
];
/**
 * Today's meal as a landing-style rounded-32 card: meal and slot, the dish big, a status pill, the stepper,
 * and the kitchen's cover as a round photo tucked into the corner. `status` is the Delivery row's, or 'scheduled'.
 */
export default function DeliveryStepper({ meal, status, slot, dish, kitchen, photo, deliveryId }) {
  const at = steps.findIndex((s) => s.key === status);
  const Icon = meal === 'lunch' ? Sun : Moon;
  const missed = status === 'missed';
  const live = !!deliveryId && (status === 'preparing' || status === 'out_for_delivery');
  return (
    <article className="relative min-h-[200px] overflow-hidden rounded-[32px] bg-surface p-6 text-ink">
      <div className="relative z-10 pr-24 sm:pr-28">
        <p className="flex items-center gap-1.5 text-sm font-bold tracking-wide text-muted uppercase">
          <Icon aria-hidden="true" className="size-4" />
          {meal}
          {slot && <span className="num font-semibold normal-case">· {slot}</span>}
        </p>
        <h3 className="mt-2 text-xl leading-tight font-extrabold tracking-tight">{dish || 'Menu not set yet'}</h3>
        {kitchen && <p className="mt-0.5 truncate text-md font-semibold text-muted">{kitchen}</p>}
        <Pill className={cx('mt-3', missed && 'bg-danger')}>{missed ? 'Missed' : (steps[at]?.label ?? status)}</Pill>
      </div>
      {missed ? (
        <p className="relative z-10 mt-4 pr-24 text-sm text-danger">The kitchen marked this meal as missed. Call them if that’s wrong.</p>
      ) : (
        <ol className="relative z-10 mt-5 grid grid-cols-4 gap-1.5 pr-20 sm:pr-24" aria-label={`${meal}: ${steps[at]?.label ?? status}`}>
          {steps.map((s, i) => (
            <li key={s.key} aria-current={i === at ? 'step' : undefined} className="relative">
              <span className={cx('block h-1.5 rounded-full', i <= at ? 'bg-go' : 'bg-line')} />
              {i === at && i < steps.length - 1 && (
                <span aria-hidden="true" className="absolute -top-[3px] right-0 flex size-3">
                  <span className="absolute inline-flex size-full rounded-full bg-go opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-3 rounded-full border-2 border-surface bg-go" />
                </span>
              )}
              <span className={cx('mt-1.5 hidden text-xs sm:block', i === at ? 'font-semibold text-ink' : 'text-muted')}>{s.label}</span>
            </li>
          ))}
        </ol>
      )}
      {live && (
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 pr-24 sm:pr-28">
          <ButtonLink href={`/student/track/${deliveryId}`} variant="go" size="sm" icon={MapPin}>
            Track live
          </ButtonLink>
          <TrackEta deliveryId={deliveryId} className="text-sm text-muted" />
        </div>
      )}
      <span aria-hidden="true" className="absolute -right-6 -bottom-6 size-32 overflow-hidden rounded-full bg-subtle sm:size-36">
        <Cover src={photo} name={kitchen ?? meal} sizes="144px" className="[&>span:first-child]:text-2xl" />
      </span>
    </article>
  );
}
