-- Update 32: Adventskalender (1. bis 24. Dezember 2026)
-- Creator öffnen jeden Tag ein Türchen. Geöffnete Türchen stehen in xp_events (kind 'advent', ref = Tag 'JJJJ-MM-TT').
-- Erfahrungspunkte gibt es nur in Türchen 1 und beim Mini-Quiz (Zofy 1.12.: EP sind ein eigenes Geschenk).
-- Alle anderen Türchen werden mit 0 EP gespeichert, damit die App weiß, was freigeschaltet ist.
-- Jedes Türchen geht nur an seinem Tag auf (Berliner Zeit). Verpasst ist verpasst.
-- Dazu: Wunschzettel in der Lounge (Türchen 10) und festliche Chatblase (Türchen 3), beides bis Silvester 2026.
-- Braucht update-31 (Lounge). Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.open_advent(d int, a int default null)
returns int language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); today date := (now() at time zone 'Europe/Berlin')::date;
        door date; pts int; ok int; n int;
begin
  if public.my_role() is distinct from 'creator' then return -1; end if;
  if d is null or d < 1 or d > 24 then return -1; end if;
  door := make_date(2026, 12, d);
  -- Ausnahme: Türchen 1 darf am 2.12. einmalig nachgeholt werden
  if today <> door and not (d = 1 and today = date '2026-12-02') then return -1; end if;
  -- Punkte pro Türchen (gleiche Liste wie in advent.js): nur Türchen 1 und die Quiz-Türchen geben EP
  pts := case when d = 1 then 10 else 0 end;
  -- Quiz-Türchen: richtige Antwort 15, sonst 5
  ok := case d when 5 then 0 when 22 then 2 else null end;
  if ok is not null then pts := case when a = ok then 15 else 5 end; end if;
  insert into public.xp_events(creator_email, kind, ref, xp) values (me, 'advent', to_char(door, 'YYYY-MM-DD'), pts) on conflict do nothing;
  get diagnostics n = row_count;
  return case when n > 0 then pts else -1 end;
end $$;
revoke all on function public.open_advent(int, int) from public, anon;
grant execute on function public.open_advent(int, int) to authenticated;

-- true, wenn die angemeldete Person das Türchen d geöffnet hat
create or replace function public.has_advent(d int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.xp_events where creator_email = public.my_email() and kind = 'advent' and ref = to_char(make_date(2026, 12, d), 'YYYY-MM-DD'))
$$;
revoke all on function public.has_advent(int) from public, anon;
grant execute on function public.has_advent(int) to authenticated;

-- ---------- Festliche Chatblase (Türchen 3) ----------
alter table public.chat_msgs add column if not exists deco text;
create or replace function public.chat_deco() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.deco := case when now() < timestamptz '2027-01-01 00:00 Europe/Berlin' and public.has_advent(3) then 'winter' else null end;
  return new;
end $$;
drop trigger if exists chat_deco on public.chat_msgs;
create trigger chat_deco before insert on public.chat_msgs for each row execute function public.chat_deco();

-- ---------- Wunschzettel in der Lounge (Türchen 10) ----------
-- Pro Person ein Wunschzettel mit bis zu 3 Live-Zielen. Alle in der App sehen ihn (nur Rufname und @Name).
create table if not exists public.advent_wishes (
  email      text primary key references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  goals      text not null check (char_length(goals) between 1 and 400),
  updated_at timestamptz not null default now()
);
create or replace function public.set_wish(g text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if not public.has_advent(10) then raise exception 'Wunschzettel erst mit Türchen 10'; end if;
  if now() >= timestamptz '2027-01-01 00:00 Europe/Berlin' then raise exception 'Der Wunschzettel ist vorbei'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  g := nullif(trim(g), '');
  if g is null then delete from public.advent_wishes where email = me; return; end if;
  if public.chat_bad(g) then raise exception 'Der Text enthält ein gesperrtes Wort'; end if;
  insert into public.advent_wishes(email, handle, name, goals, updated_at)
    values (me, nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), ''), public.pub_name(m), left(g, 400), now())
    on conflict (email) do update set handle = excluded.handle, name = excluded.name, goals = excluded.goals, updated_at = now();
end $$;
revoke all on function public.set_wish(text) from public, anon;
grant execute on function public.set_wish(text) to authenticated;

alter table public.advent_wishes enable row level security;
revoke all on public.advent_wishes from anon, authenticated;
grant select, delete on public.advent_wishes to authenticated;
drop policy if exists aw_read on public.advent_wishes;
drop policy if exists aw_del  on public.advent_wishes;
create policy aw_read on public.advent_wishes for select to authenticated using (public.my_role() is not null);
create policy aw_del  on public.advent_wishes for delete to authenticated using (email = public.my_email() or public.is_lead());
