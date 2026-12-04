import Link from 'next/link';
import { Ban, GraduationCap, ShieldCheck, Store, Users } from 'lucide-react';
import { EmptyState, HeroStat, PageHero, SectionCard, Status, Table, Td } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/session';
import { Kitchen, Subscription, User } from '@/models';
import { FilterBar, RowActions } from '../_client/page';
import { LIMIT, MobileList, MobileRow, Truncated, UrlTabs, Who, contains, fmtDate, kitchensById, one } from '../_lib/page';
export const metadata = { title: 'Users' };
const ROLES = ['student', 'vendor', 'admin'];
const ROLE_LABEL = { student: 'Student', vendor: 'Vendor', admin: 'Admin' };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const role = ROLES.find((r) => r === one(sp.role)) ?? (one(sp.role) === 'banned' ? 'banned' : '');
  const q = one(sp.q).trim();
  await connectDB();
  const filter = {
    ...(role === 'banned' ? { banned: true } : role && { role }),
    ...(q && { $or: [{ name: contains(q) }, { email: contains(q) }, { college: contains(q) }] }),
  };
  const [session, users, total, counts, bannedCount] = await Promise.all([
    getSession(),
    User.find(filter).sort({ createdAt: -1 }).limit(LIMIT).lean(),
    User.countDocuments(filter),
    User.aggregate([{ $group: { _id: '$role', n: { $sum: 1 } } }]),
    User.countDocuments({ banned: true }),
  ]);
  const ids = users.map((u) => String(u._id));
  const [subs, kitchens] = await Promise.all([
    Subscription.find({ studentId: { $in: ids } }, { studentId: 1, kitchenId: 1, status: 1, 'plan.name': 1 })
      .sort({ createdAt: -1 })
      .lean(),
    Kitchen.find({ vendorId: { $in: ids } }, { vendorId: 1, name: 1, status: 1 }).lean(),
  ]);
  const subKitchens = await kitchensById(subs.map((s) => s.kitchenId));
  const subsOf = Map.groupBy(subs, (s) => s.studentId);
  const kitchensOf = Map.groupBy(kitchens, (k) => k.vendorId);
  const count = new Map(counts.map((c) => [c._id, c.n]));
  const rows = users.map((u) => {
    const id = String(u._id);
    const r = u.role ?? 'student';
    // Admins (including you) can't be banned from here; the API enforces the same rule.
    const actions =
      id === session?.user.id || r === 'admin'
        ? []
        : u.banned
          ? [
              {
                label: 'Unban',
                icon: 'unban',
                url: `/admin/users/${id}`,
                body: { action: 'unban' },
                done: `${u.name} unbanned`,
                confirm: { title: `Unban ${u.name}?`, description: 'They can log in and use their account again.' },
              },
            ]
          : [
              {
                label: 'Ban',
                icon: 'ban',
                url: `/admin/users/${id}`,
                body: { action: 'ban' },
                done: `${u.name} banned`,
                danger: true,
                confirm: {
                  title: `Ban ${u.name}?`,
                  description: `They're signed out everywhere and blocked from every action.${r === 'vendor' ? ' Their kitchen stays listed; suspend it separately if needed.' : ''}`,
                  confirmLabel: 'Ban user',
                  note: { label: 'Reason', hint: 'Kept on record for other admins.' },
                },
              },
            ];
    const userSubs = subsOf.get(id) ?? [];
    const linked = [
      ...(kitchensOf.get(id) ?? []).map((k) => ({ key: String(k._id), href: `/admin/kitchens/${k._id}`, text: k.name, status: k.status })),
      ...userSubs
        .slice(0, 2)
        .map((s) => ({
          key: String(s._id),
          href: `/admin/subscriptions?kitchen=${s.kitchenId}&q=${encodeURIComponent(u.email)}`,
          text: `${subKitchens.get(String(s.kitchenId))?.name ?? 'Kitchen'} · ${s.plan?.name ?? ''}`,
          status: s.status,
        })),
    ];
    return {
      u,
      id,
      role: ROLE_LABEL[r] ?? 'Student',
      isSelf: id === session?.user.id,
      linked,
      more: Math.max(0, userSubs.length - 2),
      actions: <RowActions label={u.name} actions={actions} />,
    };
  });
  const empty =
    users.length === 0 ? (
      <EmptyState icon={Users} title={q ? `No users match "${q}"` : 'No users here'} description="Try another role or search." />
    ) : (
      <Truncated shown={users.length} total={total} />
    );
  return (
    <>
      <PageHero
        compact
        title="Users"
        description="Everyone with an account. Banning signs the person out and blocks every action until unbanned."
        stats={
          <>
            <HeroStat label="Students" icon={<GraduationCap />} value={count.get('student') ?? 0} />
            <HeroStat label="Vendors" icon={<Store />} value={count.get('vendor') ?? 0} />
            <HeroStat label="Admins" icon={<ShieldCheck />} value={count.get('admin') ?? 0} />
            <HeroStat label="Banned" icon={<Ban />} value={bannedCount} />
          </>
        }
      />
      <SectionCard>
        <div className="mb-4 space-y-3">
          <UrlTabs
            label="Filter by role"
            path="/admin/users"
            param="role"
            current={role}
            keep={{ q }}
            items={[
              { value: '', label: 'All', count: counts.reduce((s, c) => s + c.n, 0) },
              { value: 'student', label: 'Students', count: count.get('student') ?? 0 },
              { value: 'vendor', label: 'Vendors', count: count.get('vendor') ?? 0 },
              { value: 'admin', label: 'Admins', count: count.get('admin') ?? 0 },
              { value: 'banned', label: 'Banned', count: bannedCount },
            ]}
          />
          <FilterBar action="/admin/users" q={q} keep={{ role }} placeholder="Search by name, email or college" />
        </div>

        <Table className="max-md:hidden" head={['User', 'Role', 'Kitchen or subscriptions', 'Joined', '']} empty={empty}>
          {rows.map(({ u, id, role, isSelf, linked, more, actions }) => (
            <tr key={id}>
              <Td className="max-w-64">
                <div className="flex items-center gap-2">
                  <Who name={isSelf ? `${u.name} (you)` : u.name} sub={u.email} />
                  {u.banned && (
                    <span title={u.banReason ?? undefined}>
                      <Status status="banned" />
                    </span>
                  )}
                </div>
              </Td>
              <Td className="text-muted">{role}</Td>
              <Td className="max-w-80">
                {linked.length === 0 ? (
                  <span className="text-faint">—</span>
                ) : (
                  <div className="flex min-w-0 items-center gap-2">
                    <Link href={linked[0].href} className="truncate hover:underline">
                      {linked[0].text}
                    </Link>
                    <span className="shrink-0">
                      <Status status={linked[0].status} />
                    </span>
                    {linked.length - 1 + more > 0 && <span className="shrink-0 text-xs text-muted">+{linked.length - 1 + more}</span>}
                  </div>
                )}
              </Td>
              <Td className="num whitespace-nowrap text-muted">{fmtDate(u.createdAt)}</Td>
              <Td className="w-10">{actions}</Td>
            </tr>
          ))}
        </Table>

        <MobileList empty={users.length === 0 ? empty : undefined}>
          {rows.map(({ u, id, role, isSelf, linked, actions }) => (
            <MobileRow
              key={id}
              title={isSelf ? `${u.name} (you)` : u.name}
              sub={u.email}
              meta={
                <>
                  <span>{role}</span>
                  {u.banned && <Status status="banned" />}
                  {linked[0] && <span className="truncate">{linked[0].text}</span>}
                </>
              }
              actions={actions}
            />
          ))}
        </MobileList>
      </SectionCard>
    </>
  );
}
