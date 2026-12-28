-- Update 70: Zwei Ansichten für Creator, die auch Manager sind (Zofy 28.12.2026, Sandro @sandroh4711)
-- Das Creator-Konto bleibt Creator (Punkte, Level, Ranglisten, eigener Manager bleiben).
-- Mit dem Häkchen "auch Manager" kann die Person oben zwischen Creator- und Manager-Ansicht wechseln.
-- In der Manager-Ansicht liefert my_role() 'manager', damit greifen alle Manager-Rechte für die eigenen Creator.
-- Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.members add column if not exists also_manager boolean not null default false;
alter table public.members add column if not exists view_manager boolean not null default false;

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

-- Sandro bekommt das Häkchen
update public.members set also_manager = true
 where role = 'creator' and lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) = 'sandroh4711';

-- Prüfen (nur lesen): muss genau eine Zeile mit also_manager = true zeigen
select handle, role, also_manager, view_manager, manager_email
  from public.members
 where lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) = 'sandroh4711';
