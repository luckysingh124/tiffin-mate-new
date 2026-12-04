import { Download, FlaskConical, IndianRupee, Percent, Receipt, Store, Wallet } from 'lucide-react';
import { buttonClass, EmptyState, HeroStat, PageHero, Price, SectionCard, Status, Table, Td, Tooltip } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { rupees } from '@/lib/money';
import { providerName } from '@/lib/payments/provider';
import { Payment } from '@/models';
import { RowActions } from '../_client/page';
import {
  LIMIT,
  MobileList,
  MobileRow,
  PAYMENT_STATUS,
  PURPOSE,
  Truncated,
  UrlTabs,
  fmtDateTime,
  kitchensById,
  one,
  usersById,
  withQuery,
} from '../_lib/page';
export const metadata = { title: 'Payments' };
const STATUSES = ['paid', 'created', 'failed', 'refunded'];
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status)) ?? '';
  await connectDB();
  const filter = status ? { status } : {};
  const [payments, total, byStatus] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).limit(LIMIT).lean(),
    Payment.countDocuments(filter),
    Payment.aggregate([
      {
        $group: {
          _id: '$status',
          n: { $sum: 1 },
          amount: { $sum: '$amount' },
          commission: { $sum: '$commission' },
          payout: { $sum: '$vendorPayout' },
        },
      },
    ]),
  ]);
  const [students, kitchens] = await Promise.all([
    usersById(payments.map((p) => p.studentId)),
    kitchensById(payments.map((p) => p.kitchenId)),
  ]);
  // Totals follow the filter; "All" sums only money that actually moved (paid).
  const scope = status || 'paid';
  const t = byStatus.find((s) => s._id === scope) ?? { amount: 0, commission: 0, payout: 0, n: 0 };
  const count = new Map(byStatus.map((s) => [s._id, s.n]));
  const testMode = providerName() !== 'razorpay';
  const rows = payments.map((p) => {
    const id = String(p._id);
    const student = students.get(p.studentId);
    const kname = kitchens.get(String(p.kitchenId))?.name ?? 'Unknown kitchen';
    const actions = (
      <RowActions
        label={`payment of ${student?.name ?? 'student'}`}
        details={{
          title: 'Payment details',
          rows: [
            { label: 'Student', value: `${student?.name ?? 'Unknown'} (${student?.email ?? '—'})` },
            { label: 'Kitchen', value: kname },
            { label: 'Purpose', value: PURPOSE[p.purpose] ?? p.purpose },
            { label: 'Created', value: fmtDateTime(p.createdAt) },
            { label: 'Paid', value: p.paidAt ? fmtDateTime(p.paidAt) : '' },
            { label: 'Method', value: p.method?.toUpperCase() ?? '' },
            { label: 'Gateway', value: p.provider === 'mock' ? 'Test mode' : 'Razorpay' },
            ...(p.failureReason ? [{ label: 'Failure reason', value: p.failureReason }] : []),
            { label: 'Order ID', value: p.providerOrderId, mono: true },
            { label: 'Payment ID', value: p.providerPaymentId ?? '', mono: true },
            { label: 'Internal ID', value: id, mono: true },
          ],
        }}
        actions={
          p.status === 'paid'
            ? [
                {
                  label: 'Refund',
                  icon: 'refund',
                  url: `/admin/payments/${id}`,
                  body: { action: 'refund' },
                  done: 'Payment marked refunded',
                  danger: true,
                  confirm: {
                    title: `Refund ${rupees(p.amount)} to ${student?.name ?? 'this student'}?`,
                    description: `Return the money through the payment gateway first; this only records the refund. The subscription it paid for is cancelled if it's still running. This can't be undone.`,
                    confirmLabel: 'Mark refunded',
                  },
                },
              ]
            : []
        }
      />
    );
    return { p, id, student, kname, actions };
  });
  const empty =
    payments.length === 0 ? (
      <EmptyState
        icon={Wallet}
        title="No payments here"
        description={status ? `No ${PAYMENT_STATUS[status].toLowerCase()} payments.` : 'Payments show up when students check out.'}
      />
    ) : (
      <Truncated shown={payments.length} total={total} />
    );
  return (
    <>
      <PageHero
        compact
        title="Payments"
        description="Every payment attempt. Commission is the platform's share; the rest goes to the kitchen."
        eyebrow={
          testMode && (
            <Tooltip content="Payments go through the built-in test gateway; no real money moves.">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white">
                <FlaskConical aria-hidden="true" className="size-3.5" />
                Test mode
              </span>
            </Tooltip>
          )
        }
        actions={
          <a href={withQuery('/api/admin/payments/export', { status })} download className={buttonClass({ variant: 'light' })}>
            <Download aria-hidden="true" />
            Export CSV
          </a>
        }
        stats={
          <>
            <HeroStat label={`Amount (${PAYMENT_STATUS[scope].toLowerCase()})`} icon={<IndianRupee />} value={<Price paise={t.amount} />} />
            <HeroStat label="Commission" icon={<Percent />} value={<Price paise={t.commission} />} hint="Platform share" />
            <HeroStat label="Vendor payout" icon={<Store />} value={<Price paise={t.payout} />} />
            <HeroStat label="Payments" icon={<Receipt />} value={total} hint={status ? PAYMENT_STATUS[status] : 'All statuses'} />
          </>
        }
      />

      <SectionCard>
        <div className="mb-4">
          <UrlTabs
            label="Filter by status"
            path="/admin/payments"
            param="status"
            current={status}
            items={[
              { value: '', label: 'All', count: byStatus.reduce((s, x) => s + x.n, 0) },
              ...STATUSES.map((s) => ({ value: s, label: PAYMENT_STATUS[s], count: count.get(s) ?? 0 })),
            ]}
          />
        </div>

        <Table
          className="max-md:hidden"
          head={[
            'Date',
            'Student',
            'Kitchen',
            { label: 'Amount', align: 'right' },
            { label: 'Commission', align: 'right' },
            { label: 'Payout', align: 'right' },
            'Status',
            '',
          ]}
          empty={empty}
        >
          {rows.map(({ p, id, student, kname, actions }) => (
            <tr key={id}>
              <Td className="num whitespace-nowrap">{fmtDateTime(p.paidAt ?? p.createdAt)}</Td>
              <Td className="max-w-48 truncate font-medium">{student?.name ?? 'Unknown student'}</Td>
              <Td className="max-w-48 truncate">{kname}</Td>
              <Td className="text-right font-medium">
                <Price paise={p.amount} />
              </Td>
              <Td className="text-right text-muted">
                <Price paise={p.commission} />
              </Td>
              <Td className="text-right text-muted">
                <Price paise={p.vendorPayout} />
              </Td>
              <Td>
                <Status status={p.status} label={PAYMENT_STATUS[p.status]} />
              </Td>
              <Td className="w-10">{actions}</Td>
            </tr>
          ))}
        </Table>

        <MobileList empty={payments.length === 0 ? empty : undefined}>
          {rows.map(({ p, id, student, kname, actions }) => (
            <MobileRow
              key={id}
              title={student?.name ?? 'Unknown student'}
              sub={`${kname} · ${PURPOSE[p.purpose] ?? p.purpose}`}
              meta={
                <>
                  <Status status={p.status} label={PAYMENT_STATUS[p.status]} />
                  <span className="num">{fmtDateTime(p.paidAt ?? p.createdAt)}</span>
                </>
              }
              aside={
                <>
                  <Price paise={p.amount} className="font-medium" />
                  <span className="num block text-xs text-muted">
                    fee <Price paise={p.commission} />
                  </span>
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
