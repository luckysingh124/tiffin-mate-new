import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from './auth';
export const HOME = { student: '/student', vendor: '/vendor', admin: '/admin' };
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
export const roleOf = (user) => (user.role === 'admin' || user.role === 'vendor' ? user.role : 'student');
/** For pages and layouts: returns the session, or redirects to login / the user's own dashboard. */
export async function requireRole(role) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (roleOf(session.user) !== role) redirect(HOME[roleOf(session.user)]);
  return session;
}
