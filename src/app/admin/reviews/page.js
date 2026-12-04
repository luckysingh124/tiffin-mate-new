import { Eye, EyeOff, Star, ThumbsDown } from 'lucide-react';
import { EmptyState, HeroStat, PageHero, SectionCard, Status, Table, Td } from '@/components/ui/page';
import { connectDB } from '@/lib/db';
import { Kitchen, Review } from '@/models';
import { FilterBar, RowActions } from '../_client/page';
import { LIMIT, MobileList, MobileRow, Truncated, UrlTabs, Who, contains, fmtDate, one } from '../_lib/page';
export const metadata = { title: 'Reviews' };
const SHOW = { visible: { hidden: false }, hidden: { hidden: true }, low: { hidden: false, rating: { $lte: 2 } } };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const show = Object.keys(SHOW).find((k) => k === one(sp.show)) ?? '';
  const q = one(sp.q).trim();
  await connectDB();
  const kitchens = await Kitchen.find({}, { name: 1, ratingAvg: 1, ratingCount: 1 }).lean();
  const kitchen = new Map(kitchens.map((k) => [String(k._id), k]));
  const search = q && {
    $or: [
      { comment: contains(q) },
      { studentName: contains(q) },
      { kitchenId: { $in: kitchens.filter((k) => contains(q).test(k.name)).map((k) => k._id) } },
    ],
  };
  const filter = { ...(show && SHOW[show]), ...search };
  const [reviews, total, counts] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).limit(LIMIT).lean(),
    Review.countDocuments(filter),
    Promise.all([Review.countDocuments(), ...Object.values(SHOW).map((f) => Review.countDocuments(f))]),
  ]);
  const rows = reviews.map((r) => {
    const id = String(r._id);
    const k = kitchen.get(String(r.kitchenId));
    const action = r.hidden
      ? { label: 'Unhide', icon: 'unhide', url: `/admin/reviews/${id}`, body: { action: 'unhide' }, done: 'Review is visible again' }
      : {
          label: 'Hide',
          icon: 'hide',
          url: `/admin/reviews/${id}`,
          body: { action: 'hide' },
          done: 'Review hidden; rating updated',
          danger: true,
          confirm: {
            title: 'Hide this review?',
            description: `It disappears from ${k?.name ?? 'the kitchen'}'s page and stops counting toward its rating. You can unhide it later.`,
          },
        };
    return { r, id, k, actions: <RowActions label={`review by ${r.studentName ?? 'student'}`} actions={[action]} /> };
  });
  const stars = (n) => (
    <span className="num font-medium" aria-label={`${n} out of 5 stars`}>
      ★ {n}
    </span>
  );
  const kitchenSub = (k) => (k?.ratingCount ? `Now ${k.ratingAvg.toFixed(1)} from ${k.ratingCount}` : 'No visible ratings');
  const empty =
    reviews.length === 0 ? (
      <EmptyState icon={Star} title={q ? `No reviews match "${q}"` : 'No reviews here'} />
    ) : (
      <Truncated shown={reviews.length} total={total} />
    );
  return (
    <>
      <PageHero
        compact
        title="Reviews"
        description="Hide abusive or fake reviews. Hidden reviews disappear from the kitchen page and stop counting toward its rating."
        stats={
          <>
            <HeroStat label="All reviews" icon={<Star />} value={counts[0]} />
            <HeroStat label="Visible" icon={<Eye />} value={counts[1]} />
            <HeroStat label="Hidden" icon={<EyeOff />} value={counts[2]} />
            <HeroStat label="1–2 stars" icon={<ThumbsDown />} value={counts[3]} hint="Visible, worth a look" />
          </>
        }
      />
      <SectionCard>
        <div className="mb-4 space-y-3">
          <UrlTabs
            label="Filter reviews"
            path="/admin/reviews"
            param="show"
            current={show}
            keep={{ q }}
            items={[
              { value: '', label: 'All', count: counts[0] },
              { value: 'visible', label: 'Visible', count: counts[1] },
              { value: 'hidden', label: 'Hidden', count: counts[2] },
              { value: 'low', label: '1–2 stars', count: counts[3] },
            ]}
          />
          <FilterBar action="/admin/reviews" q={q} keep={{ show }} placeholder="Search comment, student or kitchen" />
        </div>

        <Table className="max-md:hidden" head={['Rating', 'Review', 'Kitchen', 'Student', 'Date', '']} empty={empty}>
          {rows.map(({ r, id, k, actions }) => (
            <tr key={id}>
              <Td className="w-16 whitespace-nowrap">{stars(r.rating)}</Td>
              <Td className="max-w-md">
                <div className="flex items-center gap-2">
                  <p className={r.hidden ? 'truncate text-muted line-through decoration-faint' : 'truncate'} title={r.comment ?? undefined}>
                    {r.comment || <span className="text-faint">No comment</span>}
                  </p>
                  {r.hidden && (
                    <span className="shrink-0">
                      <Status status="cancelled" label="Hidden" />
                    </span>
                  )}
                </div>
              </Td>
              <Td className="max-w-48">
                <Who name={k?.name ?? 'Unknown'} sub={kitchenSub(k)} href={`/admin/kitchens/${r.kitchenId}`} />
              </Td>
              <Td className="whitespace-nowrap">{r.studentName ?? 'Student'}</Td>
              <Td className="num whitespace-nowrap text-muted">{fmtDate(r.createdAt)}</Td>
              <Td className="w-10">{actions}</Td>
            </tr>
          ))}
        </Table>

        <MobileList empty={reviews.length === 0 ? empty : undefined}>
          {rows.map(({ r, id, k, actions }) => (
            <MobileRow
              key={id}
              title={r.comment || 'No comment'}
              sub={`${r.studentName ?? 'Student'} on ${k?.name ?? 'Unknown kitchen'}`}
              meta={
                <>
                  {stars(r.rating)}
                  <span className="num">{fmtDate(r.createdAt)}</span>
                  {r.hidden && <Status status="cancelled" label="Hidden" />}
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
