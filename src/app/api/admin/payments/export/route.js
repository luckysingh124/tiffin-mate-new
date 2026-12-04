import { route } from '@/lib/api';
import { PURPOSE, usersById, kitchensById } from '@/app/admin/_lib/page';
import { Payment } from '@/models';
const STATUSES = ['created', 'paid', 'failed', 'refunded'];
const rs = (paise) => (paise / 100).toFixed(2);
// Quote every cell; prefix a ' to anything a spreadsheet would run as a formula (names are user input).
const cell = (v) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
};
export const GET = route(['admin'], async ({ req }) => {
  const status = STATUSES.find((s) => s === new URL(req.url).searchParams.get('status'));
  const payments = await Payment.find(status ? { status } : {})
    .sort({ createdAt: -1 })
    .lean();
  const [users, kitchens] = await Promise.all([
    usersById(payments.map((p) => p.studentId)),
    kitchensById(payments.map((p) => p.kitchenId)),
  ]);
  const rows = [
    [
      'Created',
      'Paid at',
      'Status',
      'Student',
      'Email',
      'Kitchen',
      'Purpose',
      'Amount (INR)',
      'Commission (INR)',
      'Vendor payout (INR)',
      'Provider',
      'Order ID',
      'Payment ID',
      'Method',
      'Failure reason',
    ],
    ...payments.map((p) => {
      const u = users.get(p.studentId);
      return [
        p.createdAt.toISOString(),
        p.paidAt?.toISOString(),
        p.status,
        u?.name,
        u?.email,
        kitchens.get(String(p.kitchenId))?.name,
        PURPOSE[p.purpose] ?? p.purpose,
        rs(p.amount),
        rs(p.commission),
        rs(p.vendorPayout),
        p.provider,
        p.providerOrderId,
        p.providerPaymentId,
        p.method,
        p.failureReason,
      ];
    }),
  ];
  const csv = rows.map((r) => r.map(cell).join(',')).join('\r\n');
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="payments-${status || 'all'}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
});
