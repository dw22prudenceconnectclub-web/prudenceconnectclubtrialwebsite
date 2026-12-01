-- Admin-editable website content: public contact cards (shown in the "Other ways to reach us" popup)
-- and short text overrides. Everyone can read published rows; only admins can change them.
create table if not exists public.site_contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  role text not null default '' check (char_length(role) <= 80),
  email text not null default '' check (char_length(email) <= 120),
  phone text not null default '' check (char_length(phone) <= 25),
  photo_url text not null default '' check (photo_url = '' or (photo_url ~ '^https://' and char_length(photo_url) <= 500)),
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.site_contacts enable row level security;
grant select on public.site_contacts to anon, authenticated;
grant insert, update, delete on public.site_contacts to authenticated;
grant all on public.site_contacts to service_role;
drop policy if exists site_contacts_read on public.site_contacts;
create policy site_contacts_read on public.site_contacts for select to anon, authenticated
  using (published or (select public.is_admin()));
drop policy if exists site_contacts_write on public.site_contacts;
create policy site_contacts_write on public.site_contacts for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists site_contacts_update on public.site_contacts;
create policy site_contacts_update on public.site_contacts for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists site_contacts_delete on public.site_contacts;
create policy site_contacts_delete on public.site_contacts for delete to authenticated
  using ((select public.is_admin()));

create table if not exists public.site_content (
  key text primary key check (key ~ '^[a-z0-9_.-]{1,60}$'),
  value text not null check (char_length(value) <= 4000),
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;
drop policy if exists site_content_read on public.site_content;
create policy site_content_read on public.site_content for select to anon, authenticated using (true);
drop policy if exists site_content_insert on public.site_content;
create policy site_content_insert on public.site_content for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists site_content_update on public.site_content;
create policy site_content_update on public.site_content for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists site_content_delete on public.site_content;
create policy site_content_delete on public.site_content for delete to authenticated
  using ((select public.is_admin()));
