import { CalendarDays, CreditCard, House, Star, UserRound } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell/page';
import { requireRole } from '@/lib/session';
const nav = [
  { href: '/student', label: 'Today', icon: House, tab: true },
  { href: '/student/subscriptions', label: 'Subscriptions', icon: CalendarDays, tab: true },
  { href: '/student/payments', label: 'Payments', icon: CreditCard, tab: true },
  { href: '/student/reviews', label: 'My reviews', icon: Star },
  { href: '/student/profile', label: 'Profile', icon: UserRound, tab: true },
];
export default async function Layout({ children }) {
  const { user } = await requireRole('student');
  return (
    <DashboardShell title="My tiffin" nav={nav} user={user}>
      {children}
    </DashboardShell>
  );
}
