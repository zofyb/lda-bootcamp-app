-- Update 30 (01.12.2026): Profilrahmen als Stufen-Belohnung
-- 1) Vier fertige Rookie-Rahmen (Stufe 2) als Varianten. Das Design steckt in der App (frames.js),
--    deshalb ist "path" kein Datei-Pfad, sondern "frame:<name>".
-- 2) Andere sehen den gezogenen Rahmen ums Profilbild (Geschenke, Follower, Erfolge-Wand, Match-Börse).

insert into public.extras (title, note, path, sort, level, variant, audience, category)
select v.title, null, v.path, 900 + v.n, 2, true, 'all', 'Freischaltungen'
from (values
  (1, 'Profilrahmen Morgenrot',    'frame:rookie-morgenrot'),
  (2, 'Profilrahmen Mondschaukel', 'frame:rookie-mondschaukel'),
  (3, 'Profilrahmen Umlaufbahn',   'frame:rookie-umlaufbahn'),
  (4, 'Profilrahmen Lorbeer',      'frame:rookie-lorbeer')
) as v(n, title, path)
where not exists (select 1 from public.extras x where x.path = v.path);

-- Rucksack: der Creator wählt selbst, welchen seiner Rahmen er trägt ('none' = ohne Rahmen, leer = automatisch)
alter table public.members add column if not exists frame text;
create or replace function public.set_frame(k text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  if k is not null and k !~ '^[a-z0-9-]{1,40}$' then raise exception 'ungültiger Rahmen'; end if;
  update public.members set frame = k where email = public.my_email();
end $$;
revoke all on function public.set_frame(text) from public, anon;
grant execute on function public.set_frame(text) to authenticated;

-- Rahmen einer Person: der ausgewählte, sonst der gezogene Rahmen der höchsten Stufe (ohne "frame:"), sonst der Streamer-Typ-Rahmen
create or replace function public.frame_of(e text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when m.frame = 'none' then null
    when m.frame is not null then m.frame
    else coalesce(
      (select substr(x.path, 7) from public.level_draws d join public.extras x on x.id = d.extra_id
        where d.creator_email = e and x.path like 'frame:%' order by d.level desc limit 1),
      -- noch kein Stufen-Rahmen: der Rahmen zum Ergebnis des Streamer-Typ-Quiz
      (select 'typ-' || q.result from public.quiz_results q
        where q.creator_email = e and q.quiz = 'streamer'
          and q.result in ('matcher','gastgeber','entertainer','gamer','kuenstler','begleiter','ruhepol','experte','talkmaster','abenteurer')
        limit 1))
  end
  from public.members m where m.email = e
$$;
revoke all on function public.frame_of(text) from public, anon;
grant execute on function public.frame_of(text) to authenticated;

-- peer_people liefert zusätzlich den Rahmen
drop function if exists public.peer_people(text[]);
create or replace function public.peer_people(emails text[])
returns table(email text, handle text, name text, nick text, avatar text, role text, frame text)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, case when public.may_see_name(m) then m.name else '' end, nullif(trim(m.nick),''), m.avatar, m.role, public.frame_of(m.email)
  from public.members m
  where public.my_role() is not null
    and m.email = any(emails)
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  limit 500
$$;
revoke all on function public.peer_people(text[]) from public, anon;
grant execute on function public.peer_people(text[]) to authenticated;
