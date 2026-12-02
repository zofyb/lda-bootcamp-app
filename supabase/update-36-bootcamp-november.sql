-- update-36: Bootcamp November 2026 nachtragen (Punkte aus der Tabelle "Bootcamp-Punkte 11.26.xlsx")
-- In Supabase: SQL Editor > New query > alles einfügen > Run. Darf mehrfach laufen (ändert nichts doppelt).
--
-- Was passiert:
-- 1) Für alle, die bestanden haben (ab 10 Punkten), wird der Bootcamp-Haken gesetzt (Liste + Mitglied).
--    Damit sehen sie das Bestanden-Abzeichen, den Bootcamp-Rahmen und die Urkunde, und bekommen 200 EP.
-- 2) Für jedes Thema mit 1 oder 2 Punkten wird eine bewertete Abgabe eingetragen (50 EP je Abgabe).
--    Bei Bestandenen werden auch Themen mit 0 Punkten eingetragen, damit ihr Bootcamp abgeschlossen ist.
-- 3) Wer noch nicht in der App registriert ist (z. B. @clefpac.media), wird übersprungen.
--    Einfach erneut ausführen, sobald sich die Person registriert hat.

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

-- 1) Bootcamp-Haken für Bestandene
update public.roster r set bootcamp = true
  from _bc b where r.handle = b.handle
   and (select coalesce(sum(x),0) from unnest(b.p) x) >= 10;
update public.members m set bootcamp = true
  from _bc b where lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = b.handle
   and m.role = 'creator'
   and (select coalesce(sum(x),0) from unnest(b.p) x) >= 10;

-- 2) Abgaben eintragen (Datum = Abgabefrist des Themas)
insert into public.submissions (creator_email, area, note, submitted_at, points, rated_at)
select m.email, t.n, 'Aus der Bootcamp-Tabelle November nachgetragen',
       coalesce(a.deadline::timestamptz + interval '20 hours', '2026-11-29 20:00+01'),
       t.pts, '2026-11-30 12:00+01'
from _bc b
join public.members m on m.role = 'creator'
  and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = b.handle
cross join lateral unnest(b.p) with ordinality as t(pts, n)
join public.areas a on a.n = t.n
where t.pts is not null
  and (t.pts > 0 or (select coalesce(sum(x),0) from unnest(b.p) x) >= 10)
on conflict (creator_email, area) do update
  set points = excluded.points, rated_at = excluded.rated_at;

-- Kontrolle: wer wurde eingetragen?
select b.handle,
       (select coalesce(sum(x),0) from unnest(b.p) x) as punkte_tabelle,
       m.email is not null as registriert,
       m.bootcamp,
       (select count(*) from public.submissions s where s.creator_email = m.email) as abgaben,
       (select coalesce(sum(points),0) from public.submissions s where s.creator_email = m.email) as punkte_app
from _bc b
left join public.members m on m.role = 'creator'
  and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = b.handle
order by punkte_tabelle desc;
