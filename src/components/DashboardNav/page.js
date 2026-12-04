'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu as MenuIcon, MoreHorizontal } from 'lucide-react';
import { Sheet, Tooltip, cx } from '../ui/page';
// The first item is the section root (e.g. /vendor), so it only matches exactly.
function useActive(items) {
  const pathname = usePathname();
  return (href) => (href === items[0]?.href ? pathname === href : pathname === href || pathname.startsWith(href + '/'));
}
function Item({ item, active, className, children }) {
  if (item.disabled)
    return (
      <Tooltip content={item.disabledReason ?? 'Finish setup first'}>
        <span aria-disabled="true" tabIndex={0} className={cx(className, 'cursor-not-allowed opacity-40')}>
          {children}
        </span>
      </Tooltip>
    );
  return (
    <Link href={item.href} aria-current={active ? 'page' : undefined} className={className}>
      {children}
    </Link>
  );
}
/** Sidebar list. `tone="green"` is the deep-green desktop sidebar; the default suits white sheets and drawers. */
export default function DashboardNav({ items, tone = 'light' }) {
  const isActive = useActive(items);
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-0.5">
      {items.map((item) => {
        const on = isActive(item.href);
        return (
          <Item
            key={item.href}
            item={item}
            active={on}
            className={cx(
              'flex items-center gap-2.5 font-medium whitespace-nowrap',
              tone === 'green'
                ? cx(
                    'h-10 rounded-full px-3.5 text-base',
                    on ? 'bg-white font-semibold text-brand-700' : 'text-white/75 hover:bg-white/10 hover:text-white',
                  )
                : cx(
                    'h-11 rounded-full px-3 text-md',
                    on
                      ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200'
                      : 'text-muted hover:bg-subtle hover:text-ink',
                  ),
            )}
          >
            <span aria-hidden="true" className="contents [&>svg]:size-[18px]">
              {item.icon}
            </span>
            {item.label}
          </Item>
        );
      })}
    </nav>
  );
}
/** Mobile bottom tab bar: 4 tabs plus "More" for the rest. */
export function TabBar({ items }) {
  const isActive = useActive(items);
  const [more, setMore] = useState(false);
  const flagged = items.filter((i) => i.tab);
  const tabs = (flagged.length ? flagged : items).slice(0, 4);
  const rest = items.filter((i) => !tabs.includes(i));
  const moreActive = rest.some((i) => isActive(i.href));
  const cls = (on) =>
    cx(
      'flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px]',
      on ? 'font-bold text-brand-600 dark:text-brand-300' : 'font-medium text-muted',
    );
  return (
    <>
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.12)] lg:hidden"
      >
        {tabs.map((item) => {
          const on = isActive(item.href);
          return (
            <Item key={item.href} item={item} active={on} className={cls(on)}>
              <span aria-hidden="true" className="contents [&>svg]:size-5">
                {item.icon}
              </span>
              <span className="max-w-full truncate px-1">{item.label.split(' ')[0]}</span>
            </Item>
          );
        })}
        {rest.length > 0 && (
          <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" className={cls(moreActive)}>
            <MoreHorizontal aria-hidden="true" className="size-5" />
            More
          </button>
        )}
      </nav>
      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <DashboardNav items={rest} />
      </Sheet>
    </>
  );
}
/** Mobile drawer (admin): a menu button that opens the whole nav in a left sheet. */
export function DrawerNav({ items, title }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        className="-ml-2 grid size-control-lg place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"
      >
        <MenuIcon aria-hidden="true" className="size-5" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title} side="left">
        <DashboardNav items={items} />
      </Sheet>
    </>
  );
}
