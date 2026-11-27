# Content still needed

Everything below is hidden or clearly labelled until real information is added in `src/data/club.ts`.

- **Board names and photos** (`board`): the Board section appears once at least one name is added.
- **Reels and YouTube videos** (`media`): the Media section appears once at least one URL is added.
- **Instagram and YouTube links** (`socialLinks`): icons appear in the footer once filled in.
- **Registration endpoint** (`participation.endpoint`): until set, the participation form says it is a preview and sends nothing.
- **Contact details and advisor information**: needed for a Help page. None are stored yet.
- **Event times and venues**: events have dates only, so calendar entries are all-day.
- **Supabase keys** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`): needed for sign-in and the portals.

## Backend setup still owned by the club

- **Supabase project and migrations**: create the project, run both files in `supabase/migrations/`, set `.env`, and promote your own sign-up to the first admin. Steps are in `SUPABASE_SETUP.md`. Until then the portals show "Portal not connected" (or use the dev-only `?demo=1` sample data).
- **Message rate limit**: apply `20261128010000_message_rate_limit.sql` after the schema migration.
- **Row level security check**: verify with a non-admin account using the checklist in `SUPABASE_SETUP.md`.
- **Consent before real names**: members are mostly minors. Get school/advisor sign-off and handle parental consent under the DPDP Act before storing or publishing real names and grades.
