-- Update 70: Zwei Ansichten für Creator, die auch Manager sind (Zofy 28.12.2026, Sandro @sandroh4711)
-- Das Creator-Konto bleibt Creator (Punkte, Level, Ranglisten, eigener Manager bleiben).
-- Mit dem Häkchen "auch Manager" kann die Person oben zwischen Creator- und Manager-Ansicht wechseln.
-- In der Manager-Ansicht liefert my_role() 'manager', damit greifen alle Manager-Rechte für die eigenen Creator.
-- Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.members add column if not exists also_manager boolean not null default false;
alter table public.members add column if not exists view_manager boolean not null default false;
-- Agent-E-Mail aus Backstage, falls sie nicht die Login-Adresse ist: der Backstage-Upload ordnet die Creator dann trotzdem diesem Konto zu
alter table public.members add column if not exists agent_email text;

-- Rolle: in der Manager-Ansicht 'manager' (ohne TikTok-Liste-Pflicht), sonst wie bisher
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case when m.role = 'creator' and m.also_manager and m.view_manager then 'manager' else m.role end
  from public.members m
  where m.email = public.my_email()
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator'
      or (m.also_manager and m.view_manager)
      or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
$$;

-- Login-Prüfung: Creator, die auch Manager sind, kommen auch ohne TikTok-Liste rein
create or replace function public.is_member(e text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.members m
    where m.email = lower(trim(e))
      and not public.is_blocked(m.email, m.handle)
      and (m.role <> 'creator' or m.also_manager or exists (
        select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  )
$$;

-- Ansicht wechseln (nur das eigene Konto, nur mit Häkchen "auch Manager")
create or replace function public.set_my_view(mgr boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.members set view_manager = coalesce(mgr, false) and also_manager
   where email = public.my_email() and role = 'creator';
end $$;
revoke all on function public.set_my_view(boolean) from public, anon;
grant execute on function public.set_my_view(boolean) to authenticated;

-- Schutz: niemand kann sein eigener Manager werden (auch nicht über TikTok-Liste oder Backstage-Upload).
-- Zeigt eine Zuordnung auf die eigene Adresse, bleibt der bisherige Manager stehen.
create or replace function public.no_self_manager() returns trigger
language plpgsql as $$
begin
  if new.manager_email is not null and lower(new.manager_email) = lower(new.email) then
    new.manager_email := case when tg_op = 'UPDATE' and lower(coalesce(old.manager_email,'')) <> lower(new.email) then old.manager_email else null end;
  end if;
  return new;
end $$;
drop trigger if exists no_self_manager on public.members;
create trigger no_self_manager before insert or update of manager_email on public.members
  for each row execute function public.no_self_manager();

-- Betreuung enger (28.12.): Manager lesen Betreuungspläne, Lektionen und Beiträge nur noch für IHRE Creator,
-- den Tagesplan nur für sich selbst. Plan und Lektionsstand sieht der Creator selbst nicht mehr (die App zeigt sie ihm ohnehin nicht). Vorher konnte jedes Manager-Konto technisch alle lesen (die App zeigte es nicht an).
-- Wichtig, weil Sandro als Manager sonst Einträge seines eigenen Managers über ihn lesen könnte.
drop policy if exists bp_read on public.betreuungsplan;
create policy bp_read on public.betreuungsplan for select to authenticated using (public.is_lead() or public.manages(creator_email));
drop policy if exists bl_read on public.betreuung_lektion;
create policy bl_read on public.betreuung_lektion for select to authenticated using (public.is_lead() or public.manages(creator_email));
drop policy if exists bpo_read on public.betreuung_post;
create policy bpo_read on public.betreuung_post for select to authenticated using (public.is_lead() or public.manages(creator_email) or creator_email = public.my_email());
drop policy if exists mt_read on public.mgr_tagesplan;
create policy mt_read on public.mgr_tagesplan for select to authenticated using (public.is_lead() or manager_email = public.my_email());

-- Sag's uns nur für die Leitung (Zofy 28.12.): anonyme Nachrichten liest nur die Agenturleitung.
-- Manager und Creator sehen nur, was die Leitung veröffentlicht hat. Vorher konnten alle Manager alles lesen.
drop policy if exists q_read on public.questions;
create policy q_read on public.questions for select to authenticated using (
  public.is_lead() or (published and public.my_role() is not null));

-- Sandro bekommt das Häkchen
-- (Seine Backstage-Agent-E-Mail steht nur in der Kopie in den Projektdateien, nicht im öffentlichen Repo;
--  sonst unter Teilnehmer > Person > "Agent-E-Mail in Backstage" eintragen.)
update public.members set also_manager = true
 where role = 'creator' and lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) = 'sandroh4711';

-- Prüfen (nur lesen): muss genau eine Zeile mit also_manager = true zeigen
select handle, role, also_manager, view_manager, agent_email, manager_email
  from public.members
 where lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) = 'sandroh4711';
