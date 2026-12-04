'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { ChevronDown, LayoutGrid, LogOut, MapPin, Monitor, Moon, Sun, User } from 'lucide-react';
import { signOut } from '@/lib/auth-client';
import { useTheme } from '@/context/ThemeContext/page';
import { Avatar, IconButton, Menu, MenuItem, MenuLabel, MenuSeparator, Sheet, cx } from '../ui/page';
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <IconButton
      icon={theme === 'dark' ? Sun : Moon}
      label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
    />
  );
}
const modes = [
  { mode: 'system', label: 'System theme', icon: Monitor },
  { mode: 'light', label: 'Light', icon: Sun },
  { mode: 'dark', label: 'Dark', icon: Moon },
];
function useLogout() {
  const router = useRouter();
  return async () => {
    await signOut();
    toast.info('Logged out');
    router.push('/');
    router.refresh();
  };
}
/**
 * Avatar menu: name and email, Dashboard, Profile, theme, Log out.
 * `variant="sidebar"` is the full-width row at the bottom of the dashboard sidebar.
 */
export function UserMenu({ name, email, dashboard, profile, variant = 'header', className }) {
  const { mode, setMode } = useTheme();
  const logout = useLogout();
  const trigger =
    variant === 'sidebar' ? (
      <>
        <Avatar name={name} className="border-white/20 bg-white text-brand-700" />
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-semibold text-white">{name}</span>
          <span className="block truncate text-xs text-white/70">{email}</span>
        </span>
        <ChevronDown aria-hidden="true" className="text-white/70" />
      </>
    ) : (
      <>
        <Avatar name={name} />
        {variant === 'header' && <span className="hidden max-w-32 truncate text-md font-medium md:inline">{name.split(' ')[0]}</span>}
      </>
    );
  return (
    <Menu
      label="Account"
      align={variant === 'sidebar' ? 'start' : 'end'}
      trigger={trigger}
      className={variant === 'sidebar' ? 'w-[208px]' : 'w-60'}
      triggerClassName={cx(
        'flex items-center gap-2',
        variant === 'sidebar'
          ? 'h-12 w-full rounded-full px-2 hover:bg-white/10'
          : 'h-control-lg rounded-lg pr-2 pl-1 text-ink hover:bg-subtle',
        variant === 'icon' && 'pr-1',
        className,
      )}
    >
      <MenuLabel>
        <span className="block truncate text-sm font-medium text-ink">{name}</span>
        <span className="block truncate">{email}</span>
      </MenuLabel>
      <MenuSeparator />
      <MenuItem icon={LayoutGrid} href={dashboard}>
        Dashboard
      </MenuItem>
      {profile && (
        <MenuItem icon={User} href={profile}>
          Profile
        </MenuItem>
      )}
      <MenuSeparator />
      <MenuLabel>Theme</MenuLabel>
      {modes.map((m) => (
        <MenuItem key={m.mode} icon={m.icon} checked={mode === m.mode} onClick={() => setMode(m.mode)}>
          {m.label}
        </MenuItem>
      ))}
      <MenuSeparator />
      <MenuItem icon={LogOut} danger onClick={logout}>
        Log out
      </MenuItem>
    </Menu>
  );
}
/** "Kamla Nagar ▾" in the header. Opens a left sheet of areas; picking one browses /kitchens?area=. */
export function AreaPicker({ areas, tone = 'default' }) {
  const [open, setOpen] = useState(false);
  const current = useSearchParams().get('area');
  if (!areas.length) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="group flex min-w-0 items-center gap-2 text-left"
      >
        <span
          className={cx(
            'shrink-0 border-b-2 text-md font-bold',
            tone === 'hero' ? 'border-white text-white' : 'border-ink text-ink group-hover:border-brand-600 group-hover:text-brand-600',
          )}
        >
          {current ?? 'All areas'}
        </span>
        <span className={cx('hidden max-w-48 truncate text-md lg:inline', tone === 'hero' ? 'text-white/80' : 'text-muted')}>
          New Delhi
        </span>
        <ChevronDown aria-hidden="true" className={cx('size-5', tone === 'hero' ? 'text-white' : 'text-brand-600')} strokeWidth={2.25} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Choose your area" side="left">
        <ul className="flex flex-col">
          {areas.map((a) => (
            <li key={a.area}>
              <Link
                href={`/kitchens?area=${encodeURIComponent(a.area)}`}
                className={cx('flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-subtle', a.area === current && 'bg-subtle')}
              >
                <MapPin aria-hidden="true" className="size-5 text-muted" />
                <span className="flex-1">
                  <span className="block text-md font-semibold">{a.area}</span>
                  <span className="block text-sm text-muted">
                    {a.count} {a.count === 1 ? 'kitchen' : 'kitchens'} · New Delhi
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
/** Mobile: an icon button that opens the site nav in a right sheet. */
export function MobileNav({ links, footer, label = 'Menu', icon }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        aria-haspopup="dialog"
        className="grid size-control-lg place-items-center rounded-full text-ink hover:bg-subtle"
      >
        {icon}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="TiffinMate" side="right" footer={footer}>
        <nav className="flex flex-col">
          {links.map((l) => (
            <Link
              key={l.href + l.label}
              href={l.href}
              className="flex h-12 items-center gap-3 rounded-lg px-3 text-md font-medium hover:bg-subtle [&>svg]:size-5 [&>svg]:text-muted"
            >
              {l.icon}
              {l.label}
            </Link>
          ))}
        </nav>
      </Sheet>
    </>
  );
}
