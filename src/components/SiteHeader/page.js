import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowUpRight, BadgePercent, CircleHelp, CookingPot, LogIn, Search, Store, UserRound } from 'lucide-react';
import { getSession, HOME, roleOf } from '@/lib/session';
import { connectDB } from '@/lib/db';
import { Subscription } from '@/models';
import { popularAreas } from '@/app/(site)/kitchens/queries';
import { cx } from '../ui/page';
import { AreaPicker, MobileNav, UserMenu } from '../HeaderControls/page';
/** Typographic wordmark: a rounded "d" monogram plus the name. `tone="light"` is for the green hero band. */
export function Logo({ tone = 'default', className }) {
  return (
    <Link href="/" aria-label="TiffinMate home" className={cx('flex shrink-0 items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className={cx(
          'grid size-8 place-items-center rounded-lg text-xl leading-none font-extrabold',
          tone === 'light' ? 'bg-white text-brand-600' : 'bg-brand-600 text-white',
        )}
      >
        d
      </span>
      <span className={cx('text-xl font-extrabold tracking-[-0.03em]', tone === 'light' ? 'text-white' : 'text-ink')}>TiffinMate</span>
    </Link>
  );
}
async function headerData() {
  const session = await getSession();
  const [areas, tiffins] = await Promise.all([
    popularAreas().catch(() => []),
    session && roleOf(session.user) === 'student'
      ? connectDB().then(() => Subscription.countDocuments({ studentId: session.user.id, status: { $in: ['active', 'paused'] } }))
      : 0,
  ]);
  return { session, areas, tiffins };
}
/**
 * Public header. `default`: the white 80px header (LAYOUT-SPEC "Header"). `hero`: transparent, for the green landing band.
 */
export default async function SiteHeader({ variant = 'default' }) {
  const { session, areas, tiffins } = await headerData();
  const hero = variant === 'hero';
  const user = session?.user;
  const dashboard = user ? HOME[roleOf(user)] : '/login';
  const profile = user && (roleOf(user) === 'student' ? '/student/profile' : roleOf(user) === 'vendor' ? '/vendor/kitchen' : undefined);
  const navCls = cx(
    'group inline-flex items-center gap-2.5 text-md font-medium',
    hero ? 'text-white hover:text-white/80' : 'text-ink hover:text-brand-600',
  );
  const mobileLinks = [
    { href: '/kitchens', label: 'Search kitchens', icon: <Search /> },
    { href: '/kitchens?sort=price', label: 'Offers', icon: <BadgePercent /> },
    { href: '/student/subscriptions', label: 'My tiffin', icon: <CookingPot /> },
    { href: '/signup?as=vendor', label: 'For kitchens', icon: <Store /> },
    { href: '/help', label: 'Help', icon: <CircleHelp /> },
  ];
  return (
    <header
      className={cx(
        'top-0 z-20',
        hero
          ? 'relative'
          : 'sticky bg-surface shadow-[0_15px_40px_-20px_rgb(40_44_63/0.15)] dark:shadow-none dark:border-b dark:border-line',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:h-20 sm:px-6">
        <Logo tone={hero ? 'light' : 'default'} className="max-sm:[&>span:last-child]:hidden" />
        {!hero && (
          <div className="ml-2 min-w-0 sm:ml-6">
            <Suspense>
              <AreaPicker areas={areas} />
            </Suspense>
          </div>
        )}

        {/* Desktop */}
        <nav aria-label="Main" className={cx('ml-auto hidden items-center lg:flex', hero ? 'gap-8' : 'gap-12')}>
          {hero ? (
            <>
              <Link href="/signup?as=vendor" className={navCls}>
                For kitchens
              </Link>
              <Link href="/help" className={navCls}>
                Help
              </Link>
              {!user && (
                <Link
                  href="/signup?as=vendor"
                  className="inline-flex h-12 items-center gap-1.5 rounded-2xl border border-white px-5 text-md font-bold text-white hover:bg-white/10"
                >
                  List your kitchen <ArrowUpRight aria-hidden="true" className="size-5" />
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/kitchens" className={navCls}>
                <Search />
                Search
              </Link>
              <Link href="/kitchens?sort=price" className={navCls}>
                <BadgePercent />
                Offers
                <sup className="-ml-1 text-[11px] font-bold tracking-wide text-accent-text">NEW</sup>
              </Link>
              <Link href="/help" className={navCls}>
                <CircleHelp />
                Help
              </Link>
            </>
          )}
          {user ? (
            <UserMenu
              name={user.name}
              email={user.email}
              dashboard={dashboard}
              profile={profile}
              className={hero ? 'bg-white' : undefined}
            />
          ) : hero ? (
            <Link
              href="/login"
              className="inline-flex h-12 items-center rounded-2xl bg-[#0c0a09] px-8 text-md font-bold text-white hover:bg-black"
            >
              Sign in
            </Link>
          ) : (
            <Link href="/login" className={navCls}>
              <UserRound />
              Sign In
            </Link>
          )}
          {!hero && (
            <Link href="/student/subscriptions" className={navCls}>
              <CookingPot />
              My tiffin
              {tiffins > 0 && (
                <span className="num -ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-go px-1.5 text-xs font-bold text-white">
                  {tiffins}
                </span>
              )}
            </Link>
          )}
        </nav>

        {/* Mobile */}
        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <Link
            href="/kitchens"
            aria-label="Search kitchens"
            className={cx('grid size-control-lg place-items-center rounded-full', hero ? 'text-white' : 'text-ink hover:bg-subtle')}
          >
            <Search className="size-5" />
          </Link>
          {user ? (
            <UserMenu name={user.name} email={user.email} dashboard={dashboard} profile={profile} variant="icon" />
          ) : (
            <MobileNav
              links={[...mobileLinks, { href: '/login', label: 'Sign in', icon: <LogIn /> }]}
              icon={<UserRound className={cx('size-5', hero && 'text-white')} />}
              label="Menu"
            />
          )}
        </div>
      </div>
    </header>
  );
}
