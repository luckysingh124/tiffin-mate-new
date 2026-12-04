import Link from 'next/link';
import { CalendarDays, Clock, CreditCard, Receipt, Wallet } from 'lucide-react';
import { ButtonLink, EmptyState, HeroStat, PageHero, Status } from '@/components/ui/page';
import { Cover } from '@/components/student/Cover/page';
import { connectDB } from '@/lib/db';
import { rupees } from '@/lib/money';
import { isExpired } from '@/lib/payments/expiry';
import { requireRole } from '@/lib/session';
import { todayISO } from '@/lib/subscription';
import { Kitchen, Payment } from '@/models';
export const metadata = { title: 'Payments' };
// Customer words for the payment states; 'expired' is derived (an unpaid link older than 24h).
const statusLabel = { created: 'Awaiting payment', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', expired: 'Expired' };
const date = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
export default async function Page() {
  const { user } = await requireRole('student');
  await connectDB();
  const payments = await Payment.find({ studentId: user.id }).sort({ createdAt: -1 }).lean();
  const kitchens = await Kitchen.find({ _id: { $in: payments.map((p) => p.kitchenId) } })
    .select('name coverImage')
    .lean();
  const kitchen = new Map(kitchens.map((k) => [String(k._id), k]));
  const paid = payments.filter((p) => p.status === 'paid');
  const due = payments.filter((p) => p.status === 'created' && !isExpired(p));
  const month = todayISO().slice(0, 7);
  const thisMonth = paid.filter((p) => p.paidAt && todayISO(p.paidAt).startsWith(month));
  const sum = (ps) => rupees(ps.reduce((s, p) => s + p.amount, 0));
  return (
    <>
      <PageHero
        compact
        className={payments.length ? undefined : 'mb-8'}
        title="Payments"
        subtitle="Receipts for every month you’ve paid for."
        stats={
          payments.length > 0 && (
            <>
              <HeroStat
                label="Paid in total"
                value={sum(paid)}
                hint={`${paid.length} ${paid.length === 1 ? 'payment' : 'payments'}`}
                icon={<Wallet className="size-4" />}
              />
              <HeroStat
                label="This month"
                value={sum(thisMonth)}
                hint={`${thisMonth.length} paid`}
                icon={<CalendarDays className="size-4" />}
              />
              <HeroStat
                label="Pending"
                value={due.length ? sum(due) : '₹0'}
                hint={due.length ? `${due.length} awaiting payment` : 'Nothing due'}
                icon={<Clock className="size-4" />}
              />
            </>
          )
        }
      />
      {payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Your receipts appear here after you subscribe."
          action={
            <ButtonLink href="/kitchens" variant="go">
              Explore kitchens
            </ButtonLink>
          }
        />
      ) : (
        <ul className="space-y-3">
          {payments.map((p) => {
            const status = isExpired(p) ? 'expired' : (p.status ?? 'created');
            const k = kitchen.get(String(p.kitchenId));
            return (
              <li
                key={String(p._id)}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[24px] border border-line bg-surface p-4 sm:flex-nowrap sm:px-5"
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-subtle">
                  <Cover src={k?.coverImage} name={k?.name ?? 'Kitchen'} sizes="48px" className="[&>span:first-child]:text-sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/student/subscriptions/${p.subscriptionId}`} className="block truncate text-md font-bold hover:underline">
                    {k?.name ?? 'Kitchen'}
                  </Link>
                  <p className="num truncate text-sm text-muted">
                    {date(p.paidAt ?? p.createdAt)} · {p.purpose === 'renewal' ? 'Renewal' : 'New subscription'}
                  </p>
                </div>
                <div className="flex items-center gap-4 max-sm:w-full max-sm:justify-between max-sm:pl-16">
                  <Status status={status} label={statusLabel[status] ?? status} />
                  <span className="num w-20 text-right text-md font-extrabold">{rupees(p.amount)}</span>
                  <span className="w-28 text-right">
                    {status === 'paid' && (
                      <ButtonLink href={`/student/payments/${p._id}`} variant="secondary" size="sm" icon={Receipt}>
                        Receipt
                      </ButtonLink>
                    )}
                    {status === 'created' && (
                      <ButtonLink href={`/pay/${p._id}`} variant="go" size="sm">
                        Pay now
                      </ButtonLink>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
