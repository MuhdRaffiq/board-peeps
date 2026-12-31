# Board Peeps

A small shop for heavy board games, with our own reviews, a "Request to buy" flow over
WhatsApp and a guided 3D turn of one game. The site started as the seat booking site for
the July 2026 event; booking still works and now lives at `/events`.

## Shop

- **No stock of our own, no online payment.** A visitor requests a game, it is saved as a
  `ShopRequest`, and WhatsApp opens with the reference. We confirm stock and price before
  anyone pays. Requests for out of stock games are saved as "Waiting for stock".
- **`Product` is separate from `Game`.** `Game` is the event library (what we own);
  `Product` is what we review and can order in. Supplier, cost and selling price live on
  `ShopRequest` and are only shown in the admin.
- **Admin:** `/admin/requests` for requests and visit counts, `/admin/shop` for games,
  prices, stock and reviews.
- **3D turn (`/play`)**: private until `PREVIEW_PUBLIC="true"`. Before that, only a
  logged-in organizer sees it. Don't switch it on until the publisher has agreed in
  writing. Rules are in `lib/preview/fishing.ts`, the drawing in `components/play/`. All
  names, art and wording there are ours; keep published game content out of it. Every
  printed surface is drawn in `components/play/art.ts`, where the publisher's pictures can
  replace ours by name once they agree.
- `npm run db:seed-shop` adds missing shop games and never overwrites admin edits.
- `npm test` checks the 3D turn's rules.

### Putting the shop live

The new tables must exist **before** the new code is deployed, or the home page will fail.
From your machine, on this branch, with `DATABASE_URL` pointing at the live database:

1. `npx prisma db push` adds three tables (`Product`, `ShopRequest`, `SiteEvent`). It
   changes nothing that exists; if it ever warns about data loss, stop.
2. `npm run db:seed-shop` adds the first 15 games.
3. Merge and deploy.
4. In Vercel, connect a public Blob store so photo uploads from the admin work.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** (theme tokens in `app/globals.css`, ported from the design
  handoff's design tokens)
- **Postgres via Prisma** (hosted on [Neon](https://neon.tech), free tier) — used
  for both local dev and production so there's one database to keep in sync. The
  schema started on SQLite during early development and moved over with no
  application code changes, just the `datasource` block in `prisma/schema.prisma` —
  worth knowing if you ever need to swap providers again.
- **Auth**: a single admin account from env vars (email + bcrypt password hash),
  session via an httpOnly signed cookie (HMAC over Web Crypto, not a JWT — see
  `lib/auth.ts`). No accounts for guests; they just supply name + phone at checkout.

## Getting started

```bash
npm install
npx prisma db push       # syncs the schema to your Postgres database
npm run db:seed          # seeds slots, games, and matches game-images/ to covers
npm run dev
```

Visit `http://localhost:3000`. Admin login is at `/admin/login`.

### Env vars

Copy `.env.example` to `.env` and fill in:

| Var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string, e.g. from Neon: `postgresql://user:pass@host/db?sslmode=require` |
| `ADMIN_EMAIL` | The one admin account's email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password — generate with `npm run hash-password -- "your-password"` |
| `SESSION_SECRET` | Random string used to sign the admin session cookie |
| `PREVIEW_PUBLIC` | Set to `true` to show the 3D turn to everyone. Leave unset until the publisher agrees |
| `BLOB_STORE_ID` / `BLOB_READ_WRITE_TOKEN` | Set by Vercel when a Blob store is connected; used for uploaded photos |
| `MY_WHATSAPP_NUMBER` | International format, no `+`, no spaces (e.g. `60123456789`) — the organizer's WhatsApp, used to build the `wa.me` confirmation link |

**Important gotcha:** bcrypt hashes are full of `$` characters (e.g.
`$2b$10$...`), and Next.js expands `$VAR`-style references inside **`.env` file**
values. Left unescaped, the hash gets silently truncated and login will fail with
"Wrong email or password" even with the right credentials. Escape every `$` as
`\$` when the hash lives in a `.env` file (local dev). This does **not** apply to
env vars pasted into Vercel's dashboard — those go straight into `process.env`
with no `.env`-file parsing, so paste the raw hash there unescaped.

### Re-seeding

`npm run db:seed` is idempotent — slots are upserted by `(day, table, session)`,
games by `(title, owner)`, and already-imported images are skipped by filename. If
you rename a file in `game-images/`, just re-run the seed and it'll pick up the new
match.

## Project structure

- `prisma/schema.prisma` — data model (`Slot`, `Booking`, `BookingItem`, `Game`)
- `prisma/seed-data.ts` — the hardcoded slot schedule and 78-game library (source of
  truth per the event spec — not meant to be edited casually)
- `prisma/image-match.ts` + `prisma/seed.ts` — the bulk game-image importer. Matches
  `game-images/*` to library titles (exact match, then token-subset match for
  abbreviated filenames like `hr.webp` → "HR The Toxic Workplace", then a small
  edit-distance fallback for typos), resizes to ~800px wide via `sharp`, and prints
  a matched/unmatched report after every seed run.
- `app/(public)/` — guest-facing pages (home, shop, reviews, 3D turn, events, checkout,
  booking confirmation, game library)
- `app/admin/` — "The GM's Den": slots overview, bookings (confirm/reject with a
  capacity guard), game library CRUD. Protected by `proxy.ts` (Next's middleware
  convention, renamed in this Next version) checking the session cookie.
- `app/api/` — booking creation, admin login/logout, booking confirm/reject, game
  CRUD + image upload
- `lib/` — Prisma client, auth, slot/pricing helpers, cart context (client-side,
  persisted to `localStorage`), payment provider seam

## Payment: WhatsApp-first, gateway seam left open

This event runs on ~48 slots across two days — a payment gateway (Stripe,
ToyyibPay, Billplz) would add per-transaction fees, merchant KYC, and refund
handling for very little benefit at this scale. The organizer's actual flow —
manual confirm locks the slot, payment happens informally — is already a
human-in-the-loop model that WhatsApp fits naturally.

That said, the booking code never talks to WhatsApp directly. It talks to a
`PaymentProvider` interface (`lib/payment/provider.ts`), currently implemented by
`WhatsAppProvider` (`lib/payment/whatsapp-provider.ts`). Swapping in a real gateway
later means writing a new provider class and changing one line in
`lib/payment/index.ts#getPaymentProvider()` — the booking/slot/admin code doesn't
change.

## Uploaded game images

Bulk-imported covers (from `game-images/` at seed time) and local admin uploads land in `public/uploads/games/`. On Vercel, where that folder is read-only,
admin uploads go to the connected Blob store instead. The upload API route
(`app/api/admin/games/upload/route.ts`) sits under `/api/admin/*`, which the
`proxy.ts` middleware rejects with 401 unless the admin session cookie is present —
so uploads are never possible from an unauthenticated request.

## Deploying (Vercel + Neon)

`npm run build && npm start` works anywhere Node runs, but the intended setup is
Vercel for hosting + Neon for Postgres — both free at this scale, and Neon avoids
the ephemeral-filesystem problem SQLite would have on Vercel's serverless runtime.

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), import the GitHub repo as a new project.
3. In the project's **Settings → Environment Variables**, add: `DATABASE_URL` (the
   Neon connection string), `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (raw, unescaped —
   see the gotcha above), `SESSION_SECRET` (generate a fresh random string, don't
   reuse the local dev one), `MY_WHATSAPP_NUMBER`.
4. Deploy. The schema and seed data only need to be pushed to the database once
   (from your machine, pointed at the same `DATABASE_URL`) — `npx prisma db push`
   then `npm run db:seed` — not on every deploy, or you'd risk disturbing real
   bookings once the event is live.
5. Re-seeding after launch: don't. The seed script upserts slots/games safely, but
   there's no reason to run it again once real bookings exist — the games/slots
   data is static for the event.
