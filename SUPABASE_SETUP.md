# Supabase setup

This is a checklist for the owner. The owner reports that the Lovable Cloud database is connected and the portal tables were created there; that connection has not been verified from this local checkout. Do not use the development demo for real member data.

## 1. Create the project

Create a Supabase project and enable email sign-in in **Authentication → Providers → Email**. Confirmation emails are fine: the portal's request-access flow returns "check your email" when a session is not created immediately.

## 2. Migrations — pick ONE database path

Both paths create the same schema: roles live in `public.user_roles`, not in `profiles`.

**A. Connected Lovable Cloud (current setup).** The owner reports that `drizzle/migrations/0000_connect_secure_club_portal.sql` was applied to that database. Do not re-run it on the live database, and do not also run the `supabase/migrations/` files there — the tables already exist.

**B. A separate/plain Supabase project.** Run these in order in **SQL Editor → New query**:

1. `supabase/migrations/20261128000000_portal.sql` — tables, row level security, the `public_board` view, RPCs, the message rate limit, and the trigger that creates a `pending` member profile for every new auth user.
2. `supabase/migrations/20261128010000_message_rate_limit.sql` — optional idempotent re-application of the 3-messages-per-5-minutes limit.

The first file ends with a commented-out first-admin statement; do **not** run that yet.

## 3. Set the public keys

Copy `.env.example` to `.env` and fill in:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

Both values come from **Project Settings → API** and are public by design. Row level security, not secrecy, protects the data. **Never** put a service-role key in this repo or in `VITE_*` variables. Restart `npm run dev` after changing `.env`.

If a portal says "Portal not connected", these two variables are missing or the dev server was not restarted.

## 4. Create the first admin

1. Sign up through the site's **Request access** form with `itrprathamchauhan@gmail.com`. This creates an `auth.users` row and, via the trigger, a `profiles` row with `status = pending` and a `user_roles` row with `role = member`.
2. In the SQL editor, run this (already filled in for the club's first admin):

```sql
update public.profiles
set status = 'approved', rank_title = 'President'
where id = (select id from auth.users where email = 'itrprathamchauhan@gmail.com');

insert into public.user_roles (user_id, role)
values ((select id from auth.users where email = 'itrprathamchauhan@gmail.com'), 'admin')
on conflict (user_id) do update set role = 'admin';
```

3. Sign in again and open `/portal/admin`. Approve real sign-ups from **Sign-up approvals**; set roles, ranks and the public-board opt-in from **People and ranks**.

The SQL migration itself does not know your email, which is why this manual step exists. Never commit the account password; change it after the first sign-in.

**Second root account:** `dw22prudence2010@gmail.com` is also configured as an admin. Easiest path: after both addresses have signed up and confirmed their email, run `supabase/first-admin.sql` once; it promotes both and skips any address that has not signed up yet. Turn on two-step verification for this Google account and keep its password out of the repo and chats.

## 5. Verify row level security with a non-admin account

Create a second account through the site and sign in as it. Confirm all of the following:

- The member portal opens, but `/portal/director` and `/portal/admin` redirect away.
- **Profiles**, **announcements** and the member's own **attendance** load. Rows belonging to other members do not.
- Posting an announcement, assigning a duty or changing someone's role fails.
- Sending four messages to the directors' inbox in under five minutes fails on the fourth with the rate-limit message.
- The admin portal can approve the account and change its rank; the account cannot change itself back.
- After an admin ticks **Public board** for that account, `/board` shows only the name and rank. No grade, email or profile photo is exposed.

## 6. Before collecting real names

Members are mostly minors. Get school/advisor sign-off and handle parental consent under India's DPDP Act 2023 before storing real student names or grades. Keep the public board to name + rank only, and only for people an admin explicitly opted in.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| "Portal not connected" | Missing or wrong `VITE_SUPABASE_*` values; restart the dev server. |
| "Profile not found" after sign-in | The `handle_new_user` trigger did not run; check that migration 1 was applied to the same project. |
| "Awaiting approval" | The account has not been approved in `/portal/admin`. |
| "Request declined" | An admin set the account to `rejected`. |
| Message rejected after several sends | The rate-limit migration is working; wait five minutes. |
