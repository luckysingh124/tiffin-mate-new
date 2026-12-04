import Link from 'next/link';
import {
  CalendarPlus,
  ChevronRight,
  CircleCheck,
  CreditCard,
  IndianRupee,
  Percent,
  Receipt,
  Star,
  Store,
  ThumbsDown,
  UtensilsCrossed,
} from 'lucide-react';
import { HeroStat, PageHero, Price, SectionCard, Status, cx } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { rupees } from '@/lib/money';
import { addDays, todayISO } from '@/lib/subscription';
import { Kitchen, Payment, Review, Subscription, User } from '@/models';
import { fmtDate, fmtDateTime, fmtDay, kitchensById, usersById } from './_lib/page';
export const metadata = { title: 'Admin overview' };
const DAYS = 30;
const LOW_RATING = 3.5;
const MIN_REVIEWS = 3; // one bad review is noise, not a pattern
export default async function Page() {
  await connectDB();
  const today = todayISO();
  const from = addDays(today, -(DAYS - 1));
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [
    [totals],
    daily,
    activeSubs,
    students,
    vendors,
    pending,
    failedCount,
    failed,
    lowRated,
    recentPays,
    recentSubs,
    recentReviews,
    recentKitchens,
  ] = await Promise.all([
    Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, gmv: { $sum: '$amount' }, commission: { $sum: '$commission' } } },
    ]),
    Payment.aggregate([
      { $match: { status: 'paid', paidAt: { $gte: new Date(`${from}T00:00:00+05:30`) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt', timezone: 'Asia/Kolkata' } },
          amount: { $sum: '$amount' },
          n: { $sum: 1 },
        },
      },
    ]),
    Subscription.countDocuments({ status: 'active' }),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'vendor' }),
    Kitchen.find({ status: 'pending' }, { name: 1, area: 1, createdAt: 1 }).sort({ createdAt: 1 }).lean(),
    Payment.countDocuments({ status: 'failed', updatedAt: { $gte: weekAgo } }),
    Payment.find({ status: 'failed', updatedAt: { $gte: weekAgo } })
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Kitchen.find(
      { status: 'approved', ratingCount: { $gte: MIN_REVIEWS }, ratingAvg: { $lt: LOW_RATING } },
      { name: 1, ratingAvg: 1, ratingCount: 1 },
    )
      .sort({ ratingAvg: 1 })
      .limit(5)
      .lean(),
    Payment.find({ status: { $in: ['paid', 'refunded'] } })
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean(),
    Subscription.find().sort({ createdAt: -1 }).limit(6).lean(),
    Review.find().sort({ createdAt: -1 }).limit(6).lean(),
    Kitchen.find({}, { name: 1, status: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(4).lean(),
  ]);
  const [users, kitchens] = await Promise.all([
    usersById([...recentPays, ...recentSubs, ...failed].map((x) => x.studentId)),
    kitchensById([...recentPays, ...recentSubs, ...recentReviews, ...failed].map((x) => x.kitchenId)),
  ]);
  const name = (id) => users.get(id)?.name ?? 'Unknown student';
  const kname = (id) => kitchens.get(String(id))?.name ?? 'a kitchen';
  const byDay = new Map(daily.map((d) => [d._id, d]));
  const series = Array.from({ length: DAYS }, (_, i) => {
    const date = addDays(from, i);
    return { date, amount: byDay.get(date)?.amount ?? 0, n: byDay.get(date)?.n ?? 0 };
  });
  const revenue30 = series.reduce((s, d) => s + d.amount, 0);
  const activity = [
    ...recentPays.map((p) => ({
      at: p.paidAt ?? p.updatedAt,
      icon: Receipt,
      text: (
        <>
          <b>{name(p.studentId)}</b> paid {rupees(p.amount)} to {kname(p.kitchenId)}
        </>
      ),
      status: p.status,
    })),
    ...recentSubs.map((s) => ({
      at: s.createdAt,
      icon: CalendarPlus,
      text: (
        <>
          <b>{name(s.studentId)}</b> subscribed to {s.plan?.name} at {kname(s.kitchenId)}
        </>
      ),
      status: s.status,
    })),
    ...recentReviews.map((r) => ({
      at: r.createdAt,
      icon: Star,
      text: (
        <>
          <b>{r.studentName ?? 'A student'}</b> rated {kname(r.kitchenId)} {r.rating}/5
        </>
      ),
      ...(r.hidden && { status: 'cancelled', statusLabel: 'Hidden' }),
    })),
    ...recentKitchens.map((k) => ({
      at: k.createdAt,
      icon: Store,
      text: (
        <>
          <b>{k.name}</b> joined as a kitchen
        </>
      ),
      status: k.status,
    })),
  ]
    .sort((a, b) => +b.at - +a.at)
    .slice(0, 10);
  const attention = [
    ...pending.map((k) => ({
      key: `k${k._id}`,
      href: `/admin/kitchens/${k._id}`,
      icon: Store,
      circle: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
      label: 'Approval',
      title: k.name,
      sub: `${k.area} · applied ${fmtDate(k.createdAt)}`,
    })),
    ...failed.map((p) => ({
      key: `p${p._id}`,
      href: '/admin/payments?status=failed',
      icon: CreditCard,
      circle: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
      label: 'Failed payment',
      title: `${rupees(p.amount)} · ${name(p.studentId)}`,
      sub: p.failureReason ?? kname(p.kitchenId),
    })),
    ...lowRated.map((k) => ({
      key: `r${k._id}`,
      href: `/admin/kitchens/${k._id}`,
      icon: ThumbsDown,
      circle: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
      label: 'Low rating',
      title: k.name,
      sub: `${k.ratingAvg.toFixed(1)} from ${k.ratingCount} reviews`,
    })),
  ];
  return (
    <>
      <PageHero
        compact
        title="Overview"
        description="How the marketplace is doing, and what needs you today."
        stats={
          <>
            <HeroStat
              label="GMV"
              icon={<IndianRupee />}
              value={<Price paise={totals?.gmv ?? 0} />}
              hint={
                <>
                  <Price paise={revenue30} /> · last 30 days
                </>
              }
            />
            <HeroStat
              label="Commission earned"
              icon={<Percent />}
              value={<Price paise={totals?.commission ?? 0} />}
              hint="Platform share"
            />
            <HeroStat
              label="Active subscriptions"
              icon={<UtensilsCrossed />}
              value={activeSubs}
              hint={`${students} students · ${vendors} vendors`}
            />
            <HeroStat
              label="Kitchens to review"
              icon={<Store />}
              value={
                <Link href="/admin/kitchens?status=pending" className="hover:underline">
                  {pending.length}
                </Link>
              }
              hint={
                <Link href="/admin/payments?status=failed" className="hover:underline">
                  {failedCount} failed payments · 7 days
                </Link>
              }
            />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <SectionCard
          title="Revenue by day"
          description="Paid payments, last 30 days"
          action={<Price paise={revenue30} className="text-lg font-extrabold" />}
          className="min-w-0"
        >
          <RevenueChart series={series} />
        </SectionCard>

        <section aria-labelledby="att-h">
          <h2 id="att-h" className="mb-3 text-lg font-extrabold tracking-tight">
            Needs attention <span className="num font-semibold text-muted">{attention.length || ''}</span>
          </h2>
          {attention.length === 0 ? (
            <p className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-3 text-sm text-muted">
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
              >
                <CircleCheck className="size-5" />
              </span>{' '}
              Nothing waiting.
            </p>
          ) : (
            <ul className="space-y-2">
              {attention.map((a) => (
                <li key={a.key}>
                  <Link
                    href={a.href}
                    className="group flex items-center gap-3 rounded-3xl border border-line bg-surface p-3 text-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[0.98]"
                  >
                    <span aria-hidden="true" className={cx('grid size-10 shrink-0 place-items-center rounded-full', a.circle)}>
                      <a.icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-muted">{a.label}</span>
                      <span className="block truncate font-semibold">{a.title}</span>
                      <span className="block truncate text-xs text-muted">{a.sub}</span>
                    </span>
                    <ChevronRight aria-hidden="true" className="shrink-0 text-faint group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <SectionCard title="Recent activity" className="mt-6">
        {activity.length === 0 ? (
          <p className="text-sm text-muted">No activity yet.</p>
        ) : (
          <ol className="-mx-2 divide-y divide-line">
            {activity.map((a, i) => (
              <li key={i} className="flex min-h-12 items-center gap-3 px-2 py-2 text-sm">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                >
                  <a.icon className="size-4" />
                </span>
                <p className="min-w-0 flex-1 text-muted [&_b]:font-medium [&_b]:text-ink">{a.text}</p>
                {a.status && (
                  <span className="hidden sm:inline">
                    <Status status={a.status} label={a.statusLabel} />
                  </span>
                )}
                <time dateTime={new Date(a.at).toISOString()} className="num shrink-0 text-xs text-muted">
                  {fmtDateTime(a.at)}
                </time>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>
    </>
  );
}
/** Rounds up to 1, 2 or 5 × 10ⁿ rupees so the axis reads cleanly. */
function niceMax(paise) {
  const r = Math.max(paise / 100, 1);
  const p = 10 ** Math.floor(Math.log10(r));
  return ([1, 2, 5, 10].find((m) => m * p >= r) ?? 10) * p * 100;
}
// CSS bars with hover tooltips and a 3-tick axis; the sr-only table carries the same numbers for screen readers.
function RevenueChart({ series }) {
  const max = niceMax(Math.max(...series.map((d) => d.amount)));
  const ticks = [max, max / 2, 0];
  return (
    <figure>
      <div className="relative">
        <div aria-hidden="true" className="grid grid-cols-[auto_1fr] gap-x-2">
          <div className="num flex h-44 flex-col justify-between text-right text-xs leading-none text-muted">
            {ticks.map((t) => (
              <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
                {rupees(t)}
              </span>
            ))}
          </div>
          <div className="relative h-44">
            <div className="absolute inset-0 flex flex-col justify-between">
              {ticks.map((t) => (
                <div key={t} className={cx('border-t', t === 0 ? 'border-line-strong' : 'border-dashed border-line')} />
              ))}
            </div>
            <div className="relative flex h-full items-end gap-[2px] sm:gap-1">
              {series.map((d) => (
                <div key={d.date} className="group relative flex h-full flex-1 items-end">
                  {d.amount > 0 && (
                    <div
                      className="w-full rounded-t-md bg-brand-500 transition-colors group-hover:bg-brand-700 dark:group-hover:bg-brand-300"
                      style={{ height: `${Math.max((d.amount / max) * 100, 2)}%` }}
                    />
                  )}
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md border border-line bg-surface px-2 py-1.5 text-xs whitespace-nowrap shadow-pop group-hover:block">
                    <span className="block text-muted">{fmtDay(d.date)}</span>
                    <span className="num font-medium">{rupees(d.amount)}</span> <span className="text-muted">· {d.n} paid</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <span />
          <div className="num mt-2 flex justify-between text-xs text-muted">
            <span>{fmtDay(series[0].date)}</span>
            <span>{fmtDay(series[14].date)}</span>
            <span>Today</span>
          </div>
        </div>
        <table className="sr-only">
          <caption>Paid revenue by day, last 30 days</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Revenue</th>
              <th scope="col">Payments</th>
            </tr>
          </thead>
          <tbody>
            {series.map((d) => (
              <tr key={d.date}>
                <td>{fmtDay(d.date)}</td>
                <td>{rupees(d.amount)}</td>
                <td>{d.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
