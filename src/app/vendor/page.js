import { CircleAlert, IndianRupee, Star, UsersRound, UtensilsCrossed } from 'lucide-react';
import { HeroStat, Price, SectionCard } from '@/components/ui/page';
import { addDays, deliversOn, todayISO } from '@/lib/subscription';
import { DAYS, Delivery, Payment, Plan, Review, Subscription, User } from '@/models';
import KitchenForm from './_KitchenForm/page';
import TodayRun from './_TodayRun/page';
import { myKitchen } from './_lib';
import { Checklist, ReviewState, VendorHero, dayMonth, shortDate } from './_ui/page';
const isoDate = (s) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined);
export default async function TodayPage({ searchParams }) {
  const { kitchen } = await myKitchen();
  if (!kitchen) {
    return (
      <>
        <VendorHero title="Set up your kitchen" subtitle="Takes about 5 minutes · We review every kitchen within a day" />
        <div className="max-w-[720px]">
          <KitchenForm />
        </div>
      </>
    );
  }
  const menu = kitchen.weeklyMenu ?? [];
  const plans = await Plan.countDocuments({ kitchenId: kitchen._id, active: true });
  const checklist = [
    {
      done: !!(kitchen.description && kitchen.phone && kitchen.upiId && kitchen.coverImage && kitchen.address),
      label: 'Complete your kitchen profile',
      href: '/vendor/kitchen',
    },
    { done: plans > 0, label: 'Add at least one plan', href: '/vendor/menu?tab=plans' },
    { done: menu.length === 7 && menu.every((d) => d.lunch || d.dinner), label: 'Fill in the weekly menu', href: '/vendor/menu' },
  ];
  if (kitchen.status === 'pending' || kitchen.status === 'rejected') {
    return (
      <>
        <VendorHero title="Today" kitchen={kitchen} />
        <ReviewState
          status={kitchen.status}
          note={kitchen.statusNote}
          submitted={dayMonth(todayISO(kitchen.createdAt))}
          checklist={checklist}
        />
      </>
    );
  }
  const today = todayISO();
  const date = isoDate((await searchParams).date) ?? today;
  const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+05:30`);
  const [live, deliveries, [month], unanswered, recentRiders] = await Promise.all([
    Subscription.find({ kitchenId: kitchen._id, status: { $in: ['active', 'paused'] } }).lean(),
    Delivery.find({ kitchenId: kitchen._id, date }).lean(),
    Payment.aggregate([
      { $match: { kitchenId: kitchen._id, status: 'paid', paidAt: { $gte: monthStart } } },
      { $group: { _id: null, payout: { $sum: '$vendorPayout' } } },
    ]),
    Review.countDocuments({ kitchenId: kitchen._id, hidden: false, vendorReply: { $in: [null, ''] } }),
    // The kitchen's riders from the last month, most recent first, so assigning one is a tap.
    Delivery.aggregate([
      { $match: { kitchenId: kitchen._id, 'rider.phone': { $exists: true, $ne: '' }, date: { $gte: addDays(today, -30) } } },
      { $sort: { updatedAt: -1 } },
      { $group: { _id: '$rider.phone', name: { $first: '$rider.name' }, last: { $first: '$updatedAt' } } },
      { $sort: { last: -1 } },
      { $limit: 8 },
    ]),
  ]);
  const active = live.filter((s) => s.status === 'active');
  const mealsOn = (d) =>
    active.filter((s) => deliversOn({ ...s, skips: s.skips ?? [] }, d)).reduce((n, s) => n + (s.plan?.meals?.length ?? 0), 0);
  // Deliveries can belong to subscriptions that have since paused or ended, so look them up by id.
  const subIds = new Set(deliveries.map((d) => String(d.subscriptionId)));
  const subs = live.filter((s) => subIds.has(String(s._id)));
  const missing = [...subIds].filter((id) => !subs.some((s) => String(s._id) === id));
  if (missing.length) subs.push(...(await Subscription.find({ _id: { $in: missing } }).lean()));
  const users = await User.find({ _id: { $in: subs.map((s) => s.studentId) } }, { name: 1 }).lean();
  const subById = new Map(subs.map((s) => [String(s._id), s]));
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));
  const rows = deliveries
    .map((d) => {
      const s = subById.get(String(d.subscriptionId));
      return {
        id: String(d._id),
        meal: d.meal,
        status: d.status,
        name: nameById.get(d.studentId) ?? 'Student',
        phone: s?.phone ?? '',
        address: s?.address ?? '',
        notes: s?.notes ?? '',
        plan: s?.plan?.name ?? '',
        diet: s?.plan?.diet ?? 'veg',
        rider: d.rider?.name ? { name: d.rider.name, phone: d.rider.phone ?? '' } : null,
        trackToken: d.trackToken ?? null,
      };
    })
    .sort((a, b) => a.address.localeCompare(b.address)); // the same hostel ends up together on the route
  const dayName = DAYS[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7];
  const dayMenu = menu.find((m) => m.day === dayName);
  const todayMeals = mealsOn(today);
  const deliveredToday = date === today ? rows.filter((r) => r.status === 'delivered').length : undefined;
  const paused = live.length - active.length;
  return (
    <>
      <VendorHero
        title={`Today · ${shortDate(today)}`}
        kitchen={kitchen}
        stats={
          <>
            <HeroStat
              icon={<UtensilsCrossed />}
              label="Meals today"
              value={todayMeals}
              hint={deliveredToday !== undefined && rows.length ? `${deliveredToday} delivered` : 'Run not started'}
            />
            <HeroStat
              icon={<UsersRound />}
              label="Active subscribers"
              value={active.length}
              hint={paused ? `${paused} paused` : 'None paused'}
            />
            <HeroStat
              icon={<IndianRupee />}
              label="Earned this month"
              value={<Price paise={month?.payout ?? 0} />}
              hint="After commission"
            />
            <HeroStat
              icon={<Star />}
              label="Rating"
              value={kitchen.ratingCount ? kitchen.ratingAvg.toFixed(1) : '—'}
              hint={unanswered ? `${unanswered} to reply to` : `${kitchen.ratingCount} review${kitchen.ratingCount === 1 ? '' : 's'}`}
            />
          </>
        }
      />

      {kitchen.status === 'suspended' && (
        <p role="status" className="mb-6 flex gap-2 rounded-[24px] border border-line bg-surface px-5 py-4 text-sm">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
          <span>
            <span className="font-medium">Your kitchen is suspended.</span> Students can’t find or subscribe to it, but current subscribers
            still need their meals.
            {kitchen.statusNote && <span className="text-muted"> {kitchen.statusNote}</span>}
          </span>
        </p>
      )}

      {checklist.some((c) => !c.done) && (
        <SectionCard title="Finish setting up" className="mb-6">
          <div className="-mx-5 -mb-5 overflow-hidden rounded-b-[24px] border-t border-line sm:-mx-6 sm:-mb-6">
            <Checklist items={checklist} />
          </div>
        </SectionCard>
      )}

      <TodayRun
        key={date}
        date={date}
        today={today}
        canGenerate={date >= today && date <= addDays(today, 7)}
        expected={mealsOn(date)}
        rows={rows}
        menu={{ lunch: dayMenu?.lunch ?? '', dinner: dayMenu?.dinner ?? '' }}
        slots={{ lunch: kitchen.deliverySlots?.lunch ?? '', dinner: kitchen.deliverySlots?.dinner ?? '' }}
        kitchenName={kitchen.name}
        recentRiders={recentRiders.map((r) => ({ name: r.name, phone: r._id }))}
        dateLabel={`${dayName}, ${dayMonth(date)}`}
      />
    </>
  );
}
