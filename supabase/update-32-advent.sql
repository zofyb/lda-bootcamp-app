-- Update 32: Adventskalender (1. bis 24. Dezember 2026)
-- Creator öffnen jeden Tag ein Türchen. Die Erfahrungspunkte kommen als Eintrag in xp_events (kind 'advent', ref = Tag 'JJJJ-MM-TT').
-- Verpasste Türchen können bis 26.12. nachgeholt werden, dann gibt es nur die Hälfte der Punkte.
-- Profilrahmen und Mal-Stempel hinter den Türchen gibt es auch beim Nachholen voll (die App liest sie aus xp_events).
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.open_advent(d int, a int default null)
returns int language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); today date := (now() at time zone 'Europe/Berlin')::date;
        door date; pts int; ok int; n int;
begin
  if public.my_role() is distinct from 'creator' then return 0; end if;
  if d is null or d < 1 or d > 24 then return 0; end if;
  door := make_date(2026, 12, d);
  if today < door or today > date '2026-12-26' then return 0; end if;
  -- Punkte pro Türchen (gleiche Liste wie in advent.js)
  pts := case
    when d in (6,13,20) then 100                    -- Adventssonntage (6. auch Profilrahmen)
    when d = 24         then 150                    -- Heiligabend + Profilrahmen
    when d in (1,4,8,15,18) then 25                 -- Erfahrungspunkte
    when d in (2,7,11,12,17,21) then 10             -- Live-Tipp
    when d in (3,9,14,19) then 10                   -- Mal-Stempel
    else 0 end;
  -- Quiz-Türchen: richtige Antwort 30, sonst 10
  ok := case d when 5 then 0 when 10 then 1 when 16 then 0 when 22 then 2 when 23 then 1 else null end;
  if ok is not null then pts := case when a = ok then 30 else 10 end; end if;
  if pts = 0 then return 0; end if;
  if today > door then pts := ceil(pts / 2.0)::int; end if;   -- nachgeholt: halbe Punkte
  insert into public.xp_events(creator_email, kind, ref, xp) values (me, 'advent', to_char(door, 'YYYY-MM-DD'), pts) on conflict do nothing;
  get diagnostics n = row_count;
  return case when n > 0 then pts else 0 end;
end $$;
revoke all on function public.open_advent(int, int) from public, anon;
grant execute on function public.open_advent(int, int) to authenticated;
