import Link from 'next/link';
import { CalendarDays, IndianRupee, Percent, Wallet } from 'lucide-react';
import { EmptyState, HeroStat, Price, SectionCard, Table, Td, cx } from '@/components/ui/page';
import { todayISO } from '@/lib/subscription';
import { Payment, User } from '@/models';
import { requireMyKitchen } from '../_lib';
import { VendorHero, inr } from '../_ui/page';
const monthKey = (d) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);
const monthLabel = (key) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
export default async function EarningsPage() {
  const { kitchen } = await requireMyKitchen();
  const payments = await Payment.find({ kitchenId: kitchen._id, status: 'paid' }).sort({ paidAt: -1 }).lean();
  const users = await User.find({ _id: { $in: payments.map((p) => p.studentId) } }, { name: 1 }).lean();
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));
  // The last 6 months, oldest first, including empty ones so the chart has no gaps.
  const now = todayISO().slice(0, 7);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(`${now}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    return d.toISOString().slice(0, 7);
  });
  const byMonth = new Map(months.map((m) => [m, 0]));
  for (const p of payments) {
    const k = monthKey(p.paidAt ?? p.createdAt);
    if (byMonth.has(k)) byMonth.set(k, byMonth.get(k) + p.vendorPayout);
  }
  const max = Math.max(...byMonth.values(), 1);
  const total = payments.reduce((n, p) => n + p.vendorPayout, 0);
  const commission = payments.reduce((n, p) => n + p.commission, 0);
  const last = byMonth.get(months[4]) ?? 0;
  const thisMonth = byMonth.get(now) ?? 0;
  return (
    <>
      <VendorHero
        title="Earnings"
        kitchen={kitchen}
        stats={
          <>
            <HeroStat
              icon={<CalendarDays />}
              label="This month"
              value={<Price paise={thisMonth} />}
              hint={last ? `${inr(last)} last month` : 'After commission'}
            />
            <HeroStat
              icon={<Wallet />}
              label="All-time payout"
              value={<Price paise={total} />}
              hint={`${payments.length} payment${payments.length === 1 ? '' : 's'}`}
            />
            <HeroStat icon={<Percent />} label="Commission paid" value={<Price paise={commission} />} hint="To TiffinMate" />
            <HeroStat
              icon={<IndianRupee />}
              label="Payouts go to"
              value={<span className="text-lg">{kitchen.upiId || 'Not set'}</span>}
              hint={
                <Link href="/vendor/kitchen" className="font-semibold text-go hover:underline">
                  Change UPI ID
                </Link>
              }
            />
          </>
        }
      />

      <SectionCard title="Monthly payout" description="Your share after commission, last 6 months">
        <ol className="flex h-48 items-end gap-2 sm:gap-6" aria-label="Payout for the last 6 months">
          {[...byMonth].map(([m, v]) => {
            const current = m === now;
            return (
              <li key={m} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className={cx('num text-xs font-bold', current ? 'text-go' : 'text-muted opacity-0 group-hover:opacity-100')}>
                  {v ? inr(v) : ''}
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    'w-full max-w-16',
                    v ? 'rounded-t-xl' : '',
                    v ? (current ? 'bg-go' : 'bg-go/25 group-hover:bg-go/40') : 'bg-line',
                  )}
                  style={{ height: v ? `${Math.max((v / max) * 100, 4)}%` : '2px' }}
                />
                <span className={cx('text-sm', current ? 'font-bold text-ink' : 'text-muted')}>{monthLabel(m)}</span>
                <span className="sr-only">{inr(v)}</span>
              </li>
            );
          })}
        </ol>
      </SectionCard>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold tracking-tight">Payments</h2>
        {payments.length ? (
          <Table
            head={[
              'Date',
              'Student',
              'Type',
              { label: 'Amount', align: 'right' },
              { label: 'Commission', align: 'right' },
              { label: 'Your payout', align: 'right' },
            ]}
          >
            {payments.map((p) => (
              <tr key={String(p._id)}>
                <Td className="num whitespace-nowrap text-muted">
                  {(p.paidAt ?? p.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    timeZone: 'Asia/Kolkata',
                  })}
                </Td>
                <Td className="font-medium">{nameById.get(p.studentId) ?? 'Student'}</Td>
                <Td className="text-muted">{p.purpose === 'renewal' ? 'Renewal' : 'New subscription'}</Td>
                <Td className="num text-right">
                  <Price paise={p.amount} />
                </Td>
                <Td className="num text-right text-muted">
                  −<Price paise={p.commission} />
                </Td>
                <Td className="num text-right font-medium">
                  <Price paise={p.vendorPayout} />
                </Td>
              </tr>
            ))}
          </Table>
        ) : (
          <div className="rounded-[24px] border border-line bg-surface">
            <EmptyState
              icon={IndianRupee}
              title="No payments yet"
              description="When students pay for your plans, each payment and your share shows up here."
            />
          </div>
        )}
      </section>
    </>
  );
}
