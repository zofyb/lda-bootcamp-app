-- update-54: Reaktionen auf Lounge-Nachrichten (Zofy 8.12.2026, Variante A)
-- Nachricht antippen -> Leiste mit 6 festen Emojis. Eine Reaktion pro Person und Nachricht
-- (anderes Emoji tippen = ersetzen, gleiches nochmal = entfernen). Verschwindet mit der Nachricht.
create table if not exists public.chat_reactions (
  msg_id     uuid not null references public.chat_msgs(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  emoji      text not null check (emoji in ('💜','😂','🔥','👏','😮','🙏')),
  created_at timestamptz not null default now(),
  primary key (msg_id, email)
);
create index if not exists chat_reactions_at on public.chat_reactions(created_at);

create or replace function public.chat_react_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade für den Chat gesperrt'; end if;
  if tg_op = 'INSERT' and (select count(*) from public.chat_reactions where email = me and created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Bitte kurz Pause, zu viele Reaktionen'; end if;
  new.email := me; new.created_at := now();
  return new;
end $$;
drop trigger if exists chat_react_stamp on public.chat_reactions;
create trigger chat_react_stamp before insert or update on public.chat_reactions
  for each row execute function public.chat_react_stamp();

alter table public.chat_reactions enable row level security;
revoke all on public.chat_reactions from anon, authenticated;
grant select, insert, update, delete on public.chat_reactions to authenticated;
drop policy if exists crx_read on public.chat_reactions;
drop policy if exists crx_add  on public.chat_reactions;
drop policy if exists crx_upd  on public.chat_reactions;
drop policy if exists crx_del  on public.chat_reactions;
create policy crx_read on public.chat_reactions for select to authenticated using (public.my_role() is not null);
create policy crx_add  on public.chat_reactions for insert to authenticated with check (email = public.my_email());
create policy crx_upd  on public.chat_reactions for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy crx_del  on public.chat_reactions for delete to authenticated using (email = public.my_email() or public.is_lead());
