import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm/page';
import { Logo } from '@/components/SiteHeader/page';
import { getAuthArt } from '@/components/auth/data';
import { getSession } from '@/lib/session';
export const metadata = { title: 'Sign up' };
// Focus mode: outside the (site) layout, so no site header or footer.
export default async function Page() {
  if (await getSession()) redirect('/dashboard');
  const art = await getAuthArt();
  // AuthForm reads ?as= and ?next= with useSearchParams, which needs a Suspense boundary.
  return (
    <Suspense>
      <AuthForm mode="signup" art={art} logo={<Logo />} logoOnGreen={<Logo tone="light" />} />
    </Suspense>
  );
}
