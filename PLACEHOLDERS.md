# Content still needed

Everything below is hidden or clearly labelled until real information is added in `src/data/club.ts`.

- **Board names and photos** (`board`): the Board section appears once at least one name is added.
- **Reels and YouTube videos** (`media`): the Media section appears once at least one URL is added.
- **Instagram and YouTube links** (`socialLinks`): icons appear in the footer once filled in.
- **Registration endpoint** (`participation.endpoint`): until set, the participation form says it is a preview and sends nothing.
- **Contact details and advisor information**: needed for a Help page. None are stored yet.
- **Event dates, times and venues**: events have assumed dates from Oct–Nov 2026 and dates only, so calendar entries are all-day. As of 28 Nov 2026 all listed events are in the past, so the participation page correctly says no events are open. Supply real upcoming dates/times/venues in `src/data/club.ts`.
- **Supabase keys** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`): needed for sign-in and the portals.

## Backend setup still owned by the club

- **Hosted backend**: the owner reports Lovable Cloud is connected and `drizzle/migrations/0000_connect_secure_club_portal.sql` was applied. This checkout has no `.env`, so live sign-in was not verified here. Set the keys locally and promote your own sign-up to first admin using `SUPABASE_SETUP.md`. For a separate plain-Supabase project, use `supabase/migrations/` instead — never both paths on one database.
- **Message rate limit**: already included in both schema migrations; `20261128010000_message_rate_limit.sql` is only an idempotent re-applier.
- **Row level security check**: verify with a non-admin account using the checklist in `SUPABASE_SETUP.md`.
- **Consent status**: owner approved student registration on 2026-11-28. Only name and grade are stored; no profile photos. School/advisor sign-off was reported by the owner but not independently verified here — confirm it before publishing real names or grades publicly.
