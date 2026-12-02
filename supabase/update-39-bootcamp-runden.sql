-- Update 39 (02.12.2026): Bootcamp-Runden + Januar-Bootcamp 2027
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run
--
-- Was passiert:
-- 1) Jede Person bekommt ihre Bootcamp-Runde (members.bc_round, z. B. '2026-11' oder '2027-01').
--    Die laufende Runde ergibt sich aus dem Startdatum unter "Themen & Start".
-- 2) Startdatum Januar-Bootcamp: Montag, 4. Januar 2027 (Woche 1: 4.–10.1., Woche 4: 25.–31.1.).
--    Bewerbungsschluss: Sonntag, 27. Dezember 2026, 24 Uhr (beides unter "Themen & Start" änderbar).
-- 3) November-Teilnehmer bekommen die Runde '2026-11'. Bestandene bleiben bestanden (Urkunde zeigt November 2026)
--    und können sich nicht mehr bewerben. Nicht Bestandene dürfen sich neu bewerben.
-- 4) Wird jemand für eine neue Runde angenommen, der eine alte Runde nicht bestanden hat, startet er bei null:
--    alte Abgaben, Fortschritt und Vorher-/Nachher-Bilder wandern ins Archiv (bootcamp_archive, nichts wird gelöscht).
--    Die Erfahrungspunkte dafür bleiben (Eintrag "Bootcamp, frühere Runde").
-- 5) Top 5 zeigt nur die laufende Runde.

alter table public.members   add column if not exists bc_round text;
alter table public.boot_apps add column if not exists round text;

create table if not exists public.bootcamp_archive (
  id            uuid primary key default gen_random_uuid(),
  creator_email text not null,
  round         text,
  kind          text not null,          -- 'submission' | 'progress' | 'snapshot'
  data          jsonb not null,
  archived_at   timestamptz not null default now()
);
alter table public.bootcamp_archive enable row level security;
revoke all on public.bootcamp_archive from anon, authenticated;

-- Laufende Runde = Monat des Startdatums
create or replace function public.bc_round_now() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select left(value, 7) from public.settings where key = 'start' and value ~ '^\d{4}-\d{2}-\d{2}$'),
                  to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM'))
$$;
revoke all on function public.bc_round_now() from public, anon;
grant execute on function public.bc_round_now() to authenticated;

create or replace function public.bc_points(e text) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(points), 0)::int from public.submissions where creator_email = e
$$;
revoke all on function public.bc_points(text) from public, anon, authenticated;

-- ---------- Einmalig: bisherige Teilnehmer einer Runde zuordnen ----------
-- November: alle 13 aus der November-Tabelle
update public.members m set bc_round = '2026-11'
 where m.role = 'creator' and m.bc_round is null
   and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) in (select handle from public.bootcamp_pending);
-- Schon über die App fürs Bootcamp angenommen: Januar
update public.members m set bc_round = '2027-01'
  from public.boot_apps a
 where a.creator_email = m.email and a.status = 'ja' and m.bc_round is null and m.bootcamp;
update public.boot_apps set round = '2027-01' where round is null;
-- Alle anderen, die bisher den Bootcamp-Haken hatten, gehören zur alten Runde (keine automatische Januar-Teilnahme)
update public.members set bc_round = '2026-11' where role = 'creator' and bootcamp and bc_round is null;
-- Liste: Bootcamp-Haken nur noch für Bestandene und für Angenommene der neuen Runde
update public.roster r set bootcamp = false
 where r.bootcamp
   and r.handle not in (select handle from public.bootcamp_pending where passed)
   and not exists (select 1 from public.members m where m.role = 'creator' and m.bc_round = '2027-01'
                   and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = r.handle);

-- Startdatum + Bewerbungsschluss Januar 2027
insert into public.settings (key, value) values ('start', '2027-01-04')
  on conflict (key) do update set value = excluded.value;
insert into public.settings (key, value) values ('bc_apply_until', '2026-12-27')
  on conflict (key) do update set value = excluded.value;

-- November-Punkte, die erst bei Registrierung übertragen werden, bekommen auch die Runde '2026-11'
create or replace function public.bootcamp_apply(e text) returns void
language plpgsql security definer set search_path = public as $$
declare h text;
begin
  select lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) into h
    from public.members where email = e and role = 'creator';
  if coalesce(h,'') = '' or not exists (select 1 from public.bootcamp_pending where handle = h) then return; end if;
  update public.members set bc_round = '2026-11' where email = e and bc_round is null;
  if exists (select 1 from public.bootcamp_pending where handle = h and passed) then
    update public.members set bootcamp = true where email = e;
    update public.roster  set bootcamp = true where handle = h;
  end if;
  -- Wer schon für eine neue Runde angenommen ist, bekommt keine alten Punkte mehr in die neue Runde
  if exists (select 1 from public.members where email = e and bc_round is distinct from '2026-11') then return; end if;
  insert into public.submissions (creator_email, area, note, submitted_at, points, rated_at)
  select e, p.area, 'Aus der Bootcamp-Tabelle nachgetragen', p.submitted_at, p.points, now()
    from public.bootcamp_pending p join public.areas a on a.n = p.area
   where p.handle = h and (p.points > 0 or p.passed)
  on conflict (creator_email, area) do update set points = excluded.points;
end $$;
revoke all on function public.bootcamp_apply(text) from public, anon, authenticated;

-- ---------- Bewerben (Creator) ----------
-- Antworten: ok | text | nein | schon (läuft gerade) | fertig (hat bestanden) | zu (Bewerbungsschluss vorbei)
create or replace function public.apply_bootcamp(msg text) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members%rowtype; cur text := public.bc_round_now(); bis text;
begin
  if public.my_role() is distinct from 'creator' then return 'nein'; end if;
  if char_length(coalesce(trim(msg),'')) < 20 or char_length(msg) > 3000 then return 'text'; end if;
  select * into m from public.members where email = me;
  if public.bc_points(me) >= 10 then return 'fertig'; end if;
  if m.bootcamp and coalesce(m.bc_round, cur) = cur then return 'schon'; end if;
  select value into bis from public.settings where key = 'bc_apply_until';
  if bis ~ '^\d{4}-\d{2}-\d{2}$' and (now() at time zone 'Europe/Berlin')::date > bis::date then return 'zu'; end if;
  insert into public.boot_apps(creator_email, note, status, created_at, decided_at, decided_by, round)
  values (me, trim(msg), 'offen', now(), null, null, cur)
  on conflict (creator_email) do update set note = excluded.note, status = 'offen', created_at = now(), decided_at = null, decided_by = null, round = excluded.round
    where boot_apps.status <> 'ja' or boot_apps.round is distinct from excluded.round;
  return 'ok';
end $$;

-- ---------- Entscheiden (nur Agenturleitung) ----------
-- ok = true: Bootcamp für die laufende Runde frei. Wer eine alte Runde nicht bestanden hat, startet bei null.
create or replace function public.decide_bootcamp(c text, ok boolean) returns text
language plpgsql security definer set search_path = public as $$
declare h text; old text; cur text := public.bc_round_now(); n int; last_at timestamptz;
begin
  if not public.is_lead() then raise exception 'Keine Berechtigung'; end if;
  update public.boot_apps set status = case when ok then 'ja' else 'nein' end, decided_at = now(), decided_by = public.my_email(),
         round = coalesce(round, cur)
    where creator_email = c;
  if ok then
    select bc_round, handle into old, h from public.members where email = c;
    if old is distinct from cur and public.bc_points(c) < 10 then
      select count(*), max(submitted_at) into n, last_at from public.submissions where creator_email = c;
      if n > 0 then
        insert into public.xp_events (creator_email, kind, ref, xp, created_at)
        values (c, 'bootcamp', coalesce(old, 'alt'), n * 50, coalesce(last_at, now()))
        on conflict (creator_email, kind, ref) do update set xp = public.xp_events.xp + excluded.xp;
      end if;
      insert into public.bootcamp_archive (creator_email, round, kind, data)
        select c, old, 'submission', to_jsonb(s) from public.submissions s where s.creator_email = c;
      insert into public.bootcamp_archive (creator_email, round, kind, data)
        select c, old, 'progress', to_jsonb(p) from public.progress p where p.creator_email = c;
      insert into public.bootcamp_archive (creator_email, round, kind, data)
        select c, old, 'snapshot', to_jsonb(s) from public.snapshots s where s.creator_email = c;
      delete from public.submissions where creator_email = c;
      delete from public.progress    where creator_email = c;
      delete from public.snapshots   where creator_email = c;
    end if;
    update public.members set bootcamp = true, bc_round = case when public.bc_points(c) >= 10 then bc_round else cur end
     where email = c;
    if h is not null then update public.roster set bootcamp = true where handle = lower(regexp_replace(trim(h), '^@', '')); end if;
  end if;
  return 'ok';
end $$;
revoke all on function public.apply_bootcamp(text), public.decide_bootcamp(text, boolean) from public, anon;
grant execute on function public.apply_bootcamp(text), public.decide_bootcamp(text, boolean) to authenticated;

-- ---------- Top 5: nur die laufende Runde ----------
create or replace function public.top5()
returns table (place int, handle text)
language sql stable security definer set search_path = public as $$
  select (row_number() over (order by t.total desc, t.last_at asc))::int as place,
         coalesce(nullif(m.handle,''), public.pub_name(m)) as handle
  from (
    select s.creator_email, sum(s.points) as total, max(s.submitted_at) as last_at
    from public.submissions s
    where s.points is not null
    group by s.creator_email
    having sum(s.points) > 0
  ) t
  join public.members m on m.email = t.creator_email and m.role = 'creator'
   and m.bootcamp and coalesce(m.bc_round, public.bc_round_now()) = public.bc_round_now()
  where public.my_role() is not null
  order by t.total desc, t.last_at asc
  limit 5
$$;

-- Kontrolle: wer ist in welcher Runde?
select coalesce(m.bc_round, 'laufende Runde') as runde,
       '@' || lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) as tiktok,
       m.bootcamp as bootcamp_haken,
       public.bc_points(m.email) as punkte,
       public.bc_points(m.email) >= 10 as bestanden
  from public.members m
 where m.role = 'creator' and (m.bootcamp or m.bc_round is not null)
 order by runde, punkte desc;
