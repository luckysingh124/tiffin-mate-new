import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ImageOff, IndianRupee, Percent, Star, TriangleAlert, UtensilsCrossed } from 'lucide-react';
import { EmptyState, HeroStat, PageHero, Price, RatingBadge, SectionCard, Status, Table, Td, VegMark } from '@/components/ui/page';
import { Photo } from '@/components/ui/FoodCards/page';
import { connectDB } from '@/lib/db';
import { Kitchen, Payment, Plan, Review, Subscription, User } from '@/models';
import { ActionButtons, RowActions } from '../../_client/page';
import { DIET, fmtDate, isId } from '../../_lib/page';
import { kitchenActions } from '../actions';
export async function generateMetadata({ params }) {
  const { id } = await params;
  await connectDB();
  const k = isId(id) ? await Kitchen.findById(id, { name: 1 }).lean() : null;
  return { title: k?.name ?? 'Kitchen' };
}
export default async function Page({ params }) {
  const { id } = await params;
  if (!isId(id)) notFound();
  await connectDB();
  const kitchen = await Kitchen.findById(id).lean();
  if (!kitchen) notFound();
  const [vendor, plans, subsByStatus, [money], reviews, samePhoto] = await Promise.all([
    isId(kitchen.vendorId) ? User.findById(kitchen.vendorId).lean() : null,
    Plan.find({ kitchenId: kitchen._id }).sort({ pricePerMonth: 1 }).lean(),
    Subscription.aggregate([{ $match: { kitchenId: kitchen._id } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Payment.aggregate([
      { $match: { kitchenId: kitchen._id, status: 'paid' } },
      {
        $group: {
          _id: null,
          gmv: { $sum: '$amount' },
          commission: { $sum: '$commission' },
          payout: { $sum: '$vendorPayout' },
          n: { $sum: 1 },
        },
      },
    ]),
    Review.find({ kitchenId: kitchen._id }).sort({ createdAt: -1 }).lean(),
    // Two kitchens with one stock photo look like the same place; flag it before approval.
    kitchen.coverImage ? Kitchen.find({ coverImage: kitchen.coverImage, _id: { $ne: kitchen._id } }, { name: 1 }).lean() : [],
  ]);
  const subs = new Map(subsByStatus.map((s) => [s._id, s.n]));
  const totalSubs = subsByStatus.reduce((s, x) => s + x.n, 0);
  const listed = kitchen.status === 'approved';
  const hasHistory = totalSubs > 0 || (money?.n ?? 0) > 0;
  return (
    <>
      <Link href="/admin/kitchens" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        ← Kitchens
      </Link>
      <PageHero
        compact
        image={
          kitchen.coverImage ? (
            <Photo src={kitchen.coverImage} alt="" sizes="64px" />
          ) : (
            <span className="grid size-full place-items-center text-2xl font-extrabold">{kitchen.name[0]}</span>
          )
        }
        eyebrow={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-2.5 py-0.5 [&>span]:text-xs [&>span]:text-[#0c0a09]">
              <Status status={kitchen.status} />
            </span>
            <span>
              {kitchen.area} · joined {fmtDate(kitchen.createdAt)}
            </span>
          </span>
        }
        title={kitchen.name}
        description={kitchen.tagline}
        actions={<ActionButtons actions={kitchenActions(id, kitchen.name, kitchen.status)} />}
        stats={
          hasHistory && (
            <>
              <HeroStat
                label="Active subscribers"
                icon={<UtensilsCrossed />}
                value={subs.get('active') ?? 0}
                hint={`${totalSubs} all-time`}
              />
              <HeroStat
                label="Revenue (GMV)"
                icon={<IndianRupee />}
                value={<Price paise={money?.gmv ?? 0} />}
                hint={`${money?.n ?? 0} paid payments`}
              />
              <HeroStat label="Commission" icon={<Percent />} value={<Price paise={money?.commission ?? 0} />} />
              <HeroStat
                label="Rating"
                icon={<Star />}
                value={<RatingBadge value={kitchen.ratingAvg} count={kitchen.ratingCount} showCount />}
                hint={`${reviews.length} reviews`}
              />
            </>
          )
        }
      />

      {kitchen.statusNote && (
        <p role="note" className="mb-6 rounded-[24px] border border-line bg-surface px-5 py-3 text-sm">
          <span className="font-semibold">Note shown to the vendor:</span> <span className="text-muted">{kitchen.statusNote}</span>
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <SectionCard title="Details" className="h-fit space-y-4 [&>header]:mb-0">
          <figure>
            {kitchen.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- vendor URLs can be any host, so next/image's allow-list doesn't fit
              <img
                src={kitchen.coverImage}
                alt={`Cover photo of ${kitchen.name}`}
                className="aspect-[4/3] w-full rounded-2xl object-cover outline-1 -outline-offset-1 outline-black/5"
              />
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-xl bg-subtle text-sm text-muted">
                <span className="flex items-center gap-2">
                  <ImageOff aria-hidden="true" /> No cover photo
                </span>
              </div>
            )}
            {samePhoto.length > 0 && (
              <figcaption className="mt-2 flex items-start gap-1.5 text-xs text-warning">
                <TriangleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                <span>Same photo as {samePhoto.map((k) => k.name).join(', ')}</span>
              </figcaption>
            )}
          </figure>

          <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 text-sm [&_dd]:min-w-0 [&_dd]:break-words [&_dt]:text-muted">
            <dt>Vendor</dt>
            <dd>
              {vendor ? (
                <Link className="font-medium hover:underline" href={`/admin/users?q=${encodeURIComponent(vendor.email)}`}>
                  {vendor.name}
                </Link>
              ) : (
                'Unknown'
              )}
              {vendor?.banned && (
                <span className="ml-2">
                  <Status status="banned" />
                </span>
              )}
              <span className="block text-xs text-muted">{vendor?.email}</span>
            </dd>
            <dt>Phone</dt>
            <dd className="num">{kitchen.phone ?? '—'}</dd>
            <dt>Address</dt>
            <dd>{kitchen.address ?? '—'}</dd>
            <dt>Diet</dt>
            <dd className="flex items-center gap-2">
              <VegMark diet={kitchen.diet} /> {DIET[kitchen.diet] ?? kitchen.diet}
            </dd>
            <dt>Cuisines</dt>
            <dd>{kitchen.cuisines.join(', ') || '—'}</dd>
            <dt>Delivery</dt>
            <dd className="num">
              Lunch {kitchen.deliverySlots?.lunch}
              <br />
              Dinner {kitchen.deliverySlots?.dinner}
            </dd>
            <dt>Payout UPI</dt>
            <dd className="font-mono text-xs">{kitchen.upiId ?? '—'}</dd>
          </dl>
          {kitchen.description && <p className="text-sm text-muted">{kitchen.description}</p>}
        </SectionCard>

        <div className="min-w-0 space-y-6">
          <SectionCard title="Plans">
            <Table
              head={['Plan', 'Meals', { label: 'Price', align: 'right' }, 'Visibility']}
              className="[&_table]:min-w-0"
              empty={plans.length === 0 && <EmptyState title="No plans yet" description="The vendor hasn't added a plan." />}
            >
              {plans.map((p) => (
                <tr key={String(p._id)}>
                  <Td>
                    <span className="flex items-center gap-2 font-medium">
                      <VegMark diet={p.diet} />
                      {p.name}
                    </span>
                  </Td>
                  <Td className="capitalize">{p.meals.join(' + ')}</Td>
                  <Td className="text-right">
                    <Price paise={p.pricePerMonth} per="month" />
                  </Td>
                  <Td>
                    {!listed ? (
                      <span className="text-muted">Hidden until approved</span>
                    ) : p.active ? (
                      <Status status="active" label="Listed" />
                    ) : (
                      <span className="text-muted">Turned off</span>
                    )}
                  </Td>
                </tr>
              ))}
            </Table>
          </SectionCard>

          <SectionCard
            title={
              <>
                Reviews <span className="num font-semibold text-muted">{reviews.length}</span>
              </>
            }
          >
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-line">
                <EmptyState icon={Star} title="No reviews yet" />
              </div>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                {reviews.map((r) => (
                  <li key={String(r._id)} className="flex gap-3 px-3 py-2.5">
                    <div className={r.hidden ? 'min-w-0 flex-1 opacity-60' : 'min-w-0 flex-1'}>
                      <p className="flex flex-wrap items-center gap-x-2 text-sm">
                        <span className="font-medium">{r.studentName ?? 'Student'}</span>
                        <span className="num font-medium" aria-label={`${r.rating} out of 5`}>
                          ★ {r.rating}
                        </span>
                        <span className="num text-xs text-muted">{fmtDate(r.createdAt)}</span>
                        {r.hidden && <Status status="cancelled" label="Hidden" />}
                      </p>
                      {r.comment && <p className="mt-0.5 text-sm text-muted">{r.comment}</p>}
                      {r.vendorReply && (
                        <p className="mt-1 border-l-2 border-line pl-2 text-xs text-muted">
                          <span className="font-medium text-ink">Vendor:</span> {r.vendorReply}
                        </p>
                      )}
                    </div>
                    <RowActions
                      label={`review by ${r.studentName ?? 'student'}`}
                      actions={[
                        r.hidden
                          ? {
                              label: 'Unhide',
                              icon: 'unhide',
                              url: `/admin/reviews/${r._id}`,
                              body: { action: 'unhide' },
                              done: 'Review is visible again',
                            }
                          : {
                              label: 'Hide',
                              icon: 'hide',
                              url: `/admin/reviews/${r._id}`,
                              body: { action: 'hide' },
                              done: 'Review hidden; rating updated',
                              danger: true,
                              confirm: {
                                title: 'Hide this review?',
                                description:
                                  'It disappears from the kitchen page and stops counting toward the rating. You can unhide it later.',
                              },
                            },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </>
  );
}
