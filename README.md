# ROVEX v1.4 — by Rido

Sports-court booking web app (ملاعب): static front end (no build tools) + Supabase backend. Arabic (RTL) / English, light / dark.

Live: https://courtbook-ridodevelop.ample.run (hosted on Ample as a static app).

## Project structure
- `index.html` — shell only, loads the files below in order (plain classic scripts, shared global scope).
- `css/app.css` — base styles; `css/rovex.css` — the ROVEX design layer (bold sporty: pitch green + lime, speed-stripe titles). Edit tokens at the top of `rovex.css`.
- `js/config.js` (public Supabase URL/anon key), `js/data.js` (data layer), `js/i18n.js` (AR/EN strings), `js/core.js` (helpers, state, render), `js/rovex.js` (home components), `js/brand.js` (mascot, splash, logo, themes, welcome), `js/auth.js` (signup, shell, home), `js/views.js` (courts, training, bookings, profile), `js/events-admin.js`, `js/features.js`, `js/booking.js` (wizard).
- `assets/` — ROVEX logo and icons, `manifest.webmanifest`.
- After changing a file, bump the `?v=` query in `index.html` to bust caches.

## Features
- Roles: Player, Court Owner, Private Coach; admin dashboard (admin = row in `admins` table).
- Courts: search, favorites, 1h/2h booking, blocked hours, closed days.
- Booking requires the player's name, phone and face photo (owner sees them; copied server-side from the profile).
- **Court payment happens AFTER the owner approves**: the player sends a request, the owner approves, then the player pays by Vodafone Cash / InstaPay (manual transfer + receipt) or cash at the court; the owner confirms.
- Events/tournaments: registration counts only after an InstaPay / Vodafone Cash receipt is approved (free events auto-approved).
- Courts and coaches appear immediately; admin can reject/hide, approved ones get a "موثّق ✓" badge.
- v1.2 notifications: in-app toast, tab-title counter, vibration, optional browser notifications (only while the page is open — true background push needs a service worker + Web Push server, not included).
- ⋮ menu: theme (light/dark/auto), profile, support, language, logout.

## Security model
- Only the public anon key is in the page. Never put the `service_role` key or admin passwords in the frontend.
- All rules are enforced in Postgres: RLS policies on `public.docs(col,id,data)`, `can_write()`, trigger `docs_guard` (booking validation, payStatus rules, photo required, rejected courts, receipts must live under `p:<uid>/`), `docs_notify` / `push()` for notifications.
- Payments are manual P2P transfers confirmed by the owner — there is no payment gateway and no card data.
- Known advisor notes (by design): `username_available` is callable by anon; enable "leaked password protection" in Supabase Dashboard → Auth.

## Setup
1. Create a Supabase project; apply the schema (table `docs`, policies, `docs_guard`, `can_write`, `docs_notify`; see `docs/DB.md`).
2. Put your project URL + anon key at the top of `index.html`.
3. Auth → URL Configuration: set Site URL to your hosting URL and add `<url>/**` as a redirect.
4. Deploy `index.html` as a static site.

See `docs/DB.md` for the booking payment flow and DB rules.

## v1.5 booking rules
- Court bookings open from tomorrow up to 7 days ahead (`too_soon` / `too_far` enforced in `docs_guard`).
- No payment at the court: after owner approval the player pays half or the full amount by Vodafone Cash / InstaPay (`payPlan`, `payAmount`, `payRest`, `payTotal` are computed server-side by `booking_pay_guard`). Owners see the plan, amount and remainder.
- Unpaid new bookings (`v:2`) are auto-cancelled 3 hours before start (`booking_unpaid_cancel`, cron `booking-unpaid-cancel`, every 5 min).
- A court can have up to 3 pitches (`units`); bookings carry `unit` and slots are per unit.
- Times are shown in 12-hour format; a valid booker phone is required (`phone_required`).
