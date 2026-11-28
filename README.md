# Prudence Connect Club website

The official website of Prudence Connect Club, the Interact Club of Prudence School, Dwarka (Rotary International District 3011).

## Stack

TanStack Start (React 19), TanStack Router (file routes), Tailwind CSS 4, shadcn/ui and Radix, Vite and Nitro. Tests use Vitest. Sign-in and the three portals use `@supabase/supabase-js`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npx tsc --noEmit
npx eslint src
npm run build
```

If `npm install` skips dev dependencies, check that `NODE_ENV` is not set to `production` in your shell. The repo sits inside OneDrive, so `npm run build` can occasionally fail with `EBUSY` while writing `.output` — that is an environment issue, not a code error.

## Development demo (no Supabase needed)

Open `http://localhost:3000/?demo=1`, or set `VITE_DEMO_MODE=1` in `.env` and restart the dev server. This is **development only**: production builds replace `import.meta.env.DEV` with `false`, so the mock module is not bundled and the flag cannot enable it on a deployed site.

Sample accounts (any non-empty password works):

| Email | Portal |
| --- | --- |
| `admin@demo.local` | President / Admin |
| `director@demo.local` | Director / Secretary |
| `member@demo.local` | Member |
| `pending@demo.local` | Awaiting approval (blocked) |

Demo data is stored in `sessionStorage`; use **Reset demo data** in the portal header to restore it. A banner marks every demo page and portal. No sample data is real club data.

## Where things live

- `src/routes/`: file routes for the public site (`/`, `/about`, `/events`, `/collabs`, `/media`, `/board`, `/join`, `/help`), sign-in and the role-gated portals.
- `src/components/site/`: shared header, footer and public sections. `src/site.css` holds public styles; `src/styles.css` holds design tokens.
- `src/components/portal/`: member, director and admin panels plus the shared `PortalGate` / `PortalShell`.
- `src/lib/portal-api.ts`: the single backend boundary for every portal call. `src/lib/portal-api.demo.ts` is its dev-only mirror.
- `src/data/club.ts`: public content (events, board, media, social links, contact details, participation form endpoint). Most content changes happen here.
- `src/lib/calendar.ts`: `.ics` export and Google Calendar links for events.
- `src/lib/interact-sheet.ts`: CSV export in the Interact sheet format for director attendance marking.
- `supabase/migrations/`: aligned schema for a plain-Supabase project; the connected Lovable Cloud database uses `drizzle/migrations/0000_connect_secure_club_portal.sql` instead. Both define `profiles` + `user_roles`, row level security, the public board view and the message rate limit.

## Supabase setup

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md). The owner has connected a Lovable Cloud database; this checkout has no `.env`, so nothing was verified against it here. Pick one migration path (never both on one database), set the two public env vars, create the first admin through the SQL in the setup guide, then verify row level security with a non-admin account. Only the URL and publishable key are used here; never add a service-role key to this repo.

## Deployment

Nitro selects its deployment preset from the host (for example Vercel). Set the environment variables above in the host's dashboard. Public content still marked as a placeholder in `PLACEHOLDERS.md` stays hidden or labelled until the owner supplies approved information.
