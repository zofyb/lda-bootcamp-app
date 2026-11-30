-- Update 27 (30.11.2026): Klarnamen bleiben anonym
-- Neu: Feld "Wie willst du genannt werden?" (members.nick).
-- Andere Creator sehen nur noch diesen Namen + @TikTok-Namen, nie den echten Namen.
-- Den echten Namen sehen nur die Agenturleitung und der eigene Manager.
-- Creator können Name und Rufname im Profil selbst ändern (den @Namen nicht).

alter table public.members add column if not exists nick text;

-- Öffentlicher Name einer Person: bei Creatorn Rufname, sonst @TikTok-Name (nie der echte Name)
create or replace function public.pub_name(m public.members) returns text
language sql immutable as $$
  select case when m.role = 'creator'
    then coalesce(nullif(trim(m.nick),''), '@' || nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), ''), 'Creator')
    else coalesce(nullif(trim(m.nick),''), m.name) end
$$;

-- Darf ich den echten Namen dieser Person sehen? (ich selbst, Agenturleitung, ihr Manager, Team untereinander)
create or replace function public.may_see_name(m public.members) returns boolean
language sql stable security definer set search_path = public as $$
  select m.email = public.my_email() or public.is_lead() or m.manager_email = public.my_email()
      or (m.role <> 'creator' and public.is_staff())
$$;

-- Registrierung: Rufname gleich mit speichern
drop function if exists public.claim_member(text, text, text);
create or replace function public.claim_member(nm text, h text, nk text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := public.my_email(); hh text := lower(regexp_replace(trim(coalesce(h,'')), '^@', '')); r public.roster%rowtype;
begin
  if e = '' then return 'no_login'; end if;
  if public.is_blocked(e, hh) then return 'blocked'; end if;
  if exists (select 1 from public.members where email = e) then return 'exists'; end if;
  select * into r from public.roster where handle = hh;
  if not found then return 'not_on_list'; end if;
  if exists (select 1 from public.members where lower(regexp_replace(trim(coalesce(handle,'')), '^@', '')) = hh) then return 'taken'; end if;
  insert into public.members (email, role, name, nick, handle, manager_email, bootcamp)
  values (e, 'creator', coalesce(nullif(trim(nm),''), r.name, hh), nullif(left(trim(coalesce(nk,'')), 40), ''), hh, r.manager_email, r.bootcamp);
  return 'ok';
end $$;
revoke all on function public.claim_member(text, text, text) from public, anon;
grant execute on function public.claim_member(text, text, text) to authenticated;

-- Profil bearbeiten: echter Name + Rufname (der @Name bleibt gesperrt)
create or replace function public.save_my_names(nm text, nk text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := public.my_email();
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  if nullif(trim(coalesce(nm,'')),'') is null then return 'name_fehlt'; end if;
  update public.members set name = left(trim(nm), 80), nick = nullif(left(trim(coalesce(nk,'')), 40), '') where email = e;
  -- Rufname auch in bestehenden Beiträgen (Match-Börse, Erfolge-Wand) aktualisieren
  update public.match_posts p set name = public.pub_name(m) from public.members m where m.email = e and p.author_email = e;
  update public.wins w set name = public.pub_name(m) from public.members m where m.email = e and w.author_email = e;
  update public.win_comments c set name = public.pub_name(m) from public.members m where m.email = e and c.email = e;
  return 'ok';
end $$;
revoke all on function public.save_my_names(text, text) from public, anon;
grant execute on function public.save_my_names(text, text) to authenticated;

-- Beiträge: statt echtem Namen den öffentlichen Namen speichern
create or replace function public.stamp_author() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); h text; n text; k text := TG_ARGV[0];
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select m.handle, public.pub_name(m) into h, n from public.members m where m.email = me;
  new := jsonb_populate_record(new, jsonb_build_object(k, me, 'handle', h, 'name', n));
  if TG_TABLE_NAME = 'match_posts' then
    if new.live_at < now() - interval '1 hour' or new.live_at > now() + interval '14 days' then raise exception 'Zeitpunkt nicht möglich'; end if;
    if new.days = '{}' then new.days := null; end if;
    new.until := new.live_at + case when new.days is null then interval '3 hours' else interval '7 days' end;
    if (select count(*) from public.match_posts where author_email = me and until > now()) >= 3 then raise exception 'Höchstens 3 offene Inserate'; end if;
  elsif TG_TABLE_NAME = 'wins' then
    if new.path is not null and new.path not like me || '/%' then raise exception 'ungültiger Pfad'; end if;
    if new.audience = 'staff' then
      if not public.is_staff() then raise exception 'kein Zugang'; end if;
      if (select count(*) from public.wins where author_email = me and audience = 'staff' and created_at > now() - interval '1 day') >= 20 then raise exception 'Höchstens 20 Beiträge pro Tag'; end if;
    else
      new.kind := 'erfolg';
      if (select count(*) from public.wins where author_email = me and audience = 'all' and created_at > now() - interval '1 day') >= 5 then raise exception 'Höchstens 5 Erfolge pro Tag'; end if;
    end if;
  end if;
  return new;
end $$;

-- Echte Namen aus bestehenden Beiträgen entfernen (für alle lesbar)
update public.match_posts p set name = public.pub_name(m) from public.members m where m.email = p.author_email;
update public.wins w set name = public.pub_name(m) from public.members m where m.email = w.author_email;
update public.win_comments c set name = public.pub_name(m) from public.members m where m.email = c.email;

-- Personen für Geschenke, Follower, Erfolge-Wand, Match-Börse: echter Name nur, wenn ich ihn sehen darf
drop function if exists public.peer_people(text[]);
create or replace function public.peer_people(emails text[])
returns table(email text, handle text, name text, nick text, avatar text, role text)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, case when public.may_see_name(m) then m.name else '' end, nullif(trim(m.nick),''), m.avatar, m.role
  from public.members m
  where public.my_role() is not null
    and m.email = any(emails)
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  limit 500
$$;
revoke all on function public.peer_people(text[]) from public, anon;
grant execute on function public.peer_people(text[]) to authenticated;

-- Memory: nur öffentlicher Name
drop function if exists public.memory_people(int);
create or replace function public.memory_people(n int default 6)
returns table(email text, handle text, name text, nick text, avatar text, role text)
language sql volatile security definer set search_path = public as $$
  select m.email, m.handle, case when public.may_see_name(m) then coalesce(m.name,'') else '' end, nullif(trim(m.nick),''), m.avatar, m.role from public.members m
  where public.my_role() is not null and m.email <> public.my_email() and coalesce(m.avatar,'') <> ''
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  order by random() limit least(greatest(n,1),8)
$$;
drop function if exists public.my_album();
create or replace function public.my_album()
returns table(email text, handle text, name text, nick text, avatar text, role text, found_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, case when public.may_see_name(m) then coalesce(m.name,'') else '' end, nullif(trim(m.nick),''), m.avatar, m.role, a.created_at
  from public.memory_album a join public.members m on m.email = a.person
  where a.owner = public.my_email() order by a.created_at
$$;
revoke all on function public.memory_people(int), public.my_album() from public, anon;
grant execute on function public.memory_people(int), public.my_album() to authenticated;

-- Bootcamp-Top-5: ohne @Namen Rufname statt Vorname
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
  where public.my_role() is not null
  order by t.total desc, t.last_at asc
  limit 5
$$;
