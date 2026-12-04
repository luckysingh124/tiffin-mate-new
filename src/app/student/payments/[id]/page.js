import { notFound } from 'next/navigation';
import PrintButton from '@/components/student/PrintButton/page';
import { PageHeader } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { rupees } from '@/lib/money';
import { requireRole } from '@/lib/session';
import { Kitchen, Payment, Subscription } from '@/models';
import { fmtDate } from '../../data';
export const metadata = { title: 'Receipt' };
// Printing shows only the receipt: the dashboard sidebar and bars are hidden.
const printCss = `@media print { body * { visibility: hidden } #receipt, #receipt * { visibility: visible } #receipt { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 } #receipt details { display: none } }`;
/** A human receipt number from the payment id: DD-<year>-<6 digits>. Stable, and no gateway internals. */
const receiptNo = (id, d) => `DD-${d.getFullYear()}-${String(parseInt(id.slice(-6), 16) % 1_000_000).padStart(6, '0')}`;
export default async function Page({ params }) {
  const { user } = await requireRole('student');
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  await connectDB();
  const p = await Payment.findOne({ _id: id, studentId: user.id, status: 'paid' }).lean();
  if (!p) notFound();
  const [k, sub] = await Promise.all([
    Kitchen.findById(p.kitchenId).select('name address phone').lean(),
    Subscription.findById(p.subscriptionId).select('plan startDate endDate address').lean(),
  ]);
  const paidAt = new Date(p.paidAt ?? p.createdAt);
  const rows = [
    ['Receipt no.', receiptNo(String(p._id), paidAt)],
    ['Paid on', paidAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })],
    ['Paid by', `${(p.method ?? 'upi').toUpperCase()} · ${user.name}`],
    ['Email', user.email],
  ];
  return (
    <div className="max-w-2xl">
      <style>{printCss}</style>
      <div className="no-print">
        <PageHeader back={{ href: '/student/payments', label: 'Payments' }} title="Receipt" actions={<PrintButton />} />
      </div>
      <article id="receipt" className="rounded-[24px] border border-line bg-white p-6 text-zinc-900 sm:p-8">
        <header className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-5">
          <div>
            <p className="text-xl font-extrabold tracking-tight text-brand-600">TiffinMate</p>
            <p className="mt-0.5 text-xs text-zinc-500">Payment receipt</p>
          </div>
          <p className="text-right">
            <span className="block text-xs text-zinc-500">Amount paid</span>
            <span className="num text-2xl font-bold">{rupees(p.amount)}</span>
          </p>
        </header>
        <dl className="grid grid-cols-[7rem_1fr] gap-y-2 py-5 text-sm">
          {rows.map(([t, d]) => (
            <div key={t} className="contents">
              <dt className="text-zinc-500">{t}</dt>
              <dd className="num font-medium break-words">{d}</dd>
            </div>
          ))}
        </dl>
        <table className="w-full text-sm">
          <thead className="border-y border-zinc-200 text-left text-xs text-zinc-500">
            <tr>
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-3 pr-4">
                <p className="font-medium">
                  {k?.name} · {sub?.plan?.name}
                </p>
                <p className="text-xs text-zinc-500">
                  {p.purpose === 'renewal' ? 'Renewal' : 'Subscription'}, 30 delivery days
                  {sub && ` · ${fmtDate(sub.startDate)} – ${fmtDate(sub.endDate, { day: 'numeric', month: 'short', year: 'numeric' })}`}
                </p>
                {sub?.address && <p className="text-xs text-zinc-500">Delivered to {sub.address}</p>}
              </td>
              <td className="num py-3 text-right">{rupees(p.amount)}</td>
            </tr>
          </tbody>
          <tfoot className="border-t-2 border-zinc-900">
            <tr>
              <th className="py-3 text-left">Total paid</th>
              <td className="num py-3 text-right text-md font-bold">{rupees(p.amount)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="mt-6 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
          Sold by {k?.name}
          {k?.address && `, ${k.address}`}
          {k?.phone && ` · ${k.phone}`}. Collected by TiffinMate on behalf of the kitchen. Taxes included.
        </p>
        <details className="mt-3 text-xs text-zinc-500">
          <summary className="cursor-pointer select-none">Show payment details</summary>
          <dl className="mt-2 grid grid-cols-[7rem_1fr] gap-y-1 font-mono">
            <dt>Order id</dt>
            <dd className="break-all">{p.providerOrderId}</dd>
            {p.providerPaymentId && (
              <>
                <dt>Payment id</dt>
                <dd className="break-all">{p.providerPaymentId}</dd>
              </>
            )}
          </dl>
        </details>
      </article>
    </div>
  );
}
