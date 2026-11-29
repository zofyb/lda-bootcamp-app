-- Update 24: Manager-Wand
-- Eigene Wand nur für Manager und Agenturleitung: Erfolge, Tipps und geteilte Level-Aufstiege der Creator.
-- Nutzt die Tabelle wins (Erfolge-Wand) mit neuer Spalte audience: 'all' = Creator-Wand, 'staff' = Manager-Wand.
-- Creator sehen Beiträge der Manager-Wand nicht. Dazu kurze Kommentare.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.wins add column if not exists audience text not null default 'all';
alter table public.wins add column if not exists kind     text not null default 'erfolg';
alter table public.wins drop constraint if exists wins_audience_chk;
alter table public.wins add  constraint wins_audience_chk check (audience in ('all','staff'));
alter table public.wins drop constraint if exists wins_kind_chk;
alter table public.wins add  constraint wins_kind_chk check (kind in ('erfolg','tipp','level'));

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('lead','manager'), false)
$$;
revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

create table if not exists public.win_comments (
  id         uuid primary key default gen_random_uuid(),
  win_id     uuid not null references public.wins(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  handle     text,
  name       text,
  body       text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);

-- Verfasser setzt immer die Datenbank; Manager-Wand darf etwas mehr Beiträge pro Tag haben (Level-Aufstiege)
create or replace function public.stamp_author() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); h text; n text; k text := TG_ARGV[0];
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select handle, name into h, n from public.members where email = me;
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
drop trigger if exists stamp on public.win_comments;
create trigger stamp before insert on public.win_comments for each row execute function public.stamp_author('email');

grant select, insert, delete on public.win_comments to authenticated;
revoke all on public.win_comments from anon;
alter table public.win_comments enable row level security;

drop policy if exists wi_read on public.wins;
drop policy if exists wi_add  on public.wins;
drop policy if exists wr_read on public.win_reacts;
drop policy if exists wr_add  on public.win_reacts;
create policy wi_read on public.wins for select to authenticated using (
  public.my_role() is not null and (audience = 'all' or public.is_staff()));
create policy wi_add  on public.wins for insert to authenticated with check (
  author_email = public.my_email() and (audience = 'all' or public.is_staff()));
create policy wr_read on public.win_reacts for select to authenticated using (
  exists (select 1 from public.wins w where w.id = win_id));
create policy wr_add  on public.win_reacts for insert to authenticated with check (
  email = public.my_email() and exists (select 1 from public.wins w where w.id = win_id));

drop policy if exists wc_read on public.win_comments;
drop policy if exists wc_add  on public.win_comments;
drop policy if exists wc_del  on public.win_comments;
create policy wc_read on public.win_comments for select to authenticated using (
  exists (select 1 from public.wins w where w.id = win_id));
create policy wc_add  on public.win_comments for insert to authenticated with check (
  email = public.my_email() and exists (select 1 from public.wins w where w.id = win_id));
create policy wc_del  on public.win_comments for delete to authenticated using (
  email = public.my_email() or public.is_lead());

-- Speicher-Anzeige für die Leitung: Größe der Datenbank und aller hochgeladenen Dateien (Warnung in der App ab 70 %)
create or replace function public.usage_info() returns jsonb
language plpgsql stable security definer set search_path = public, storage as $$
begin
  if not public.is_lead() then return null; end if;
  return jsonb_build_object('db', pg_database_size(current_database()),
    'files', (select coalesce(sum((o.metadata->>'size')::bigint),0) from storage.objects o));
end $$;
revoke all on function public.usage_info() from public, anon;
grant execute on function public.usage_info() to authenticated;

-- Folgen (in der App gemerkt) und Geschenke (1 pro Empfänger und Tag, ohne Punkte)
create table if not exists public.follows (
  follower   text not null references public.members(email) on update cascade on delete cascade,
  followee   text not null references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followee),
  check (follower <> followee)
);
create table if not exists public.gifts (
  id         uuid primary key default gen_random_uuid(),
  from_email text not null references public.members(email) on update cascade on delete cascade,
  to_email   text not null references public.members(email) on update cascade on delete cascade,
  kind       text not null,
  msg        text check (char_length(msg) <= 80),
  created_at timestamptz not null default now(),
  opened_at  timestamptz,
  check (from_email <> to_email)
);
create index if not exists gifts_to_idx on public.gifts(to_email);
alter table public.gifts drop constraint if exists gifts_kind_check;
alter table public.gifts drop constraint if exists gifts_kind_chk;
alter table public.gifts add  constraint gifts_kind_chk check (kind in ('traumglas','schluessel','mondschaukel','baku'));

create or replace function public.mutual_follow(a text, b text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.follows where follower = a and followee = b)
     and exists (select 1 from public.follows where follower = b and followee = a)
$$;

create or replace function public.gift_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); r text := public.my_role(); tr text;
begin
  if r is null then raise exception 'kein Zugang'; end if;
  new.from_email := me; new.created_at := now(); new.opened_at := null;
  select role into tr from public.members where email = new.to_email;
  if tr is null then raise exception 'Empfänger unbekannt'; end if;
  if exists (select 1 from public.gifts where from_email = me and to_email = new.to_email
             and (created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date) then
    raise exception 'Heute schon ein Geschenk an diese Person verschickt';
  end if;
  if r in ('lead','manager') then
    if not (tr in ('lead','manager') or public.manages(new.to_email) or r = 'lead') then raise exception 'Empfänger nicht erlaubt'; end if;
  else
    if not (tr = 'creator' and exists (select 1 from public.follows where follower = me and followee = new.to_email)) then raise exception 'Du musst der Person erst folgen'; end if;
  end if;
  return new;
end $$;
drop trigger if exists gift_check on public.gifts;
create trigger gift_check before insert on public.gifts for each row execute function public.gift_check();

create or replace function public.follow_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  new.follower := public.my_email(); new.created_at := now(); return new;
end $$;
drop trigger if exists follow_stamp on public.follows;
create trigger follow_stamp before insert on public.follows for each row execute function public.follow_stamp();

grant select, insert, delete on public.follows to authenticated;
grant select, insert, update on public.gifts to authenticated;
revoke all on public.follows, public.gifts from anon;
alter table public.follows enable row level security;
alter table public.gifts   enable row level security;
drop policy if exists fo_read on public.follows; drop policy if exists fo_add on public.follows; drop policy if exists fo_del on public.follows;
drop policy if exists gi_read on public.gifts;   drop policy if exists gi_add on public.gifts;   drop policy if exists gi_open on public.gifts;
create policy fo_read on public.follows for select to authenticated using (follower = public.my_email() or followee = public.my_email());
create policy fo_add  on public.follows for insert to authenticated with check (follower = public.my_email());
create policy fo_del  on public.follows for delete to authenticated using (follower = public.my_email());
create policy gi_read on public.gifts for select to authenticated using (from_email = public.my_email() or to_email = public.my_email());
create policy gi_add  on public.gifts for insert to authenticated with check (from_email = public.my_email());
create policy gi_open on public.gifts for update to authenticated using (to_email = public.my_email()) with check (to_email = public.my_email());
revoke update on public.gifts from authenticated;
grant update (opened_at) on public.gifts to authenticated;

-- LIVEdream Memory: Sammelalbum (wen man im Spiel schon gefunden hat)
create table if not exists public.memory_album (
  owner      text not null references public.members(email) on update cascade on delete cascade,
  person     text not null references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner, person)
);
create or replace function public.album_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  new.owner := public.my_email(); new.created_at := now(); return new;
end $$;
drop trigger if exists album_stamp on public.memory_album;
create trigger album_stamp before insert on public.memory_album for each row execute function public.album_stamp();
grant select, insert on public.memory_album to authenticated;
revoke all on public.memory_album from anon;
alter table public.memory_album enable row level security;
drop policy if exists ma_read on public.memory_album; drop policy if exists ma_add on public.memory_album;
create policy ma_read on public.memory_album for select to authenticated using (owner = public.my_email());
create policy ma_add  on public.memory_album for insert to authenticated with check (owner = public.my_email());

-- Memory: pro Runde zufällige Leute mit eigenem Profilbild (keine vollständige Liste), und das eigene Album
create or replace function public.memory_people(n int default 6)
returns table(email text, handle text, name text, avatar text, role text)
language sql volatile security definer set search_path = public as $$
  select m.email, m.handle, split_part(coalesce(m.name,''),' ',1), m.avatar, m.role from public.members m
  where public.my_role() is not null and m.email <> public.my_email() and coalesce(m.avatar,'') <> ''
    and not public.is_blocked(m.email, m.handle)
    and (m.role <> 'creator' or exists (select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''))))
  order by random() limit least(greatest(n,1),8)
$$;
create or replace function public.my_album()
returns table(email text, handle text, name text, avatar text, role text, found_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.email, m.handle, split_part(coalesce(m.name,''),' ',1), m.avatar, m.role, a.created_at
  from public.memory_album a join public.members m on m.email = a.person
  where a.owner = public.my_email() order by a.created_at
$$;
revoke all on function public.memory_people(int), public.my_album() from public, anon;
grant execute on function public.memory_people(int), public.my_album() to authenticated;
