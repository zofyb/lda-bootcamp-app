-- Update 33 (01.12.2026): echte Rookie-Rahmen statt Platzhalter + Ziehung passend zum Streamer-Typ
-- 1) Die vier Platzhalter-Varianten von Stufe 2 werden zu den Kling-Rahmen. Wer schon gezogen hat, behält seine Variante
--    und bekommt automatisch den neuen Rahmen.
update public.extras set title = 'Profilrahmen Feuerfuchs',    path = 'frame:rookie-feuer'    where path = 'frame:rookie-morgenrot';
update public.extras set title = 'Profilrahmen Schneeleopard', path = 'frame:rookie-eis'      where path = 'frame:rookie-mondschaukel';
update public.extras set title = 'Profilrahmen Schattenrabe',  path = 'frame:rookie-schatten' where path = 'frame:rookie-umlaufbahn';
update public.extras set title = 'Profilrahmen Katta',         path = 'frame:rookie-natur'    where path = 'frame:rookie-lorbeer';
update public.members set frame = case frame
    when 'rookie-morgenrot' then 'rookie-feuer' when 'rookie-mondschaukel' then 'rookie-eis'
    when 'rookie-umlaufbahn' then 'rookie-schatten' when 'rookie-lorbeer' then 'rookie-natur' end
  where frame in ('rookie-morgenrot','rookie-mondschaukel','rookie-umlaufbahn','rookie-lorbeer');

alter table public.members add column if not exists theme_pick text;
-- 2) Rahmen-Thema: Feuer, Eis, Schatten oder Natur. Fest ab dem ersten gezogenen Themen-Rahmen (Rookie),
--    damit man sich nicht per Quiz-Wiederholung ein anderes Thema holt. Vorher zählt das Streamer-Typ-Quiz, ohne Quiz null.
create or replace function public.frame_theme(e text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    -- später: Thema per In-App-Währung frei gewählt (eine der 4 Linien)
    (select nullif(m.theme_pick,'') from public.members m where m.email = e and m.theme_pick in ('feuer','eis','schatten','natur')),
    (select substring(x.path from '-(feuer|eis|schatten|natur)$') from public.level_draws d join public.extras x on x.id = d.extra_id
      where d.creator_email = e and x.path ~ '^frame:.*-(feuer|eis|schatten|natur)$' order by d.level limit 1),
    (select case q.result
      when 'matcher' then 'feuer' when 'entertainer' then 'feuer' when 'gastgeber' then 'feuer'
      when 'experte' then 'eis' when 'talkmaster' then 'eis'
      when 'gamer' then 'schatten' when 'ruhepol' then 'schatten'
      when 'kuenstler' then 'natur' when 'abenteurer' then 'natur' when 'begleiter' then 'natur' end
     from public.quiz_results q where q.creator_email = e and q.quiz = 'streamer' limit 1))
$$;
revoke all on function public.frame_theme(text) from public, anon;
grant execute on function public.frame_theme(text) to authenticated;

-- 3) Ziehen: gibt es auf der Stufe einen Rahmen zum eigenen Thema (path endet auf -feuer, -eis, -schatten, -natur),
--    bekommt man den. Sonst (kein Quiz oder kein passender Rahmen) wie bisher zufällig.
create or replace function public.draw_level_reward(lv int) returns uuid
language plpgsql security definer set search_path = public as $$
declare e text := public.my_email(); x uuid; th text;
begin
  if coalesce(public.my_role(), '') <> 'creator' then raise exception 'nur für Creator'; end if;
  select extra_id into x from public.level_draws where creator_email = e and level = lv;
  if found then return x; end if;
  th := public.frame_theme(e);
  if th is not null then
    select id into x from public.extras where level = lv and variant and path like 'frame:%-' || th order by random() limit 1;
  end if;
  if x is null then
    select id into x from public.extras where level = lv and variant order by random() limit 1;
  end if;
  if x is null then return null; end if;
  insert into public.level_draws (creator_email, level, extra_id) values (e, lv, x)
    on conflict (creator_email, level) do nothing;
  select extra_id into x from public.level_draws where creator_email = e and level = lv;
  return x;
end $$;
revoke all on function public.draw_level_reward(int) from public, anon;
grant execute on function public.draw_level_reward(int) to authenticated;

-- 4) Ranglisten und Empfehlung der Woche zeigen Profilbild + Rahmen. Creator kennen dort nur das @Handle,
--    deshalb dieselben Angaben wie peer_people, aber per Handle gesucht.
create or replace function public.peer_people_h(handles text[])
returns table(email text, handle text, name text, nick text, avatar text, role text, frame text)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, case when public.may_see_name(m) then m.name else '' end, nullif(trim(m.nick),''), m.avatar, m.role, public.frame_of(m.email)
  from public.members m
  where public.my_role() is not null
    and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = any(select lower(regexp_replace(trim(h), '^@', '')) from unnest(handles) h)
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  limit 50
$$;
revoke all on function public.peer_people_h(text[]) from public, anon;
grant execute on function public.peer_people_h(text[]) to authenticated;

-- 5) Streamer-Typ-Quiz nur einmal (Zofy 1.12.): ein vorhandenes Ergebnis kann nicht überschrieben werden.
--    Später per In-App-Währung freischaltbar: members.quiz_retakes > 0 erlaubt genau eine Wiederholung.
alter table public.members add column if not exists quiz_retakes int not null default 0;
create or replace function public.quiz_once() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.quiz = 'streamer' and new.result is distinct from old.result then
    update public.members set quiz_retakes = quiz_retakes - 1 where email = old.creator_email and quiz_retakes > 0;
    if not found then raise exception 'Das Streamer-Typ-Quiz kann man nur einmal machen.'; end if;
  end if;
  return new;
end $$;
drop trigger if exists quiz_once on public.quiz_results;
create trigger quiz_once before update on public.quiz_results for each row execute function public.quiz_once();
