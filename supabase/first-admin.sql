-- First admin for Prudence Connect Club. Run in the Supabase SQL editor AFTER:
--   1. supabase/setup-all.sql has been run, and
--   2. the owner has signed up on the website (Request access) and confirmed the email.
-- Change the address below if the first admin uses a different email.

do $$
declare
  admin_email constant text := 'itrprathamchauhan@gmail.com';
  admin_id uuid;
begin
  select id into admin_id from auth.users where lower(email) = lower(admin_email);
  if admin_id is null then
    raise exception 'No account for % yet. Sign up on the website first, then re-run.', admin_email;
  end if;
  update public.profiles
    set status = 'approved', rank_title = 'President'
    where id = admin_id;
  insert into public.user_roles (user_id, role) values (admin_id, 'admin')
    on conflict (user_id) do update set role = 'admin';
  raise notice 'Admin set for %', admin_email;
end $$;
