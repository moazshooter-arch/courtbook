# Database rules (v1.2)

Single table `public.docs(col text, id text, data jsonb)`; the live source of truth for functions is the Supabase project (`docs_guard`, `can_write`, `docs_read` policy).

## Booking (col `bookings`)
INSERT: court must exist and not be `rejected` in `approvals`; hours 8–23, dur 1|2; not past; not closed/blocked; no overlap with pending/approved; player must have `photo` in profile (`photo_required`); `playerName/playerPhone/playerPhoto` copied from profile; status forced `pending`; `payStatus` forced `unpaid`, `receipt` stripped.
UPDATE by player: only cancel, or `payStatus -> receipt_pending` with `payMethod` vodafone|instapay and own receipt **only when status is `approved`** (pay after owner approval).
UPDATE by owner: status/reason, `payStatus` paid|unpaid|receipt_pending; cannot touch receipt or method.

## Other
- `favs/{uid}`: private favorites `{uid, ids}`.
- Events: `vf` (Vodafone number) and `ip` (InstaPay) in the event doc; registrations carry `payMethod`, `price`, `receipt`; only approved count.
- Notifications: `notifs` docs created server-side by triggers; the client listens via realtime.
