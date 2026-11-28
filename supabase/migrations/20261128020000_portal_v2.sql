-- Portal v2: sessions, richer duties (urgency, time, attachments, handover with reason),
-- announcement edit, message edit/remove, bug reports and portal-managed media.
--
-- Run AFTER the base portal schema (supabase/migrations/20261128000000_portal.sql, or the Drizzle
-- migration 0000 on a Lovable Cloud database). It only relies on tables profiles, user_roles,
-- announcements, duties, attendance, messages and helpers app_role(), is_staff(), is_admin(), so it
-- applies to either path. It is idempotent: safe to re-run.
--
-- Every new table has row level security ON. Clients never write roles or statuses directly.

-- Shared trigger to stamp edits.
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------- announcements: staff can edit
alter table public.announcements add column if not exists updated_at timestamptz;
drop trigger if exists announcements_touch on public.announcements;
create trigger announcements_touch before update on public.announcements
  for each row execute function public.touch_updated_at();
drop policy if exists ann_update on public.announcements;
create policy ann_update on public.announcements for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
grant update (title, body, category) on public.announcements to authenticated;

-- ---------------------------------------------------------------- duties: urgency, time, staff edit
alter table public.duties add column if not exists urgency text not null default 'normal';
alter table public.duties add column if not exists due_time time;
alter table public.duties drop constraint if exists duties_urgency_check;
alter table public.duties add constraint duties_urgency_check
  check (urgency in ('low','normal','high','urgent'));
drop policy if exists duties_update on public.duties;
create policy duties_update on public.duties for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
-- Assignee and status are NOT editable here: status uses set_duty_status, assignee uses hand_over_duty.
grant update (title, details, due_date, due_time, urgency) on public.duties to authenticated;

-- Attachments are https links (Drive, YouTube, SharePoint...). Binary uploads are intentionally not
-- supported yet: members are mostly minors and file storage needs its own review.
create table if not exists public.duty_attachments (
  id uuid primary key default gen_random_uuid(),
  duty_id uuid not null references public.duties(id) on delete cascade,
  kind text not null default 'link'
    check (kind in ('image','video','spreadsheet','presentation','document','link')),
  label text not null check (char_length(label) between 1 and 120),
  url text not null check (char_length(url) <= 500 and url ~ '^https://[^[:space:]]+$'),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.duty_attachments enable row level security;
drop policy if exists att_files_read on public.duty_attachments;
create policy att_files_read on public.duty_attachments for select to authenticated
  using ((select public.app_role()) is not null
    and exists (select 1 from public.duties d where d.id = duty_id));
drop policy if exists att_files_insert on public.duty_attachments;
create policy att_files_insert on public.duty_attachments for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid()));
drop policy if exists att_files_update on public.duty_attachments;
create policy att_files_update on public.duty_attachments for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists att_files_delete on public.duty_attachments;
create policy att_files_delete on public.duty_attachments for delete to authenticated
  using ((select public.is_staff()));
grant select, insert, delete on public.duty_attachments to authenticated;
grant update (kind, label, url) on public.duty_attachments to authenticated;
create index if not exists duty_attachments_duty_idx on public.duty_attachments(duty_id);
create index if not exists duty_attachments_creator_idx on public.duty_attachments(created_by);

-- Handover log: who passed a duty to whom, and why. Written only by hand_over_duty().
create table if not exists public.duty_events (
  id uuid primary key default gen_random_uuid(),
  duty_id uuid not null references public.duties(id) on delete cascade,
  from_user uuid references public.profiles(id) on delete set null,
  to_user uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 500),
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.duty_events enable row level security;
drop policy if exists duty_events_read on public.duty_events;
create policy duty_events_read on public.duty_events for select to authenticated
  using ((select public.app_role()) is not null
    and exists (select 1 from public.duties d where d.id = duty_id));
grant select on public.duty_events to authenticated;
create index if not exists duty_events_duty_idx on public.duty_events(duty_id, created_at desc);
create index if not exists duty_events_from_idx on public.duty_events(from_user);
create index if not exists duty_events_to_idx on public.duty_events(to_user);
create index if not exists duty_events_actor_idx on public.duty_events(actor_id);

-- Names only, so a member can pick who takes over. No grade, email or rank is exposed.
create or replace function public.duty_handover_candidates()
returns table (id uuid, full_name text) language sql stable security definer set search_path = public as $$
  select p.id, p.full_name from public.profiles p
  where (select public.app_role()) is not null
    and p.status = 'approved' and p.id <> (select auth.uid())
  order by p.full_name
$$;

-- "Cancellation": the assignee (or staff) hands the duty to another approved member with a reason.
create or replace function public.hand_over_duty(duty uuid, new_assignee uuid, reason_text text)
returns void language plpgsql security definer set search_path = public as $$
declare
  current_assignee uuid;
  cleaned text := btrim(coalesce(reason_text, ''));
begin
  if (select public.app_role()) is null then raise exception 'not allowed'; end if;
  select assignee_id into current_assignee from public.duties where id = duty;
  if current_assignee is null then raise exception 'duty not found'; end if;
  if not (current_assignee = (select auth.uid()) or (select public.is_staff())) then
    raise exception 'not allowed';
  end if;
  if char_length(cleaned) not between 3 and 500 then
    raise exception 'a reason of 3-500 characters is required';
  end if;
  if new_assignee = current_assignee then raise exception 'choose a different member'; end if;
  if not exists (select 1 from public.profiles p where p.id = new_assignee and p.status = 'approved') then
    raise exception 'that member is not available';
  end if;
  update public.duties set assignee_id = new_assignee, status = 'pending' where id = duty;
  insert into public.duty_events (duty_id, from_user, to_user, reason, actor_id)
  values (duty, current_assignee, new_assignee, cleaned, (select auth.uid()));
end $$;

-- ---------------------------------------------------------------- sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  session_date date not null,
  status text not null default 'pending'
    check (status in ('pending','ongoing','completed','postponed','cancelled')),
  note text not null default '' check (char_length(note) <= 500),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.sessions enable row level security;
drop policy if exists sessions_read on public.sessions;
create policy sessions_read on public.sessions for select to authenticated
  using ((select public.app_role()) is not null);
drop policy if exists sessions_insert on public.sessions;
create policy sessions_insert on public.sessions for insert to authenticated
  with check ((select public.is_staff()) and created_by = (select auth.uid()));
drop policy if exists sessions_update on public.sessions;
create policy sessions_update on public.sessions for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists sessions_delete on public.sessions;
create policy sessions_delete on public.sessions for delete to authenticated
  using ((select public.is_staff()));
grant select, insert, delete on public.sessions to authenticated;
grant update (title, session_date, status, note) on public.sessions to authenticated;
create index if not exists sessions_date_idx on public.sessions(session_date desc);
create index if not exists sessions_creator_idx on public.sessions(created_by);

-- ---------------------------------------------------------------- messages: edit/remove
-- A sender may edit or withdraw a message only while it is unanswered. Staff may remove any message.
drop policy if exists msg_update on public.messages;
create policy msg_update on public.messages for update to authenticated
  using ((select public.app_role()) is not null and sender_id = (select auth.uid()) and status = 'open')
  with check (sender_id = (select auth.uid()) and status = 'open');
grant update (topic, body) on public.messages to authenticated;
drop policy if exists msg_delete on public.messages;
create policy msg_delete on public.messages for delete to authenticated
  using ((select public.app_role()) is not null
    and ((sender_id = (select auth.uid()) and status = 'open') or (select public.is_staff())));
grant delete on public.messages to authenticated;

-- ---------------------------------------------------------------- bug reports
create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  details text not null default '' check (char_length(details) <= 2000),
  page text not null default '' check (char_length(page) <= 200),
  status text not null default 'open' check (status in ('open','investigating','fixed','wont_fix')),
  created_at timestamptz not null default now()
);
alter table public.bug_reports enable row level security;
drop policy if exists bugs_read on public.bug_reports;
create policy bugs_read on public.bug_reports for select to authenticated
  using ((select public.app_role()) is not null
    and (reporter_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists bugs_insert on public.bug_reports;
create policy bugs_insert on public.bug_reports for insert to authenticated
  with check ((select public.app_role()) is not null and reporter_id = (select auth.uid()));
drop policy if exists bugs_update on public.bug_reports;
create policy bugs_update on public.bug_reports for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists bugs_delete on public.bug_reports;
create policy bugs_delete on public.bug_reports for delete to authenticated
  using ((select public.is_admin()));
grant select, delete on public.bug_reports to authenticated;
grant insert (reporter_id, title, details, page) on public.bug_reports to authenticated;
grant update (status) on public.bug_reports to authenticated;
create index if not exists bug_reports_reporter_idx on public.bug_reports(reporter_id, created_at desc);

-- Five reports per sender in ten minutes.
create or replace function public.limit_bug_rate() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('bug:' || new.reporter_id::text, 0));
  if (select count(*) from public.bug_reports
      where reporter_id = new.reporter_id and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Please wait before sending another report (limit: 5 in 10 minutes).';
  end if;
  return new;
end $$;
drop trigger if exists bug_reports_rate_limit on public.bug_reports;
create trigger bug_reports_rate_limit before insert on public.bug_reports
  for each row execute function public.limit_bug_rate();

-- ---------------------------------------------------------------- media (videos and reels)
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  kind text not null check (kind in ('reel','video')),
  url text not null check (char_length(url) <= 500 and url ~ '^https://[^[:space:]]+$'),
  thumbnail_url text check (thumbnail_url is null
    or (char_length(thumbnail_url) <= 500 and thumbnail_url ~ '^https://[^[:space:]]+$')),
  published boolean not null default false,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.media_items enable row level security;
drop policy if exists media_public_read on public.media_items;
create policy media_public_read on public.media_items for select to anon using (published);
drop policy if exists media_read on public.media_items;
create policy media_read on public.media_items for select to authenticated
  using (published or (select public.is_admin()));
drop policy if exists media_insert on public.media_items;
create policy media_insert on public.media_items for insert to authenticated
  with check ((select public.is_admin()) and created_by = (select auth.uid()));
drop policy if exists media_update on public.media_items;
create policy media_update on public.media_items for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists media_delete on public.media_items;
create policy media_delete on public.media_items for delete to authenticated
  using ((select public.is_admin()));
grant select on public.media_items to anon;
grant select, insert, delete on public.media_items to authenticated;
grant update (title, kind, url, thumbnail_url, published) on public.media_items to authenticated;
create index if not exists media_items_created_idx on public.media_items(published, created_at desc);
create index if not exists media_items_creator_idx on public.media_items(created_by);

-- ---------------------------------------------------------------- function privileges
revoke execute on function public.duty_handover_candidates(), public.hand_over_duty(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.duty_handover_candidates(), public.hand_over_duty(uuid, uuid, text)
  to authenticated, service_role;
revoke all on function public.limit_bug_rate(), public.touch_updated_at()
  from public, anon, authenticated;
