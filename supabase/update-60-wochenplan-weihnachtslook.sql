-- Update 60: Wochenplan bekommt zwei Weihnachts-Looks aus dem Adventskalender (Zofy 9.12.2026)
--   'x' = Weihnachten (Türchen 18), 'w' = Winternacht (Türchen 22)
-- Türchen 22 ist kein Mini-Quiz mehr, sondern der Look „Winternacht“: es gibt dort 0 EP (wie bei den anderen Download-Türchen).
-- Kann gefahrlos mehrfach ausgeführt werden.
alter table public.wochenplan drop constraint if exists wochenplan_look_check;
alter table public.wochenplan add constraint wochenplan_look_check check (look in ('a','b','c','x','w'));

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
  -- Punkte pro Türchen (gleiche Liste wie in advent.js): nur Türchen 1 und das Quiz-Türchen 5 geben EP
  pts := case when d = 1 then 10 else 0 end;
  -- Quiz-Türchen 5: richtige Antwort 15, sonst 5
  ok := case d when 5 then 0 else null end;
  if ok is not null then pts := case when a = ok then 15 else 5 end; end if;
  insert into public.xp_events(creator_email, kind, ref, xp) values (me, 'advent', to_char(door, 'YYYY-MM-DD'), pts) on conflict do nothing;
  get diagnostics n = row_count;
  return case when n > 0 then pts else -1 end;
end $$;
revoke all on function public.open_advent(int, int) from public, anon;
grant execute on function public.open_advent(int, int) to authenticated;
