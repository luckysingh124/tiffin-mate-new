# Food-delivery layout spec (Swiggy-style structure, TiffinMate brand)

The user wants the site to look like swiggy.com. We match Swiggy's **page structure, section order, component shapes, sizes, spacing and interactions** as closely as we can.

We do **not** copy Swiggy's brand:
- not the name "Swiggy", their logo or wordmark
- not their orange (#FC8019)
- not their Gilroy font
- not their photos, illustrations or exact marketing copy
- not their footer link names ("Swiggy Corporate", "Instamart", …)

Everything branded is TiffinMate's own: wordmark, colours (see tokens), Geist font, our photos, our words. Reason: an identical clone would pass itself off as Swiggy (trade dress and copyright). The *patterns* are generic food-delivery UX and fair to reuse.

## Global
- **Page:** white background, near-black text (`rgba(2,6,12,0.92)`-style ink).
  - Greys: secondary text ~#686B78-like and tertiary ~#93959F-like (use our stone ramp equivalents).
  - Dividers: 1px #E9E9EB-like, used between sections, full width of the content column. Sections are separated by dividers plus 32–48px padding, not by cards.
- **Content column:** max-width ~1200px on listing pages and ~800px on the kitchen (restaurant) page, centered.
- **Type:** headings are bold, tight and near-black.
  - Section titles: 24px/800 ("What's on your mind?" style).
  - Card titles: 18px/700.
  - Meta: 16px/400 in grey.
  - Use Geist with heavy weights to get the same punch.
- **Action colour:** green for ADD / Subscribe / Continue (functional, like Swiggy's green CTAs; ours is the green-600/700 range). The accent for links, offers and active states is our marigold or black, never orange.
- **Food cards:** rounded 16px, image-first, no border, no card background.
- **Press interaction:** cards and tiles scale to 0.95 on hover/press (transform, 200ms ease-out; none with reduced motion).

## Header (public)
- Sticky, white, 80px tall, soft bottom shadow (0 15px 40px -20px rgba(40,44,63,.15)).
- **Left:** TiffinMate wordmark logo, then the location picker. The area name is bold, followed by a muted truncated "Kamla Nagar, New Delhi", then a chevron. Clicking opens a left-side Sheet listing areas.
- **Right, desktop:** a row of nav items, each a 16px lucide icon plus a 16px/500 label with 48px gaps: "Search", "Offers" with a small "NEW" badge in marigold, "Help", "Sign In", and "My tiffin" (like Cart) with a count badge when there's an active subscription. Hover turns the text accent colour.
- **Mobile:** location on the left; search and avatar icons on the right.

## Landing page `/` (matches the user's reference: swiggy.com home structure)
Reference screenshots (layout only, rendered offline from the user's export): `reference-1440.png` and `reference-390.png` in the lead's scratchpad folder `ref/`. **Never copy the export's HTML, CSS, images, fonts (Gilroy) or text into the project.** Rebuild the structure from scratch with our tokens, Geist, our photos and our words.

1. **Brand hero band.**
   - Full-bleed, solid saturated TiffinMate brand colour: deep curry-leaf green, around #0B7A43 (white text must pass AA), NOT orange/red/yellow.
   - Header inside the band: white wordmark on the left. On the right: "For kitchens", "Help", an outlined white "List your kitchen ↗" button, and a black "Sign in" pill (or the avatar menu).
   - Centered white headline: 48px/800, 2 lines, our copy, e.g. "Ghar ka khana, delivered daily. Subscribe in a minute."
   - Under it, two white inputs, 56px, radius 16:
     - a location/area select with a pin icon and chevron (~300px)
     - a search input "Search for a kitchen, cuisine or dish" (~450px)
   - Three large white entry cards, ~260×190, radius 32, with a bold uppercase title, a grey subtitle, a small brand-colour offer pill and a round brand-colour arrow button bottom-left. The bottom-right has a circular-cropped food photo of ours.
     - "TIFFIN PLANS / From home kitchens / FROM ₹63 A MEAL" → /kitchens
     - "COMPARE / Up to 3 kitchens / SIDE BY SIDE" → /compare
     - "FOR KITCHENS / Start your tiffin service / ZERO LISTING FEE" → /signup?as=vendor
   - Decorative edge photos on the left and right, optional, using our own photos only.
2. **"What's on your mind?" / "Order our best food options" style section** (our title: "What are you craving?"):
   - Section title 24px/700 on the left; two 34px round grey arrow buttons on the right.
   - A TWO-ROW horizontally scrolling grid of circular food images (~144px) with the label under each in 18px grey: North Indian, South Indian, Bengali, Gujarati, Biryani, High protein, Jain, Pure veg, Thali, Dal-chawal, Paratha, Khichdi.
   - Each links to /kitchens?cuisine=… or ?diet=….
3. **"Top-rated kitchens near you"** (dineout-card shape):
   - Horizontal scroll of ~330px cards: the photo 160px tall with a dark bottom gradient, the kitchen name in white 18px/700 bottom-left, and a green rating pill bottom-right ("New" under 3 reviews).
   - Under the photo:
     - small grey cuisines on the left, "₹1,899/month" on the right
     - the area on the left, the meals on the right
   - A green-filled offer strip, e.g. "Skip any day, your month extends", plus a light-green strip "Pay once a month by UPI".
4. **Dark band** (#1E1F24-like, radius 0, full content width):
   - Left: our small logo, then "Run a home kitchen? Get students subscribing." and grey supporting text.
   - Right: a phone-frame mock containing a REAL QR (the qrcode package) that encodes our /signup?as=vendor URL, with the caption "Scan to list your kitchen".
5. **"Areas we deliver in":** a 4-column grid of bordered 56px buttons ("Tiffin services in Kamla Nagar" → /kitchens?area=…), with a "Show more" button.
6. **Footer:** a light grey (#F0F0F5-like) band.
   - Our wordmark plus "© 2026 TiffinMate".
   - Columns: Company (About, For kitchens), Contact (Help & support, Partner with us), Areas we serve, Legal (Terms, Privacy). Every link resolves; drop anything that doesn't exist.
   - Bottom row: "Have a question? Write to us" instead of app-store badges. We have no app, so no fake store buttons.
7. **Mobile 390:**
   - The hero stacks: the inputs go full width, and the entry cards become a horizontal scroll at ~200px.
   - The carousel stays 2 rows.
   - Cards scroll.
   - The footer columns go 2-up.

## Browse `/kitchens` (swiggy.com/restaurants structure)
1. **"What's on your mind?"**
   - Row title on the left; on the right, two 34px round grey prev/next arrow buttons (disabled at the ends).
   - Below it, a horizontally scrolling row of circular food images, each ~144×180 with the label baked under the image: our cuisine/diet tiles (North Indian, South Indian, Bengali, Gujarati, High protein, Jain, Pure veg, Biryani). Each links to /kitchens?cuisine=… or ?diet=….
   - Hidden scrollbar, scroll-snap.
2. Divider.
3. **"Top kitchens near <area>"**: the same arrow header, then a horizontal scroll row of kitchen cards, ~273px wide.
4. Divider.
5. **"Tiffin services in <area>"**
   - Under the title, a filter chip bar of pill buttons (36px tall, 1px border, soft shadow, 14px/500, 8px gap):
     - "Filters" with a sliders icon (opens a Dialog with all filters)
     - "Sort by" with a chevron (Menu: Relevance, Rating, Price low→high, Newest)
     - "Pure veg", "Ratings 4.0+", "Lunch only", "Lunch + dinner", "Under ₹2,500", "₹2,500–₹4,000"
   - An active chip shows a filled light-grey background plus a small × to remove it.
   - Then a 4-column grid (3 at md, 2 at sm, 1 on mobile, where mobile uses a horizontal card: 120px image left, text right) of kitchen cards, with 32px gap.
6. **Bottom of home:** "Best kitchens by area" as a 4-column grid of bordered 56px buttons with centered text ("Kitchens in Kamla Nagar"), and a "Show more" button.
7. **App/CTA band:** light grey (#F0F0F5-like) full-width band. Our copy: "Run a home kitchen? List it on TiffinMate". The right side has our CTA buttons, not store badges.
8. **Footer:** a near-black band.
   - Wordmark, "© 2026 TiffinMate", then columns: Company (About, Careers-style links that point to our real pages or are omitted), Contact (Help & support, Partner with us), Areas we serve, Legal.
   - Grey links, 16px. Only links that resolve; no dead links.

### Kitchen card (Swiggy restaurant card shape)
- **Image:** 273×182 at desktop (aspect 3:2), radius 16, object-cover.
  - A bottom gradient overlay (transparent → rgba(27,30,36,.9)) with the offer text in white, 20–22px/800, uppercase, letter-spaced -0.3px, bottom-left 12px inset.
  - The offer text is ours, from the cheapest plan: e.g. "₹63/MEAL" or "FROM ₹1,899/MONTH".
- **Below, 12px inset left:**
  - Name: 18px/700, one line with ellipsis at a word boundary.
  - Rating row: a 20px green circular star badge, then "4.3 • Lunch & dinner" at 16px/600.
  - Cuisines: grey, one line ellipsis.
  - Area: grey.
- **No border, no background box.** Hover/press scale(.95).
- **Compare** (our feature): a small checkbox chip in the image's top-right corner, white pill with a 12px label; it must not overlap the next card.
- **"New":** under 3 reviews, show "New" in place of the rating number.

## Kitchen page (Swiggy restaurant page structure), 800px centered column
1. Breadcrumb in 10–12px grey: "Home / Kamla Nagar / Amma's Kitchen".
2. Name: 28px/800.
3. **Info card:**
   - Rounded 20px, with a subtle bottom gradient frame (a light grey gradient behind a white inner card, like Swiggy's).
   - Row 1: green star badge, "4.3 (24 ratings)", " • ", "₹1,899/month onwards".
   - Row 2: cuisines as accent-colour underlined links.
   - Row 3: a small vertical dot-line timeline: "Kitchen  Kamla Nagar" / "Delivery  12:30–1:30 · 7:30–8:30".
4. **"Why students like it"** (our version of "Deals for you"): a horizontal row of offer cards, 328×76, bordered, radius 20.
   - Left: a 48px icon circle. Right: a bold line and a grey line.
   - Content: "Skip any day — your month extends", "Pause anytime", "Pay once by UPI".
5. **Centered "— MENU —"** label (letter-spaced, grey, 13px), then a full-width search-style bar "Search in this kitchen's menu" (grey fill, radius 12, 48px; filters the plan/menu rows).
6. **Plans as "Recommended" items**, i.e. menu-item rows. Each row:
   - **Left:** veg/non-veg mark (our square-dot icon); an optional "Most popular" tag in marigold small caps; plan name 18px/700; price "₹3,599/month" 16px/600; "★ 4.6 (12)" green 13px; description in grey, 2-line clamp.
   - **Right:** a 156×144 image, radius 12, with a white "SUBSCRIBE" button overlapping its bottom edge, centered. The button is 120×38, radius 8, green 18px/800 text, shadow. When selected it becomes a green filled "ADDED ✓" state.
   - Divider between rows, 24px vertical padding.
7. **Weekly menu** as collapsible category accordions, one per day ("Monday (2)"): bold 18px header with a chevron and 16px grey divider bars between categories. Inside: "Lunch — Lemon rice, sambar" rows. Today is open by default and tagged "Today".
8. **Reviews section:** cards in a horizontal scroll row, each ~360×190, bordered, radius 24: name, stars, date, text clamp.
9. **Sticky bottom bar** after a plan is chosen: full width up to 800px, green, 48px.
   - Left: "Lunch + dinner · ₹3,599/month". Right: "Continue" with an arrow.
   - It slides up 200ms. This is the "View Cart" equivalent.

## Checkout (Swiggy cart page structure)
- **Page background:** light grey (#E9ECEE-like).
- **Left column (~2/3):** a vertical stack of white cards connected by a dashed vertical timeline on the far left with 40px icon squares (user, map-pin, calendar, wallet):
  1. Account: shows the logged-in name and phone, with a check mark.
  2. Delivery address: an address textarea in an "Add new address" style box, with saved hostel addresses as selectable bordered cards (radius 4, "Deliver here" green button).
  3. Start date and notes.
  4. Payment: "Proceed to pay".
- **Right column (~1/3), sticky:** a white cart summary card.
  - Kitchen thumbnail 50px plus its name and area.
  - Plan line with the price.
  - "Any notes for the kitchen?" grey textarea with a quote icon.
  - "Bill Details" with grey rows: Plan price, Delivery (Free), Platform fee (₹0), Taxes (incl.), then a 2px dark divider and "TO PAY ₹3,599" 16px/800.
  - A green full-width "Pay ₹3,599" CTA.

## /pay (payment page)
A payment-sheet look: plain white, amount large at the top, a list of methods (UPI QR, UPI ID, Card) as rows with radio indicators. Keep the TEST MODE simulator clearly labelled.

## Dashboards (student, vendor, admin)
Not Swiggy consumer pages; use the clean premium product style:
- white sidebar with lucide icons
- dense KPI strip
- 40px table rows
- ⋯ row menus
- mobile bottom tab bar

The same tokens and green action colour apply.
