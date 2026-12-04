import { CalendarClock, CalendarX, MapPin, MoreHorizontal, NotebookPen, Pause, Phone, UsersRound } from 'lucide-react';
import { Avatar, EmptyState, HeroStat, Menu, MenuItem, Table, Tabs, Td, Tooltip, VegMark, buttonClass, cx } from '@/components/ui/page';
import { daysLeft, todayISO } from '@/lib/subscription';
import { Subscription, User } from '@/models';
import { requireMyKitchen } from '../_lib';
import { VendorHero, dayMonth } from '../_ui/page';
const TABS = {
  active: { label: 'Active', statuses: ['active'] },
  paused: { label: 'Paused', statuses: ['paused'] },
  ended: { label: 'Ended', statuses: ['expired', 'cancelled'] },
};
const maps = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
export default async function SubscribersPage({ searchParams }) {
  const { kitchen } = await requireMyKitchen();
  const { tab: raw } = await searchParams;
  const tab = raw && raw in TABS ? raw : 'active';
  const today = todayISO();
  const [subs, counts] = await Promise.all([
    Subscription.find({ kitchenId: kitchen._id, status: { $in: TABS[tab].statuses } })
      .sort({ endDate: tab === 'ended' ? -1 : 1 })
      .limit(500)
      .lean(),
    Subscription.aggregate([{ $match: { kitchenId: kitchen._id } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const users = await User.find({ _id: { $in: subs.map((s) => s.studentId) } }, { name: 1, email: 1 }).lean();
  const userById = new Map(users.map((u) => [String(u._id), u]));
  const count = (t) => counts.filter((c) => TABS[t].statuses.includes(c._id)).reduce((n, c) => n + c.n, 0);
  const rows = subs.map((s) => ({
    id: String(s._id),
    name: userById.get(s.studentId)?.name ?? 'Student',
    phone: s.phone ?? '',
    plan: s.plan?.name ?? '',
    diet: s.plan?.diet ?? 'veg',
    start: s.startDate,
    end: s.endDate,
    left: daysLeft({ ...s, skips: s.skips ?? [] }, today),
    skips: (s.skips ?? []).filter((d) => d >= today),
    pausedAt: s.pausedAt,
    address: s.address,
    notes: s.notes ?? '',
  }));
  const actions = (r) => (
    <Menu
      label={`Actions for ${r.name}`}
      trigger={<MoreHorizontal />}
      triggerClassName={buttonClass({ variant: 'quiet', size: 'sm' }, 'px-0 size-control-sm text-muted')}
    >
      {r.phone && (
        <MenuItem icon={Phone} href={`tel:${r.phone}`}>
          Call {r.phone}
        </MenuItem>
      )}
      <MenuItem icon={MapPin} href={maps(r.address)}>
        Open address in Maps
      </MenuItem>
    </Menu>
  );
  const note = (r) =>
    r.notes && (
      <Tooltip content={r.notes}>
        <span tabIndex={0} aria-label={`Note: ${r.notes}`} className="shrink-0 text-warning">
          <NotebookPen className="size-3.5" />
        </span>
      </Tooltip>
    );
  const skips = (r) =>
    r.skips.length ? (
      <Tooltip content={`Skipping ${r.skips.map(dayMonth).join(', ')}`}>
        <span tabIndex={0} className="num underline decoration-dotted underline-offset-4">
          {r.skips.length}
        </span>
      </Tooltip>
    ) : (
      <span className="text-faint">—</span>
    );
  return (
    <>
      <VendorHero
        title="Subscribers"
        kitchen={kitchen}
        stats={
          <>
            <HeroStat icon={<UsersRound />} label="Active" value={count('active')} />
            <HeroStat icon={<Pause />} label="Paused" value={count('paused')} />
            <HeroStat icon={<CalendarClock />} label="Ended" value={count('ended')} />
            <HeroStat
              icon={<CalendarX />}
              label="Skips coming up"
              value={rows.reduce((n, r) => n + r.skips.length, 0)}
              hint={tab === 'active' ? undefined : 'In this list'}
            />
          </>
        }
      />
      <Tabs
        label="Filter subscribers"
        value={tab}
        className="mb-4"
        items={Object.keys(TABS).map((t) => ({ value: t, label: TABS[t].label, href: `/vendor/subscribers?tab=${t}`, count: count(t) }))}
      />

      {rows.length === 0 ? (
        <div className="rounded-[24px] border border-line bg-surface">
          <EmptyState
            icon={UsersRound}
            title={`No ${TABS[tab].label.toLowerCase()} subscribers`}
            description={tab === 'active' ? 'Students show up here once they subscribe and pay.' : undefined}
          />
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line overflow-hidden rounded-[24px] border border-line bg-surface md:hidden">
            {rows.map((r) => (
              <li key={r.id} className="flex items-start gap-3 px-4 py-4">
                <Avatar name={r.name} size="lg" className="border-0 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-base font-medium">
                    <span className="truncate">{r.name}</span>
                    {note(r)}
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <VegMark diet={r.diet} /> <span className="truncate">{r.plan}</span>
                  </p>
                  <p className="num mt-1 text-sm text-muted">
                    {dayMonth(r.start)} – {dayMonth(r.end)} ·{' '}
                    <span className={cx(r.left <= 3 && tab === 'active' && 'font-medium text-warning')}>{r.left} days left</span>
                    {r.skips.length > 0 && ` · ${r.skips.length} skip${r.skips.length === 1 ? '' : 's'}`}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-muted">{r.address}</p>
                </div>
                {actions(r)}
              </li>
            ))}
          </ul>
          <Table
            className="hidden md:block"
            head={[
              'Student',
              'Plan',
              'Started',
              'Ends',
              { label: 'Days left', align: 'right' },
              { label: 'Skips', align: 'right' },
              'Phone',
              'Address',
              { label: <span className="sr-only">Actions</span>, className: 'w-10' },
            ]}
          >
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="max-w-40 truncate">{r.name}</span>
                    {note(r)}
                  </span>
                </Td>
                <Td>
                  <span className="flex items-center gap-1.5">
                    <VegMark diet={r.diet} />
                    <span className="max-w-36 truncate">{r.plan}</span>
                  </span>
                </Td>
                <Td className="num whitespace-nowrap text-muted">{dayMonth(r.start)}</Td>
                <Td className="num whitespace-nowrap text-muted">{dayMonth(r.end)}</Td>
                <Td className={cx('num text-right', r.left <= 3 && tab === 'active' && 'font-medium text-warning')}>{r.left}</Td>
                <Td className="text-right">{skips(r)}</Td>
                <Td className="whitespace-nowrap">
                  {r.phone ? (
                    <a href={`tel:${r.phone}`} className="num hover:underline">
                      {r.phone}
                    </a>
                  ) : (
                    <span className="text-faint">—</span>
                  )}
                </Td>
                <Td>
                  <Tooltip content={r.address}>
                    <span tabIndex={0} className="block max-w-56 truncate text-muted">
                      {r.address}
                    </span>
                  </Tooltip>
                </Td>
                <Td className="text-right">{actions(r)}</Td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </>
  );
}
