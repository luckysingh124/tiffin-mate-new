# TiffinMate design system

The page **layout** (section order, sizes, Swiggy-style structure) is in [LAYOUT-SPEC.md](./LAYOUT-SPEC.md). This file covers the **tokens and components** that the layout is built from. Everything imports from `@/components/ui`.

Two moods, one token set:
- **Public pages** are white and food-first, with bold type, 16px photo cards and green actions.
- **Dashboards** are calm and near-monochrome, like Linear or Vercel: a black primary, hairlines, dense tables and KPI strips.

Rules that hold everywhere:
- No emoji as icons. Use lucide at 16px with stroke 1.75.
- No shadows on cards; use hairline borders.
- One primary action per view.

## Tokens (`src/app/globals.css`)

### Colour
| token (Tailwind) | light | dark | use |
|---|---|---|---|
| `bg-bg` | #ffffff | #0a0a09 | page |
| `bg-surface` | #ffffff | #121211 | cards, panels, menus |
| `bg-subtle` | #f5f5f4 | #1c1b1a | hover fill, active nav, chips, skeleton |
| `border-line` / `border-line-strong` | #e7e5e4 / #d6d3d1 | #292524 / #3a3633 | hairlines / input edges |
| `text-ink` | #0c0a09 | #fafaf9 | text |
| `text-muted` | #57534e | #a8a29e | secondary text (7:1+) |
| `text-faint` | #a8a29e | #57534e | placeholders and disabled text only |
| `bg-ink text-on-ink` | black | white | the primary button |
| `bg-go`, `hover:bg-go-hover`, `bg-go-wash` | #0b7a43 | same | green **actions**: ADD, Subscribe, Continue, Pay (white text 5.4:1) |
| `brand-50…900` | green ramp, `brand-600` = #0b7a43 | | landing hero band, offer strips, round arrows |
| `bg-accent`, `text-accent-text`, `bg-accent-wash` | #f5a70a / #b45309 | #f5a70a / #fbbf24 | marigold: **NEW and offer tags only**; put ink text on the fill (9.8:1) |
| `text-success/warning/danger/info` | -700s | -400s | status dots and error text |
| `bg-rating` | #15803d | same | rating star circle |
| `text-veg`, `text-nonveg` | green / red | | FSSAI marks only |

**Contrast rule:** on a marigold fill always use `text-[#0c0a09]`. Never write marigold text on white; use `text-accent-text`.

### Type (Geist and Geist Mono via `next/font`)
| class | size/line | use |
|---|---|---|
| `text-xs` | 12/16 | meta, table headers (sentence case, no uppercase tracking) |
| `text-sm` | 13/20 | dashboard body, buttons, table cells |
| `text-base` | 14/22 | default body, inputs |
| `text-md` | 16/24 | public body and meta, header nav |
| `text-lg` | 18/26 | **card titles 700**, dashboard section titles 600 |
| `text-xl` | 24/32 | **public section titles 800**, dashboard page titles 600 |
| `text-2xl` | 32/38 | kitchen name, mobile H1 |
| `text-3xl` | 40/44 | public H1 |
| `text-4xl` (and 5xl/6xl) | 48/52 | landing hero only |

- Weights: dashboards use 400/500/600. Food titles use 700/800 to keep appetite energy.
- Tracking: `tracking-tight` at 24 and up, `tracking-[-0.03em]` at 40 and up.
- Add `num` to every price, count and date (tabular figures).

### Sizes, radii, elevation, motion
- **Controls:** `h-control-sm|md|lg` = 28/32/36. AddButton is 38, the public pill chips are 36, the hero inputs are 56.
- **Radii:**
  - `rounded-md` 6: controls
  - `rounded-lg` 8: inputs, menus, chips in dashboards
  - `rounded-xl` 12: cards, dialogs, dish photos
  - `rounded-2xl` 16: food cards
  - `rounded-full`: pills, avatars, dots
  - `rounded-[32px]`: landing entry cards
- **Elevation:** `shadow-pop` is only for floating layers (menu, tooltip, dialog, sheet, toast). The public header uses its own soft shadow.
- **Motion tokens:** `--dur-1/2/3` = 120/160/200ms, `ease-out` / `ease-in`.
  - Menus and tooltips use the popover API, and dialogs use native `<dialog>`. Both animate in and out with `@starting-style` and `allow-discrete`. Sheets slide in.
  - Use `ui-enter` on newly inserted rows or toasts.
  - Cards press with `motion-safe:hover:scale-95` (`scale-[0.97]` on big cards).
  - With `prefers-reduced-motion`, everything is instant.
- **Icons:** `.lucide` defaults to 16px with stroke 1.75. Size icons with `className="size-5"`, not `size={20}`. Use 20px in empty states and tab bars.
- **Utilities:**
  - `num`: tabular figures
  - `skeleton`: shimmer
  - `scrollbar-none`: hides scrollbars
  - Focus: one global `:focus-visible` ink outline; inputs change only their border.
- **Theme:** the default follows the system. The user menu offers System, Light and Dark (`useTheme().setMode`). The `.dark` class is on `<html>`.

## Component cheat sheet

```tsx
import { Button, ButtonLink, IconButton, Menu, MenuItem, MenuSeparator, Dialog, useConfirm, KpiStrip, Table, Td, Status } from '@/components/ui';
import { Pencil, Trash2, MoreHorizontal, Plus } from 'lucide-react';
```

### Actions
```tsx
<Button>Save</Button>                                   // primary: black (white in dark), 32px
<Button variant="go" size="lg">Subscribe</Button>       // green action
<Button variant="secondary" icon={Plus}>Add plan</Button>
<Button variant="quiet" size="sm">Cancel</Button>
<Button variant="danger-quiet" icon={Trash2}>Delete</Button>
<Button variant="danger">Yes, delete</Button>          // inside confirmations only
<Button loading={saving}>Save</Button>                 // a spinner in place; the width holds
<Button blocked="Add a plan first">Publish</Button>   // 40% plus a tooltip, still focusable
<ButtonLink href="/kitchens" variant="go">Browse kitchens</ButtonLink>
<IconButton icon={Pencil} label="Edit plan" size="sm" />   // the label is the tooltip and aria-label
```
Sizes are `sm`, `md` and `lg` (28/32/36). `buttonClass({variant,size})` gives you the classes for custom elements.

### Overlays
```tsx
// Row ⋯ menu: works in Server Components (pass the trigger as a node)
<Menu label="Plan actions" trigger={<MoreHorizontal />} triggerClassName={buttonClass({ variant: 'quiet', size: 'sm' }, 'w-control-sm px-0')}>
  <MenuItem icon={Pencil} href={`/vendor/plans/${id}`}>Edit</MenuItem>
  <MenuItem icon={Copy} onClick={duplicate} hint="⌘D">Duplicate</MenuItem>   {/* onClick: client only */}
  <MenuItem blocked="Has active subscribers">Archive</MenuItem>
  <MenuSeparator />
  <MenuItem icon={Trash2} danger onClick={remove}>Delete</MenuItem>
</Menu>
// Client callers can use a render prop on their own button: trigger={(p) => <button {...p}>…</button>}

<Dialog open={open} onClose={() => setOpen(false)} title="New plan" description="Students see this on your kitchen page."
  footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Create plan</Button></>}>
  …fields…
</Dialog>

<Sheet open={open} onClose={close} title="Filters" side="bottom|left|right">…</Sheet>

const confirm = useConfirm();   // replaces window.confirm
if (await confirm({ title: 'Cancel this subscription?', description: 'Your remaining days are refunded.', confirmLabel: 'Cancel subscription', danger: true })) …

<Tooltip content="Finish setup first"><span>…</span></Tooltip>   // replaces title=
```

### Data (dashboards)
```tsx
<PageHeader title="Plans" description="What students can subscribe to." actions={<Button icon={Plus}>New plan</Button>} />
<KpiStrip items={[{ label: 'Active subscribers', value: 42 }, { label: 'This month', value: <Price paise={8420000} />, hint: '+12% vs Nov' }]} />
<Table head={['Student', 'Plan', { label: 'Amount', align: 'right' }, '']}>
  <tr><Td>Aarav</Td><Td>Lunch</Td><Td className="num text-right"><Price paise={179900} /></Td><Td className="w-10">{rowMenu}</Td></tr>
</Table>
<Status status="active" />          // a dot plus text ("created" reads "Awaiting payment")
<Badge tone="amber">Pending</Badge> <Badge tone="accent">New</Badge>
<Tabs value={tab} items={[{ value: 'all', label: 'All', count: 12, href: '?tab=all' }, …]} />
<Tabs variant="segmented" value={v} onChange={setV} items={…} />
<EmptyState icon={Receipt} title="No payments yet" description="…" action={<ButtonLink href="/kitchens">Explore kitchens</ButtonLink>} />
<Skeleton className="h-4 w-32" />  <Avatar name="Aarav Mehta" />
<Field label="Price" hint="Per month" error={err}><Input controlSize="lg" inputMode="numeric" /></Field>   // Select and Textarea work the same way
```

### Food and public pieces
```tsx
<RatingBadge value={4.3} count={24} />         // green 20px star circle plus "4.3"; "New" under 3 reviews
<VegMark diet="veg|nonveg|both" />
<Price paise={359900} per="month" />           // ₹3,599/month (whole rupees; `exact` keeps paise)
<FilterChip active icon={SlidersHorizontal} href="?diet=veg">Pure veg</FilterChip>
<ScrollRow title="Top-rated kitchens near you">{cards}</ScrollRow>   // children: shrink-0 snap-start w-[…]
<ScrollRow title="What are you craving?" rows={2}>{tiles}</ScrollRow>
<EntryCard href="/kitchens" title="Tiffin plans" subtitle="From home kitchens" offer="From ₹63 a meal" image={photo} />
<CuisineTile href="/kitchens?cuisine=Bengali" label="Bengali" image={photo} />
<DineCard href={`/kitchens/${slug}`} image={cover} name="Amma's Kitchen" rating={4.6} ratingCount={24}
  meta={[['South Indian · Home-style', '₹1,899/month'], ['Kamla Nagar', 'Lunch + dinner']]}
  offers={['Skip any day, your month extends', 'Pay once a month by UPI']} topRight={<CompareToggle … />} />
<AddButton added={chosen} label="SUBSCRIBE" addedLabel="ADDED" onClick={…} />
<StickyActionBar open={!!plan} summary="Lunch + dinner · ₹3,599/month" label="Continue" href={`/student/subscribe/${plan}`} />
<Timeline><TimelineStep icon={User} done>…</TimelineStep><TimelineStep icon={MapPin}>…</TimelineStep></Timeline>
<Accordion title="Monday (2)" badge={<Badge tone="accent">Today</Badge>} defaultOpen>…</Accordion>
<Photo src={url} sizes="273px" />   // next/image fill; non-Unsplash URLs are served unoptimised
```

### Chrome
- `SiteHeader`: `variant="default"` is the white 80px header with the area picker. `variant="hero"` is for the landing page and sits transparent on the green band. Render the hero one inside your brand band. The `(site)` layout renders the default one, so a hero page should render its own header and skip the layout's (or the layout can switch on a segment).
- `SiteFooter`: a light grey band with four columns of links that resolve, plus a "Visit help" link to `/help`.
- `DashboardShell` takes `title`, `nav`, `user` and `mobileNav="tabs"|"drawer"`. Desktop gets a 232px sidebar with the user, theme and logout menu at the bottom, and no top bar. Mobile gets a 56px top bar, plus either a bottom tab bar (4 tabs and More) or a left drawer.
- `NavItem`:
  ```ts
  { href, label, icon: LucideIcon, tab?: boolean, disabled?: boolean, disabledReason?: string }
  ```
  Pass the lucide **component**; the shell renders it on the server. A disabled item renders at 40% with a tooltip (the default is "Finish setup first").

Suggested nav icons:
- Student: Overview `LayoutGrid`, Explore `Search`, Subscriptions `CalendarDays`, Payments `Wallet`, Reviews `Star`, Profile `User`
- Vendor: Kitchen `Store`, Plans `ListChecks`, Menu `UtensilsCrossed`, Subscribers `Users`, Deliveries `Bike`, Earnings `IndianRupee`
- Meals: Lunch `Sun`, Dinner `Moon`

### Landing-style pieces (green band look, used across every page)
```tsx
<PageHero title="Today" eyebrow="Thu, 3 Dec" description="2 deliveries left" image={<Photo src={cover} sizes="64px" />} actions={<ButtonLink variant="light" href="…">Explore</ButtonLink>}
  stats={<><HeroStat label="Active" value={3} icon={<CalendarDays />} /><HeroStat label="Spent" value={<Price paise={359900} />} /></>} />
<PageHero compact title="Plans" … />           // rounded-24 band inside dashboards
<SectionCard title="This week" action={<Button size="sm">Edit</Button>}>…</SectionCard>   // rounded-24 panel
<FeatureCard href="/kitchens" title="Tiffin plans" subtitle="From home kitchens" badge="From ₹63 a meal" icon={<Soup />} />  // rounded-32
```
- `stats` overlaps the band's bottom edge, and PageHero adds the space below it.
- `children` sits inside the band, for white inputs or chips.
- The DashboardShell sidebar is brand-800 green with a white-pill active item. The mobile tab bar is white with a green active tab.

### Auth (`/login`, `/signup`)
- These pages live in the `(auth)` route group, so they have no site header or footer.
- `AuthForm` owns the split layout. The art panel shows `DabbaArt` (an SVG tiffin whose tiers stack in, motion-safe) labelled with today's real dishes from `getAuthArt()`, plus live counts.
- Signup shows a live `PassCard` or `KitchenPreview`.
- Demo chips appear only with `NEXT_PUBLIC_DEMO_LOGINS=1`.

## Recipes (the Swiggy-pattern pieces)

**Kitchen card with offer overlay** (listing grid, 273px wide):
```tsx
<Link href={href} className="group block motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-95">
  <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-subtle">
    <Photo src={cover} sizes="(min-width:1024px) 273px, 50vw" />
    <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[rgb(27_30_36/0.9)] to-transparent" />
    <span className="absolute bottom-2 left-3 text-xl font-extrabold tracking-[-0.3px] text-white uppercase">From ₹1,899/month</span>
  </div>
  <div className="px-3 pt-3">
    <h3 className="truncate text-lg font-bold">{name}</h3>
    <p className="flex items-center gap-1 text-md font-semibold"><RatingBadge value={r} count={n} /> • Lunch & dinner</p>
    <p className="truncate text-md text-muted">{cuisines.join(', ')}</p>
    <p className="truncate text-md text-muted">{area}</p>
  </div>
</Link>
```

**Rating pill on a photo:** `<span className="inline-flex h-6 items-center gap-1 rounded-md bg-rating px-1.5 text-sm font-bold text-white">4.3 <Star className="size-3 fill-current" strokeWidth={0} /></span>` (DineCard does this already).

**Filter chip bar:**
```tsx
<div className="scrollbar-none flex gap-2 overflow-x-auto py-1">
  <FilterChip icon={SlidersHorizontal} onClick={openFilters}>Filters</FilterChip>
  <Menu label="Sort by" trigger={<>Sort by <ChevronDown /></>} triggerClassName={chipClass()} align="start">
    <MenuItem checked={sort === 'rating'} href="?sort=rating">Rating</MenuItem>…
  </Menu>
  <FilterChip active={diet === 'veg'} href={toggle('diet', 'veg')}>Pure veg</FilterChip>
</div>
```

**Cuisine carousel tile:** `<ScrollRow rows={2} title="What are you craving?">{cuisines.map(c => <CuisineTile key={c.label} {...c} />)}</ScrollRow>`

**Menu-item (plan) row with ADD button:**
```tsx
<article className="flex gap-4 border-b border-line py-6">
  <div className="min-w-0 flex-1">
    <VegMark diet="veg" />
    {popular && <p className="mt-1 text-xs font-bold tracking-wide text-accent-text uppercase">Most popular</p>}
    <h3 className="mt-1 text-lg font-bold">{plan.name}</h3>
    <p className="text-md font-semibold"><Price paise={plan.price} per="month" /></p>
    <p className="mt-1 line-clamp-2 text-md text-muted">{plan.description}</p>
  </div>
  <div className="relative h-36 w-[156px] shrink-0">
    <div className="relative size-full overflow-hidden rounded-xl"><Photo src={img} sizes="156px" /></div>
    <AddButton className="absolute -bottom-4 left-[18px]" label="SUBSCRIBE" added={chosen === plan._id} onClick={() => choose(plan._id)} />
  </div>
</article>
```
Position the AddButton with `left` and offsets, **not** `-translate-x-1/2`, so press scaling stays clean.

**Sticky Continue bar:** `<StickyActionBar open={!!chosen} summary={`${plan.name} · ${rupees(plan.price)}/month`} href={`/student/subscribe/${chosen}`} />`. Give the page `pb-16` while it's open.

**Bill details card:**
```tsx
<Card className="space-y-2 text-sm text-muted">
  <p className="text-sm font-bold text-ink">Bill details</p>
  <p className="flex justify-between"><span>Plan price</span><Price paise={p} /></p>
  <p className="flex justify-between"><span>Delivery</span><span className="text-go font-semibold">Free</span></p>
  <p className="flex justify-between"><span>Taxes</span><span>Included</span></p>
  <p className="flex justify-between border-t-2 border-ink pt-3 text-md font-extrabold text-ink"><span>TO PAY</span><Price paise={p} /></p>
</Card>
```

**KPI strip:** `<KpiStrip items={[…4–6 items]} />`. It's 2-up on mobile and one row from `sm`. Never use a grid of Stat cards.

**Dense 40px table and row ⋯ menu:**
```tsx
<Table head={['Kitchen', 'Status', { label: 'Revenue', align: 'right' }, { label: <span className="sr-only">Actions</span> }]}>
  {rows.map(r => (
    <tr key={r.id}>
      <Td className="font-medium">{r.name}</Td>
      <Td><Status status={r.status} /></Td>
      <Td className="num text-right"><Price paise={r.revenue} /></Td>
      <Td className="w-10 text-right">
        <Menu label={`Actions for ${r.name}`} trigger={<MoreHorizontal />} triggerClassName={buttonClass({ variant: 'quiet', size: 'sm' }, 'w-control-sm px-0 text-muted')}>…</Menu>
      </Td>
    </tr>
  ))}
</Table>
```
Put destructive and secondary row actions in the ⋯ menu and confirm them with `useConfirm({ danger: true })`.

## Deprecated (still compile; migrate when you touch the file)
- `Stat` is now a single-cell `KpiStrip` and ignores its icon. Use `KpiStrip`.
- `StatusBadge` is an alias of `Status`. `Rating` is `RatingBadge` with `showCount`.
- Button variants `ghost`, `subtleDanger` and `light` map to `quiet`, `danger-quiet` and a white button.
- `EmptyState icon="🍱"` and `NavItem icon="🏠"`: string icons render nothing (the empty state falls back to `Inbox`). Pass a lucide component.
- `font-display` is now just Geist.
