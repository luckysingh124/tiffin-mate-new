import { redirect } from 'next/navigation';
import { getSession, HOME, roleOf } from '@/lib/session';
// One post-login landing URL; each role has its own home.
export default async function Page() {
  const session = await getSession();
  redirect(session ? HOME[roleOf(session.user)] : '/login');
}
