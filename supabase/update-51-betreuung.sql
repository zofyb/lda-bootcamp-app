-- Update 51 (08.12.2026): Betreuungsplan (persönliches Mini-Bootcamp pro Creator) + Manager-Tagesplan
-- Betreuungsplan: Manager legt pro Creator Rhythmus, Wochentage, Start und die Reihenfolge der Leitfaden-Kapitel fest.
--   An jedem geplanten Tag steht die nächste Lektion im Tagesplan. Lektion erledigt = 15 Manager-Punkte
--   (höchstens eine pro Creator und Tag), ganzer Plan fertig = 100 Bonus.
-- Tagesplan: höchstens 3 Aufgaben am Tag auf dem Manager-Start, je 10 Punkte, höchstens 30 am Tag.
-- Punkte werden in der App aus diesen Tabellen berechnet (wie alle Manager-Punkte). Manager und Leitung lesen alles
-- (für die Manager-Rangliste), schreiben nur für die eigenen Creator.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.betreuungsplan (
  creator_email  text primary key references public.members(email) on update cascade on delete cascade,
  manager_email  text not null,
  rhythmus       text not null default '1/woche' check (rhythmus ~ '^([1-3]/tag|[1-7]/woche|[1-4]/monat)$'),
  tage           int[] not null default '{0}',
  start          date not null,
  reihenfolge    text[] not null default '{}',
  verschoben_bis date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create table if not exists public.betreuung_lektion (
  id            uuid primary key default gen_random_uuid(),
  creator_email text not null references public.members(email) on update cascade on delete cascade,
  chapter       text not null check (char_length(chapter) <= 20),
  status        text not null check (status in ('ok','skip')),
  day           date not null,
  by_email      text not null,
  at            timestamptz not null default now(),
  unique (creator_email, chapter)
);
create table if not exists public.mgr_tagesplan (
  manager_email text not null,
  day           date not null,
  k             text not null check (char_length(k) <= 120),
  at            timestamptz not null default now(),
  primary key (manager_email, day, k)
);

create or replace function public.btplan_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_lead() or public.manages(new.creator_email)) then raise exception 'kein Zugang'; end if;
  if tg_op = 'INSERT' then new.manager_email := public.my_email(); new.created_at := now(); end if;
  if array_length(new.reihenfolge, 1) > 30 or array_length(new.tage, 1) > 7 then raise exception 'Plan zu lang'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists stamp on public.betreuungsplan;
create trigger stamp before insert or update on public.betreuungsplan for each row execute function public.btplan_stamp();

create or replace function public.btlek_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_lead() or public.manages(new.creator_email)) then raise exception 'kein Zugang'; end if;
  new.by_email := public.my_email(); new.day := (now() at time zone 'Europe/Berlin')::date; new.at := now();
  return new;
end $$;
drop trigger if exists stamp on public.betreuung_lektion;
create trigger stamp before insert or update on public.betreuung_lektion for each row execute function public.btlek_stamp();

create or replace function public.mtp_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() not in ('manager','lead') then raise exception 'kein Zugang'; end if;
  new.manager_email := public.my_email(); new.day := (now() at time zone 'Europe/Berlin')::date; new.at := now();
  if (select count(*) from public.mgr_tagesplan where manager_email = new.manager_email and day = new.day) >= 3 then
    raise exception 'Heute schon 3 Aufgaben erledigt';
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.mgr_tagesplan;
create trigger stamp before insert on public.mgr_tagesplan for each row execute function public.mtp_stamp();

alter table public.betreuungsplan enable row level security;
alter table public.betreuung_lektion enable row level security;
alter table public.mgr_tagesplan enable row level security;

drop policy if exists bp_read on public.betreuungsplan; drop policy if exists bp_add on public.betreuungsplan;
drop policy if exists bp_upd on public.betreuungsplan; drop policy if exists bp_del on public.betreuungsplan;
create policy bp_read on public.betreuungsplan for select to authenticated using (public.my_role() in ('manager','lead') or creator_email = public.my_email());
create policy bp_add on public.betreuungsplan for insert to authenticated with check (public.is_lead() or public.manages(creator_email));
create policy bp_upd on public.betreuungsplan for update to authenticated using (public.is_lead() or public.manages(creator_email));
create policy bp_del on public.betreuungsplan for delete to authenticated using (public.is_lead() or public.manages(creator_email));

drop policy if exists bl_read on public.betreuung_lektion; drop policy if exists bl_add on public.betreuung_lektion; drop policy if exists bl_del on public.betreuung_lektion;
create policy bl_read on public.betreuung_lektion for select to authenticated using (public.my_role() in ('manager','lead') or creator_email = public.my_email());
create policy bl_add on public.betreuung_lektion for insert to authenticated with check (public.is_lead() or public.manages(creator_email));
create policy bl_del on public.betreuung_lektion for delete to authenticated using (public.is_lead() or (public.manages(creator_email) and day = (now() at time zone 'Europe/Berlin')::date));

drop policy if exists mt_read on public.mgr_tagesplan; drop policy if exists mt_add on public.mgr_tagesplan;
create policy mt_read on public.mgr_tagesplan for select to authenticated using (public.my_role() in ('manager','lead'));
create policy mt_add on public.mgr_tagesplan for insert to authenticated with check (manager_email = public.my_email());
