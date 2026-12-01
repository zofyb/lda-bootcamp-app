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
