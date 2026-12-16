-- Update 67 (16.12.2026): 1:1-Termine – einmalige Zeiten + Wunschzeit-Anfragen (Zofy 16.12.)
-- 1) Freie Zeiten können "jede Woche" (wie bisher) oder "nur einmal" an einem bestimmten Datum gelten (Spalte avail.day).
-- 2) Creator können beim eigenen Manager eine Wunschzeit AUSSERHALB der festen Zeiten anfragen. Der Manager bestätigt oder lehnt ab.
--    Bestätigt er, wird daraus ein normaler gebuchter Termin. An gesperrten Tagen (avail_off) ist keine Anfrage möglich.
-- Braucht update-14-termine.sql. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

-- 1) Einmalige Zeiten: day gesetzt = gilt nur an diesem Datum; day leer = jede Woche am weekday
alter table public.avail add column if not exists day date;

-- Buchen: wie bisher, aber einmalige Zeiten zählen nur an ihrem Datum
create or replace function public.book_slot(st timestamptz, t text) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); mg text := public.my_manager();
        loc timestamp := st at time zone 'Europe/Berlin'; a public.avail;
begin
  if coalesce(public.my_role(),'') <> 'creator' then return 'role'; end if;
  if mg is null then return 'missing'; end if;
  if st < now() + interval '1 hour' then return 'late'; end if;
  if st > now() + interval '8 weeks' then return 'missing'; end if;
  if exists (select 1 from public.bookings where creator_email = me and starts_at > now()) then return 'has'; end if;
  if exists (select 1 from public.avail_off where owner_email = mg and day = loc::date) then return 'missing'; end if;
  select * into a from public.avail
   where owner_email = mg
     and (case when day is null then weekday = extract(isodow from loc)::int else day = loc::date end)
     and loc::time >= t_from and loc::time + make_interval(mins => minutes) <= t_to
     and (extract(epoch from (loc::time - t_from))::int / 60) % minutes = 0
   order by t_from limit 1;
  if not found then return 'missing'; end if;
  begin
    insert into public.bookings(owner_email, creator_email, starts_at, minutes, how, topic)
    values (mg, me, st, a.minutes, a.how, left(nullif(trim(coalesce(t,'')),''), 500));
  exception when unique_violation then return 'taken';
  end;
  return 'ok';
end $$;

-- 2) Wunschzeit-Anfragen
create table if not exists public.booking_requests (
  id            uuid primary key default gen_random_uuid(),
  owner_email   text not null references public.members(email) on update cascade on delete cascade,
  creator_email text not null references public.members(email) on update cascade on delete cascade,
  starts_at     timestamptz not null,
  minutes       int  not null default 30 check (minutes between 10 and 180),
  how           text not null default 'WhatsApp-Anruf' check (char_length(how) <= 60),
  topic         text check (char_length(topic) <= 500),
  status        text not null default 'offen' check (status in ('offen','ok','nein')),
  created_at    timestamptz not null default now(),
  decided_at    timestamptz
);
create index if not exists booking_requests_owner on public.booking_requests(owner_email, status);

grant select on public.booking_requests to authenticated;
revoke all on public.booking_requests from anon;
alter table public.booking_requests enable row level security;
drop policy if exists br_staff on public.booking_requests;
drop policy if exists br_creator on public.booking_requests;
-- Leitung sieht alles, Manager nur Anfragen an sich, Creator nur die eigenen. Geändert wird nur über die Funktionen unten.
create policy br_staff on public.booking_requests for select to authenticated
  using (public.is_lead() or (owner_email = public.my_email() and public.my_role() = 'manager'));
create policy br_creator on public.booking_requests for select to authenticated
  using (public.my_role() = 'creator' and creator_email = public.my_email());

-- Creator fragt an: eigener Manager, mind. 1 Stunde und höchstens 8 Wochen im Voraus, nicht an gesperrten Tagen,
-- kein offener Termin und keine andere offene Anfrage
create or replace function public.request_slot(st timestamptz, mins int, h text, t text) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); mg text := public.my_manager();
        loc timestamp := st at time zone 'Europe/Berlin';
begin
  if coalesce(public.my_role(),'') <> 'creator' then return 'role'; end if;
  if mg is null then return 'missing'; end if;
  if st < now() + interval '1 hour' then return 'late'; end if;
  if st > now() + interval '8 weeks' then return 'far'; end if;
  if exists (select 1 from public.avail_off where owner_email = mg and day = loc::date) then return 'off'; end if;
  if exists (select 1 from public.bookings where creator_email = me and starts_at > now()) then return 'has'; end if;
  if exists (select 1 from public.booking_requests where creator_email = me and status = 'offen' and starts_at > now()) then return 'open'; end if;
  insert into public.booking_requests(owner_email, creator_email, starts_at, minutes, how, topic)
  values (mg, me, st, greatest(10, least(180, coalesce(mins,30))),
          case when h in ('WhatsApp-Anruf','Videoanruf','Telefon') then h else 'WhatsApp-Anruf' end,
          left(nullif(trim(coalesce(t,'')),''), 500));
  return 'ok';
end $$;

-- Creator zieht die eigene offene Anfrage zurück
create or replace function public.cancel_request(rid uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  delete from public.booking_requests where id = rid and creator_email = public.my_email() and status = 'offen';
  return case when found then 'ok' else 'missing' end;
end $$;

-- Manager (bzw. Leitung) bestätigt oder lehnt ab. Bestätigt = normaler Termin in bookings.
create or replace function public.decide_request(rid uuid, ok boolean) returns text
language plpgsql security definer set search_path = public as $$
declare r public.booking_requests;
begin
  select * into r from public.booking_requests where id = rid;
  if not found or r.status <> 'offen' then return 'missing'; end if;
  if not (public.is_lead() or (r.owner_email = public.my_email() and public.my_role() = 'manager')) then return 'role'; end if;
  if ok then
    if r.starts_at < now() then return 'late'; end if;
    begin
      insert into public.bookings(owner_email, creator_email, starts_at, minutes, how, topic)
      values (r.owner_email, r.creator_email, r.starts_at, r.minutes, r.how, r.topic);
    exception when unique_violation then return 'taken';
    end;
  end if;
  update public.booking_requests set status = case when ok then 'ok' else 'nein' end, decided_at = now() where id = rid;
  return 'ok';
end $$;

revoke all on function public.request_slot(timestamptz, int, text, text) from public, anon;
revoke all on function public.cancel_request(uuid) from public, anon;
revoke all on function public.decide_request(uuid, boolean) from public, anon;
grant execute on function public.request_slot(timestamptz, int, text, text) to authenticated;
grant execute on function public.cancel_request(uuid) to authenticated;
grant execute on function public.decide_request(uuid, boolean) to authenticated;

-- Kontrolle: muss 2× true zeigen
select exists (select 1 from information_schema.columns where table_schema='public' and table_name='avail' and column_name='day') as einmalige_zeiten,
       exists (select 1 from information_schema.tables  where table_schema='public' and table_name='booking_requests') as anfragen;
