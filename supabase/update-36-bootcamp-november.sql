-- update-36: Bootcamp November 2026 nachtragen (Punkte aus der Tabelle "Bootcamp-Punkte 11.26.xlsx")
-- In Supabase: SQL Editor > New query > alles einfügen > Run. Darf mehrfach laufen (zählt nichts doppelt).
--
-- Was passiert:
-- 1) Die Punkte aller 13 Teilnehmer werden vorgemerkt (Tabelle bootcamp_pending).
-- 2) Wer schon registriert ist, bekommt sie sofort: bewertete Abgaben (50 EP je Thema mit Punkten).
--    Bei Bestandenen werden auch Themen mit 0 Punkten eingetragen, damit ihr Bootcamp abgeschlossen ist.
-- 3) Bestandene bekommen den Bootcamp-Haken: Bestanden-Abzeichen, Bootcamp-Rahmen, Urkunde, 200 EP.
-- 4) Wer sich später registriert (z. B. @clefpac.media), bekommt alles automatisch bei der Registrierung.
--    Nichts muss erneut ausgeführt werden.

create table if not exists public.bootcamp_pending (
  handle       text not null,
  area         int  not null,
  points       int  not null check (points between 0 and 2),
  submitted_at timestamptz not null,
  passed       boolean not null default false,
  primary key (handle, area)
);
alter table public.bootcamp_pending enable row level security;
revoke all on public.bootcamp_pending from anon, authenticated;

-- Überträgt vorgemerkte Punkte eines Creators in die App (läuft bei Registrierung automatisch)
create or replace function public.bootcamp_apply(e text) returns void
language plpgsql security definer set search_path = public as $$
declare h text;
begin
  select lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) into h
    from public.members where email = e and role = 'creator';
  if coalesce(h,'') = '' or not exists (select 1 from public.bootcamp_pending where handle = h) then return; end if;
  if exists (select 1 from public.bootcamp_pending where handle = h and passed) then
    update public.members set bootcamp = true where email = e;
    update public.roster  set bootcamp = true where handle = h;
  end if;
  insert into public.submissions (creator_email, area, note, submitted_at, points, rated_at)
  select e, p.area, 'Aus der Bootcamp-Tabelle nachgetragen', p.submitted_at, p.points, now()
    from public.bootcamp_pending p join public.areas a on a.n = p.area
   where p.handle = h and (p.points > 0 or p.passed)
  on conflict (creator_email, area) do update set points = excluded.points;
end $$;
revoke all on function public.bootcamp_apply(text) from public, anon, authenticated;

create or replace function public.bootcamp_pending_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.bootcamp_apply(new.email);
  return new;
end $$;
drop trigger if exists bootcamp_pending_on_member on public.members;
create trigger bootcamp_pending_on_member after insert or update of handle on public.members
  for each row execute function public.bootcamp_pending_trg();

-- Punkte November vormerken
drop table if exists _bc;
create temp table _bc (handle text primary key, p int[]);
insert into _bc values
  ('clefpac.media',     array[2,2,2,2,2,1,0,0]),
  ('bvbhexe44',         array[0,0,0,0,0,0,0,0]),
  ('melubricks',        array[2,2,2,2,2,1,2,2]),
  ('kalleburg',         array[0,1,0,0,0,0,0,0]),
  ('yasuki1508',        array[0,0,0,0,null,null,null,null]),
  ('cynnova0',          array[1,0,1,1,0,1,1,0]),
  ('johnpunkt_',        array[2,2,2,2,2,1,2,2]),
  ('nathaliehlawatsch', array[2,2,2,2,0,2,2,2]),
  ('dennis110595',      array[0,0,0,0,0,0,0,0]),
  ('einfachtobi',       array[1,0,0,0,0,0,0,0]),
  ('heidi.545',         array[1,1,2,2,2,1,1,0]),
  ('jenniferfeie',      array[2,2,2,2,2,2,2,1]),
  ('many0910',          array[2,2,1,2,2,2,0,0]);

insert into public.bootcamp_pending (handle, area, points, submitted_at, passed)
select b.handle, t.n, t.pts,
       (date '2026-11-08' + ((t.n::int - 1) / 2) * 7)::timestamp + interval '20 hours',
       (select coalesce(sum(x),0) from unnest(b.p) x) >= 10
from _bc b cross join lateral unnest(b.p) with ordinality as t(pts, n)
where t.pts is not null
on conflict (handle, area) do update set points = excluded.points, passed = excluded.passed;

-- Bestandene auch in der Liste markieren (falls sie sich erst später registrieren)
update public.roster r set bootcamp = true
  from (select distinct handle from public.bootcamp_pending where passed) p where r.handle = p.handle;

-- Schon registrierte sofort eintragen
select public.bootcamp_apply(m.email) from public.members m
 where m.role = 'creator'
   and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) in (select handle from _bc);

-- Kontrolle
select b.handle,
       (select coalesce(sum(x),0) from unnest(b.p) x) as punkte_tabelle,
       m.email is not null as registriert,
       coalesce(m.bootcamp, false) as bootcamp,
       (select count(*) from public.submissions s where s.creator_email = m.email) as abgaben,
       (select coalesce(sum(points),0) from public.submissions s where s.creator_email = m.email) as punkte_app
from _bc b
left join public.members m on m.role = 'creator'
  and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = b.handle
order by punkte_tabelle desc;
