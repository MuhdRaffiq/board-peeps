# Handoff: Board Peeps Booking Site

## Overview
Board Peeps is a booking website for a two-day board game event (Fri 17 – Sat 18 July, Eco Ardence, Malaysia). Players browse 2-hour session slots across 4 tables, add seats to a cart with a live RM total, and submit a booking that the organizer confirms manually over WhatsApp (011-1180 8838 / wa.me/601111808838). There is also a ~80-game browsable library and an admin side for confirming bookings and managing the library.

## About the Design Files
The files in this bundle are **design references created in HTML** — a clickable prototype showing intended look and behavior, **not production code to copy directly**. Your task is to recreate these designs in your target codebase's existing environment (React, Next.js, Vue, etc.) using its established patterns and libraries — or, if no codebase exists yet, choose an appropriate framework and implement the designs there. A booking site like this needs a real backend (slots, seat counts, bookings, auth) — the prototype fakes all of that with seeded in-memory data (`bp-data.js`).

## Fidelity
**High-fidelity.** Colors, typography, spacing, radii, and microcopy are final. Recreate pixel-perfectly.

- `Board Peeps Prototype.html` — the full clickable prototype (all screens; open in a browser and click through)
- `Board Peeps Prototype (standalone).html` — same, single self-contained offline file
- `bp-data.js` — all seed data: sessions, tables, heavy-table schedule, seat counts, game library, bookings
- `assets/Board-Peeps-A.png` — the official logo. Use as-is; never redraw or substitute.

## Business Rules (source of truth)
- Two days: `d17` = Fri 17 July, `d18` = Sat 18 July.
- 6 sessions per day, 2h each: 10–12, 12–2, 2–4, 4–6, 6–8, 8–10.
- Tables 1–3: general sessions, **RM 20/person**, max 6 seats, shared table (anyone books 1+ seats until full). GMs: T1 Aidiel, T2 Raffiq, T3 Aidiel.
- Table 4: **HEAVY** table, **RM 40/person**, GM Raffiq, dedicated titles spanning multiple sessions (long games). Prototype schedule (placeholder — confirm with organizer):
  - Fri: Hegemony 10:00→14:00 (max 4) · Eclipse: Second Dawn 14:00→20:00 (max 6) · Lost Ruins of Arnak 20:00→22:00 (max 4)
  - Sat: Nemesis: Retaliation 10:00→16:00 (max 5) · Arnak 16:00→18:00 (max 4) · Hegemony 18:00→22:00 (max 4)
- No online payment. Booking = Pending until organizer confirms via WhatsApp.
- Library: ~80 games. The 4 heavy titles are real; the rest are placeholders ("Library Game 01"…) awaiting the real import.

## Screens / Views

### 1. Home / slot browser (`home`)
- Sticky white header (border-bottom 1.5px #E4EBEF): logo 52px + wordmark ("Board" blue / "Peeps" orange, Baloo 2 700 19px), right-side pill nav (Book seats / Game Library; active pill = blue bg, white text).
- Hero: centered logo 130px, headline Baloo 2 700 30px "Two days. Four tables. / **Book your seat.**" (second line blue), subline Nunito 600 14px #6B7A85.
- Day switcher: pill pair in #EAF6FC track (radius 999, padding 5px, max-width 440px); active = #0887C6 bg, white text, `box-shadow: 0 2px 0 #0668A0`.
- Per session: header row (die SVG icon 16px, time label Baloo 2 600 18px, "Session N" 700 12px #6B7A85), then slot-card grid — **2 columns mobile, 4 columns ≥900px**, gap 10px.
- **Slot card** (radius 16, padding 12, min-height 104px, 2px border):
  - *Available*: white bg, border #E4EBEF, shadow `0 2px 8px rgba(8,135,198,.06)`. Row: table name 800 14px + GM badge (outline pill, blue text, border #BFE0F2). Price "RM 20" 800 14px orange + "/ person" 600 11px grey. Seats line 700 12px #6B7A85 + "+ Add" outline pill. Whole card clickable → adds 1 seat. Hover: border turns blue.
  - *Low seats*: same, seats line becomes "Only N left!" 800 orange #F79C04.
  - *Selected*: border #0887C6, bg #EAF6FC, shadow `0 3px 10px rgba(8,135,198,.18)`. Shows **headcount stepper**: − (36px, white bg, blue border) · qty 800 17px · + (36px blue bg, white, `0 2px 0 #0668A0`; disabled tint #9CD1EC at max). Below: "✓ In cart · RM X" 800 12px blue. Stepper clamps 1…seats-left; − at 1 removes from cart.
  - *Fully booked*: bg #F2F4F5, border #E2E6E9, all text #9AA5AD, label "Fully booked — sorry!", not clickable.
  - *Heavy variant*: bg #FEF6E8, border #F79C04, solid orange HEAVY badge (white text, letter-spacing .07em), game title Baloo 2 700 16px, window line "10:00 → 14:00 · spans 2 sessions" 700 10.5px #B07206, price RM 40, seats "Max 4 · N left".
  - *Heavy continuation* (sessions covered by a running long game): dashed border #F3D9A8, bg #FFFBF2, outline HEAVY badge, "«Title» in progress / until HH:MM — book it at HH:MM".
- **Cart**: desktop = sticky right sidebar 300px (white card, radius 20, border #E4EBEF); mobile = fixed bottom bar (total + "N slots · N peeps · tap for details" + CTA) expanding to a bottom sheet (radius 22 22 0 0, drag handle) with line items. Line item: label 800 13px, detail "N peeps × RM 20 · GM x" 600 11.5px grey, ✕ remove chip; second row = **headcount stepper** (− white/blue-border · "N peeps" 800 · + solid blue; 32px desktop & checkout recap, 28px mobile sheet, radius 10–11) + subtotal right-aligned. Same stepper rules as slot cards (clamps 1…seats-left; − at 1 removes). Total row: "Total" 900 15px, amount Baloo 2 700 ~23px **orange**. CTA "Grab your seats →" blue pill, `0 4px 0 #0668A0`. Footnote: "Nothing to pay online — you'll confirm over WhatsApp."

### 2. Checkout (`checkout`)
Max-width 560px. Back link, title "Almost there!" (Baloo 2 700 27px), copy: booking stays **pending** until confirmed over WhatsApp. Recap card (line items + total). Form card: Your name, WhatsApp number (tel input, helper text), optional "Note for the GMs" textarea, then optional **photo-consent checkbox** — tappable #F4F8FA card (radius 14): 24px checkbox (radius 8; unchecked white + #C6D2DA border, checked solid blue + white check), "📸 Snap away!" 800 13px + "I'm okay with photos of my table being shared on Board Peeps social media. (Optional…)" 600 12px grey. Recap line items include the headcount stepper. Opening checkout with an empty cart redirects home. Inputs: 2px #E4EBEF border, radius 14, padding 13/14, 700 15px; invalid fields get orange border + inline warning banner (#FEF3DF bg, #B07206 text): "We need your name and WhatsApp number to hold the seats!" Submit "Reserve my seats" → creates ref `BP-1xxx` and navigates to confirmation.

### 3. Confirmation (`confirm`)
Centered, max-width 560px. Logo 180px with pop-in animation (scale .6→1.06→1, .5s). "Seats reserved, {name}!" Baloo 2 700 29px (name in blue). Ref chip (blue on #EAF6FC pill). Summary card + total. Orange notice card: "Your booking is reserved but **NOT final** — send us the WhatsApp message to lock it in. 🐱". Below: white "Good to know 👇" card (900 13.5px heading) with 2 numbered notes 600 13px #3D4A53 — 1. once confirmed, **{name}** (the person booking) is responsible for their group's seats; 2. arrive 10 minutes early so the GM can start the teach on time. WhatsApp-green CTA (#25D366, shadow `0 4px 0 #1AA851`, white WA glyph) "Confirm via WhatsApp" → `https://wa.me/601111808838?text=<urlencoded booking message>` (message: ref, name, per-slot lines with pax + RM, total, "📸 Photos for socials: OK!" if consent checked). "← Book more slots" resets cart.

### 4. Game library (`library`) + game detail
- Title "The Library" + count. Filter bar (wrapping flex, gap 8): search input (pill), complexity chips All/Casual/Medium/Heavy, divider, owner chips All/Aidiel/Raffiq, type `<select>` (All types/Strategy/Party/Co-op/Cards/Family/Dexterity). Active chip = solid blue; inactive = white with #E4EBEF border.
- Card grid: 2 cols mobile, `repeat(auto-fill,minmax(190px,1fr))` desktop, gap 12.
- **Game card** (radius 18, hover blue border + glow): 4:3 cover **placeholder** — flat brand color bg with 5-pip die SVG + title. Rotation: Heavy games = orange bg / white die / blue pips; others alternate solid blue (white die, orange pips) and #EAF6FC (blue die, orange pips). Below: title 800 14px; badge row — complexity (Casual = blue outline, Medium = solid blue, Heavy = solid orange; uppercase 9.5px), type chip (grey outline), owner chip (blue outline); footer "👥 2–4" + "★ 8.5" orange (or "not rated yet" grey).
- **Detail view**: modal on desktop (radius 22, max-width 520px, dimmed backdrop `rgba(20,40,52,.55)`), full-height bottom sheet on mobile. 16:9 cover placeholder + "Photo coming soon", ✕ button, title Baloo 2 24px, badges + "Owner · X" + players, review block (#EAF6FC card): "Organizer's take" + "★ n / 10" + review text; or grey "No review yet — ask us about it at the table!". CTA "Book a table to play it →" → home.

### 5. Admin login (`adminLogin`)
Reached via "Organizer login" in footer. Centered card, max-width 380px: logo 120px, "The GM's Den" (Baloo 2 700 24px), "Organizers only — players, go grab a seat!", password field, blue "Let me in". Prototype accepts any password.

### 6. Admin dashboard (`admin`)
Header: "The GM's Den" + "N bookings waiting for your thumbs-up". Segmented pill tabs: **Slots / Bookings / Games**.
- **Slots view**: day switcher; mirrors public grid (1 col mobile / 4 cols desktop). Each cell: table + GM, fill count "booked/max" (orange when full, blue when partial, grey when 0), heavy cells show title + window, then booker name lines ("Sarah K ×4"; entries with "(pending)" in #B07206 orange), or "No bookings yet".
- **Bookings view**: status filter chips (All/Pending/Confirmed/Rejected). Booking card: name 900 15px, ref + phone grey, **status chip** — PENDING orange (#B07206 on #FEF3DF), CONFIRMED green (#0B7A4B on #E2F6EC), REJECTED grey (#6B7A85 on #F2F4F5); slot lines with pax; italic note; total RM orange; Pending rows get Reject (outline) / Confirm ✓ (blue) buttons.
- **Over-capacity warning**: bookings flagged `warn` show a "⚠ would exceed capacity" tag; clicking Confirm opens an orange banner (border #F79C04, bg #FEF3DF): "⚠ Hold up — this would overfill the table" + explanation ("…the table only has 1 seat left (3/4 filled). Confirming makes it 5/4.") + **Confirm anyway** (orange) / **Never mind** (outline).
- **Games view (game manager)**: "+ Add a game" button; list rows: 40px cover thumb, title, meta line (complexity · type · owner · players · rating), orange flag chips **"no image"** / **"no review"**, Edit button. Add/edit modal form: Title, Owner (select Aidiel/Raffiq), Max players, Complexity (3-segment pill; Heavy segment goes orange when selected), Type select, Description, Your review, Rating slider 1–10 step .5 (orange accent, live "★ n / 10"), dashed image-upload dropzone, "Save game".

### Footer (all screens)
Logo 36px, "Board Peeps · 17–18 July" (two-tone), "Eco Ardence · WhatsApp 011-1180 8838", right: "Organizer login" quiet link.

## Interactions & Behavior
- SPA-style navigation with scroll-to-top on screen change; cart persists across screens.
- Slot tap → qty 1; stepper ± (on slot cards AND cart line items everywhere); qty 0 removes; qty clamped to seats remaining.
- Mobile cart bar appears only when cart non-empty; toggles open/closed.
- Checkout validation: name + phone required (trimmed).
- Entrance animations: `rise` (translateY 24px→0 + fade, .35–.4s ease) on screens; `pop` on confirmation logo. Hover: nav/links turn orange; cards get blue border.
- Responsive breakpoint: **900px** (matchMedia) switches grid columns, cart placement, and modal-vs-bottom-sheet.
- Admin Confirm/Reject mutate booking status locally; capacity-warning flow described above.

## State Management
- `screen` (home/checkout/confirm/library/adminLogin/admin), `day` (d17/d18)
- `cart: {slotId: qty}`; derived line items, per-slot subtotal, grand total, peep count
- Checkout form fields + photo-consent boolean + error; confirmation snapshot (ref, name, items, total, wa link)
- Library: search, complexity/owner/type filters, open game id
- Admin: tab, status filter, bookings list (mutable), warnRef for capacity banner, game-form fields
- Production needs: real slot inventory w/ concurrent seat holds, booking persistence, admin auth, WhatsApp deep links as built.

## Design Tokens
- **Colors**: primary blue #0887C6 (dark edge #0668A0, hover #0A97DC); accent orange #F79C04 (dark #C67D03, text-on-cream #B07206); text #1A1A1A; secondary text #6B7A85; disabled #9AA5AD; page bg #F4F8FA; card border #E4EBEF; blue tint #EAF6FC; blue outline #BFE0F2; cream #FEF6E8 / #FEF3DF / #FFFBF2; cream border #F3D9A8; grey bg #F2F4F5; WhatsApp #25D366 / #1AA851; confirmed green #0B7A4B on #E2F6EC.
- **Type**: Baloo 2 (500–800) for display/headings/big totals; Nunito (400–900) everything else. Scale: 30/27/24 display, 17–19 section, 13–15 body/buttons, 10–12 meta/badges.
- **Radii**: cards 16–20, modals/sheets 22, inputs 13–14, stepper buttons 12, pills/chips/buttons 999.
- **Buttons**: pill, weight 800–900, hard drop shadow `0 2–4px 0 <darker shade>` (no blur) — signature playful style.
- **Shadows**: resting `0 2px 8px rgba(8,135,198,.06)`; selected `0 3px 10px rgba(8,135,198,.18)`; sheets `0 -8px 24px rgba(26,26,26,.12)`.
- **Spacing**: 16px page gutters; 10–12px grid gaps; content max-width 1200px (560px for checkout/confirmation).

## Assets
- `assets/Board-Peeps-A.png` — official hand-drawn cat logo (user-supplied). **Use as-is.**
- Die-motif SVGs (session icons, game-cover placeholders, thumbnail) — inline SVG, recreate freely.
- Google Fonts: Baloo 2, Nunito.

## Files
- `Board Peeps Prototype.html` — main prototype (needs `support.js` + `bp-data.js` + `assets/` alongside; open via a local server or use the standalone file)
- `Board Peeps Prototype (standalone).html` — zero-dependency reference, open anywhere
- `bp-data.js` — seed data
- `assets/Board-Peeps-A.png` — logo
