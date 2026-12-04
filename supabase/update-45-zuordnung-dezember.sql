-- Update 45: Creator-Zuordnung Dezember (Zofy 4.12.)
-- 1) @unbekannt_leon bekommt Zofy als Managerin (im Backstage stand nur die Agentur-Mail).
-- 2) Diese 5 Creator stehen nicht mehr im Backstage (1.–3.12.) und sind raus:
--    @denisdeg1, @ellylhacc_, @kuno_78, @marcuslemke855, @vanuu_111
--    Sie werden von der TikTok-Liste genommen. Damit können sie sich nicht registrieren und nicht einloggen.
--    (Keiner von ihnen hatte schon ein Konto in der App.)
-- Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

-- 1) @unbekannt_leon zu Zofy (Zofys Mail wird aus ihrer eigenen Zeile @zofyb genommen)
update public.roster
   set manager_email = (select manager_email from public.roster where handle = 'zofyb')
 where handle = 'unbekannt_leon';
update public.members m
   set manager_email = r.manager_email
  from public.roster r
 where m.role = 'creator' and r.handle = 'unbekannt_leon'
   and lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')) = 'unbekannt_leon';

-- 2) Ausgeschiedene Creator von der TikTok-Liste nehmen (= kein Zugang mehr)
delete from public.roster
 where handle in ('denisdeg1', 'ellylhacc_', 'kuno_78', 'marcuslemke855', 'vanuu_111');

-- Kontrolle: sollte 1 Zeile mit Manager zeigen, 0 der 5 Namen
select handle, manager_email from public.roster
 where handle in ('unbekannt_leon', 'denisdeg1', 'ellylhacc_', 'kuno_78', 'marcuslemke855', 'vanuu_111');
