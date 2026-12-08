-- Update 57: Alle verdienten Profilrahmen bleiben für immer (Zofy 8.12.2026).
-- Ausnahme: "neu-dabei" (Startliste) bleibt 14 Tage.
-- Die App merkt sich jeden Rahmen, der einmal im Rucksack lag, in members.frames_kept.
-- So verschwindet kein Rahmen mehr, auch wenn sich später etwas ändert
-- (Bootcamp-Haken weg, Quiz neu gemacht, Geschenke/Album/Verlauf nicht mehr vollständig geladen).

alter table public.members add column if not exists frames_kept text[] not null default '{}';

create or replace function public.keep_frames(ks text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'creator' then return; end if;
  update public.members m
     set frames_kept = (
       select coalesce(array_agg(distinct x order by x), '{}')
         from unnest(m.frames_kept || coalesce(ks, '{}')) x
        where x ~ '^[a-z0-9-]{1,40}$' and x <> 'neu-dabei')
   where m.email = public.my_email();
end $$;
revoke all on function public.keep_frames(text[]) from public, anon;
grant execute on function public.keep_frames(text[]) to authenticated;
