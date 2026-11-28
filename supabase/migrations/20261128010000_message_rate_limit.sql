-- Limit how often an approved member can write to the directors' inbox.
-- The schema migrations already include this trigger; this file is an idempotent
-- way to add or refresh it on an older database. Safe to re-run.
--
-- The limit is deliberately small: three messages in five minutes. Tune the two
-- values below if the club needs a different policy.

create index if not exists messages_sender_created_idx
  on public.messages (sender_id, created_at desc);

create or replace function public.limit_message_rate() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  recent_count integer;
begin
  select count(*) into recent_count
  from public.messages
  where sender_id = auth.uid()
    and created_at > now() - interval '5 minutes';

  if recent_count >= 3 then
    raise exception 'Please wait before sending another message (limit: 3 in 5 minutes).';
  end if;

  return new;
end $$;

drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit
  before insert on public.messages
  for each row execute function public.limit_message_rate();

-- The trigger runs as the function owner; no client needs direct execute access.
revoke all on function public.limit_message_rate() from public, anon, authenticated;

comment on function public.limit_message_rate() is
  'Message rate limit for the directors inbox: 3 inserts per sender per 5 minutes.';
