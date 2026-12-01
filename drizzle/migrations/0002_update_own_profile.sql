create or replace function public.update_own_profile(new_full_name text, new_grade text)
returns void language plpgsql security definer set search_path = public as $$
declare
  n text := btrim(coalesce(new_full_name, ''));
  g text := btrim(coalesce(new_grade, ''));
begin
  if auth.uid() is null then raise exception 'not allowed'; end if;
  if char_length(n) not between 2 and 80 then raise exception 'Name must be 2-80 characters.'; end if;
  if char_length(g) not between 1 and 20 then raise exception 'Grade must be 1-20 characters.'; end if;
  update public.profiles set full_name = n, grade = g where id = auth.uid();
end $$;
revoke execute on function public.update_own_profile(text, text) from public, anon;
grant execute on function public.update_own_profile(text, text) to authenticated, service_role;