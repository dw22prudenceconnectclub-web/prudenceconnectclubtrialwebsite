-- Prudence Connect Club portal schema. Roles: member < director (directors/secretaries) < admin (president/admin).
-- Every table has row level security ON; clients can never change role/status directly (only via the RPCs below).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  grade text not null default '' check (char_length(grade) <= 20),
  role text not null default 'member' check (role in ('member','director','admin')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  is_external boolean not null default false,
  rank_title text not null default 'Member' check (char_length(rank_title) <= 60),
  show_on_board boolean not null default false,
  created_at timestamptz not null default now()
);

-- Role helpers: only APPROVED accounts have a role. security definer avoids RLS recursion on profiles.
create function public.app_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() and status = 'approved' $$;
create function public.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(public.app_role() in ('director','admin'), false) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(public.app_role() = 'admin', false) $$;

-- New sign-ups always start as a pending member, whatever the client sends.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, grade, is_external)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'New member'), 80),
    left(coalesce(new.raw_user_meta_data->>'grade', ''), 20),
    coalesce(new.raw_user_meta_data->>'is_external', 'false') = 'true'
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
create policy profiles_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());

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
  new.author_id := auth.uid();
  new.author_name := coalesce((select full_name from public.profiles where id = auth.uid()), '');
  return new;
end $$;
create trigger announcement_stamp before insert on public.announcements for each row execute function public.stamp_announcement();
alter table public.announcements enable row level security;
create policy ann_read on public.announcements for select to authenticated using (public.app_role() is not null);
create policy ann_insert on public.announcements for insert to authenticated with check (public.is_staff());
create policy ann_delete on public.announcements for delete to authenticated using (public.is_staff());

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
create policy duties_read on public.duties for select to authenticated using (public.app_role() is not null and (assignee_id = auth.uid() or public.is_staff()));
create policy duties_insert on public.duties for insert to authenticated with check (public.is_staff());
create policy duties_delete on public.duties for delete to authenticated using (public.is_staff());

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
create policy att_read on public.attendance for select to authenticated using (public.app_role() is not null and (member_id = auth.uid() or public.is_staff()));
create policy att_insert on public.attendance for insert to authenticated with check (public.is_staff());
create policy att_update on public.attendance for update to authenticated using (public.is_staff()) with check (public.is_staff());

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
create policy msg_read on public.messages for select to authenticated using (public.app_role() is not null and (sender_id = auth.uid() or public.is_staff()));
create policy msg_insert on public.messages for insert to authenticated with check (public.app_role() is not null and sender_id = auth.uid());

-- RPCs (the only way to change status/role/reply). All re-check permissions on the server.
create function public.set_duty_status(duty uuid, new_status text) returns void language plpgsql security definer set search_path = public as $$
begin
  if new_status not in ('pending','ongoing','completed','postponed','not_available') then raise exception 'invalid status'; end if;
  update public.duties set status = new_status
  where id = duty and public.app_role() is not null and (assignee_id = auth.uid() or public.is_staff());
  if not found then raise exception 'not allowed'; end if;
end $$;

create function public.reply_to_message(message uuid, reply_text text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  if char_length(coalesce(reply_text,'')) not between 1 and 2000 then raise exception 'reply must be 1-2000 characters'; end if;
  update public.messages set reply = reply_text, status = 'answered', replied_at = now(),
    replied_by_name = (select full_name from public.profiles where id = auth.uid())
  where id = message;
end $$;

create function public.admin_update_profile(target uuid, new_role text, new_status text, new_rank text, new_show_on_board boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if target = auth.uid() and (new_role <> 'admin' or new_status <> 'approved') then raise exception 'admins cannot demote themselves'; end if;
  update public.profiles set role = new_role, status = new_status, rank_title = left(new_rank, 60), show_on_board = new_show_on_board where id = target;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.app_role(), public.is_staff(), public.is_admin(),
  public.set_duty_status(uuid, text), public.reply_to_message(uuid, text),
  public.admin_update_profile(uuid, text, text, text, boolean) to authenticated;

-- Public "board" page: only people an admin explicitly chose to show, and only name + rank (no grade, no email).
create view public.public_board as select full_name, rank_title from public.profiles where status = 'approved' and show_on_board;
grant select on public.public_board to anon, authenticated;

-- FIRST ADMIN (run once in the Supabase SQL editor after you sign up with your own email):
-- update public.profiles set role = 'admin', status = 'approved', rank_title = 'President' where id = (select id from auth.users where email = 'YOUR_EMAIL');
