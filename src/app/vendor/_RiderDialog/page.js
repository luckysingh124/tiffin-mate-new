'use client';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Bike } from 'lucide-react';
import { Button, Dialog, Field, Input, cx } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
/** Pick a recent rider or type a new one; optionally hand them the rest of this meal's unassigned boxes too. */
export default function RiderDialog({ open, onClose, onSaved, ids, others, student, current, recent }) {
  const [rider, setRider] = useState(current ?? recent[0] ?? { name: '', phone: '' });
  const [all, setAll] = useState(others.length > 0);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await http.patch('/vendor/deliveries/rider', { ids: all ? [...ids, ...others] : ids, rider });
      toast.success(`${rider.name} is delivering ${data.updated === 1 ? `to ${student}` : `${data.updated} boxes`}`);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={current ? 'Change rider' : 'Assign rider'}
      description={`Who is taking ${student}’s box? They get a link that shares their location with the student.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="rider-form" variant="go" icon={Bike} loading={busy}>
            Assign
          </Button>
        </>
      }
    >
      <form id="rider-form" onSubmit={submit} className="space-y-4">
        {recent.length > 0 && (
          <fieldset>
            <legend className="text-sm font-medium">Recent riders</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {recent.map((r) => {
                const on = r.phone === rider.phone;
                return (
                  <button
                    key={r.phone}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRider(r)}
                    className={cx(
                      'inline-flex h-9 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-semibold',
                      on ? 'border-go bg-go-wash text-go' : 'border-line hover:bg-subtle',
                    )}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Rider name">
            <Input
              value={rider.name}
              onChange={(e) => setRider({ ...rider, name: e.target.value })}
              placeholder="Ramesh"
              required
              maxLength={60}
              autoComplete="off"
            />
          </Field>
          <Field label="Phone">
            <Input
              type="tel"
              inputMode="tel"
              value={rider.phone}
              onChange={(e) => setRider({ ...rider, phone: e.target.value })}
              placeholder="98100 00000"
              required
              autoComplete="off"
            />
          </Field>
        </div>
        {others.length > 0 && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="size-4 accent-[var(--go)]" />
            Also give them the other {others.length} box{others.length === 1 ? '' : 'es'} in this meal without a rider
          </label>
        )}
      </form>
    </Dialog>
  );
}
