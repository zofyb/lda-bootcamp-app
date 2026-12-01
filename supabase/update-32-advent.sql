-- Update 32: Adventskalender (1. bis 24. Dezember 2026)
-- Creator öffnen jeden Tag ein Türchen. Die Erfahrungspunkte kommen als Eintrag in xp_events (kind 'advent', ref = Tag 'JJJJ-MM-TT').
-- Jedes Türchen geht nur an seinem Tag auf (Berliner Zeit). Verpasst ist verpasst.
-- Profilrahmen und Mal-Stempel liest die App aus xp_events.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.open_advent(d int, a int default null)
returns int language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); today date := (now() at time zone 'Europe/Berlin')::date;
        door date; pts int; ok int; n int;
begin
  if public.my_role() is distinct from 'creator' then return 0; end if;
  if d is null or d < 1 or d > 24 then return 0; end if;
  door := make_date(2026, 12, d);
  -- Ausnahme: Türchen 1 darf am 2.12. einmalig nachgeholt werden
  if today <> door and not (d = 1 and today = date '2026-12-02') then return 0; end if;
  -- Punkte pro Türchen (gleiche Liste wie in advent.js)
  pts := case
    when d in (6,13,20) then 30                     -- Adventssonntage (6. Profilrahmen, 13./20. TikTok-Rahmen)
    when d = 24         then 50                     -- Heiligabend + Profilrahmen
    when d in (1,4,8,15,18) then 10                 -- Erfahrungspunkte
    when d in (2,7,11,12,17,21) then 5              -- Live-Tipp
    when d in (3,9,14,19) then 5                    -- Mal-Stempel
    else 0 end;
  -- Quiz-Türchen: richtige Antwort 15, sonst 5
  ok := case d when 5 then 0 when 10 then 1 when 16 then 0 when 22 then 2 when 23 then 1 else null end;
  if ok is not null then pts := case when a = ok then 15 else 5 end; end if;
  if pts = 0 then return 0; end if;
  insert into public.xp_events(creator_email, kind, ref, xp) values (me, 'advent', to_char(door, 'YYYY-MM-DD'), pts) on conflict do nothing;
  get diagnostics n = row_count;
  return case when n > 0 then pts else 0 end;
end $$;
revoke all on function public.open_advent(int, int) from public, anon;
grant execute on function public.open_advent(int, int) to authenticated;
