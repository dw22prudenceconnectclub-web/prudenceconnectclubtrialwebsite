alter policy profiles_read on public.profiles to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create or replace function public.staff_profiles() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
 if not public.is_staff() then raise exception 'not allowed'; end if;
 return coalesce((select jsonb_agg(case when public.is_admin() then to_jsonb(p) else to_jsonb(p) || jsonb_build_object('email','','phone','','section','','school_branch','','id_card_path','','photo_path','','is_contact',false) end order by p.full_name) from public.profiles p),'[]'::jsonb);
end $$;
revoke execute on function public.staff_profiles() from public, anon;
grant execute on function public.staff_profiles() to authenticated;
alter policy member_docs_read on storage.objects using (bucket_id='member-docs' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.is_admin()) or public.is_public_photo(name)));
create or replace function public.set_own_documents(new_id_card_path text, new_photo_path text)
returns void language plpgsql security definer set search_path=public as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'not allowed'; end if;
 if coalesce(new_id_card_path,'') <> '' and not exists(select 1 from storage.objects o where o.bucket_id='member-docs' and o.name=new_id_card_path and (storage.foldername(o.name))[1]=uid::text) then raise exception 'ID upload not found'; end if;
 if coalesce(new_photo_path,'') <> '' and not exists(select 1 from storage.objects o where o.bucket_id='member-docs' and o.name=new_photo_path and (storage.foldername(o.name))[1]=uid::text and o.metadata->>'mimetype' in ('image/jpeg','image/png','image/webp')) then raise exception 'Photo upload not found'; end if;
 update public.profiles set id_card_path=coalesce(nullif(new_id_card_path,''),id_card_path), photo_path=coalesce(nullif(new_photo_path,''),photo_path) where id=uid;
end $$;