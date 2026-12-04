import { ArrowRight, Plus } from 'lucide-react';
import PayButton from '@/components/PayButton/page';
import { ButtonLink, PageHero, SectionCard } from '@/components/ui/page';
import DeliveryStepper from '@/components/student/DeliveryStepper/page';
import KitchenCard from '@/components/student/KitchenCard/page';
import SubCard from '@/components/student/SubCard/page';
import WeekStrip from '@/components/student/WeekStrip/page';
import { Cover } from '@/components/student/Cover/page';
import { rupees } from '@/lib/money';
import { requireRole } from '@/lib/session';
import { addDays, deliversOn, todayISO } from '@/lib/subscription';
import { Delivery } from '@/models';
import { browseKitchens, weekdayOf } from '@/app/(site)/kitchens/queries';
import { fmtDate, mySubscriptions } from './data';
export default async function Page() {
  const { user } = await requireRole('student');
  const first = user.name.split(' ')[0];
  const today = todayISO();
  const tomorrow = addDays(today, 1);
  const [subs, deliveries] = await Promise.all([
    mySubscriptions(user.id, { status: { $in: ['active', 'paused', 'pending_payment'] } }),
    Delivery.find({ studentId: user.id, date: today }).select('subscriptionId meal status').lean(),
  ]);
  const pending = subs.filter((s) => s.status === 'pending_payment');
  const live = subs.filter((s) => s.status !== 'pending_payment');
  const eyebrow = fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' });
  const newTiffin = (
    <ButtonLink href="/kitchens" variant="light" icon={Plus}>
      New tiffin
    </ButtonLink>
  );
  if (!subs.length) {
    const popular = await browseKitchens({}, 3);
    return (
      <>
        <PageHero
          compact
          eyebrow={eyebrow}
          title={`Hi ${first}, let’s get your first tiffin`}
          subtitle="Pick a kitchen, choose lunch, dinner or both, and your first dabba can arrive tomorrow."
        />
        <SectionCard
          title="Popular near you"
          action={
            <ButtonLink href="/kitchens" variant="secondary" iconRight={ArrowRight}>
              Browse all kitchens
            </ButtonLink>
          }
          className="mt-8"
        >
          <div className="grid gap-6 sm:grid-cols-3">
            {popular.map((k) => (
              <KitchenCard key={k._id} k={k} compare={false} />
            ))}
          </div>
        </SectionCard>
      </>
    );
  }
  const menu = (s, iso) => s.kitchen?.weeklyMenu.find((m) => m.day === weekdayOf(iso));
  const meals = (s) => s.plan?.meals ?? [];
  const todays = live.filter((s) => deliversOn(s, today));
  const row = (subId, meal) => deliveries.find((d) => String(d.subscriptionId) === subId && d.meal === meal);
  // Why there's no food today, for the one card we show instead.
  const why = (s) =>
    s.status === 'paused'
      ? 'Deliveries are paused.'
      : s.skips.includes(today)
        ? 'You skipped today.'
        : s.startDate > today
          ? `Your first tiffin arrives ${fmtDate(s.startDate, { weekday: 'long', day: 'numeric', month: 'short' })}.`
          : 'No delivery today.';
  return (
    <>
      <PageHero
        compact
        className="mb-8"
        eyebrow={eyebrow}
        title={todays.length ? `Hi ${first}, here’s today’s tiffin` : `Hi ${first}, no tiffin today`}
        subtitle={pending.length ? `${pending.length} ${pending.length === 1 ? 'payment is' : 'payments are'} waiting below.` : undefined}
        actions={newTiffin}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {todays.flatMap((s) =>
            meals(s).map((m) => (
              <DeliveryStepper
                key={`${s.id}-${m}`}
                meal={m}
                dish={menu(s, today)?.[m]}
                slot={s.kitchen?.deliverySlots?.[m]}
                kitchen={s.kitchen?.name}
                photo={s.kitchen?.coverImage}
                status={row(s.id, m)?.status ?? 'scheduled'}
                deliveryId={row(s.id, m) ? String(row(s.id, m)._id) : undefined}
              />
            )),
          )}
          {!todays.length &&
            live.slice(0, 2).map((s) => (
              <article key={s.id} className="relative min-h-[160px] overflow-hidden rounded-[32px] bg-surface p-6 pr-32 text-ink">
                <p className="text-sm font-bold tracking-wide text-muted uppercase">{s.kitchen?.name}</p>
                <p className="mt-2 text-xl leading-tight font-extrabold tracking-tight">{why(s)}</p>
                <span aria-hidden="true" className="absolute -right-6 -bottom-6 size-32 overflow-hidden rounded-full bg-subtle">
                  <Cover src={s.kitchen?.coverImage} name={s.kitchen?.name ?? ''} sizes="128px" className="[&>span:first-child]:text-2xl" />
                </span>
              </article>
            ))}
        </div>

        {live
          .filter((s) => s.status === 'active')
          .map((s) => {
            const week = Array.from({ length: 7 }, (_, i) => {
              const d = addDays(today, i);
              const inCycle = s.startDate <= d && d <= s.endDate;
              return { date: d, state: i === 0 ? 'today' : s.skips.includes(d) ? 'skipped' : inCycle ? 'on' : 'off' };
            });
            const next = deliversOn(s, tomorrow)
              ? meals(s)
                  .map((m) => menu(s, tomorrow)?.[m])
                  .filter(Boolean)
                  .join(' · ')
              : '';
            return (
              <div key={s.id} className="mt-7">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-md font-bold">
                    Next 7 days{live.length > 1 && <span className="font-semibold text-white/75"> · {s.kitchen?.name}</span>}
                  </h2>
                  <p className="text-sm text-white/80">Tap a day to skip it; your month extends.</p>
                </div>
                <WeekStrip id={s.id} days={week} canSkip />
                {next && (
                  <p className="mt-3 text-sm text-white/85">
                    Tomorrow: <span className="font-semibold text-white">{next}</span>
                  </p>
                )}
              </div>
            );
          })}
      </PageHero>

      {pending.length > 0 && (
        <SectionCard title="Payments due" description="Pay to confirm; your first dabba follows the next day." className="mb-8">
          <ul className="space-y-2">
            {pending.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle p-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-surface">
                  <Cover src={s.kitchen?.coverImage} name={s.kitchen?.name ?? ''} sizes="48px" className="[&>span:first-child]:text-sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-md font-bold">{s.kitchen?.name}</p>
                  <p className="truncate text-sm text-muted">
                    {s.plan?.name} · starts {fmtDate(s.startDate)}
                  </p>
                </div>
                <PayButton subscriptionId={s.id} purpose="new" label={`Pay ${rupees(s.plan?.pricePerMonth ?? 0)}`} />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {live.length > 0 && (
        <section aria-labelledby="subs-h">
          <h2 id="subs-h" className="mb-4 text-xl font-extrabold tracking-tight">
            Your subscriptions
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((s) => (
              <SubCard key={s.id} sub={s} today={today} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
