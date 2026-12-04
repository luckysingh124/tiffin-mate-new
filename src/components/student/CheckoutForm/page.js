'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CalendarDays, Check, MapPin, Quote, UserRound, Wallet } from 'lucide-react';
import { toast } from 'react-toastify';
import { http, errorMessage } from '@/lib/http';
import { rupees } from '@/lib/money';
import { Button, Field, Input, Textarea, Timeline, TimelineStep, VegMark, cx } from '@/components/ui/page';
import { Cover } from '../Cover/page';
const card = 'rounded-3xl border border-line bg-surface p-5 sm:p-6';
/** Cart-style checkout: steps on the left joined by a dashed line, a sticky bill on the right. */
export default function CheckoutForm({ planId, minDate, maxDate, user, savedAddresses, kitchen, plan }) {
  const router = useRouter();
  const [form, setForm] = useState({ startDate: minDate, address: savedAddresses[0] ?? '', phone: user.phone, notes: '' });
  const [newAddress, setNewAddress] = useState(savedAddresses.length === 0);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const total = rupees(plan.pricePerMonth);
  const submit = async (e) => {
    e.preventDefault();
    if (form.address.trim().length < 5) return toast.error('Add a delivery address');
    setBusy(true);
    let id;
    try {
      ({
        data: { id },
      } = await http.post('/student/subscriptions', { planId, ...form }));
    } catch (err) {
      toast.error(errorMessage(err));
      return setBusy(false);
    }
    // Same call PayButton makes (its documented contract). If it fails, the order page has a Pay button to retry.
    try {
      const { data } = await http.post('/payments/order', { subscriptionId: id, purpose: 'new' });
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      toast.error(errorMessage(err));
      router.push(`/student/subscriptions/${id}`);
    }
  };
  return (
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <Timeline>
        <TimelineStep icon={UserRound} done>
          <div className={card}>
            <p className="flex items-center gap-2 text-md font-bold">
              Account <Check aria-label="done" className="size-4 text-go" strokeWidth={3} />
            </p>
            <p className="mt-1 text-md">
              {user.name} <span className="text-muted">· {user.email}</span>
            </p>
          </div>
        </TimelineStep>

        <TimelineStep icon={MapPin} done={form.address.trim().length >= 5}>
          <div className={card}>
            <p className="text-md font-bold">Delivery address</p>
            <p className="text-sm text-muted">Where should the dabba come every day?</p>
            {savedAddresses.length > 0 && (
              <div role="radiogroup" aria-label="Saved addresses" className="mt-4 grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((a) => {
                  const on = !newAddress && form.address === a;
                  return (
                    <div key={a} className={cx('flex flex-col gap-3 rounded border p-4', on ? 'border-go' : 'border-line')}>
                      <p className="flex gap-2 text-md">
                        <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
                        {a}
                      </p>
                      <Button
                        size="sm"
                        variant={on ? 'go' : 'secondary'}
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setNewAddress(false);
                          setForm({ ...form, address: a });
                        }}
                        className="self-start uppercase"
                      >
                        {on ? (
                          <>
                            Delivering here <Check className="size-3.5" />
                          </>
                        ) : (
                          'Deliver here'
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
            {newAddress ? (
              <Field label="New address" hint="Hostel, room number, landmark" className="mt-4">
                <Textarea
                  value={savedAddresses.includes(form.address) ? '' : form.address}
                  onChange={set('address')}
                  required
                  minLength={5}
                  maxLength={300}
                  autoComplete="street-address"
                  placeholder="Room 204, Boys Hostel 2, near the main gate"
                  className="min-h-20"
                />
              </Field>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNewAddress(true);
                  setForm({ ...form, address: '' });
                }}
                className="mt-3 rounded border border-dashed border-line-strong px-4 py-3 text-sm font-semibold text-go hover:bg-go-wash"
              >
                + Add new address
              </button>
            )}
            <Field label="Phone for the delivery person" className="mt-4 sm:max-w-xs">
              <Input
                type="tel"
                value={form.phone}
                onChange={set('phone')}
                required
                pattern="[6-9][0-9]{9}"
                title="10-digit mobile number"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98xxxxxx10"
              />
            </Field>
          </div>
        </TimelineStep>

        <TimelineStep icon={CalendarDays} done>
          <div className={card}>
            <p className="text-md font-bold">Start date</p>
            <p className="text-sm text-muted">Your first tiffin arrives this day. Earliest is tomorrow.</p>
            <Input
              type="date"
              value={form.startDate}
              min={minDate}
              max={maxDate}
              onChange={set('startDate')}
              required
              aria-label="Start date"
              className="mt-3 sm:max-w-xs"
            />
          </div>
        </TimelineStep>

        <TimelineStep icon={Wallet}>
          <div className={card}>
            <p className="text-md font-bold">Payment</p>
            <p className="text-sm text-muted">Pay once by UPI for all 30 days. You’ll confirm on the next screen.</p>
            <Button type="submit" variant="go" size="lg" loading={busy} className="mt-4 w-full uppercase sm:w-auto">
              Proceed to pay {total}
            </Button>
          </div>
        </TimelineStep>
      </Timeline>

      <aside className="overflow-hidden rounded-3xl border border-line bg-surface lg:sticky lg:top-20" aria-label="Order summary">
        <div className="flex items-center gap-3 p-5 pb-4">
          <div className="relative size-[50px] shrink-0 overflow-hidden rounded-md bg-subtle">
            <Cover src={kitchen.coverImage} name={kitchen.name} cuisine={kitchen.cuisine} sizes="50px" className="text-xs" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-md font-bold">{kitchen.name}</p>
            <p className="truncate text-sm text-muted">{kitchen.area}</p>
          </div>
        </div>
        <div className="border-t border-line px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-center gap-2 text-md">
              <VegMark diet={plan.diet} />
              {plan.name}
            </p>
            <p className="num text-md">{total}</p>
          </div>
          <p className="mt-0.5 pl-6 text-sm text-muted">
            {plan.meals.length === 2 ? 'Lunch + dinner' : plan.meals[0] === 'lunch' ? 'Lunch' : 'Dinner'}, 30 days
          </p>
          <label className="relative mt-4 block">
            <span className="sr-only">Any notes for the kitchen?</span>
            <Quote aria-hidden="true" className="absolute top-3 left-3 size-4 text-muted" />
            <textarea
              value={form.notes}
              onChange={set('notes')}
              maxLength={500}
              placeholder="Any notes for the kitchen? Spice level, Jain, allergies…"
              className="min-h-16 w-full rounded-md bg-subtle py-2.5 pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-ink"
            />
          </label>
        </div>
        <div className="border-t border-line px-5 py-4">
          <p className="text-sm font-bold">Bill details</p>
          <dl className="mt-3 space-y-2 text-sm text-muted">
            <div className="flex justify-between">
              <dt>Plan price</dt>
              <dd className="num">{total}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd className="text-go">Free</dd>
            </div>
            <div className="flex justify-between">
              <dt>Platform fee</dt>
              <dd className="num">₹0</dd>
            </div>
            <div className="flex justify-between">
              <dt>Taxes</dt>
              <dd>Included</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t-2 border-ink pt-3 text-md font-extrabold uppercase">
            <span>To pay</span>
            <span className="num">{total}</span>
          </div>
          <Button type="submit" variant="go" size="lg" loading={busy} className="mt-4 w-full">
            Pay {total}
          </Button>
        </div>
      </aside>
    </form>
  );
}
