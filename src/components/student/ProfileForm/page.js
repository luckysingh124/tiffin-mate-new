'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { toast } from 'react-toastify';
import { authClient } from '@/lib/auth-client';
import { Button, Field, Input } from '@/components/ui/page';
export default function ProfileForm({ user }) {
  const router = useRouter();
  const [p, setP] = useState({ name: user.name, phone: user.phone, college: user.college });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwOpen, setPwOpen] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [busy, setBusy] = useState(null);
  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy('profile');
    const { error } = await authClient.updateUser({ name: p.name.trim(), phone: p.phone.trim(), college: p.college.trim() });
    if (error) toast.error(error.message ?? 'Could not save');
    else {
      toast.success('Profile saved');
      router.refresh();
    }
    setBusy(null);
  };
  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return setMismatch(true);
    setBusy('password');
    const { error } = await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next, revokeOtherSessions: true });
    if (error) toast.error(error.message ?? 'Could not change password');
    else {
      toast.success('Password changed. Other devices were logged out.');
      setPw({ current: '', next: '', confirm: '' });
      setPwOpen(false);
    }
    setBusy(null);
  };
  return (
    <div className="max-w-xl">
      <section className="pb-8">
        <h2 className="text-md font-semibold">Your details</h2>
        <dl className="mt-3 text-sm">
          <dt className="text-muted">Email</dt>
          <dd className="mt-0.5 text-md">
            {user.email} <span className="text-sm text-muted">· to change it, write to support</span>
          </dd>
        </dl>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" className="sm:col-span-2">
            <Input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required minLength={2} autoComplete="name" />
          </Field>
          <Field label="Phone">
            <Input
              type="tel"
              value={p.phone}
              onChange={(e) => setP({ ...p, phone: e.target.value })}
              pattern="[6-9][0-9]{9}"
              title="10-digit mobile number"
              inputMode="numeric"
              autoComplete="tel-national"
            />
          </Field>
          <Field label="College">
            <Input value={p.college} onChange={(e) => setP({ ...p, college: e.target.value })} placeholder="e.g. Sample Institute" />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={busy === 'profile'}>
              Save changes
            </Button>
          </div>
        </form>
      </section>
      <section className="border-t border-line pt-8">
        <h2 className="text-md font-semibold">Password</h2>
        {!pwOpen ? (
          <Button variant="secondary" icon={KeyRound} onClick={() => setPwOpen(true)} className="mt-3">
            Change password
          </Button>
        ) : (
          <form onSubmit={changePassword} className="mt-4 grid gap-4">
            <Field label="Current password">
              <Input
                type="password"
                value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })}
                required
                autoComplete="current-password"
              />
            </Field>
            <Field label="New password" hint="At least 8 characters">
              <Input
                type="password"
                value={pw.next}
                onChange={(e) => {
                  setMismatch(false);
                  setPw({ ...pw, next: e.target.value });
                }}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </Field>
            <Field label="Confirm new password" error={mismatch ? 'Doesn’t match the new password' : undefined}>
              <Input
                type="password"
                value={pw.confirm}
                onChange={(e) => {
                  setMismatch(false);
                  setPw({ ...pw, confirm: e.target.value });
                }}
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={mismatch}
              />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" loading={busy === 'password'}>
                Update password
              </Button>
              <Button variant="quiet" onClick={() => setPwOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
