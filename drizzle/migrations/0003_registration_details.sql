-- Registration details collected on the "Register here" form. Visible only to the member and to
-- directors/admins through the existing profiles_read policy. Never exposed by the public board view.
alter table public.profiles
  add column if not exists phone text not null default '' check (char_length(phone) <= 20),
  add column if not exists section text not null default '' check (char_length(section) <= 10),
  add column if not exists school_branch text not null default '' check (char_length(school_branch) <= 60);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
 insert into public.profiles(id, full_name, grade, section, phone, school_branch, is_external)
 values(
  new.id,
  left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''),'New member'),80),
  left(coalesce(new.raw_user_meta_data->>'grade',''),20),
  left(trim(coalesce(new.raw_user_meta_data->>'section','')),10),
  left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'[^0-9+ ]','','g'),20),
  left(trim(coalesce(new.raw_user_meta_data->>'school_branch','')),60),
  true
 );
 insert into public.user_roles(user_id,role) values(new.id,'member');
 return new;
end $$;
