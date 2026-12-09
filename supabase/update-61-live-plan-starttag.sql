-- Update 61: Live-Plan (früher Wochenplan) mit frei wählbarem Starttag (Zofy 9.12.2026)
-- Die Spalte week ist jetzt der Starttag des Plans (jeder Wochentag möglich, nicht mehr nur Montag). Der Plan gilt 7 Tage.
-- Starttag erlaubt: von vor 6 Tagen (laufender Plan, z. B. Lives abhaken) bis in 7 Tagen. Alte Montags-Pläne bleiben gültig.
-- Kann gefahrlos mehrfach ausgeführt werden.
create or replace function public.wochenplan_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare t date := (now() at time zone 'Europe/Berlin')::date;
begin
  if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
  new.email := public.my_email();
  if new.week < t - 6 or new.week > t + 7 then raise exception 'Starttag nicht möglich'; end if;
  if jsonb_typeof(new.days) <> 'object' or length(new.days::text) > 3000 then raise exception 'Plan zu lang'; end if;
  if jsonb_typeof(new.done) <> 'array' or jsonb_array_length(new.done) > 7 then new.done := '[]'; end if;
  new.updated_at := now();
  return new;
end $$;
