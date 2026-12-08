-- Update 56: Silvester-Aufgabe (Zofy 8.12.2026)
-- Vom 27.12.2026 bis 1.1.2027 holen sich Creator den Silvesterrahmen mit drei Aufgaben:
--   1. Live-Ziel 2027 nach fester Formel in die Lounge hängen (Tabelle ziele_2027, RPC set_ziel2027)
--   2. Besten Live-Moment 2026 auf der Erfolge-Wand teilen (wins, Text beginnt mit „Mein bester Live-Moment 2026:“)
--   3. 5 Geschenke verschicken (gifts seit 27.12.)
-- finish_silvester prüft alles selbst und setzt members.silvester_done. Der Rahmen bleibt danach für immer.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.members add column if not exists silvester_done timestamptz;

create table if not exists public.ziele_2027 (
  email      text primary key references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  ziel       text not null check (char_length(ziel) between 1 and 500),
  updated_at timestamptz not null default now()
);

create or replace function public.set_ziel2027(z text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is distinct from 'creator' then raise exception 'Nur für Creator'; end if;
  if now() < timestamptz '2026-12-27 00:00 Europe/Berlin' then raise exception 'Die Silvester-Aufgabe startet am 27.12.'; end if;
  if now() >= timestamptz '2027-02-01 00:00 Europe/Berlin' then raise exception 'Die Ziele 2027 sind vorbei'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  z := nullif(trim(z), '');
  if z is null then delete from public.ziele_2027 where email = me; return; end if;
  if now() >= timestamptz '2027-01-02 00:00 Europe/Berlin' and not exists (select 1 from public.ziele_2027 where email = me)
    then raise exception 'Die Silvester-Aufgabe ist vorbei'; end if;
  if public.chat_bad(z) then raise exception 'Der Text enthält ein gesperrtes Wort'; end if;
  insert into public.ziele_2027(email, handle, name, ziel, updated_at)
    values (me, nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), ''), public.pub_name(m), left(z, 500), now())
    on conflict (email) do update set handle = excluded.handle, name = excluded.name, ziel = excluded.ziel, updated_at = now();
end $$;
revoke all on function public.set_ziel2027(text) from public, anon;
grant execute on function public.set_ziel2027(text) to authenticated;

alter table public.ziele_2027 enable row level security;
revoke all on public.ziele_2027 from anon, authenticated;
grant select, delete on public.ziele_2027 to authenticated;
drop policy if exists z27_read on public.ziele_2027;
drop policy if exists z27_del  on public.ziele_2027;
create policy z27_read on public.ziele_2027 for select to authenticated using (public.my_role() is not null);
create policy z27_del  on public.ziele_2027 for delete to authenticated using (email = public.my_email() or public.is_lead());

create or replace function public.finish_silvester() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members%rowtype; t0 timestamptz := timestamptz '2026-12-27 00:00 Europe/Berlin';
begin
  if public.my_role() is distinct from 'creator' then return null; end if;
  select * into m from public.members where email = me;
  if m.silvester_done is not null then return m.silvester_done; end if;
  if now() < t0 or now() >= timestamptz '2027-01-02 00:00 Europe/Berlin' then return null; end if;
  if not exists (select 1 from public.ziele_2027 where email = me) then return null; end if;
  if not exists (select 1 from public.wins where author_email = me and body like 'Mein bester Live-Moment 2026:%' and created_at >= t0) then return null; end if;
  if (select count(*) from public.gifts where from_email = me and created_at >= t0) < 5 then return null; end if;
  update public.members set silvester_done = now() where email = me;
  return now();
end $$;
revoke all on function public.finish_silvester() from public, anon;
grant execute on function public.finish_silvester() to authenticated;
