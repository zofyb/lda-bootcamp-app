-- Sammel-Update 31 + 32 + 33 + 34 (01.12.2026): Lounge, Adventskalender, Rookie-Rahmen, volles Profil anderer Personen. Einmal komplett ausführen.
-- Alle Teile sind wiederholbar (create or replace / if not exists).

-- ===================== update-31-lounge.sql =====================
-- Update 31 (1.12.2026): Lounge mit Chat und Traumwand
-- Chat:   Ein gemeinsamer Chat für alle in der App, Text und gemalte Bilder (keine Fotos).
--         Wortfilter gegen Beleidigungen (Liste unten + eigene Wörter der Leitung in settings 'chatfilter'),
--         Melden-Knopf, die Leitung sieht Meldungen, löscht Nachrichten und kann Personen für den Chat sperren.
--         Nachrichten werden nach 7 Tagen automatisch gelöscht.
-- Traumwand: Jede Woche (Mo–So) darf jede Person beliebig viele freie Kacheln der gemeinsamen Wand bemalen (6 x 6 = 36 Kacheln; Größe und ein Limit pro Person änderbar über settings 'traumwand').
--         Jede gemalte Kachel kommt auch in den Chat; montags kommt die fertige Wand der Vorwoche auf die Erfolge-Wand.
--         Antippen zeigt, wer sie gemalt hat (nur Rufname und @Name, nie der echte Name eines Creators).
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

-- ---------- Lounge-Chat ----------
create table if not exists public.chat_msgs (
  id         uuid primary key default gen_random_uuid(),
  email      text not null references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  role       text,
  body       text check (char_length(body) <= 500),
  img        text check (char_length(img) <= 120000 and img ~ '^data:image/(png|webp|jpeg);base64,'),
  created_at timestamptz not null default now(),
  check (coalesce(trim(body),'') <> '' or img is not null)
);
create index if not exists chat_msgs_at on public.chat_msgs(created_at);

create table if not exists public.chat_reports (
  msg_id     uuid not null references public.chat_msgs(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (msg_id, email)
);
create table if not exists public.chat_muted (
  email      text primary key references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now()
);

-- Text vereinheitlichen, damit "H u r e", "Hur3" oder "A.r.s.c.h" auch erkannt werden
create or replace function public.chat_norm(t text) returns text
language sql immutable as $$
  select regexp_replace(translate(lower(coalesce(t,'')), '0134578@$!|€', 'oieastbasiie'), '[^a-zäöüß]', '', 'g')
$$;

-- true, wenn der Text ein gesperrtes Wort enthält
create or replace function public.chat_bad(t text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare n text := public.chat_norm(t); w text; extra jsonb;
  base text[] := array['arschloch','arschgeige','hurensohn','hurenkind','hure','fotze','missgeburt','spast','spasti','mongo','behindert',
    'schlampe','nutte','schwuchtel','kanake','neger','nigger','nigga','wichser','wixxer','wixer','fickdich','fickt','ficken','ficker','fick',
    'bastard','drecksau','dreckssau','penner','vollidiot','idiot','krüppel','krueppel','transe','missgestalt','verreck','verrecke',
    'bringdichum','tötedich','toetedich','kys','killyourself','siegheil','heilhitler','fuck','bitch','cunt','whore','slut','retard','faggot'];
begin
  foreach w in array base loop
    if position(w in n) > 0 then return true; end if;
  end loop;
  select value into extra from public.settings where key = 'chatfilter';
  if extra is not null and jsonb_typeof(extra) = 'array' then
    for w in select public.chat_norm(x) from jsonb_array_elements_text(extra) x loop
      if char_length(w) >= 3 and position(w in n) > 0 then return true; end if;
    end loop;
  end if;
  return false;
end $$;
revoke all on function public.chat_bad(text) from public, anon;
grant execute on function public.chat_bad(text) to authenticated;

create or replace function public.chat_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade für den Chat gesperrt'; end if;
  new.body := nullif(trim(new.body), '');
  if public.chat_bad(new.body) then raise exception 'Nachricht enthält ein gesperrtes Wort'; end if;
  if (select count(*) from public.chat_msgs where email = me and created_at > now() - interval '10 minutes') >= 30 then raise exception 'Bitte kurz Pause, zu viele Nachrichten'; end if;
  if new.img is not null and (select count(*) from public.chat_msgs where email = me and img is not null and created_at > now() - interval '1 day') >= 15 then raise exception 'Höchstens 15 Bilder pro Tag'; end if;
  new.email := me; new.created_at := now(); new.role := m.role;
  new.handle := nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), '');
  new.name := public.pub_name(m);
  -- Nach 7 Tagen weg
  delete from public.chat_msgs where created_at < now() - interval '7 days';
  return new;
end $$;
drop trigger if exists chat_stamp on public.chat_msgs;
create trigger chat_stamp before insert on public.chat_msgs for each row execute function public.chat_stamp();

alter table public.chat_msgs enable row level security;
alter table public.chat_reports enable row level security;
alter table public.chat_muted enable row level security;
revoke all on public.chat_msgs, public.chat_reports, public.chat_muted from anon, authenticated;
grant select, insert, delete on public.chat_msgs to authenticated;
grant select, insert, delete on public.chat_reports to authenticated;
grant select, insert, delete on public.chat_muted to authenticated;

drop policy if exists cm_read on public.chat_msgs;
drop policy if exists cm_add  on public.chat_msgs;
drop policy if exists cm_del  on public.chat_msgs;
create policy cm_read on public.chat_msgs for select to authenticated using (public.my_role() is not null and created_at > now() - interval '7 days');
create policy cm_add  on public.chat_msgs for insert to authenticated with check (email = public.my_email());
create policy cm_del  on public.chat_msgs for delete to authenticated using (email = public.my_email() or public.is_lead());

drop policy if exists cr_read on public.chat_reports;
drop policy if exists cr_add  on public.chat_reports;
drop policy if exists cr_del  on public.chat_reports;
create policy cr_read on public.chat_reports for select to authenticated using (email = public.my_email() or public.is_lead());
create policy cr_add  on public.chat_reports for insert to authenticated with check (email = public.my_email() and public.my_role() is not null);
create policy cr_del  on public.chat_reports for delete to authenticated using (public.is_lead());

drop policy if exists cmu_read on public.chat_muted;
drop policy if exists cmu_add  on public.chat_muted;
drop policy if exists cmu_del  on public.chat_muted;
create policy cmu_read on public.chat_muted for select to authenticated using (email = public.my_email() or public.is_lead());
create policy cmu_add  on public.chat_muted for insert to authenticated with check (public.is_lead());
create policy cmu_del  on public.chat_muted for delete to authenticated using (public.is_lead());

-- ---------- Traumwand ----------
create table if not exists public.wall_tiles (
  week       date not null,
  slot       int  not null check (slot between 0 and 99),
  email      text not null references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  img        text not null check (char_length(img) <= 120000 and img ~ '^data:image/(png|webp|jpeg);base64,'),
  created_at timestamptz not null default now(),
  primary key (week, slot)
);
-- frühere Fassung erlaubte nur 1 Kachel pro Person
alter table public.wall_tiles drop constraint if exists wall_tiles_week_email_key;

create or replace function public.wall_week() returns date
language sql stable as $$ select date_trunc('week', now() at time zone 'Europe/Berlin')::date $$;
grant execute on function public.wall_week() to authenticated;

-- Woche, Verfasser und öffentlichen Namen setzt immer die Datenbank
create or replace function public.wall_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members; n int; per int;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  -- Größe der Wand und Kacheln pro Person: settings 'traumwand' = {"n":6,"per":3} (Standard 6 x 6, Kacheln pro Person unbegrenzt)
  select (value->>'n')::int, (value->>'per')::int into n, per from public.settings where key = 'traumwand';
  n := coalesce(n, 6); per := coalesce(per, 0);
  if TG_OP = 'UPDATE' then
    if old.email <> me or old.week <> public.wall_week() then raise exception 'Nur deine Kachel dieser Woche'; end if;
    new.slot := old.slot;
  else
    if new.slot >= n * n then raise exception 'Diese Kachel gibt es nicht'; end if;
    if per > 0 and not public.is_lead() and (select count(*) from public.wall_tiles where week = public.wall_week() and email = me) >= per
      then raise exception 'Höchstens % Kacheln pro Woche', per; end if;
  end if;
  new.week := public.wall_week(); new.email := me; new.created_at := now();
  new.handle := nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), '');
  new.name := public.pub_name(m);
  return new;
end $$;
drop trigger if exists wall_stamp on public.wall_tiles;
create trigger wall_stamp before insert or update on public.wall_tiles for each row execute function public.wall_stamp();

alter table public.wall_tiles enable row level security;
revoke all on public.wall_tiles from anon, authenticated;
grant select, insert, delete on public.wall_tiles to authenticated;
grant update (img) on public.wall_tiles to authenticated;
drop policy if exists wt_read on public.wall_tiles;
drop policy if exists wt_add  on public.wall_tiles;
drop policy if exists wt_upd  on public.wall_tiles;
drop policy if exists wt_del  on public.wall_tiles;
create policy wt_read on public.wall_tiles for select to authenticated using (public.my_role() is not null);
create policy wt_add  on public.wall_tiles for insert to authenticated with check (email = public.my_email() and week = public.wall_week());
create policy wt_upd  on public.wall_tiles for update to authenticated using (email = public.my_email() and week = public.wall_week()) with check (email = public.my_email());
create policy wt_del  on public.wall_tiles for delete to authenticated using ((email = public.my_email() and week = public.wall_week()) or public.is_lead());

-- Fertige Traumwand der Vorwoche kommt als Bild auf die Erfolge-Wand, darunter alle Kacheln mit Namen.
-- Dafür darf der Text eines Erfolgs länger sein (bisher 300 Zeichen).
alter table public.wins drop constraint if exists wins_body_check;
alter table public.wins add  constraint wins_body_check check (char_length(body) between 1 and 3000);

-- ===================== update-32-advent.sql =====================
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

-- ===================== update-33-rookie-rahmen.sql =====================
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

-- ===================== update-34-profil.sql =====================
-- Update 34 (01.12.2026): Volles Profil anderer Personen
-- Wer in der App auf eine Person tippt (Lounge, Erfolge-Wand, Match-Börse, Ranglisten, Empfehlung der Woche,
-- Follower, Memory-Album), sieht deren Profil: Bild mit Rahmen, Rufname + @Name, Stufe, Erfahrungspunkte,
-- Streamer-Typ, Abzeichen, gesammelte Rahmen, Follower und Geschenke.
-- Datenschutz: nie der echte Name eines Creators (nur für Leitung/eigenen Manager wie bisher), keine E-Mail-Inhalte,
-- keine Abgabe-Texte, keine Diamanten/Stunden, kein Feedback. Nur die Zahlen, die für Stufe und Abzeichen nötig sind.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.peer_profile(e text default null, h text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m public.members%rowtype; hh text := lower(regexp_replace(trim(coalesce(h,'')), '^@', '')); mh text;
begin
  if public.my_role() is null then return null; end if;
  if coalesce(e,'') <> '' then select * into m from public.members x where x.email = lower(trim(e));
  elsif hh <> '' then select * into m from public.members x where lower(regexp_replace(trim(coalesce(x.handle,'')), '^@', '')) = hh limit 1;
  end if;
  if m.email is null then return null; end if;
  if public.is_blocked(m.email, m.handle) then return null; end if;
  mh := lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''));
  if m.role = 'creator' and not exists (select 1 from public.roster r where r.handle = mh) then return null; end if;
  return jsonb_build_object(
    'p', jsonb_build_object('email', m.email, 'handle', m.handle, 'name', case when public.may_see_name(m) then m.name else '' end,
           'nick', nullif(trim(m.nick),''), 'avatar', m.avatar, 'role', m.role, 'frame', public.frame_of(m.email),
           'bootcamp', m.bootcamp, 'created_at', m.created_at),
    'xp',    coalesce((select jsonb_agg(jsonb_build_object('creator_email', x.creator_email, 'kind', x.kind, 'ref', x.ref, 'xp', x.xp, 'created_at', x.created_at)) from public.xp_events x where x.creator_email = m.email), '[]'),
    'subs',  coalesce((select jsonb_agg(jsonb_build_object('creator_email', s.creator_email, 'area', s.area, 'points', s.points)) from public.submissions s where s.creator_email = m.email), '[]'),
    'qres',  coalesce((select jsonb_agg(jsonb_build_object('creator_email', q.creator_email, 'quiz', q.quiz, 'result', q.result)) from public.quiz_results q where q.creator_email = m.email), '[]'),
    'bs',    coalesce((select jsonb_agg(jsonb_build_object('month', b.month, 'handle', b.handle, 'days', b.days, 'rank_d', b.rank_d, 'rank_t', b.rank_t)) from public.backstage b where mh <> '' and lower(regexp_replace(trim(b.handle), '^@', '')) = mh), '[]'),
    'goals', (select count(*) from public.goals g where g.creator_email = m.email and g.done),
    'refs',  (select count(*) from public.referrals r where r.recruiter_email = m.email and r.status = 'ok'),
    'md',    (select count(*) from public.mtask_done d where d.creator_email = m.email),
    'streak3', exists (select 1 from public.activity a where a.creator_email = m.email
                 and exists (select 1 from public.activity b where b.creator_email = m.email and b.day = a.day - 1)
                 and exists (select 1 from public.activity c where c.creator_email = m.email and c.day = a.day - 2)),
    'snaps', coalesce((select jsonb_agg(jsonb_build_object('creator_email', s.creator_email, 'kind', s.kind)) from public.snapshots s where s.creator_email = m.email), '[]'),
    'draws', coalesce((select jsonb_agg(jsonb_build_object('creator_email', d.creator_email, 'level', d.level, 'extra_id', d.extra_id)) from public.level_draws d where d.creator_email = m.email), '[]'),
    'followers', (select count(*) from public.follows f where f.followee = m.email),
    'following', (select count(*) from public.follows f where f.follower = m.email),
    'gifts_in',  (select count(*) from public.gifts g where g.to_email = m.email),
    'gifts_out', (select count(*) from public.gifts g where g.from_email = m.email)
  );
end $$;
revoke all on function public.peer_profile(text, text) from public, anon;
grant execute on function public.peer_profile(text, text) to authenticated;
