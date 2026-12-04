import Link from 'next/link';
import { CircleSlash, Clock, LayoutGrid, List, Store } from 'lucide-react';
import { EmptyState, HeroStat, PageHero, SectionCard, RatingBadge, Status, Table, Tabs, Td } from '@/components/ui/page';
import { Photo } from '@/components/ui/FoodCards/page';
import { connectDB } from '@/lib/db';
import { Kitchen, Subscription } from '@/models';
import { FilterBar, RowActions } from '../_client/page';
import { LIMIT, MobileList, MobileRow, Truncated, UrlTabs, Who, contains, fmtDate, one, usersById, withQuery } from '../_lib/page';
import { kitchenActions } from './actions';
export const metadata = { title: 'Kitchens' };
const STATUSES = ['pending', 'approved', 'rejected', 'suspended'];
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status)) ?? '';
  const q = one(sp.q).trim();
  const view = one(sp.view) === 'grid' ? 'grid' : 'table';
  await connectDB();
  const filter = {
    ...(status && { status }),
    ...(q && { $or: [{ name: contains(q) }, { area: contains(q) }, { cuisines: contains(q) }] }),
  };
  const [kitchens, total, counts] = await Promise.all([
    Kitchen.find(filter).sort({ status: -1, createdAt: -1 }).limit(LIMIT).lean(),
    Kitchen.countDocuments(filter),
    Kitchen.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const [vendors, subs] = await Promise.all([
    usersById(kitchens.map((k) => k.vendorId)),
    Subscription.aggregate([
      { $match: { kitchenId: { $in: kitchens.map((k) => k._id) }, status: 'active' } },
      { $group: { _id: '$kitchenId', n: { $sum: 1 } } },
    ]),
  ]);
  const subCount = new Map(subs.map((s) => [String(s._id), s.n]));
  const count = new Map(counts.map((c) => [c._id, c.n]));
  const rows = kitchens.map((k) => {
    const id = String(k._id);
    return {
      k,
      id,
      vendor: vendors.get(k.vendorId),
      subs: subCount.get(id) ?? 0,
      actions: <RowActions label={k.name} actions={kitchenActions(id, k.name, k.status)} />,
    };
  });
  const empty =
    kitchens.length === 0 ? (
      <EmptyState
        icon={Store}
        title={q ? `No kitchens match "${q}"` : 'No kitchens here'}
        description={q || status ? 'Try another status or search.' : 'Kitchens appear here when vendors sign up.'}
      />
    ) : (
      <Truncated shown={kitchens.length} total={total} />
    );
  return (
    <>
      <PageHero
        compact
        title="Kitchens"
        description="Approve new kitchens and keep listed ones in good standing. Only approved kitchens are shown to students."
        stats={
          <>
            <HeroStat label="Waiting for approval" icon={<Clock />} value={count.get('pending') ?? 0} />
            <HeroStat label="Listed" icon={<Store />} value={count.get('approved') ?? 0} hint="Approved and public" />
            <HeroStat
              label="Suspended"
              icon={<CircleSlash />}
              value={count.get('suspended') ?? 0}
              hint={`${count.get('rejected') ?? 0} rejected`}
            />
            <HeroStat label="All kitchens" icon={<LayoutGrid />} value={counts.reduce((s, c) => s + c.n, 0)} />
          </>
        }
      />
      <SectionCard>
        <div className="mb-4 space-y-3">
          <UrlTabs
            label="Filter by status"
            path="/admin/kitchens"
            param="status"
            current={status}
            keep={{ q, view: view === 'grid' ? 'grid' : '' }}
            items={[
              { value: '', label: 'All', count: counts.reduce((s, c) => s + c.n, 0) },
              ...STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1), count: count.get(s) ?? 0 })),
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <FilterBar
              action="/admin/kitchens"
              q={q}
              keep={{ status, view: view === 'grid' ? 'grid' : '' }}
              placeholder="Search by name, area or cuisine"
              className="min-w-0 flex-1"
            />
            <Tabs
              variant="segmented"
              label="View"
              value={view}
              items={[
                {
                  value: 'table',
                  label: (
                    <>
                      <List aria-hidden="true" className="size-3.5" />
                      Table
                    </>
                  ),
                  href: withQuery('/admin/kitchens', { status, q }),
                },
                {
                  value: 'grid',
                  label: (
                    <>
                      <LayoutGrid aria-hidden="true" className="size-3.5" />
                      Cards
                    </>
                  ),
                  href: withQuery('/admin/kitchens', { status, q, view: 'grid' }),
                },
              ]}
            />
          </div>
        </div>

        {view === 'grid' ? (
          kitchens.length === 0 ? (
            empty
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map(({ k, id, vendor, subs, actions }) => (
                <li key={id} className="relative">
                  <Link
                    href={`/admin/kitchens/${id}`}
                    className="group block overflow-hidden rounded-[32px] border border-line bg-surface motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[0.98]"
                  >
                    <div className="relative h-44 bg-subtle">
                      {k.coverImage ? (
                        <Photo src={k.coverImage} alt="" sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" />
                      ) : (
                        <span className="grid h-full place-items-center text-4xl font-semibold text-faint">{k.name[0]}</span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[rgb(27_30_36/0.9)] to-transparent" />
                      <span className="absolute bottom-3 left-4 right-4 truncate text-lg font-bold text-white">{k.name}</span>
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs [&>span]:text-xs [&>span]:text-[#0c0a09]">
                        <Status status={k.status} />
                      </span>
                    </div>
                    <div className="space-y-1.5 px-4 py-3 text-sm">
                      <p className="flex items-center justify-between gap-3">
                        <span className="truncate text-muted">
                          {k.area} · {k.cuisines.join(', ')}
                        </span>
                        <RatingBadge value={k.ratingAvg} count={k.ratingCount} className="shrink-0 text-sm" />
                      </p>
                      <p className="flex items-center justify-between gap-3 text-muted">
                        <span className="truncate">{vendor?.name ?? 'Unknown vendor'}</span>
                        <span className="num shrink-0">{subs} subscribers</span>
                      </p>
                    </div>
                  </Link>
                  {/* Outside the link, so the menu doesn't navigate. */}
                  <div className="absolute top-3 right-3 rounded-full bg-white/95 text-[#0c0a09] [&_button]:text-[#0c0a09]">{actions}</div>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            <Table
              className="max-md:hidden"
              head={['Kitchen', 'Vendor', 'Status', 'Rating', { label: 'Subscribers', align: 'right' }, 'Joined', '']}
              empty={empty}
            >
              {rows.map(({ k, id, vendor, subs, actions }) => (
                <tr key={id}>
                  <Td className="max-w-64">
                    <Who name={k.name} sub={`${k.area} · ${k.cuisines.join(', ')}`} href={`/admin/kitchens/${id}`} />
                  </Td>
                  <Td className="max-w-56">
                    <Who name={vendor?.name ?? 'Unknown'} sub={vendor?.email} />
                  </Td>
                  <Td>
                    <Status status={k.status} />
                    {k.statusNote && (
                      <p className="max-w-48 truncate text-xs text-muted" title={k.statusNote}>
                        {k.statusNote}
                      </p>
                    )}
                  </Td>
                  <Td>
                    <RatingBadge value={k.ratingAvg} count={k.ratingCount} showCount className="text-sm" />
                  </Td>
                  <Td className="num text-right">{subs}</Td>
                  <Td className="num whitespace-nowrap text-muted">{fmtDate(k.createdAt)}</Td>
                  <Td className="w-10">{actions}</Td>
                </tr>
              ))}
            </Table>

            <MobileList empty={kitchens.length === 0 ? empty : undefined}>
              {rows.map(({ k, id, vendor, subs, actions }) => (
                <MobileRow
                  key={id}
                  title={k.name}
                  href={`/admin/kitchens/${id}`}
                  sub={`${k.area} · ${vendor?.name ?? 'Unknown vendor'}`}
                  meta={
                    <>
                      <Status status={k.status} />
                      <RatingBadge value={k.ratingAvg} count={k.ratingCount} className="text-xs" />
                      <span className="num">{subs} subscribers</span>
                    </>
                  }
                  actions={actions}
                />
              ))}
            </MobileList>
          </>
        )}
      </SectionCard>
    </>
  );
}
