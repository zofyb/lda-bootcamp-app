-- Go-Paket 09.12.2026: update-54 bis update-59 in einem. Einmal komplett im Supabase SQL-Editor ausführen (alles markieren, Run).
-- Ganz am Ende steht der Datenverbrauch-Check (nur lesen). Sein Ergebnis zeigt der Editor unten an: bitte Screenshot an Claude.

-- ================= update-54-chat-reaktionen.sql =================
-- update-54: Reaktionen auf Lounge-Nachrichten (Zofy 8.12.2026, Variante A)
-- Nachricht antippen -> Leiste mit 6 festen Emojis. Eine Reaktion pro Person und Nachricht
-- (anderes Emoji tippen = ersetzen, gleiches nochmal = entfernen). Verschwindet mit der Nachricht.
create table if not exists public.chat_reactions (
  msg_id     uuid not null references public.chat_msgs(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  emoji      text not null check (emoji in ('💜','😂','🔥','👏','😮','🙏')),
  created_at timestamptz not null default now(),
  primary key (msg_id, email)
);
create index if not exists chat_reactions_at on public.chat_reactions(created_at);

create or replace function public.chat_react_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade für den Chat gesperrt'; end if;
  if tg_op = 'INSERT' and (select count(*) from public.chat_reactions where email = me and created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Bitte kurz Pause, zu viele Reaktionen'; end if;
  new.email := me; new.created_at := now();
  return new;
end $$;
drop trigger if exists chat_react_stamp on public.chat_reactions;
create trigger chat_react_stamp before insert or update on public.chat_reactions
  for each row execute function public.chat_react_stamp();

alter table public.chat_reactions enable row level security;
revoke all on public.chat_reactions from anon, authenticated;
grant select, insert, update, delete on public.chat_reactions to authenticated;
drop policy if exists crx_read on public.chat_reactions;
drop policy if exists crx_add  on public.chat_reactions;
drop policy if exists crx_upd  on public.chat_reactions;
drop policy if exists crx_del  on public.chat_reactions;
create policy crx_read on public.chat_reactions for select to authenticated using (public.my_role() is not null);
create policy crx_add  on public.chat_reactions for insert to authenticated with check (email = public.my_email());
create policy crx_upd  on public.chat_reactions for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy crx_del  on public.chat_reactions for delete to authenticated using (email = public.my_email() or public.is_lead());


-- ================= update-55-erfolge-kommentare.sql =================
-- Update 55 (8.12.2026): Kommentare auf der Erfolge-Wand für alle (Zofy, Variante B)
-- - Creator, Manager und Leitung können unter Erfolgen kommentieren (Tabelle win_comments gibt es seit update-24).
-- - Gleicher Wortfilter wie im Lounge-Chat (chat_bad, inkl. eigener Wörter der Leitung in settings 'chatfilter').
-- - Wer im Lounge-Chat gesperrt ist (chat_muted), kann auch nicht kommentieren.
-- - Melden-Knopf: Meldungen sieht nur die Leitung, sie kann behalten, löschen oder sperren.
-- - Wer einen Erfolg geteilt hat, darf Kommentare darunter löschen.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.wc_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade gesperrt für Chat und Kommentare'; end if;
  new.body := trim(new.body);
  if public.chat_bad(new.body) then raise exception 'Kommentar enthält ein gesperrtes Wort'; end if;
  if (select count(*) from public.win_comments where email = me and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Bitte kurz Pause, zu viele Kommentare'; end if;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists wc_guard on public.win_comments;
create trigger wc_guard before insert on public.win_comments for each row execute function public.wc_guard();

create index if not exists win_comments_win on public.win_comments(win_id);

-- Wer den Erfolg geteilt hat, darf Kommentare darunter löschen
drop policy if exists wc_del on public.win_comments;
create policy wc_del on public.win_comments for delete to authenticated using (
  email = public.my_email() or public.is_lead()
  or exists (select 1 from public.wins w where w.id = win_id and w.author_email = public.my_email()));

-- Meldungen
create table if not exists public.win_comment_reports (
  comment_id uuid not null references public.win_comments(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, email)
);
revoke all on public.win_comment_reports from anon, authenticated;
grant select, insert, delete on public.win_comment_reports to authenticated;
alter table public.win_comment_reports enable row level security;
drop policy if exists wcr_read on public.win_comment_reports;
drop policy if exists wcr_add  on public.win_comment_reports;
drop policy if exists wcr_del  on public.win_comment_reports;
create policy wcr_read on public.win_comment_reports for select to authenticated using (email = public.my_email() or public.is_lead());
create policy wcr_add  on public.win_comment_reports for insert to authenticated with check (
  email = public.my_email() and public.my_role() is not null
  and exists (select 1 from public.win_comments c where c.id = comment_id));
create policy wcr_del  on public.win_comment_reports for delete to authenticated using (public.is_lead());


-- ================= update-56-silvester.sql =================
-- Update 56: Silvester-Aufgabe (Zofy 8.12.2026)
-- Vom 27.12.2026 bis 1.1.2027 holen sich Creator den Silvesterrahmen mit drei Aufgaben:
--   1. Live-Ziel 2027 nach fester Formel in die Lounge hängen (Tabelle ziele_2027, RPC set_ziel2027)
--   2. Besten Live-Moment 2026 auf der Erfolge-Wand teilen (wins, Text beginnt mit „Mein bester Live-Moment 2026:“)
--   3. 5 Geschenke verschicken (gifts seit 27.12.)
-- finish_silvester prüft alles selbst und setzt members.silvester_done. Der Rahmen bleibt danach für immer.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.members add column if not exists silvester_done timestamptz;

create table if not exists public.ziele_2027 (
  email      text primary key references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  ziel       text not null check (char_length(ziel) between 1 and 500),
  updated_at timestamptz not null default now()
);

create or replace function public.set_ziel2027(z text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is distinct from 'creator' then raise exception 'Nur für Creator'; end if;
  if now() < timestamptz '2026-12-27 00:00 Europe/Berlin' then raise exception 'Die Silvester-Aufgabe startet am 27.12.'; end if;
  if now() >= timestamptz '2027-02-01 00:00 Europe/Berlin' then raise exception 'Die Ziele 2027 sind vorbei'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  z := nullif(trim(z), '');
  if z is null then delete from public.ziele_2027 where email = me; return; end if;
  if now() >= timestamptz '2027-01-02 00:00 Europe/Berlin' and not exists (select 1 from public.ziele_2027 where email = me)
    then raise exception 'Die Silvester-Aufgabe ist vorbei'; end if;
  if public.chat_bad(z) then raise exception 'Der Text enthält ein gesperrtes Wort'; end if;
  insert into public.ziele_2027(email, handle, name, ziel, updated_at)
    values (me, nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), ''), public.pub_name(m), left(z, 500), now())
    on conflict (email) do update set handle = excluded.handle, name = excluded.name, ziel = excluded.ziel, updated_at = now();
end $$;
revoke all on function public.set_ziel2027(text) from public, anon;
grant execute on function public.set_ziel2027(text) to authenticated;

alter table public.ziele_2027 enable row level security;
revoke all on public.ziele_2027 from anon, authenticated;
grant select, delete on public.ziele_2027 to authenticated;
drop policy if exists z27_read on public.ziele_2027;
drop policy if exists z27_del  on public.ziele_2027;
create policy z27_read on public.ziele_2027 for select to authenticated using (public.my_role() is not null);
create policy z27_del  on public.ziele_2027 for delete to authenticated using (email = public.my_email() or public.is_lead());

create or replace function public.finish_silvester() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members%rowtype; t0 timestamptz := timestamptz '2026-12-27 00:00 Europe/Berlin';
begin
  if public.my_role() is distinct from 'creator' then return null; end if;
  select * into m from public.members where email = me;
  if m.silvester_done is not null then return m.silvester_done; end if;
  if now() < t0 or now() >= timestamptz '2027-01-02 00:00 Europe/Berlin' then return null; end if;
  if not exists (select 1 from public.ziele_2027 where email = me) then return null; end if;
  if not exists (select 1 from public.wins where author_email = me and body like 'Mein bester Live-Moment 2026:%' and created_at >= t0) then return null; end if;
  if (select count(*) from public.gifts where from_email = me and created_at >= t0) < 5 then return null; end if;
  update public.members set silvester_done = now() where email = me;
  return now();
end $$;
revoke all on function public.finish_silvester() from public, anon;
grant execute on function public.finish_silvester() to authenticated;


-- ================= update-57-rahmen-dauerhaft.sql =================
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


-- ================= update-58-rising-star-rahmen.sql =================
-- Update 58 (08.12.2026): Rising-Star-Rahmen (Stufe 3) in den vier Themen
-- Wie beim Rookie: vier Varianten auf Stufe 3. draw_level_reward (Update 33) gibt jedem den Rahmen seines Themas
-- (Feuer, Eis, Schatten, Natur), das seit dem Rookie-Rahmen feststeht. Bilder und Clips liegen in der App (frames/rising-*).
insert into public.extras (title, note, path, sort, level, variant, audience, category)
select v.title, null, v.path, 910 + v.n, 3, true, 'all', 'Freischaltungen'
from (values
  (1, 'Profilrahmen Glutschwinge',   'frame:rising-feuer'),
  (2, 'Profilrahmen Frostschwinge',  'frame:rising-eis'),
  (3, 'Profilrahmen Silberschwinge', 'frame:rising-schatten'),
  (4, 'Profilrahmen Waldschwinge',   'frame:rising-natur')
) as v(n, title, path)
where not exists (select 1 from public.extras x where x.path = v.path);


-- ================= update-59-handy-pc-downloads.sql =================
-- Update 59 (09.12.2026): Stufen-Downloads getrennt nach Handy- und PC-Streamern (Zofy 2.12.)
-- extras.device: 'pc' oder 'handy' = nur für diese Streamer, leer = für alle.
-- members.stream_device: einmal gewählt, danach fest (der Creator kann es nicht selbst ändern; die Leitung kann es hier im SQL zurücksetzen).
alter table public.extras  add column if not exists device text check (device in ('pc','handy'));
alter table public.members add column if not exists stream_device text check (stream_device in ('pc','handy'));

create or replace function public.set_stream_device(d text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  if d not in ('pc','handy') then raise exception 'ungültig'; end if;
  update public.members set stream_device = d where email = public.my_email() and stream_device is null;
end $$;
revoke all on function public.set_stream_device(text) from public, anon;
grant execute on function public.set_stream_device(text) to authenticated;


-- ===== GANZ AM ENDE: Datenverbrauch-Check (nur lesen, ändert nichts; Zofy 8.12.) =====
-- Das Ergebnis dieser Abfrage zeigt der SQL-Editor unten an: bitte Screenshot an Claude.
-- Nur lesen, ändert nichts: welche Tabellen und Dateien sind am größten?
(select 'Tabelle' as art, relname::text as name, n_live_tup::text as anzahl,
        pg_size_pretty(pg_total_relation_size(relid)) as groesse, pg_total_relation_size(relid) as bytes
   from pg_stat_user_tables where schemaname = 'public'
   order by pg_total_relation_size(relid) desc limit 15)
union all
(select 'Speicher gesamt', bucket_id, count(*)::text,
        pg_size_pretty(sum((metadata->>'size')::bigint)), sum((metadata->>'size')::bigint)
   from storage.objects group by bucket_id)
union all
(select 'Datei', bucket_id || ' / ' || name, to_char(created_at, 'DD.MM.'),
        pg_size_pretty((metadata->>'size')::bigint), (metadata->>'size')::bigint
   from storage.objects order by (metadata->>'size')::bigint desc nulls last limit 20)
order by art, bytes desc;
