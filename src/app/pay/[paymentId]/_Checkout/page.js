'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CircleCheck,
  CircleX,
  Clock,
  CookingPot,
  CreditCard,
  FlaskConical,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import PayButton from '@/components/PayButton/page';
import { Badge, Button, ButtonLink, Field, IconButton, Input, cx } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
import { rupees } from '@/lib/money';
// Razorpay's own test instruments, so the same habits work once real test keys are in.
const TEST_CARDS = [
  { number: '4111 1111 1111 1111', label: 'Succeeds', ok: true },
  { number: '4000 0000 0000 0002', label: 'Declined', ok: false },
];
const VPA = /^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i;
const METHODS = [
  { id: 'qr', label: 'UPI QR', hint: 'Scan with any UPI app', icon: QrCode },
  { id: 'upi', label: 'UPI ID', hint: 'Get a request in your UPI app', icon: Smartphone },
  { id: 'card', label: 'Card', hint: 'Visa, Mastercard, RuPay', icon: CreditCard },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export default function Checkout(p) {
  const { payment } = p;
  const mock = p.provider === 'mock';
  const manual = p.provider === 'manual';
  const razorpay = p.provider === 'razorpay';
  const [phase, setPhase] = useState(
    payment.status === 'paid' ? 'success' : payment.status === 'pending_review' ? 'pending' : payment.status === 'failed' ? 'failed' : payment.expired ? 'expired' : 'ready',
  );
  const [message, setMessage] = useState(payment.failureReason ?? '');
  const [redirect, setRedirect] = useState(`/student/subscriptions/${p.subscriptionId}?paid=1`);
  const [method, setMethod] = useState('qr');
  // Manual UPI: wait for the vendor to approve, then reload to show the result.
  useEffect(() => {
    if (phase !== 'pending') return;
    const t = setInterval(() => window.location.reload(), 10000);
    return () => clearInterval(t);
  }, [phase]);
  // Manual UPI: hand the bank reference (UTR) to the vendor for approval.
  const submitUtr = async (utr) => {
    setPhase('processing');
    try {
      await http.post('/payments/manual/submit', { paymentId: payment.id, utr });
      setPhase('pending');
    } catch (err) {
      setMessage(errorMessage(err));
      setPhase('ready');
    }
  };
  const fail = (msg) => {
    setMessage(msg);
    setPhase(/expired/i.test(msg) ? 'expired' : 'failed');
  };
  // Same call for both providers: the server checks the signature and activates the subscription.
  const confirm = async (signed) => {
    setPhase('processing');
    try {
      const { data } = await http.post('/payments/verify', { paymentId: payment.id, ...signed });
      setRedirect(data.redirect);
      setPhase('success');
      setTimeout(() => window.location.assign(data.redirect), 1600);
    } catch (err) {
      fail(errorMessage(err));
    }
  };
  // Mock only: asks our stand-in gateway for a signed result, after the pause a real UPI/card approval takes.
  const simulate = async (outcome, via = method === 'card' ? 'card' : 'upi', reason) => {
    setPhase('processing');
    await sleep(via === 'upi' ? 1800 : 1200);
    try {
      const { data } = await http.post('/payments/mock/complete', { paymentId: payment.id, outcome, method: via, reason });
      if (data.failed) return fail(reason ?? 'Payment declined by the bank (test mode)');
      await confirm(data);
    } catch (err) {
      fail(errorMessage(err));
    }
  };
  const openRazorpay = () => {
    if (!window.Razorpay) return fail('Could not load Razorpay Checkout. Check your connection and try again.');
    const rzp = new window.Razorpay({
      key: p.razorpayKeyId,
      order_id: payment.providerOrderId,
      amount: payment.amount,
      currency: 'INR',
      name: 'TiffinMate',
      description: `${p.kitchen.name} · ${p.plan.name}`,
      prefill: { name: p.student.name, email: p.student.email },
      theme: { color: '#0b7a43' },
      handler: (r) =>
        confirm({ providerOrderId: r.razorpay_order_id, providerPaymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => setPhase('ready') },
    });
    // The webhook records the failure server-side; here we only tell the student.
    rzp.on('payment.failed', (r) => setMessage(r.error?.description ?? 'Payment failed, you can try again'));
    setPhase('processing');
    rzp.open();
  };
  const amount = rupees(payment.amount);
  const startLabel = new Date(`${p.plan.startDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return (
    <div className="min-h-screen bg-bg sm:bg-subtle">
      {mock && (
        <div
          role="note"
          className="flex items-center justify-center gap-1.5 border-b border-accent/40 bg-accent-wash px-4 py-1.5 text-xs font-medium text-accent-text"
        >
          <FlaskConical className="size-3.5" aria-hidden="true" />
          Test mode. No real money moves.
        </div>
      )}
      {p.provider === 'razorpay' && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}

      <main className="mx-auto w-full max-w-[480px] sm:py-12">
        <div className="bg-surface sm:rounded-xl sm:border sm:border-line">
          {/* Merchant */}
          <header className="flex h-14 items-center gap-2 border-b border-line px-4 sm:px-6">
            <IconButton
              icon={ArrowLeft}
              label="Back to subscription"
              href={`/student/subscriptions/${p.subscriptionId}`}
              size="sm"
              className="-ml-1.5"
            />
            <span className="grid size-6 place-items-center rounded-md bg-ink text-on-ink" aria-hidden="true">
              <CookingPot className="size-3.5" />
            </span>
            <span className="text-md font-semibold tracking-[-0.02em]">TiffinMate</span>
            <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
              <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
              Secure checkout
            </span>
          </header>

          {/* Amount */}
          <section className="px-4 pt-6 pb-5 sm:px-6">
            <p className="text-sm text-muted">
              {payment.purpose === 'renewal' ? 'Renewal' : 'Monthly tiffin'} · {p.kitchen.name}
            </p>
            <p className="num mt-1 text-4xl font-bold tracking-[-0.03em]">{amount}</p>
            <p className="mt-1 text-base text-muted">
              {p.plan.name} · 30 days{payment.purpose === 'new' && <> · starts {startLabel}</>}
            </p>
            <details className="group mt-3 text-xs text-muted">
              <summary className="cursor-pointer list-none select-none hover:text-ink [&::-webkit-details-marker]:hidden">
                Receipt <span className="font-mono">{p.receipt}</span> <span className="group-open:hidden">· details</span>
              </summary>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt>Delivers to</dt>
                <dd className="text-right">{p.kitchen.area}</dd>
                <dt>Gateway order</dt>
                <dd className="truncate text-right font-mono">{payment.providerOrderId}</dd>
              </dl>
            </details>
          </section>

          <div className="border-t border-line px-4 py-5 sm:px-6" aria-live="polite">
            {phase === 'processing' && <Processing upi={method !== 'card'} razorpay={razorpay} />}
            {phase === 'success' && (
              <Outcome
                icon={CircleCheck}
                tone="text-success bg-go-wash"
                title="Payment successful"
                body={
                  <>
                    {amount} paid to {p.kitchen.name}. Taking you to your subscription…
                  </>
                }
              >
                <ButtonLink href={redirect} variant="secondary">
                  View subscription
                </ButtonLink>
              </Outcome>
            )}
            {phase === 'failed' && (
              <Outcome
                icon={CircleX}
                tone="text-danger bg-danger/10"
                title="Payment failed"
                body={
                  <>{(message || 'The payment did not go through').replace(/\.?$/, '.')}{' '}
                    {manual ? 'If you did pay, talk to the vendor or try again with the right reference number.' : 'No money was taken; your subscription is saved.'}</>
                }
              >
                <PayButton subscriptionId={p.subscriptionId} purpose={payment.purpose} label="Try again" />
              </Outcome>
            )}
            {phase === 'expired' && (
              <Outcome
                icon={Clock}
                tone="text-warning bg-accent-wash"
                title="This payment link expired"
                body="Links stay open for 24 hours. Start again to get a fresh one; nothing was charged."
              >
                <PayButton subscriptionId={p.subscriptionId} purpose={payment.purpose} label="Start again" />
              </Outcome>
            )}

            {phase === 'pending' && (
              <Outcome
                icon={Clock}
                tone="text-warning bg-accent-wash"
                title="Waiting for the vendor to confirm"
                body={
                  <>
                    We sent your reference number to {p.kitchen.name}. Once they see {amount} in their bank, your subscription turns on.
                    This page refreshes by itself.
                  </>
                }
              >
                <ButtonLink href={`/student/subscriptions/${p.subscriptionId}`} variant="secondary">
                  View subscription
                </ButtonLink>
              </Outcome>
            )}

            {phase === 'ready' && manual && (
              <div className="space-y-4">
                {message && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{message}</p>}
                <h2 className="text-md font-semibold">1. Scan and pay {amount}</h2>
                <QrPanel {...p} />
                <h2 className="text-md font-semibold">2. Enter the reference number</h2>
                <UtrPanel onSubmit={submitUtr} />
              </div>
            )}

            {phase === 'ready' && razorpay && (
              <div className="space-y-3">
                {message && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{message}</p>}
                <Button variant="go" size="lg" className="w-full" onClick={openRazorpay}>
                  Pay {amount}
                </Button>
                <p className="text-center text-xs text-muted">UPI, cards, netbanking and wallets in Razorpay&apos;s secure window.</p>
              </div>
            )}

            {phase === 'ready' && mock && (
              <>
                <h2 className="text-md font-semibold">Pay with</h2>
                <div role="radiogroup" aria-label="Payment method" className="mt-3 divide-y divide-line rounded-lg border border-line">
                  {METHODS.map((m) => {
                    const on = method === m.id;
                    return (
                      <div key={m.id}>
                        <label className={cx('flex h-14 cursor-pointer items-center gap-3 px-3', on && 'bg-subtle/60')}>
                          <input
                            type="radio"
                            name="method"
                            value={m.id}
                            checked={on}
                            onChange={() => setMethod(m.id)}
                            className="size-4 shrink-0 appearance-none rounded-full border border-line-strong bg-surface checked:border-[5px] checked:border-go focus-visible:outline-2 focus-visible:outline-offset-2"
                          />
                          <m.icon className="size-5 text-muted" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block text-base font-medium">{m.label}</span>
                            <span className="block text-xs text-muted">{m.hint}</span>
                          </span>
                        </label>
                        {on && (
                          <div className="px-3 pt-1 pb-4">
                            {m.id === 'qr' && <QrPanel {...p} />}
                            {m.id === 'upi' && (
                              <UpiPanel
                                amount={amount}
                                onPay={(vpa) =>
                                  vpa.toLowerCase() === 'failure@razorpay'
                                    ? simulate('failure', 'upi', 'UPI request declined by the payer (test ID)')
                                    : simulate('success', 'upi')
                                }
                              />
                            )}
                            {m.id === 'card' && (
                              <CardPanel
                                amount={amount}
                                onPay={(ok) =>
                                  simulate(
                                    ok ? 'success' : 'failure',
                                    'card',
                                    ok ? undefined : 'Card declined by the issuing bank (test card)',
                                  )
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <section
                  aria-label="Test mode simulator"
                  className="mt-5 rounded-lg border border-dashed border-accent bg-accent-wash/60 p-3"
                >
                  <div className="flex items-center gap-2">
                    <Badge tone="accent" className="shrink-0 whitespace-nowrap">
                      Test mode
                    </Badge>
                    <p className="text-xs text-muted">Skip the app and decide what the gateway answers.</p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button variant="go" onClick={() => simulate('success')}>
                      Simulate success
                    </Button>
                    <Button variant="danger-quiet" className="border border-line-strong" onClick={() => simulate('failure')}>
                      Simulate failure
                    </Button>
                  </div>
                </section>
              </>
            )}
          </div>

          <footer className="flex items-center justify-center gap-1.5 border-t border-line px-4 py-3 text-xs text-muted">
            <Lock className="size-3" aria-hidden="true" />
            Encrypted payment · {mock ? 'TiffinMate test gateway' : manual ? 'Direct UPI to the vendor' : 'Powered by Razorpay'}
          </footer>
        </div>
      </main>
    </div>
  );
}
function UtrPanel({ onSubmit }) {
  const [utr, setUtr] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{12}$/.test(utr)) return setError('The UTR / reference number is 12 digits');
    onSubmit(utr);
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field
        label={<span className="sr-only">UTR / reference number</span>}
        error={error}
        hint="After paying, open the payment in your UPI app and copy the 12-digit UTR (also called UPI Ref No.)."
      >
        <Input
          value={utr}
          onChange={(e) => {
            setUtr(e.target.value.replace(/\D/g, '').slice(0, 12));
            setError('');
          }}
          placeholder="e.g. 412345678901"
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={!!error}
          controlSize="lg"
          className="num mt-1.5 font-mono"
        />
      </Field>
      <Button type="submit" variant="go" size="lg" className="w-full">
        I have paid
      </Button>
    </form>
  );
}
function QrPanel({ qrSvg, upiUrl, payee }) {
  return (
    <div className="flex items-center gap-4">
      {/* The QR stays dark-on-white in dark mode or scanners can't read it. */}
      <div className="shrink-0 rounded-lg border border-line bg-white p-2.5">
        <div
          className="size-36 [&_svg]:size-full"
          role="img"
          aria-label="UPI payment QR code"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      </div>
      <div className="min-w-0 text-sm">
        <p className="text-muted">Google Pay, PhonePe, Paytm, BHIM or any bank app.</p>
        <p className="mt-2 truncate text-xs text-muted">
          To <span className="font-mono text-ink">{payee}</span>
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
          <span className="size-1.5 rounded-full bg-success motion-safe:animate-pulse" aria-hidden="true" />
          Waiting for payment
        </p>
        <a
          href={upiUrl}
          className="mt-3 inline-flex h-control-md items-center rounded-md border border-line-strong px-3 text-sm font-medium hover:bg-subtle sm:hidden"
        >
          Open UPI app
        </a>
      </div>
    </div>
  );
}
function UpiPanel({ amount, onPay }) {
  const [vpa, setVpa] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!VPA.test(vpa.trim())) return setError('Enter a UPI ID like name@okbank');
    onPay(vpa.trim());
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field
        label={<span className="sr-only">UPI ID</span>}
        error={error}
        hint={
          <>
            Test IDs: <span className="font-mono">success@razorpay</span> pays, <span className="font-mono">failure@razorpay</span> is
            declined.
          </>
        }
      >
        <Input
          value={vpa}
          onChange={(e) => {
            setVpa(e.target.value);
            setError('');
          }}
          placeholder="yourname@okhdfcbank"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="email"
          aria-invalid={!!error}
          controlSize="lg"
          className="mt-1.5"
        />
      </Field>
      <Button type="submit" variant="go" size="lg" className="w-full">
        Verify and pay {amount}
      </Button>
    </form>
  );
}
function CardPanel({ amount, onPay }) {
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [error, setError] = useState('');
  const set = (k, v) => {
    setCard((c) => ({ ...c, [k]: v }));
    setError('');
  };
  const submit = (e) => {
    e.preventDefault();
    const test = TEST_CARDS.find((t) => t.number.replaceAll(' ', '') === card.number.replaceAll(' ', ''));
    if (!test) return setError('Test mode accepts only the test cards below');
    const [mm, yy] = card.expiry.split('/').map(Number);
    if (!mm || mm > 12 || !yy || new Date(2000 + yy, mm) < new Date()) return setError('Enter a future expiry as MM/YY');
    if (!/^\d{3}$/.test(card.cvv)) return setError('CVV is 3 digits');
    onPay(test.ok);
  };
  return (
    // Card details never leave this component; the server only hears success or failure.
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Card number">
        <Input
          value={card.number}
          onChange={(e) =>
            set(
              'number',
              e.target.value
                .replace(/\D/g, '')
                .slice(0, 16)
                .replace(/(\d{4})(?=\d)/g, '$1 '),
            )
          }
          placeholder="4111 1111 1111 1111"
          inputMode="numeric"
          autoComplete="off"
          controlSize="lg"
          className="num mt-1.5 font-mono"
        />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Expiry">
          <Input
            value={card.expiry}
            onChange={(e) =>
              set(
                'expiry',
                e.target.value
                  .replace(/\D/g, '')
                  .slice(0, 4)
                  .replace(/^(\d{2})(?=\d)/, '$1/'),
              )
            }
            placeholder="MM/YY"
            inputMode="numeric"
            autoComplete="off"
            controlSize="lg"
            className="mt-1.5 font-mono"
          />
        </Field>
        <Field label="CVV">
          <Input
            value={card.cvv}
            onChange={(e) => set('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
            placeholder="123"
            inputMode="numeric"
            type="password"
            autoComplete="off"
            controlSize="lg"
            className="mt-1.5 font-mono"
          />
        </Field>
        <Field label="Name">
          <Input
            value={card.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="On card"
            autoComplete="off"
            controlSize="lg"
            className="mt-1.5"
          />
        </Field>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="go" size="lg" className="w-full">
        Pay {amount}
      </Button>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        Test cards:
        {TEST_CARDS.map((t) => (
          <button
            key={t.number}
            type="button"
            onClick={() => setCard({ number: t.number, expiry: '12/30', cvv: '123', name: 'Test User' })}
            className="rounded-md border border-line px-2 py-1 hover:bg-subtle hover:text-ink"
          >
            <span className="font-mono text-ink">{t.number}</span> · {t.label}
          </button>
        ))}
      </div>
    </form>
  );
}
function Processing({ upi, razorpay }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="size-9 rounded-full border-[3px] border-line border-t-go motion-safe:animate-spin" aria-hidden="true" />
      <div>
        <p className="text-md font-semibold">
          {razorpay ? 'Finish in the Razorpay window' : upi ? 'Approve the request in your UPI app' : 'Contacting your bank'}
        </p>
        <p className="mt-1 text-sm text-muted">Don&apos;t close or refresh this page.</p>
      </div>
    </div>
  );
}
function Outcome({ icon: Icon, tone, title, body, children }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <span className={cx('grid size-12 place-items-center rounded-full', tone)}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{body}</p>
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
