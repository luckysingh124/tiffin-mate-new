import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CircleCheck, Pause, Phone, Play } from 'lucide-react';
import PayButton from '@/components/PayButton/page';
import { PageHero, SectionCard, Status } from '@/components/ui/page';
import { Pill } from '@/components/student/Band/page';
import { Cover } from '@/components/student/Cover/page';
import CycleCalendar from '@/components/student/CycleCalendar/page';
import DeliveryStepper from '@/components/student/DeliveryStepper/page';
import SubAction from '@/components/student/SubAction/page';
import { rupees } from '@/lib/money';
import { requireRole } from '@/lib/session';
import { addDays, canRenew, daysLeft, deliversOn, todayISO } from '@/lib/subscription';
import { Delivery } from '@/models';
import { weekdayOf } from '@/app/(site)/kitchens/queries';
import { fmtDate, mySubscriptions } from '../../data';
export default async function Page({ params, searchParams }) {
  const { user } = await requireRole('student');
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const [sub] = await mySubscriptions(user.id, { _id: id });
  if (!sub) notFound();
  const paid = (await searchParams).paid === '1';
  const today = todayISO();
  const k = sub.kitchen;
  const price = rupees(sub.plan?.pricePerMonth ?? 0);
  const meals = sub.plan?.meals ?? [];
  const deliveries = await Delivery.find({ subscriptionId: sub._id }).select('date meal status').lean();
  const statusOn = new Map();
  for (const d of deliveries) statusOn.set(d.date, [...(statusOn.get(d.date) ?? []), d.status ?? 'preparing']);
  const days = [];
  for (let d = sub.startDate; d <= sub.endDate; d = addDays(d, 1)) {
    const st = statusOn.get(d) ?? [];
    let state;
    if (sub.skips.includes(d)) state = 'skipped';
    else if (sub.status === 'paused' && sub.pausedAt && d >= sub.pausedAt) state = 'paused';
    else if (st.includes('missed')) state = 'missed';
    else if (st.length && st.every((s) => s === 'delivered')) state = 'delivered';
    else if (d === today) state = 'today';
    else state = d < today ? 'past' : 'upcoming';
    days.push({ date: d, state });
  }
  const live = sub.status === 'active' || sub.status === 'paused';
  const todayRow = (meal) => deliveries.find((d) => d.date === today && d.meal === meal);
  const menuToday = k?.weeklyMenu.find((m) => m.day === weekdayOf(today));
  const skipped = sub.skips.length;
  const meta = live
    ? `${daysLeft(sub, today)} days left · ${skipped} skipped${skipped ? ' (each adds a day)' : ''} · ends ${fmtDate(sub.endDate)}`
    : `${fmtDate(sub.startDate)} – ${fmtDate(sub.endDate, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  return (
    <div className="max-w-5xl">
      <PageHero
        compact
        className="mb-8"
        image={<Cover src={k?.coverImage} name={k?.name ?? ''} sizes="64px" className="[&>span:first-child]:text-lg" />}
        eyebrow={
          <Link href="/student/subscriptions" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Subscriptions
          </Link>
        }
        title={k?.name ?? 'Subscription'}
        subtitle={<span className="num">{meta}</span>}
        actions={
          <span className="rounded-full bg-surface px-3 py-1.5 text-ink">
            <Status status={sub.status} label={sub.status === 'pending_payment' ? 'Awaiting payment' : undefined} />
          </span>
        }
      >
        {paid && sub.status !== 'pending_payment' && (
          <div role="status" className="mb-4 flex items-center gap-3 rounded-[24px] bg-surface p-4 text-ink">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-go-wash text-go">
              <CircleCheck aria-hidden="true" className="size-5" />
            </span>
            <p className="text-md">
              <span className="font-bold">Payment received.</span> Your tiffin starts{' '}
              {fmtDate(sub.startDate, { weekday: 'long', day: 'numeric', month: 'long' })}.
            </p>
          </div>
        )}

        {sub.status === 'pending_payment' && (
          <div className="flex flex-wrap items-center gap-4 rounded-[32px] bg-surface p-6 text-ink">
            <div className="min-w-0 flex-1">
              <Pill>Payment due</Pill>
              <p className="mt-2 text-xl font-extrabold tracking-tight">Complete payment to confirm</p>
              <p className="text-md text-muted">
                <span className="num">{price}</span> for 30 days from {fmtDate(sub.startDate)}.
              </p>
            </div>
            <PayButton subscriptionId={sub.id} purpose="new" label={`Pay ${price}`} />
            <SubAction
              id={sub.id}
              body={{ action: 'cancel' }}
              label="Cancel order"
              done="Order cancelled"
              variant="quiet"
              size="sm"
              confirm={{
                title: 'Cancel this order?',
                description: 'Nothing has been charged. You can subscribe again any time.',
                confirmLabel: 'Cancel order',
                danger: true,
              }}
            />
          </div>
        )}

        {live &&
          (deliversOn(sub, today) ? (
            <div className="grid gap-4 md:grid-cols-2">
              {meals.map((m) => (
                <DeliveryStepper
                  key={m}
                  meal={m}
                  dish={menuToday?.[m]}
                  slot={k?.deliverySlots?.[m]}
                  kitchen={k?.name}
                  photo={k?.coverImage}
                  status={todayRow(m)?.status ?? 'scheduled'}
                  deliveryId={todayRow(m) ? String(todayRow(m)._id) : undefined}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-[24px] bg-white/10 px-5 py-4 text-md font-semibold">
              {sub.status === 'paused'
                ? 'Deliveries are paused.'
                : sub.skips.includes(today)
                  ? 'You skipped today.'
                  : sub.startDate > today
                    ? `Your first tiffin arrives ${fmtDate(sub.startDate, { weekday: 'long', day: 'numeric', month: 'short' })}.`
                    : 'No delivery today.'}
            </p>
          ))}
      </PageHero>

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        {sub.status !== 'pending_payment' && (
          <SectionCard title="Your cycle">
            <CycleCalendar id={sub.id} days={days} canSkip={sub.status === 'active'} />
          </SectionCard>
        )}
        <SectionCard title="Your plan" className={sub.status === 'pending_payment' ? 'lg:col-span-2' : undefined}>
          <p className="text-md font-bold">
            {sub.plan?.name} · <span className="num">{price}</span>/30 days
          </p>
          <p className="mt-1 text-sm text-muted">
            {sub.address}
            {sub.notes && ` · “${sub.notes}”`}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {k && (
              <Link href={`/kitchens/${k.slug}`} className="font-semibold text-go hover:underline">
                View kitchen
              </Link>
            )}
            {k?.phone && (
              <a href={`tel:${k.phone}`} className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
                <Phone aria-hidden="true" className="size-4" />
                <span className="num">{k.phone}</span>
              </a>
            )}
          </div>

          {live && (
            <div className="mt-6 space-y-5 border-t border-line pt-5">
              {canRenew(sub, today) && (
                <div className="rounded-[24px] bg-go-wash p-4">
                  <p className="text-md font-bold">Renew for another 30 days</p>
                  <p className="mb-3 text-sm text-muted">Continues from {fmtDate(addDays(sub.endDate, 1))}, no gap.</p>
                  <PayButton subscriptionId={sub.id} purpose="renewal" label={`Renew · ${price}`} />
                </div>
              )}
              <div>
                {sub.status === 'active' ? (
                  <SubAction
                    id={sub.id}
                    body={{ action: 'pause' }}
                    icon={<Pause />}
                    label="Pause deliveries"
                    done="Paused. Paused days are added back when you resume."
                  />
                ) : (
                  <SubAction
                    id={sub.id}
                    body={{ action: 'resume' }}
                    icon={<Play />}
                    variant="go"
                    label="Resume deliveries"
                    done="Deliveries are back on"
                  />
                )}
                <p className="mt-1.5 text-sm text-muted">Going home? Paused days are added to the end of your cycle.</p>
              </div>
              <div className="border-t border-line pt-4">
                <SubAction
                  id={sub.id}
                  body={{ action: 'cancel' }}
                  label="Cancel subscription"
                  done="Subscription cancelled"
                  variant="danger-quiet"
                  size="sm"
                  confirm={{
                    title: 'Cancel this subscription?',
                    description: 'Deliveries stop right away. This can’t be undone; contact support about refunds.',
                    confirmLabel: 'Cancel subscription',
                    danger: true,
                  }}
                />
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
