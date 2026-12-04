import { createElement } from 'react';
import { Logo } from '../SiteHeader/page';
import { UserMenu } from '../HeaderControls/page';
import DashboardNav, { DrawerNav, TabBar } from '../DashboardNav/page';
/**
 * Shell for the student, vendor and admin areas. Each role's layout.tsx passes its own nav.
 * Desktop: a 232px sidebar with the user and theme at the bottom, no top bar.
 * Mobile: a slim top bar plus a bottom tab bar (`mobileNav="tabs"`), or a left drawer (`"drawer"`, admin).
 */
export default function DashboardShell({ title, nav, user, mobileNav = 'tabs', children }) {
  // Icons are rendered here, on the server, so lucide components never cross into the client nav.
  const items = nav.map(({ icon, ...i }) => ({
    ...i,
    icon: typeof icon === 'string' ? null : createElement(icon, { 'aria-hidden': true }),
  }));
  const profile = nav.find((n) => /\/(profile|kitchen)$/.test(n.href))?.href;
  const account = { name: user.name, email: user.email, dashboard: nav[0].href, profile };
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="hidden bg-brand-800 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col dark:bg-[#052a19]">
        <div className="flex h-16 shrink-0 items-center px-5">
          <Logo tone="light" />
        </div>
        <p className="px-5 pt-2 pb-2 text-xs font-semibold tracking-wide text-white/60 uppercase">{title}</p>
        <div className="min-h-0 flex-1 overflow-y-auto px-3">
          <DashboardNav items={items} tone="green" />
        </div>
        <div className="shrink-0 border-t border-white/10 p-3">
          <UserMenu {...account} variant="sidebar" />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur lg:hidden">
          {mobileNav === 'drawer' && <DrawerNav items={items} title={title} />}
          <Logo />
          <div className="ml-auto">
            <UserMenu {...account} variant="icon" />
          </div>
        </div>
        <main className={`mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${mobileNav === 'tabs' ? 'pb-24 lg:pb-8' : ''}`}>
          {children}
        </main>
      </div>
      {mobileNav === 'tabs' && <TabBar items={items} />}
    </div>
  );
}
