-- Update 25 (29.11.2026): volle Namen + @Namen bei Geschenken, Folgen und Memory
-- Creator sehen in der Tabelle members nur sich selbst und ihren Manager.
-- Damit Follower-Liste, Geschenke und Folgen-Knöpfe funktionieren, liefert peer_people()
-- Name, @Name, Profilbild und Rolle für genau die Personen, die die App gerade anzeigt.
create or replace function public.peer_people(emails text[])
returns table(email text, handle text, name text, avatar text, role text)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, m.name, m.avatar, m.role from public.members m
  where public.my_role() is not null
    and m.email = any(emails)
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  limit 500
$$;
revoke all on function public.peer_people(text[]) from public, anon;
grant execute on function public.peer_people(text[]) to authenticated;

-- Memory: voller Name statt nur Vorname
create or replace function public.memory_people(n int default 6)
returns table(email text, handle text, name text, avatar text, role text)
language sql volatile security definer set search_path = public as $$
  select m.email, m.handle, coalesce(m.name,''), m.avatar, m.role from public.members m
  where public.my_role() is not null and m.email <> public.my_email() and coalesce(m.avatar,'') <> ''
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  order by random() limit least(greatest(n,1),8)
$$;
create or replace function public.my_album()
returns table(email text, handle text, name text, avatar text, role text, found_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, coalesce(m.name,''), m.avatar, m.role, a.created_at
  from public.memory_album a join public.members m on m.email = a.person
  where a.owner = public.my_email() order by a.created_at
$$;
revoke all on function public.memory_people(int), public.my_album() from public, anon;
grant execute on function public.memory_people(int), public.my_album() to authenticated;
