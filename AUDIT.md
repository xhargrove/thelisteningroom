# The Listening Xperience — codebase audit

Date: 2026-12-31  
Scope: public site, admin, data, integrations. No redesign and no new product features.

## Architecture

Next.js 15 App Router app in `thelisteningroom/`, React 19, Tailwind 3, TypeScript.

Public routes: `/`, `/videos`, `/photos`, `/events`, `/submit-mix`, `/join`, `/merch`, `/merch/[slug]`, `/merch/cart`, `/merch/success`.

Admin routes are behind middleware on `/admin` and `/admin/:path*`. Unauthenticated users are sent to `/admin/login`. Admin identity is `app_metadata.role === "admin"` or an email match against `NEXT_PUBLIC_ADMIN_EMAIL`. Direct URL access remains available after this audit; only the public header link was removed.

Data access:

- Public pages use the Supabase anon server client.
- Admin reads and writes use the service-role client after an admin check.
- Mutations are server actions in `src/app/actions/`.

Homepage uses ISR (`revalidate = 60`). Catalog pages are force-dynamic.

## Database

Supabase project `qlwtyyiuvfsuepymjhwm`.

| Table | Role |
|---|---|
| `emails` | Mailing list / QR signup |
| `dj_mixes` | Public mix submissions |
| `embedded_mixes` | Homepage mix embeds |
| `videos` | Published video catalog |
| `photos` | Gallery posts and album links |
| `events` | Upcoming and past events |
| `products`, `product_variants`, `orders` | TLX Store |
| `page_views` | First-party analytics |

Storage buckets: `video-uploads`, `event-flyers`, `photo-posts`, `merch-images`.

This audit did **not** delete or rewrite historical rows. Duplicate event records, the stored Jaycee mix URL, the stored `Admin` DJ label, the stored `Smith's Old Bar` spelling, and the photo URL with ` (optional)` remain in the database. Public pages now correct those values at display time.

## Integrations

- Supabase Auth, Postgres, Storage
- Stripe Checkout + webhook for merch (`checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`)
- Optional Mux uploads when `MUX_TOKEN_ID` / `MUX_TOKEN_SECRET` are set
- Mixcloud / SoundCloud / YouTube embeds
- First-party page-view beacon (`/api/page-view`)

## Dependencies

Runtime: `next`, `react`, `react-dom`, `@supabase/ssr`, `@supabase/supabase-js`, `stripe`, `tus-js-client`, `pdfkit`, `qrcode`.

There is no `test` script and no unit/e2e test files. Existing checks are `npm run lint` and `npm run build`.

## Admin functionality

`/admin` is a feature hub. Category pages:

- `/admin/emails`
- `/admin/mixes`, `/admin/mixes/homepage`
- `/admin/videos`, `/admin/videos/new`
- `/admin/photos`, `/admin/photos/new`
- `/admin/events`, `/admin/events/new`
- `/admin/merch`, `/admin/merch/new`, `/admin/merch/orders`
- `/admin/qr`
- `/admin/analyst`

CSV/PDF exports live under `/admin/export/*`. Admin pages stay `noindex`. Login, session checks, and role gates are unchanged.

## Findings and corrections

### Public Admin link

The header listed **Admin** for every visitor. That link is removed from desktop and mobile nav. `/admin` still works by direct URL and still requires login.

### LIVE / Now playing

The homepage showed a static **LIVE / Now playing** badge with no stream, player, or event state behind it. The badge is removed. There is no live-status source in the current app, so the indicator is not shown unless a real live signal is added later.

### RSVP buttons

Upcoming event **DJ Aktive** stored this RSVP URL:

`https://www.instagram.com/reel/DhWQ4MzBrhR/`

That reel is an announcement. The flyer says free admission. The public buttons **RSVP** and **Get tickets / RSVP** no longer open Instagram, TikTok, Facebook, YouTube, X/Twitter, or Threads. Ticket hosts such as OpenDate still work. The anniversary event’s OpenDate link is unchanged.

### DJ attribution and mix link

Homepage mix **DJ Jaycee Gives A Vinyl Master Class at TLX** was stored with `dj_name = Admin` and a Mixcloud **profile** URL, not the show. Public display now credits **DJ Jaycee** and opens:

`https://www.mixcloud.com/TheListeningRoomATL/dj-jaycee-gives-a-master-class-at-the-listening-room/`

### Broken photo link

**TLX 1 Year Anniversary** stored a Google Photos URL ending in `%20(optional)`, which breaks the share link. Public gallery links strip that suffix. Admin save now strips the same paste artifact.

### Duplicate events

Public `/events` listed repeated seed nights:

- 2026-06-09 **The Listening Room** twice
- 2026-06-02 **The Listening Room** four times
- 2026-05-26 **OPEN** and **The Listening Room · OPEN**

Public listings now keep one card per Atlanta date, venue, and title. Generic open-night titles on the same night collapse together. After that collapse, `/events` shows one **The Listening Room** card for June 9, one for June 2, and one May 26 open-night card. All original rows remain in `events` and still appear in admin.

### Venue naming

Public pages now spell the venue **Smith's Olde Bar**, matching the venue’s own name, Mixcloud copy, and the DJ Aktive flyer. Stored values such as `Smith's Old Bar` are unchanged.

## Accessibility, responsiveness, performance

Identified, not redesigned:

- No skip-to-content link.
- Muted `zinc-500` text on the dark background is low contrast in several captions.
- Mobile menu icons are decorative SVGs without `aria-hidden`; the button does expose a screen-reader “Menu” label.
- Admin tables use large `min-w-*` values and rely on horizontal scroll on small screens.
- Header navigation collapses below `md`; that pattern is intact.
- Homepage can load six Mixcloud players and six YouTube players. Lazy embed components already exist, but the page is still media-heavy.
- Catalog pages are force-dynamic, so they skip static caching.
- Event flyers and some gallery images use raw `<img>` rather than `next/image`.
- `FeaturedMixesSection` is unused; the homepage inlines a similar query.
- Canonical metadata still defaults to `https://thelisteningroomatl.com` while the public brand domain is `thelisteningxperience.com`. Both hosts currently serve the site.

## Unresolved issues

1. Database rows still contain the original duplicates, `Admin` DJ label, profile Mixcloud URL, `Smith's Old Bar` spelling, Instagram RSVP URL, and `%20(optional)` photo URL. Admin screens show those stored values until someone edits them.
2. 2026-05-05 still has three past listings (**DIAMOND D**, **DJ NATUREL**, **DJ RAHDU**) at different times. The photo post for that night names all three DJs. They were left as separate historical records because they are not identical duplicates.
3. 2026-05-19 still has **DJ Montay** at Smith's Olde Bar and a separate **OPEN** listing at The Listening Room. Those titles differ, so they were not collapsed.
4. Older seed events still use venue **The Listening Room · Atlanta, GA**. That may be the series name rather than a street address. It was not rewritten without per-night confirmation.
5. TikTok is linked as `@listeningroomatl`. `@thelisteningxperience` also resolves. Official handle was not changed without confirmation.
6. Video titles still use the historical name **The Listening Room**. That is preserved as archive copy.
7. There is no automated test suite.
8. DJ Aktive currently has no public ticket/RSVP URL after the Instagram link was suppressed. The event is advertised as free admission.
9. Production database writes were not applied in this pass, so stored data still needs an admin edit if the source records themselves should match the public corrections.

## Checks

- No automated test suite exists (`package.json` has no `test` script).
- `npm run lint` initially scanned `.next` and `next-env.d.ts`. ESLint now ignores those generated files. After that, lint passed.
- `npm run build` succeeded on Next.js 15.5.15.
- Local public pages were rechecked on port 3000 after the code changes.
