-- Root (admin) accounts for Prudence Connect Club. Run in the Supabase SQL editor AFTER:
--   1. supabase/setup-all.sql has been run, and
--   2. each person below has signed up on the website (Request access) and confirmed the email.
-- Safe to re-run. An address that has not signed up yet is skipped with a notice (re-run after it does).

do $$
declare
  entry record;
  admin_id uuid;
begin
  for entry in
    select * from (values
      ('itrprathamchauhan@gmail.com', 'President'),
      ('dw22prudence2010@gmail.com', 'Admin')
    ) as t(email, rank_title)
  loop
    select id into admin_id from auth.users where lower(email) = lower(entry.email);
    if admin_id is null then
      raise notice 'No account for % yet. Sign up on the website first, then re-run.', entry.email;
      continue;
    end if;
    update public.profiles set status = 'approved', rank_title = entry.rank_title where id = admin_id;
    insert into public.user_roles (user_id, role) values (admin_id, 'admin')
      on conflict (user_id) do update set role = 'admin';
    raise notice 'Admin set for %', entry.email;
  end loop;
end $$;
