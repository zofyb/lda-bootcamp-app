-- update-46: Manager Thomas bekommt seine richtige Mailadresse (Zofy 6.12.)
-- Falsch war samekthomas62@gmail.com (und kurz samekthomas19@gmail.com), richtig ist thomassamek19@gmail.com (Zofy 6.12. 17:42).
-- Rolle (manager) und alle Creator-Zuordnungen bleiben erhalten: alle Verweise auf
-- members.email laufen mit "on update cascade" automatisch mit (members.manager_email,
-- roster.manager_email, Termine, Aufgaben usw.). Team-Karte (team.email) wird extra umgestellt.
-- Mehrfaches Ausführen schadet nicht.

do $$
declare
  neu text := 'thomassamek19@gmail.com';
  alt text;
begin
  -- alte Adresse finden: zuerst die bekannte 62er, sonst ein Manager namens Thomas mit anderer Adresse
  select email into alt from public.members where email in ('samekthomas62@gmail.com', 'samekthomas19@gmail.com')
   order by email limit 1;
  if alt is null then
    select email into alt from public.members
     where role = 'manager' and name ilike 'thomas%' and email <> neu
     order by email limit 1;
  end if;

  if alt is null then
    -- keine falsche Adresse mehr da: nur sicherstellen, dass die richtige als Manager drin ist
    insert into public.members (email, role, name) values (neu, 'manager', 'Thomas')
    on conflict (email) do update set role = 'manager',
      name = coalesce(nullif(public.members.name, ''), 'Thomas');
    raise notice 'Thomas: keine falsche Adresse gefunden, % ist als Manager eingetragen.', neu;
    return;
  end if;

  if not exists (select 1 from public.members where email = neu) then
    -- Normalfall: Adresse umschreiben, Zuordnungen wandern per Cascade mit
    update public.members set email = neu where email = alt;
  else
    -- Sonderfall: richtige Adresse gibt es schon (z. B. selbst registriert) -> zusammenführen
    update public.members set role = 'manager', name = coalesce(nullif(name, ''), 'Thomas') where email = neu;
    update public.members set manager_email = neu where manager_email = alt;
    update public.roster  set manager_email = neu where manager_email = alt;
    delete from public.team where email = neu and exists (select 1 from public.team where email = alt);
    delete from public.members where email = alt;
  end if;

  update public.team set email = neu where email = alt;
  raise notice 'Thomas: % -> % umgestellt.', alt, neu;
end $$;

-- Kontrolle: Thomas' Eintrag und Anzahl seiner Creator
select m.email, m.role, m.name,
       (select count(*) from public.members c where c.manager_email = m.email) as creator_in_app,
       (select count(*) from public.roster r where r.manager_email = m.email)  as creator_in_liste
from public.members m
where m.email in ('thomassamek19@gmail.com', 'samekthomas19@gmail.com', 'samekthomas62@gmail.com');
