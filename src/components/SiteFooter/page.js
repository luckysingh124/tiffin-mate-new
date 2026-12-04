import Link from 'next/link';
import { popularAreas } from '@/app/(site)/kitchens/queries';
import { Logo } from '../SiteHeader/page';
const linkCls = 'text-md text-muted hover:text-ink';
/** Light grey band (LAYOUT-SPEC §6). Only links that resolve. */
export default async function SiteFooter() {
  const areas = (await popularAreas().catch(() => [])).slice(0, 5);
  const columns = [
    {
      title: 'Company',
      links: [
        { href: '/kitchens', label: 'Explore kitchens' },
        { href: '/compare', label: 'Compare kitchens' },
        { href: '/signup?as=vendor', label: 'For kitchens' },
      ],
    },
    {
      title: 'Contact',
      links: [
        { href: '/help', label: 'Help & support' },
        { href: '/signup?as=vendor', label: 'Partner with us' },
        { href: '/login', label: 'Partner login' },
      ],
    },
    { title: 'Areas we serve', links: areas.map((a) => ({ href: `/kitchens?area=${encodeURIComponent(a.area)}`, label: a.area })) },
    {
      title: 'Students',
      links: [
        { href: '/signup', label: 'Create an account' },
        { href: '/login', label: 'Sign in' },
        { href: '/student/subscriptions', label: 'My tiffin' },
      ],
    },
  ];
  return (
    <footer className="mt-16 bg-[#f0f0f5] dark:bg-subtle">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_repeat(4,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 text-md text-muted">© 2026 TiffinMate</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:contents">
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-md font-bold text-ink">{c.title}</p>
              <ul className="mt-4 space-y-3">
                {c.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1200px] px-4 py-6 text-md text-muted sm:px-6">
          Have a question?{' '}
          <Link href="/help" className="font-semibold text-ink underline-offset-4 hover:underline">
            Visit help
          </Link>
        </p>
      </div>
    </footer>
  );
}
