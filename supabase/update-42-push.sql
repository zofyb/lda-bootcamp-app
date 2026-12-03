-- Update 42 (03.12.2026): Push-Benachrichtigungen aufs Handy (Zofy 3.12., alle Ideen A–I)
-- Kostenlos über Web Push (Apple, Google, Mozilla). Verschickt wird über die Edge Function "push".
--
-- Creator bekommen Bescheid bei:
--   A neue Aufgabe (Leitung oder Manager)            -> Art 'aufgabe'
--   B Nachweis geprüft / Bootcamp-Thema bewertet       -> Art 'nachweis'
--   C Glückwunsch vom Manager oder der Leitung         -> Art 'glueckwunsch'
--   D neue Kampagne im Kalender, neues Adventstürchen  -> Art 'neu'
--   E Bootcamp: Bewerbung entschieden, neue Woche offen, Erinnerung vor Wochenende, Bewerbungsschluss -> Art 'bootcamp'
--   F nach 5 Tagen ohne App: "Dein Tagesbonus wartet"  -> Art 'pause'
-- Manager und Leitung bekommen Bescheid bei:
--   G neuer Nachweis zum Prüfen / neue Bootcamp-Abgabe -> Art 'pruefen'
--   H neue App-Meldung (nur Leitung)                   -> Art 'meldung'
--   I Creator ist eine Stufe aufgestiegen              -> Art 'stufe'
-- Jede Person kann jede Art beim Werkzeug einzeln abschalten (Tabelle push_prefs).
-- Benachrichtigungen enthalten nie Klarnamen, nur @TikTok-Namen.
-- Wer etwas selbst auslöst, bekommt dazu keine Benachrichtigung.
--
-- Braucht die Erweiterungen pg_net (Funktion aufrufen) und pg_cron (Erinnerungen am Morgen und Abend).
-- Beide werden unten eingeschaltet. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

create extension if not exists pg_net with schema extensions;
do $$ begin
  create extension if not exists pg_cron with schema pg_catalog;
exception when others then raise notice 'pg_cron: %', sqlerrm;
end $$;

-- ---------- Tabellen ----------
create table if not exists public.push_subs (
  endpoint   text primary key check (char_length(endpoint) <= 1000),
  email      text not null references public.members(email) on update cascade on delete cascade,
  p256dh     text not null check (char_length(p256dh) <= 200),
  auth       text not null check (char_length(auth) <= 100),
  device     text check (device is null or char_length(device) <= 200),
  created_at timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);
create index if not exists push_subs_email on public.push_subs(email);

create table if not exists public.push_prefs (
  email      text primary key references public.members(email) on update cascade on delete cascade,
  off        text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.push_outbox (
  id         bigserial primary key,
  email      text not null,
  kind       text not null,
  title      text not null,
  body       text not null,
  url        text not null default '/',
  dedup      text unique,
  created_at timestamptz not null default now(),
  sent_at    timestamptz,
  result     text
);
create index if not exists push_outbox_open on public.push_outbox(id) where sent_at is null;

create table if not exists public.push_keys (
  id         int primary key default 1 check (id = 1),
  pub        text not null,
  priv       jsonb not null,
  created_at timestamptz not null default now()
);

-- Stufen, die schon gemeldet wurden (damit jeder Aufstieg nur einmal gemeldet wird)
create table if not exists public.push_levels (
  email text not null references public.members(email) on update cascade on delete cascade,
  n     int  not null,
  at    timestamptz not null default now(),
  primary key (email, n)
);

alter table public.push_subs   enable row level security;
alter table public.push_prefs  enable row level security;
alter table public.push_outbox enable row level security;
alter table public.push_keys   enable row level security;
alter table public.push_levels enable row level security;
-- Kein direkter Zugriff aus der App, alles läuft über die Funktionen unten
revoke all on public.push_subs, public.push_prefs, public.push_outbox, public.push_keys, public.push_levels from anon, authenticated;
grant all on public.push_subs, public.push_prefs, public.push_outbox, public.push_keys, public.push_levels to service_role;
grant usage, select on sequence public.push_outbox_id_seq to service_role;

-- ---------- Kern: vormerken und Funktion anstoßen ----------
create or replace function public.push_kick() returns void
language plpgsql security definer set search_path = public as $$
begin
  -- höchstens ein Aufruf pro Vorgang
  if current_setting('lda.push_kicked', true) = '1' then return; end if;
  perform set_config('lda.push_kicked', '1', true);
  begin
    perform net.http_post(
      url := 'https://pvdzircodmfojbhwimoc.supabase.co/functions/v1/push',
      body := '{}'::jsonb,
      headers := '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds := 8000);
  exception when others then raise warning 'push_kick: %', sqlerrm;
  end;
end $$;

-- Ist die Person noch aktiv (nicht gesperrt, Creator noch auf der Liste)?
create or replace function public.push_active(e text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m
    where m.email = e and not public.is_blocked(m.email, m.handle)
      and (m.role <> 'creator' or exists (
        select 1 from public.roster r where r.handle = lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', '')))))
$$;

-- @TikTok-Name für Texte (nie den Klarnamen)
create or replace function public.push_at(e text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select '@' || regexp_replace(trim(m.handle), '^@', '') from public.members m
                   where m.email = e and coalesce(trim(m.handle),'') <> ''), 'Ein Creator')
$$;

create or replace function public.push_enqueue(p_emails text[], p_kind text, p_title text, p_body text,
                                               p_url text default '/', p_dedup text default null)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_emails is null or cardinality(p_emails) = 0 then return 0; end if;
  insert into public.push_outbox(email, kind, title, body, url, dedup)
  select q.e, p_kind, left(p_title, 80), left(coalesce(p_body,''), 180), coalesce(p_url, '/'),
         case when p_dedup is null then null else p_dedup || ':' || q.e end
  from (select distinct lower(x) as e from unnest(p_emails) x where x is not null) q
  where (p_kind = 'test' or q.e <> public.my_email())
    and exists (select 1 from public.push_subs s where s.email = q.e)
    and not exists (select 1 from public.push_prefs p where p.email = q.e and p_kind = any(p.off))
    and public.push_active(q.e)
  on conflict (dedup) do nothing;
  get diagnostics n = row_count;
  if n > 0 then perform public.push_kick(); end if;
  return n;
end $$;

-- ---------- Für die Edge Function (nur Server) ----------
create or replace function public.push_claim(p_limit int default 300)
returns table(id bigint, endpoint text, p256dh text, auth text, title text, body text, url text, kind text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  -- Was länger als 12 Stunden liegen blieb (z. B. Funktion war noch nicht eingerichtet), wird nicht mehr verschickt
  update public.push_outbox set sent_at = now(), result = 'zu alt' where sent_at is null and created_at < now() - interval '12 hours';
  return query
  with c as (
    update public.push_outbox o set sent_at = now()
    where o.id in (select x.id from public.push_outbox x where x.sent_at is null order by x.id limit p_limit for update skip locked)
    returning o.id, o.email, o.title, o.body, o.url, o.kind)
  select c.id, s.endpoint, s.p256dh, s.auth, c.title, c.body, c.url, c.kind
  from c join public.push_subs s on s.email = c.email;
end $$;

create or replace function public.push_done(p_ids bigint[], p_res text[], p_dead text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.push_outbox o set result = left(r.res, 200)
    from unnest(p_ids, p_res) as r(id, res) where o.id = r.id;
  delete from public.push_subs where endpoint = any(coalesce(p_dead, '{}'));
end $$;

revoke all on function public.push_kick(), public.push_active(text), public.push_at(text),
  public.push_enqueue(text[], text, text, text, text, text), public.push_claim(int), public.push_done(bigint[], text[], text[])
  from public, anon, authenticated;
grant execute on function public.push_claim(int), public.push_done(bigint[], text[], text[]) to service_role;

-- ---------- Für die App ----------
create or replace function public.push_public_key() returns text
language sql stable security definer set search_path = public as $$
  select pub from public.push_keys where id = 1
$$;

-- Dieses Gerät anmelden (oder auf die aktuelle Person umschreiben, z. B. nach Anmelden mit anderem Konto)
create or replace function public.push_save(ep text, k text, a text, dev text default null) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email();
begin
  if public.my_role() is null then return 'nein'; end if;
  if ep is null or ep !~ '^https://' or char_length(ep) > 1000 or coalesce(k,'') = '' or coalesce(a,'') = '' then return 'fehler'; end if;
  insert into public.push_subs(endpoint, email, p256dh, auth, device)
  values (ep, me, k, a, left(dev, 200))
  on conflict (endpoint) do update set email = me, p256dh = excluded.p256dh, auth = excluded.auth,
    device = excluded.device, seen_at = now();
  -- höchstens 8 Geräte pro Person
  delete from public.push_subs where email = me and endpoint in (
    select endpoint from public.push_subs where email = me order by seen_at desc offset 8);
  return 'ok';
end $$;

create or replace function public.push_remove(ep text) returns void
language sql security definer set search_path = public as $$
  delete from public.push_subs where endpoint = ep and email = public.my_email()
$$;

create or replace function public.push_prefs_get() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce((select off from public.push_prefs where email = public.my_email()), '{}')
$$;

create or replace function public.push_prefs_set(o text[]) returns text[]
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); v text[];
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select coalesce(array_agg(distinct x), '{}') into v from unnest(coalesce(o, '{}')) x
   where x in ('aufgabe','nachweis','glueckwunsch','neu','bootcamp','pause','pruefen','meldung','stufe');
  insert into public.push_prefs(email, off, updated_at) values (me, v, now())
  on conflict (email) do update set off = excluded.off, updated_at = now();
  return v;
end $$;

-- Probe-Benachrichtigung an die eigenen Geräte (höchstens eine pro Minute)
create or replace function public.push_test() returns int
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then return 0; end if;
  return public.push_enqueue(array[public.my_email()], 'test', 'So sieht es aus',
    'Ab jetzt sagt dir die LIVEdream Academy hier Bescheid.', '/', 'test:' || to_char(now(), 'YYYYMMDDHH24MI'));
end $$;

-- I: Die App meldet die aktuelle Stufe eines Creators. Beim ersten Mal wird nur gemerkt (kein Alarm für alte Aufstiege),
-- danach geht jeder neue Aufstieg einmal an den Manager und die Agenturleitung.
create or replace function public.push_level(n int) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); first boolean; got int; nm text; mgr text;
begin
  if public.my_role() is distinct from 'creator' or n is null or n < 1 or n > 7 then return; end if;
  first := not exists (select 1 from public.push_levels where email = me);
  if first then
    insert into public.push_levels(email, n) select me, g from generate_series(1, n) g on conflict do nothing;
    return;
  end if;
  insert into public.push_levels(email, n) values (me, n) on conflict do nothing;
  get diagnostics got = row_count;
  if got = 0 or n < 2 then return; end if;
  -- auch übersprungene Stufen als gemeldet merken
  insert into public.push_levels(email, n) select me, g from generate_series(1, n) g on conflict do nothing;
  nm := (array['Newcomer','Rookie','Rising Star','Performer','Pro','Elite','Legend'])[n];
  select manager_email into mgr from public.members where email = me;
  begin
    perform public.push_enqueue(
      array_append(array(select email from public.members where role = 'lead'), mgr),
      'stufe', public.push_at(me) || ' ist aufgestiegen', 'Jetzt Stufe ' || n || ': ' || nm || '. Zeit für einen Glückwunsch?',
      '/?go=uebersicht', 'stufe:' || me || ':' || n);
  exception when others then raise warning 'push: %', sqlerrm; end;
end $$;

revoke all on function public.push_public_key(), public.push_save(text, text, text, text), public.push_remove(text),
  public.push_prefs_get(), public.push_prefs_set(text[]), public.push_test(), public.push_level(int) from public, anon;
grant execute on function public.push_public_key(), public.push_save(text, text, text, text), public.push_remove(text),
  public.push_prefs_get(), public.push_prefs_set(text[]), public.push_test(), public.push_level(int) to authenticated;

-- ---------- A: neue Aufgabe ----------
create or replace function public.push_auftrag(aid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare a public.auftraege; r text[];
begin
  select * into a from public.auftraege where id = aid;
  if a.id is null then return; end if;
  select array_agg(m.email) into r from public.members m
   where m.role = 'creator'
     and (a.target = 'alle' or (a.target = 'team' and m.manager_email = a.author_email) or m.email = any(a.recipients));
  perform public.push_enqueue(r, 'aufgabe',
    case a.period when 'tag' then 'Neue Tagesaufgabe' when 'woche' then 'Neue Wochenaufgabe' else 'Neue Monatsaufgabe' end,
    left(a.body, 150), '/?go=start', 'auftrag:' || a.id);
end $$;
revoke all on function public.push_auftrag(uuid) from public, anon, authenticated;

create or replace function public.push_t_auftrag() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    -- Aufgaben für den nächsten Zeitraum kommen am Starttag um 9 Uhr (push_tick)
    if new.start <= (now() at time zone 'Europe/Berlin')::date then perform public.push_auftrag(new.id); end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_new on public.auftraege;
create trigger push_new after insert on public.auftraege for each row execute function public.push_t_auftrag();

-- Wochenaufgabe vom Manager (ältere Funktion)
create or replace function public.push_t_mtask() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform public.push_enqueue(array(select email from public.members where role = 'creator' and manager_email = new.manager_email),
      'aufgabe', 'Neue Wochenaufgabe von deinem Manager', left(new.body, 150), '/?go=start', 'mtask:' || new.id);
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_new on public.mtasks;
create trigger push_new after insert on public.mtasks for each row execute function public.push_t_mtask();

-- ---------- B + G: Aufgaben-Nachweise ----------
create or replace function public.push_t_nachweis() returns trigger
language plpgsql security definer set search_path = public as $$
declare a public.auftraege; mgr text; pk text;
begin
  begin
    select * into a from public.auftraege where id = new.task_id;
    if new.status = 'offen' and (tg_op = 'INSERT' or old.status <> 'offen') then
      -- G: an wer die Aufgabe gestellt hat und an den Manager des Creators
      select manager_email into mgr from public.members where email = new.creator_email;
      perform public.push_enqueue(array[a.author_email, mgr], 'pruefen', 'Neuer Nachweis zum Prüfen',
        public.push_at(new.creator_email) || ': ' || left(coalesce(a.body,''), 120), '/?go=auftraege');
    elsif tg_op = 'UPDATE' and new.status in ('ok','nein') and new.status is distinct from old.status then
      -- B: an den Creator
      pk := a.period || ':' || to_char(a.start, 'YYYY-MM-DD');
      if new.status = 'ok' then
        perform public.push_enqueue(array[new.creator_email], 'nachweis', 'Aufgabe genehmigt',
          case when exists (select 1 from public.xp_events x where x.creator_email = new.creator_email and x.kind = 'auftrag'
                              and x.ref = pk and x.created_at = now())
               then 'Stark! +' || a.xp || ' EP sind dir gutgeschrieben.'
               else 'Stark! Dein Nachweis ist angenommen.' end,
          '/?go=start');
      else
        perform public.push_enqueue(array[new.creator_email], 'nachweis', 'Dein Nachweis braucht noch etwas',
          coalesce('Hinweis: ' || left(new.reason, 140), 'Schau in der App nach und reiche ihn nochmal ein.'), '/?go=start');
      end if;
    end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_change on public.auftrag_nachweise;
create trigger push_change after insert or update on public.auftrag_nachweise for each row execute function public.push_t_nachweis();

-- ---------- B + G: Bootcamp-Abgaben ----------
create or replace function public.push_t_submission() returns trigger
language plpgsql security definer set search_path = public as $$
declare mgr text; t text;
begin
  begin
    select title into t from public.areas where n = new.area;
    if tg_op = 'INSERT' then
      -- G: an den Manager, ohne Manager an die Agenturleitung
      select manager_email into mgr from public.members where email = new.creator_email;
      perform public.push_enqueue(
        case when mgr is not null then array[mgr] else array(select email from public.members where role = 'lead') end,
        'pruefen', 'Neue Bootcamp-Abgabe',
        public.push_at(new.creator_email) || ' hat Thema ' || new.area || coalesce(' (' || t || ')', '') || ' abgegeben.',
        '/?go=bewerten');
    elsif new.points is not null and new.points is distinct from old.points then
      -- B: an den Creator
      perform public.push_enqueue(array[new.creator_email], 'nachweis', 'Thema ' || new.area || ' ist bewertet',
        new.points || ' von 2 Punkten' || coalesce(': ' || left(nullif(trim(new.feedback),''), 120), '.'),
        '/?go=lernen&learn=bootcamp', 'bewertet:' || new.id || ':' || new.points);
    end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_change on public.submissions;
create trigger push_change after insert or update on public.submissions for each row execute function public.push_t_submission();

-- ---------- C: Glückwunsch ----------
create or replace function public.push_t_cheer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform public.push_enqueue(array[new.to_email], 'glueckwunsch',
      case when (select role from public.members where email = new.from_email) = 'lead'
           then 'Glückwunsch von der Agenturleitung' else 'Glückwunsch von deinem Manager' end,
      left(new.body, 160), '/?go=start');
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_new on public.cheers;
create trigger push_new after insert on public.cheers for each row execute function public.push_t_cheer();

-- ---------- D: neue Kampagne im Kalender ----------
create or replace function public.push_t_calendar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if new.status = 'live' and new.audience = 'all' and new.kind in ('tiktok','livedream')
       and new.ends >= (now() at time zone 'Europe/Berlin')::date
       and (tg_op = 'INSERT' or old.status is distinct from 'live') then
      perform public.push_enqueue(array(select email from public.members where role in ('creator','manager')),
        'neu', 'Neue Kampagne im Kalender', left(new.title, 150), '/?go=kalender', 'cal:' || new.id);
    end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_change on public.calendar;
create trigger push_change after insert or update on public.calendar for each row execute function public.push_t_calendar();

-- ---------- E: Bootcamp-Bewerbung entschieden ----------
create or replace function public.push_t_bootapp() returns trigger
language plpgsql security definer set search_path = public as $$
declare s text;
begin
  begin
    if new.status in ('ja','nein') and new.status is distinct from old.status then
      select value into s from public.settings where key = 'start' and value ~ '^\d{4}-\d{2}-\d{2}$';
      if new.status = 'ja' then
        perform public.push_enqueue(array[new.creator_email], 'bootcamp', 'Du bist im Bootcamp!',
          'Deine Bewerbung wurde angenommen.' || coalesce(' Start ist am ' || to_char(s::date, 'DD.MM.YYYY') || '.', ''),
          '/?go=lernen&learn=bootcamp', 'bcja:' || coalesce(new.round, ''));
      else
        perform public.push_enqueue(array[new.creator_email], 'bootcamp', 'Antwort auf deine Bewerbung',
          'Schau in der App nach, wie es weitergeht.', '/?go=lernen&learn=bootcamp');
      end if;
    end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_change on public.boot_apps;
create trigger push_change after update on public.boot_apps for each row execute function public.push_t_bootapp();

-- ---------- H: neue App-Meldung ----------
create or replace function public.push_t_report() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform public.push_enqueue(array(select email from public.members where role = 'lead'), 'meldung',
      case when new.kind = 'wunsch' then 'Neuer Wunsch für die App' else 'Neues Problem gemeldet' end,
      public.push_at(new.author_email) || ': ' || left(new.body, 140), '/?go=meldungen');
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_new on public.app_reports;
create trigger push_new after insert on public.app_reports for each row execute function public.push_t_report();

revoke all on function public.push_t_auftrag(), public.push_t_mtask(), public.push_t_nachweis(), public.push_t_submission(),
  public.push_t_cheer(), public.push_t_calendar(), public.push_t_bootapp(), public.push_t_report() from public, anon, authenticated;

-- ---------- Zeitgesteuert (alle 15 Minuten, Uhrzeit Berlin) ----------
create or replace function public.push_tick() returns void
language plpgsql security definer set search_path = public as $$
declare
  nb timestamp := now() at time zone 'Europe/Berlin';
  d date := nb::date;
  h int := extract(hour from nb)::int;
  s date; til date; rnd text; w int; x record; r text[];
begin
  delete from public.push_outbox where created_at < now() - interval '30 days';
  begin
    if h between 9 and 12 then
      -- D: Adventskalender (1.–24.12.2026)
      if d between date '2026-12-01' and date '2026-12-24' then
        perform public.push_enqueue(array(select email from public.members where role = 'creator'), 'neu',
          'Türchen ' || extract(day from d)::int || ' ist offen', 'Heute wartet eine neue Überraschung im Adventskalender.',
          '/?go=advent', 'advent:' || d);
      end if;
      -- A: Aufgaben, die heute starten
      for x in select id from public.auftraege where start = d loop perform public.push_auftrag(x.id); end loop;
      -- E: Bootcamp-Wochen
      select value::date into s from public.settings where key = 'start' and value ~ '^\d{4}-\d{2}-\d{2}$';
      rnd := public.bc_round_now();
      if s is not null then
        select array_agg(email) into r from public.members where role = 'creator' and bootcamp and bc_round = rnd;
        for w in select distinct week from public.areas order by 1 loop
          if s + (w - 1) * 7 = d then
            perform public.push_enqueue(r, 'bootcamp',
              case when w = 1 then 'Das Bootcamp startet heute!' else 'Woche ' || w || ' ist offen' end,
              case when w = 1 then 'Woche 1 ist offen. Viel Erfolg!' else 'Neue Themen warten im Bootcamp auf dich.' end,
              '/?go=lernen&learn=bootcamp', 'bcweek:' || rnd || ':' || w);
          elsif s + (w - 1) * 7 + 5 = d then
            -- Samstag vor Wochenende: nur wer noch ein offenes Thema bis zu dieser Woche hat
            perform public.push_enqueue(array(
                select m.email from public.members m
                 where m.role = 'creator' and m.bootcamp and m.bc_round = rnd
                   and exists (select 1 from public.areas ar where ar.week <= w
                                and not exists (select 1 from public.submissions sb where sb.creator_email = m.email and sb.area = ar.n))),
              'bootcamp', 'Morgen endet Woche ' || w, 'Ein Thema wartet noch auf deine Abgabe.',
              '/?go=lernen&learn=bootcamp', 'bcdue:' || rnd || ':' || w);
          end if;
        end loop;
      end if;
      -- E: Bewerbungsschluss in 3 Tagen
      select value::date into til from public.settings where key = 'bc_apply_until' and value ~ '^\d{4}-\d{2}-\d{2}$';
      if til is not null and til - 3 = d then
        perform public.push_enqueue(array(
            select m.email from public.members m
             where m.role = 'creator' and not m.bootcamp
               and not exists (select 1 from public.boot_apps b where b.creator_email = m.email and b.status in ('offen','ja'))),
          'bootcamp', 'Noch 3 Tage: Bootcamp-Bewerbung',
          'Bewerbungsschluss ist am ' || to_char(til, 'DD.MM.') || ' Bewirb dich direkt in der App.',
          '/?go=lernen&learn=bootcamp', 'bcapply:' || til);
      end if;
    end if;
    -- F: genau 5 Tage nicht in der App gewesen (einmal pro Pause), abends
    if h between 18 and 20 then
      perform public.push_enqueue(array(
          select a.creator_email from public.activity a join public.members m on m.email = a.creator_email and m.role = 'creator'
          group by a.creator_email having max(a.day) = d - 5),
        'pause', 'Dein Tagesbonus wartet', 'Schau kurz in die App und hol dir deine Punkte ab.', '/?go=start', 'pause:' || d);
    end if;
  exception when others then raise warning 'push_tick: %', sqlerrm; end;
  if exists (select 1 from public.push_outbox where sent_at is null) then perform public.push_kick(); end if;
end $$;
revoke all on function public.push_tick() from public, anon, authenticated;

do $$ begin
  begin perform cron.unschedule('lda-push'); exception when others then null; end;
  perform cron.schedule('lda-push', '*/15 * * * *', 'select public.push_tick()');
exception when others then raise notice 'Zeitplan konnte nicht angelegt werden: %', sqlerrm;
end $$;
