import { BadgeCheck } from 'lucide-react';
import { EmptyState, Price, Table, Td } from '@/components/ui/page';
import { Payment, Subscription, User } from '@/models';
import { requireMyKitchen } from '../_lib';
import { VendorHero } from '../_ui/page';
import ReviewButtons from './_ReviewButtons/page';
export const metadata = { title: 'Payment approvals' };
// Manual UPI payments: the student paid your QR and sent the UTR. Check your bank app, then accept or reject.
export default async function PaymentApprovalsPage() {
  const { kitchen } = await requireMyKitchen();
  const pending = await Payment.find({ kitchenId: kitchen._id, provider: 'manual', status: 'pending_review' })
    .sort({ submittedAt: 1 })
    .lean();
  const [users, subs] = await Promise.all([
    User.find({ _id: { $in: pending.map((p) => p.studentId) } }, { name: 1 }).lean(),
    Subscription.find({ _id: { $in: pending.map((p) => p.subscriptionId) } }, { plan: 1 }).lean(),
  ]);
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));
  const planById = new Map(subs.map((s) => [String(s._id), s.plan?.name]));
  return (
    <>
      <VendorHero title="Payment approvals" kitchen={kitchen} subtitle="Match each UTR with your bank or UPI app before accepting" />
      {pending.length ? (
        <Table head={['Submitted', 'Student', 'Plan', 'UTR', { label: 'Amount', align: 'right' }, { label: '', align: 'right' }]}>
          {pending.map((p) => (
            <tr key={String(p._id)}>
              <Td className="num whitespace-nowrap text-muted">
                {(p.submittedAt ?? p.updatedAt).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone: 'Asia/Kolkata',
                })}
              </Td>
              <Td className="font-medium">{nameById.get(p.studentId) ?? 'Student'}</Td>
              <Td className="text-muted">
                {planById.get(String(p.subscriptionId)) ?? 'Monthly plan'}
                {p.purpose === 'renewal' && ' (renewal)'}
              </Td>
              <Td className="font-mono">{p.utr}</Td>
              <Td className="num text-right">
                <Price paise={p.amount} />
              </Td>
              <Td>
                <ReviewButtons paymentId={String(p._id)} />
              </Td>
            </tr>
          ))}
        </Table>
      ) : (
        <div className="rounded-[24px] border border-line bg-surface">
          <EmptyState
            icon={BadgeCheck}
            title="Nothing to approve"
            description="When a student pays your QR and sends the reference number, it shows up here."
          />
        </div>
      )}
    </>
  );
}
