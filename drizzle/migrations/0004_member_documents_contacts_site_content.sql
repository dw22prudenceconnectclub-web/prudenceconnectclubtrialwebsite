alter table public.profiles
  add column if not exists email text not null default '' check (char_length(email) <= 254),
  add column if not exists id_card_path text not null default '' check (char_length(id_card_path) <= 300),
  add column if not exists photo_path text not null default '' check (char_length(photo_path) <= 300),
  add column if not exists is_contact boolean not null default false;

update public.profiles p set email = coalesce(u.email, '') from auth.users u where u.id = p.id and p.email = '';

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
 insert into public.profiles(id, full_name, grade, section, phone, school_branch, email, is_external)
 values(
  new.id,
  left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''),'New member'),80),
  left(coalesce(new.raw_user_meta_data->>'grade',''),20),
  left(trim(coalesce(new.raw_user_meta_data->>'section','')),10),
  left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'[^0-9+ ]','','g'),20),
  left(trim(coalesce(new.raw_user_meta_data->>'school_branch','')),60),
  left(coalesce(new.email,''),254),
  true
 );
 insert into public.user_roles(user_id,role) values(new.id,'member');
 return new;
end $$;

create or replace function public.set_own_documents(new_id_card_path text, new_photo_path text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not allowed'; end if;
  if new_id_card_path is not null and new_id_card_path <> '' and new_id_card_path not like uid::text || '/%' then raise exception 'invalid file'; end if;
  if new_photo_path is not null and new_photo_path <> '' and new_photo_path not like uid::text || '/%' then raise exception 'invalid file'; end if;
  update public.profiles set
    id_card_path = coalesce(nullif(new_id_card_path,''), id_card_path),
    photo_path = coalesce(nullif(new_photo_path,''), photo_path)
  where id = uid;
end $$;
revoke execute on function public.set_own_documents(text, text) from public, anon;
grant execute on function public.set_own_documents(text, text) to authenticated;

create or replace function public.admin_set_contact(target uuid, featured boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.profiles set is_contact = coalesce(featured,false) where id = target and status = 'approved';
  if not found then raise exception 'only approved members can be featured'; end if;
end $$;
revoke execute on function public.admin_set_contact(uuid, boolean) from public, anon;
grant execute on function public.admin_set_contact(uuid, boolean) to authenticated;

create or replace function public.public_contacts()
returns table(id uuid, full_name text, rank_title text, email text, phone text, photo_path text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.rank_title, p.email, p.phone, p.photo_path
  from public.profiles p where p.is_contact and p.status = 'approved'
  order by p.full_name
$$;
grant execute on function public.public_contacts() to anon, authenticated;

create or replace function public.is_public_photo(path text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles p where p.is_contact and p.status='approved' and p.photo_path <> '' and p.photo_path = path)
$$;
grant execute on function public.is_public_photo(text) to anon, authenticated;

create policy member_docs_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'member-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy member_docs_update on storage.objects for update to authenticated
  using (bucket_id = 'member-docs' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'member-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy member_docs_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'member-docs' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select public.is_staff())
    or public.is_public_photo(name)));

create table if not exists public.site_content (
  key text primary key check (key ~ '^[a-z0-9_.-]{1,60}$'),
  value text not null check (char_length(value) <= 4000),
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy site_content_read on public.site_content for select to anon, authenticated using (true);
create policy site_content_insert on public.site_content for insert to authenticated with check ((select public.is_admin()));
create policy site_content_update on public.site_content for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy site_content_delete on public.site_content for delete to authenticated using ((select public.is_admin()));