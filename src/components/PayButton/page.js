'use client';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { http, errorMessage } from '@/lib/http';
import { Button } from '../ui/page';
/**
 * CONTRACT (owned by the payments agent; this is the agreed interface, the body may change):
 * Students render <PayButton subscriptionId="…" purpose="new" | "renewal" />.
 * It POSTs /api/payments/order { subscriptionId, purpose } → { checkoutUrl } and sends the browser there.
 * After a successful payment the gateway flow lands the student on /student/subscriptions/<id>?paid=1
 * with the subscription already active (or extended, for a renewal).
 */
export default function PayButton({ subscriptionId, purpose = 'new', label, className }) {
  const [busy, setBusy] = useState(false);
  const pay = async () => {
    setBusy(true);
    try {
      const { data } = await http.post('/payments/order', { subscriptionId, purpose });
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  };
  return (
    <Button variant="go" size="lg" onClick={pay} loading={busy} className={className}>
      {label ?? 'Pay with UPI'}
    </Button>
  );
}
