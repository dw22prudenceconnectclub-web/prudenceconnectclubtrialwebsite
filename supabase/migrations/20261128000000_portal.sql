-- Prudence Connect Club portal schema. Roles: member < director (directors/secretaries) < admin (president/admin).
-- Roles live in public.user_roles so they can be changed without touching profile rows.
-- Every table has row level security ON; clients can never change role/status directly (only via the RPCs below).
-- This is the plain-Supabase path. On a Lovable Cloud database, use
-- drizzle/migrations/0000_connect_secure_club_portal.sql instead — do not run both.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  grade text not null default '' check (char_length(grade) <= 20),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  is_external boolean not null default true,
  rank_title text not null default 'Member' check (char_length(rank_title) <= 60),
  show_on_board boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','director','admin'))
);

-- Role helpers: only APPROVED accounts have a role. security definer avoids RLS recursion.
create function public.app_role() returns text language sql stable security definer set search_path = public as $$
  select r.role from public.user_roles r
  join public.profiles p on p.id = r.user_id
  where r.user_id = (select auth.uid()) and p.status = 'approved'
$$;
create function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() in ('director','admin'), false)
$$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() = 'admin', false)
$$;

-- New sign-ups always start as a pending member, whatever the client sends.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, grade, is_external)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'New member'), 80),
    left(coalesce(new.raw_user_meta_data->>'grade', ''), 20),
    true
  );
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Backfill rows that existed before the trigger was installed.
insert into public.profiles (id, full_name, grade)
select id,
  left(coalesce(nullif(trim(raw_user_meta_data->>'full_name'), ''), 'New member'), 80),
  left(coalesce(raw_user_meta_data->>'grade', ''), 20)
from auth.users
on conflict (id) do nothing;
insert into public.user_roles (user_id)
select id from public.profiles
on conflict (user_id) do nothing;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy roles_read on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

grant select on public.profiles to authenticated;
grant select on public.user_roles to authenticated;

-- Announcements: approved users read; staff write.
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 2000),
  category text not null default 'general' check (category in ('session','event','general')),
  author_id uuid default auth.uid() references public.profiles(id) on delete set null,
  author_name text not null default '',
  created_at timestamptz not null default now()
);
create function public.stamp_announcement() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.author_id := (select auth.uid());
  new.author_name := coalesce((select full_name from public.profiles where id = (select auth.uid())), '');
  return new;
end $$;
create trigger announcement_stamp before insert on public.announcements for each row execute function public.stamp_announcement();
alter table public.announcements enable row level security;
create policy ann_read on public.announcements for select to authenticated using ((select public.app_role()) is not null);
create policy ann_insert on public.announcements for insert to authenticated with check ((select public.is_staff()));
create policy ann_delete on public.announcements for delete to authenticated using ((select public.is_staff()));
grant select, insert, delete on public.announcements to authenticated;
create index announcements_author_idx on public.announcements(author_id);

-- Duties: assignee reads own; staff manage. Status changes go through set_duty_status only.
create table public.duties (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  details text not null default '' check (char_length(details) <= 1000),
  assignee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','ongoing','completed','postponed','not_available')),
  due_date date,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.duties enable row level security;
create policy duties_read on public.duties for select to authenticated
  using ((select public.app_role()) is not null and (assignee_id = (select auth.uid()) or (select public.is_staff())));
create policy duties_insert on public.duties for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid()));
create policy duties_delete on public.duties for delete to authenticated using ((select public.is_staff()));
grant select, insert, delete on public.duties to authenticated;
create index duties_assignee_created_idx on public.duties(assignee_id, created_at desc);
create index duties_creator_idx on public.duties(created_by);

-- Attendance (the "Interact sheet"): members read their own rows; staff record.
create table public.attendance (
  event_title text not null check (char_length(event_title) between 1 and 120),
  event_date date not null,
  member_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present','absent','excused')),
  marked_by uuid default auth.uid() references public.profiles(id) on delete set null,
  primary key (event_title, event_date, member_id)
);
alter table public.attendance enable row level security;
create policy att_read on public.attendance for select to authenticated
  using ((select public.app_role()) is not null and (member_id = (select auth.uid()) or (select public.is_staff())));
create policy att_insert on public.attendance for insert to authenticated
  with check ((select public.is_staff()) and marked_by = (select auth.uid()));
create policy att_update on public.attendance for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
grant select, insert, update on public.attendance to authenticated;
create index attendance_member_date_idx on public.attendance(member_id, event_date desc);
create index attendance_marker_idx on public.attendance(marked_by);

-- Messages to the directors (the "contact a director" inbox). Sender sees own thread; staff see all and reply.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  topic text check (char_length(topic) <= 80),
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'open' check (status in ('open','answered')),
  reply text,
  replied_by_name text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy msg_read on public.messages for select to authenticated
  using ((select public.app_role()) is not null and (sender_id = (select auth.uid()) or (select public.is_staff())));
create policy msg_insert on public.messages for insert to authenticated
  with check ((select public.app_role()) is not null and sender_id = (select auth.uid()));
grant select on public.messages to authenticated;
grant insert (sender_id, topic, body) on public.messages to authenticated;
create index messages_sender_created_idx on public.messages(sender_id, created_at desc);

-- Rate limit: three messages per sender in five minutes.
create function public.limit_message_rate() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.sender_id::text, 0));
  if (select count(*) from public.messages
      where sender_id = new.sender_id and created_at > now() - interval '5 minutes') >= 3 then
    raise exception 'Please wait before sending another message (limit: 3 in 5 minutes).';
  end if;
  return new;
end $$;
create trigger messages_rate_limit before insert on public.messages for each row execute function public.limit_message_rate();

-- RPCs (the only way to change status/role/reply). All re-check permissions on the server.
create function public.set_duty_status(duty uuid, new_status text) returns void language plpgsql security definer set search_path = public as $$
begin
  if new_status is null or new_status not in ('pending','ongoing','completed','postponed','not_available') then
    raise exception 'invalid status';
  end if;
  update public.duties set status = new_status
  where id = duty and (assignee_id = (select auth.uid()) or (select public.is_staff()));
  if not found then raise exception 'not allowed'; end if;
end $$;

create function public.reply_to_message(message uuid, reply_text text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not (select public.is_staff()) then raise exception 'not allowed'; end if;
  if char_length(coalesce(reply_text,'')) not between 1 and 2000 then
    raise exception 'reply must be 1-2000 characters';
  end if;
  update public.messages set reply = reply_text, status = 'answered', replied_at = now(),
    replied_by_name = (select full_name from public.profiles where id = (select auth.uid()))
  where id = message;
  if not found then raise exception 'message not found'; end if;
end $$;

create function public.admin_update_profile(target uuid, new_role text, new_status text, new_rank text, new_show_on_board boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (select public.is_admin()) then raise exception 'not allowed'; end if;
  if new_role is null or new_role not in ('member','director','admin')
     or new_status is null or new_status not in ('pending','approved','rejected') then
    raise exception 'invalid role or status';
  end if;
  if target = (select auth.uid()) and (new_role <> 'admin' or new_status <> 'approved') then
    raise exception 'admins cannot demote themselves';
  end if;
  update public.profiles set status = new_status,
    rank_title = left(coalesce(new_rank, 'Member'), 60),
    show_on_board = coalesce(new_show_on_board, false)
  where id = target;
  if not found then raise exception 'profile not found'; end if;
  update public.user_roles set role = new_role where user_id = target;
end $$;

revoke execute on function public.app_role(), public.is_staff(), public.is_admin(),
  public.limit_message_rate(), public.stamp_announcement(), public.handle_new_user(),
  public.set_duty_status(uuid, text), public.reply_to_message(uuid, text),
  public.admin_update_profile(uuid, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.app_role(), public.is_staff(), public.is_admin(),
  public.set_duty_status(uuid, text), public.reply_to_message(uuid, text),
  public.admin_update_profile(uuid, text, text, text, boolean) to authenticated, service_role;

-- Public "board" page: only people an admin explicitly chose to show, and only name + rank (no grade, no email).
create view public.public_board as
  select full_name, rank_title from public.profiles where status = 'approved' and show_on_board;
grant select on public.public_board to anon, authenticated;

-- FIRST ADMIN (run once in the Supabase SQL editor after you sign up with your own email):
-- update public.profiles
--   set status = 'approved', rank_title = 'President'
--   where id = (select id from auth.users where email = 'YOUR_EMAIL');
-- insert into public.user_roles (user_id, role)
--   values ((select id from auth.users where email = 'YOUR_EMAIL'), 'admin')
--   on conflict (user_id) do update set role = 'admin';
