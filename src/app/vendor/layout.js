import { BadgeCheck, CalendarCheck, IndianRupee, Star, Store, UsersRound, UtensilsCrossed } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell/page';
import { connectDB } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { Kitchen } from '@/models';
const nav = [
  { href: '/vendor', label: 'Today', icon: CalendarCheck, tab: true },
  { href: '/vendor/menu', label: 'Menu & plans', icon: UtensilsCrossed, tab: true },
  { href: '/vendor/subscribers', label: 'Subscribers', icon: UsersRound, tab: true },
  { href: '/vendor/earnings', label: 'Earnings', icon: IndianRupee, tab: true },
  { href: '/vendor/payments', label: 'Payment approvals', icon: BadgeCheck },
  { href: '/vendor/reviews', label: 'Reviews', icon: Star },
  { href: '/vendor/kitchen', label: 'Kitchen profile', icon: Store },
];
export default async function Layout({ children }) {
  const { user } = await requireRole('vendor');
  await connectDB();
  // Before onboarding every page but Today bounces back to the setup form, so say so up front.
  const setUp = !!(await Kitchen.exists({ vendorId: user.id }));
  const items = setUp ? nav : nav.map((n, i) => (i === 0 ? n : { ...n, disabled: true, disabledReason: 'Finish setup first' }));
  return (
    <DashboardShell title="Kitchen partner" nav={items} user={user}>
      {children}
    </DashboardShell>
  );
}
