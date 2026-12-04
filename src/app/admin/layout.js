import { CalendarDays, LayoutGrid, Star, Store, Users, Wallet } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell/page';
import { requireRole } from '@/lib/session';
const nav = [
  { href: '/admin', label: 'Overview', icon: LayoutGrid },
  { href: '/admin/kitchens', label: 'Kitchens', icon: Store },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CalendarDays },
  { href: '/admin/payments', label: 'Payments', icon: Wallet },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
];
export default async function Layout({ children }) {
  const { user } = await requireRole('admin');
  return (
    <DashboardShell title="System admin" nav={nav} user={user} mobileNav="drawer">
      {children}
    </DashboardShell>
  );
}
