import mongoose from 'mongoose';
import { CalendarDays, CalendarX, Clock, Pause, UtensilsCrossed } from 'lucide-react';
import { EmptyState, HeroStat, PageHero, SectionCard, Price, Status, Table, Td } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { daysLeft, todayISO } from '@/lib/subscription';
import { Kitchen, Subscription, User } from '@/models';
import { FilterBar, RowActions } from '../_client/page';
import { LIMIT, MobileList, MobileRow, Truncated, UrlTabs, Who, contains, fmtDay, isId, one, usersById } from '../_lib/page';
export const metadata = { title: 'Subscriptions' };
const STATUSES = ['active', 'paused', 'pending_payment', 'cancelled', 'expired'];
const LABELS = { active: 'Active', paused: 'Paused', pending_payment: 'Awaiting payment', cancelled: 'Cancelled', expired: 'Expired' };
const LIVE = ['pending_payment', 'active', 'paused'];
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status)) ?? '';
  const kitchen = isId(one(sp.kitchen)) ? one(sp.kitchen) : '';
  const q = one(sp.q).trim();
  await connectDB();
  const matching = q
    ? await User.find({ $or: [{ name: contains(q) }, { email: contains(q) }] }, { _id: 1 })
        .limit(500)
        .lean()
    : [];
  const base = {
    ...(kitchen && { kitchenId: new mongoose.Types.ObjectId(kitchen) }),
    ...(q && { studentId: { $in: matching.map((u) => String(u._id)) } }),
  };
  const filter = { ...base, ...(status && { status }) };
  const [subs, total, counts, kitchens] = await Promise.all([
    Subscription.find(filter).sort({ createdAt: -1 }).limit(LIMIT).lean(),
    Subscription.countDocuments(filter),
    Subscription.aggregate([{ $match: base }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Kitchen.find({}, { name: 1 }).sort({ name: 1 }).lean(),
  ]);
  const students = await usersById(subs.map((s) => s.studentId));
  const kitchenName = new Map(kitchens.map((k) => [String(k._id), k.name]));
  const count = new Map(counts.map((c) => [c._id, c.n]));
  const today = todayISO();
  const rows = subs.map((s) => {
    const id = String(s._id);
    const student = students.get(s.studentId);
    const kname = kitchenName.get(String(s.kitchenId)) ?? 'Unknown kitchen';
    const left = s.status === 'active' || s.status === 'paused' ? daysLeft(s, today) : null;
    const actions = (
      <RowActions
        label={`${student?.name ?? 'student'}'s subscription`}
        actions={
          LIVE.includes(s.status)
            ? [
                {
                  label: 'Cancel subscription',
                  icon: 'cancel',
                  url: `/admin/subscriptions/${id}`,
                  body: { action: 'cancel' },
                  done: 'Subscription cancelled',
                  danger: true,
                  confirm: {
                    title: 'Cancel this subscription?',
                    description: `${student?.name ?? 'The student'} stops getting deliveries from ${kname}. This doesn't refund the payment; refund it from Payments if needed.`,
                    confirmLabel: 'Cancel subscription',
                  },
                },
              ]
            : []
        }
      />
    );
    return { s, id, student, kname, left, actions };
  });
  const empty =
    subs.length === 0 ? (
      <EmptyState icon={CalendarDays} title="No subscriptions match" description="Try another status, kitchen or search." />
    ) : (
      <Truncated shown={subs.length} total={total} />
    );
  return (
    <>
      <PageHero
        compact
        title="Subscriptions"
        description="Every student subscription across all kitchens."
        stats={
          <>
            <HeroStat label="Active" icon={<UtensilsCrossed />} value={count.get('active') ?? 0} />
            <HeroStat label="Paused" icon={<Pause />} value={count.get('paused') ?? 0} />
            <HeroStat label="Awaiting payment" icon={<Clock />} value={count.get('pending_payment') ?? 0} />
            <HeroStat
              label="Ended"
              icon={<CalendarX />}
              value={(count.get('cancelled') ?? 0) + (count.get('expired') ?? 0)}
              hint="Cancelled or expired"
            />
          </>
        }
      />
      <SectionCard>
        <div className="mb-4 space-y-3">
          <UrlTabs
            label="Filter by status"
            path="/admin/subscriptions"
            param="status"
            current={status}
            keep={{ kitchen, q }}
            items={[
              { value: '', label: 'All', count: counts.reduce((s, c) => s + c.n, 0) },
              ...STATUSES.map((s) => ({ value: s, label: LABELS[s], count: count.get(s) ?? 0 })),
            ]}
          />
          <FilterBar
            action="/admin/subscriptions"
            q={q}
            keep={{ status }}
            placeholder="Search by student name or email"
            selects={[
              {
                name: 'kitchen',
                label: 'Kitchen',
                value: kitchen,
                options: [{ value: '', label: 'All kitchens' }, ...kitchens.map((k) => ({ value: String(k._id), label: k.name }))],
              },
            ]}
          />
        </div>

        <Table
          className="max-md:hidden"
          head={['Student', 'Kitchen', 'Plan', 'Dates', { label: 'Days left', align: 'right' }, 'Status', '']}
          empty={empty}
        >
          {rows.map(({ s, id, student, kname, left, actions }) => (
            <tr key={id}>
              <Td className="max-w-56">
                <Who name={student?.name ?? 'Unknown student'} sub={student?.email} />
              </Td>
              <Td className="max-w-48">
                <Who name={kname} href={`/admin/kitchens/${s.kitchenId}`} />
              </Td>
              <Td className="max-w-56">
                <Who
                  name={s.plan?.name ?? '—'}
                  sub={
                    <>
                      <span className="capitalize">{s.plan?.meals?.join(' + ')}</span> ·{' '}
                      <Price paise={s.plan?.pricePerMonth ?? 0} per="month" />
                    </>
                  }
                />
              </Td>
              <Td className="num whitespace-nowrap">
                {fmtDay(s.startDate)} – {fmtDay(s.endDate)}
                {s.skips.length > 0 && <span className="ml-2 text-xs text-muted">{s.skips.length} skipped</span>}
              </Td>
              <Td className="num text-right">{left ?? <span className="text-faint">—</span>}</Td>
              <Td>
                <Status status={s.status} />
              </Td>
              <Td className="w-10">{actions}</Td>
            </tr>
          ))}
        </Table>

        <MobileList empty={subs.length === 0 ? empty : undefined}>
          {rows.map(({ s, id, student, kname, left, actions }) => (
            <MobileRow
              key={id}
              title={student?.name ?? 'Unknown student'}
              sub={`${kname} · ${s.plan?.name ?? ''}`}
              meta={
                <>
                  <Status status={s.status} />
                  <span className="num">
                    {fmtDay(s.startDate)} – {fmtDay(s.endDate)}
                  </span>
                  {left !== null && <span className="num">{left} days left</span>}
                </>
              }
              actions={actions}
            />
          ))}
        </MobileList>
      </SectionCard>
    </>
  );
}
