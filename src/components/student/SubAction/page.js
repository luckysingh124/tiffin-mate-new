'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { http, errorMessage } from '@/lib/http';
import { Button, useConfirm } from '@/components/ui/page';
/** One PATCH to the student's subscription, then a server refresh. `confirm` asks first in the shared dialog. */
export default function SubAction({ id, body, label, done, confirm, variant = 'secondary', size = 'md', icon, className }) {
  const router = useRouter();
  const ask = useConfirm();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (confirm && !(await ask(confirm))) return;
    setBusy(true);
    try {
      await http.patch(`/student/subscriptions/${id}`, body);
      toast.success(done);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setBusy(false);
  };
  return (
    <Button variant={variant} size={size} icon={icon} onClick={run} loading={busy} className={className}>
      {label}
    </Button>
  );
}
