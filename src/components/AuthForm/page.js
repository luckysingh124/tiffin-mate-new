'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { ArrowLeft, ChefHat, CircleAlert, Eye, EyeOff, GraduationCap, Shield, Store } from 'lucide-react';
import { signIn, signUp } from '@/lib/auth-client';
import { Button, Field, Input, cx } from '../ui/page';
import DabbaArt from '../auth/DabbaArt/page';
import { KitchenPreview, PassCard } from '../auth/PreviewCards/page';
// Same-origin paths only, resolved the way the browser would (`/\evil.com` is off-site): no open redirect.
function sameSite(path) {
  if (!path) return null;
  try {
    const url = new URL(path, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}
// Seeded demo accounts. Shown only when NEXT_PUBLIC_DEMO_LOGINS=1 (never for a real deployment).
const DEMO = process.env.NEXT_PUBLIC_DEMO_LOGINS === '1';
const demoAccounts = [
  { label: 'Student', email: 'aarav@student.test', icon: GraduationCap },
  { label: 'Tiffin service', email: 'vendor1@kitchen.test', icon: Store },
  { label: 'Admin', email: 'admin@tiffinmate.test', icon: Shield },
];
/** Length plus variety, 0–4. */
export function passwordScore(pw) {
  if (pw.length < 8) return 0;
  return [pw.length >= 12, /[a-z]/.test(pw) && /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length + 1;
}
const strength = [
  { label: 'Use at least 8 characters', tone: 'bg-line-strong' },
  { label: 'Weak: add numbers, capitals or symbols', tone: 'bg-danger' },
  { label: 'Fair', tone: 'bg-warning' },
  { label: 'Good', tone: 'bg-go' },
  { label: 'Strong', tone: 'bg-go' },
  { label: 'Strong', tone: 'bg-go' },
];
function validate(mode, f) {
  const e = {};
  if (mode === 'signup' && !f.name.trim()) e.name = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim()))
    e.email = f.email.trim() ? 'That email doesn’t look right. Check for typos.' : 'Enter your email.';
  if (mode === 'login' && !f.password) e.password = 'Enter your password.';
  if (mode === 'signup' && f.password.length < 8) e.password = 'Use at least 8 characters.';
  if (mode === 'signup' && f.phone.trim() && !/^(\+?91)?\d{10}$/.test(f.phone.replace(/[\s-]/g, '')))
    e.phone = 'Enter a 10-digit mobile number.';
  return e;
}
function PasswordInput({ id, value, onChange, autoComplete, invalid }) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const onKey = (e) => setCaps(e.getModifierState?.('CapsLock') ?? false);
  return (
    <>
      <span className="relative block">
        <Input
          id={id}
          controlSize="lg"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          onKeyUp={onKey}
          onBlur={() => setCaps(false)}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute top-1.5 right-1 grid size-control-md place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"
        >
          {show ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </span>
      {caps && (
        <span role="status" className="mt-1 block text-xs font-medium text-warning">
          Caps Lock is on
        </span>
      )}
    </>
  );
}
export default function AuthForm({ mode, art, logo, logoOnGreen }) {
  const params = useSearchParams();
  const router = useRouter();
  const [accountType, setAccountType] = useState(params.get('as') === 'vendor' ? 'vendor' : 'student');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', college: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef(null);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const vendor = mode === 'signup' && accountType === 'vendor';
  const next = () => sameSite(params.get('next')) ?? '/dashboard';
  const switchHref = (to) => {
    const q = new URLSearchParams();
    if (params.get('next')) q.set('next', params.get('next'));
    if (to === '/signup' && accountType === 'vendor') q.set('as', 'vendor');
    return q.size ? `${to}?${q}` : to;
  };
  const finish = (welcome) => {
    toast.success(welcome);
    // /dashboard sends each role to its own home; a safe ?next= wins for students coming from a checkout.
    router.replace(next());
    router.refresh();
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = validate(mode, form);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    setBusy('form');
    const { error } =
      mode === 'login'
        ? await signIn.email({ email: form.email.trim(), password: form.password })
        : await signUp.email({ ...form, email: form.email.trim(), college: vendor ? '' : form.college, accountType });
    if (error) {
      setError(
        error.status === 401
          ? 'That email and password don’t match. Try again or create an account.'
          : (error.message ?? 'Something went wrong. Try again.'),
      );
      setBusy(false);
      return;
    }
    finish(mode === 'login' ? 'Welcome back' : 'Account created');
  };
  const demo = async (email) => {
    setError('');
    setErrors({});
    setForm((f) => ({ ...f, email, password: 'password123' }));
    setBusy(email);
    const { error } = await signIn.email({ email, password: 'password123' });
    if (error) {
      setError('The demo account isn’t available. Run the seed script and try again.');
      setBusy(false);
      return;
    }
    finish('Signed in to the demo');
  };
  const headline =
    mode === 'login'
      ? 'Your dabba is packed. Sign in to see what’s for lunch.'
      : vendor
        ? 'Your kitchen, on every student’s list.'
        : 'Ghar ka khana, delivered every day.';
  const proof = [
    art.kitchens > 0 && `${art.kitchens} ${art.kitchens === 1 ? 'kitchen' : 'kitchens'}`,
    art.students > 0 && `${art.students} ${art.students === 1 ? 'student' : 'students'} subscribed`,
  ]
    .filter(Boolean)
    .join(' · ');
  const today = art.kitchen && (art.lunch || art.dinner) && (
    <>
      <span className="font-semibold">Today at {art.kitchen}:</span> {[art.lunch, art.dinner].filter(Boolean).join(' · ')}
    </>
  );
  return (
    <div className="min-h-dvh bg-bg">
      {/* Mobile: minimal bar, then a compact green band */}
      <header className="flex h-14 items-center justify-between px-4 lg:hidden">
        {logo}
        <BackLink />
      </header>
      <div className="lg:hidden">
        <div className="relative flex items-center gap-4 overflow-hidden bg-brand-600 px-4 py-4 text-white dark:bg-[#06301c]">
          <DabbaArt compact className="h-20 w-14 shrink-0" />
          <div className="min-w-0">
            <p className="text-lg leading-snug font-extrabold tracking-tight">{headline}</p>
            {today && <p className="mt-1 line-clamp-2 text-sm text-white/90">{today}</p>}
          </div>
        </div>
      </div>

      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Desktop: full-height art panel */}
        <aside className="relative hidden overflow-hidden bg-brand-600 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-12 lg:py-10 dark:bg-[#06301c]">
          <span aria-hidden="true" className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-white/5" />
          <span aria-hidden="true" className="pointer-events-none absolute top-24 -left-24 size-64 rounded-full bg-white/5" />
          <div className="relative">{logoOnGreen}</div>
          <div className="relative my-auto max-w-[520px] py-8">
            <h1 className="text-3xl leading-[1.1] font-extrabold tracking-[-0.03em] text-balance">{headline}</h1>
            {mode === 'signup' ? (
              <div className="mt-8 grid grid-cols-[120px_1fr] items-center gap-6">
                <DabbaArt compact className="w-[120px]" />
                <div className="max-w-[340px] [perspective:1200px]">
                  <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
                    <div
                      aria-hidden={vendor}
                      className={cx(
                        'motion-safe:transition-[opacity,transform] motion-safe:duration-500 [backface-visibility:hidden]',
                        vendor ? 'pointer-events-none opacity-0 motion-safe:[transform:rotateY(-90deg)]' : 'opacity-100',
                      )}
                    >
                      <PassCard name={form.name} college={form.college} />
                    </div>
                    <div
                      aria-hidden={!vendor}
                      className={cx(
                        'motion-safe:transition-[opacity,transform] motion-safe:duration-500 [backface-visibility:hidden]',
                        vendor ? 'opacity-100' : 'pointer-events-none opacity-0 motion-safe:[transform:rotateY(90deg)]',
                      )}
                    >
                      <KitchenPreview name={form.name} />
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-white/90">
                    {vendor ? 'Your card on /kitchens, once you’re approved.' : 'Your pass fills in as you type.'}
                  </p>
                </div>
              </div>
            ) : (
              <DabbaArt dishes={art.dishes} className="mt-6 w-full max-w-[460px]" />
            )}
            {today && <p className="mt-6 max-w-[460px] text-md text-white/90">{today}</p>}
          </div>
          {proof && (
            <p className="relative flex items-center gap-2 text-sm font-medium text-white/90">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent motion-safe:animate-pulse" />
              {proof} on TiffinMate right now
            </p>
          )}
        </aside>

        {/* Form column */}
        <section className="relative flex flex-col px-4 pt-6 pb-12 sm:px-6 lg:px-12 lg:py-10">
          <div className="hidden justify-end lg:flex">
            <BackLink />
          </div>
          <div className="mx-auto my-auto w-full max-w-[400px] lg:py-8">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="mt-1 text-base text-muted">
              {mode === 'login' ? 'New to TiffinMate? ' : 'Already have an account? '}
              <Link
                href={switchHref(mode === 'login' ? '/signup' : '/login')}
                className="font-semibold text-ink underline underline-offset-4 hover:text-brand-600"
              >
                {mode === 'login' ? 'Create an account' : 'Sign in'}
              </Link>
            </p>

            {mode === 'login' && DEMO && (
              <div className="mt-6 rounded-xl border border-dashed border-line-strong p-3">
                <p className="text-xs text-muted">Demo accounts (password123)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {demoAccounts.map((d) => (
                    <Button
                      key={d.email}
                      variant="secondary"
                      size="sm"
                      icon={d.icon}
                      loading={busy === d.email}
                      disabled={!!busy && busy !== d.email}
                      onClick={() => demo(d.email)}
                      className="rounded-full"
                    >
                      Try as {d.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div role="radiogroup" aria-label="I’m signing up as" className="mt-6 grid grid-cols-2 gap-0.5 rounded-lg bg-subtle p-0.5">
                {['student', 'vendor'].map((t) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={accountType === t}
                    key={t}
                    onClick={() => setAccountType(t)}
                    className={cx(
                      'inline-flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium',
                      accountType === t
                        ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-line'
                        : 'text-muted hover:text-ink',
                    )}
                  >
                    {t === 'student' ? <GraduationCap aria-hidden="true" /> : <ChefHat aria-hidden="true" />}
                    {t === 'student' ? 'Student' : 'Tiffin service'}
                  </button>
                ))}
              </div>
            )}

            <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              {mode === 'signup' && (
                <Field label={vendor ? 'Your name' : 'Full name'} error={errors.name}>
                  <Input
                    id="auth-name"
                    controlSize="lg"
                    value={form.name}
                    onChange={(e) => set('name')(e.target.value)}
                    autoComplete="name"
                    aria-invalid={!!errors.name || undefined}
                  />
                </Field>
              )}
              <Field label="Email" error={errors.email}>
                <Input
                  id="auth-email"
                  controlSize="lg"
                  type="email"
                  inputMode="email"
                  value={form.email}
                  onChange={(e) => set('email')(e.target.value)}
                  autoComplete={mode === 'login' ? 'username' : 'email'}
                  aria-invalid={!!errors.email || undefined}
                />
              </Field>
              <Field label="Password" error={errors.password}>
                <PasswordInput
                  id="auth-password"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  invalid={!!errors.password}
                />
                {mode === 'signup' && !errors.password && <Strength pw={form.password} />}
              </Field>
              {mode === 'signup' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Mobile" hint="Optional. For delivery updates." error={errors.phone}>
                    <Input
                      id="auth-phone"
                      controlSize="lg"
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(e) => set('phone')(e.target.value)}
                      autoComplete="tel-national"
                      placeholder="98765 43210"
                      aria-invalid={!!errors.phone || undefined}
                    />
                  </Field>
                  {!vendor && (
                    <Field label="College" hint="Optional.">
                      <Input
                        id="auth-college"
                        controlSize="lg"
                        value={form.college}
                        onChange={(e) => set('college')(e.target.value)}
                        autoComplete="organization"
                        placeholder="e.g. Sample Institute"
                      />
                    </Field>
                  )}
                </div>
              )}

              <div aria-live="assertive">
                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger"
                  >
                    <CircleAlert aria-hidden="true" className="mt-0.5" />
                    {error}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                variant="go"
                size="lg"
                className="h-12 w-full text-md"
                loading={busy === 'form'}
                disabled={!!busy && busy !== 'form'}
              >
                {mode === 'login' ? 'Sign in' : vendor ? 'Create kitchen account' : 'Create account'}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
function Strength({ pw }) {
  const s = passwordScore(pw);
  if (!pw) return <span className="mt-1 block text-xs font-normal text-muted">At least 8 characters.</span>;
  return (
    <span className="mt-2 block" aria-live="polite">
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cx('h-1 flex-1 rounded-full', s >= i + (i > 1 ? 1 : 0) ? strength[s].tone : 'bg-line')} />
        ))}
      </span>
      <span className="mt-1 block text-xs font-normal text-muted">Password strength: {strength[s].label}</span>
    </span>
  );
}
function BackLink() {
  return (
    <Link href="/kitchens" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
      <ArrowLeft aria-hidden="true" />
      Back to kitchens
    </Link>
  );
}
