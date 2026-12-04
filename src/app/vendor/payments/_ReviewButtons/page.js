'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
export default function ReviewButtons({ paymentId }) {
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  async function decide(decision) {
    if (decision === 'reject' && !window.confirm('Reject this payment? Only do this if you did not receive the money.')) return;
    setBusy(decision);
    try {
      await http.post('/payments/manual/review', { paymentId, decision });
      toast.success(decision === 'accept' ? 'Payment accepted. Subscription is active.' : 'Payment rejected');
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }
  return (
    <div className="flex justify-end gap-2">
      <Button variant="go" size="sm" icon={Check} loading={busy === 'accept'} disabled={!!busy} onClick={() => decide('accept')}>
        Accept
      </Button>
      <Button variant="secondary" size="sm" icon={X} loading={busy === 'reject'} disabled={!!busy} onClick={() => decide('reject')}>
        Reject
      </Button>
    </div>
  );
}
