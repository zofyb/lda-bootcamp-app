-- Update 38 (02.12.2026): Aufgaben mit Nachweis (Tages-, Wochen-, Monatsaufgabe)
-- Leitung: an alle Creator oder an ausgewählte Creator. Manager: an alle eigenen Creator oder an ausgewählte eigene Creator.
-- Creator hängen einen Nachweis an (Nachricht, Link und/oder Screenshot/Datei) und reichen ein.
-- Wer die Aufgabe gestellt hat (oder die Leitung, oder der Manager des Creators) genehmigt. Erst dann gibt es EP.
-- EP stehen in xp_events (kind 'auftrag'): Tag 5, Woche 15, Monat 40 (Zofy 2.12.).
-- Deckel: pro Creator zählt nur EINE genehmigte Aufgabe je Tag, Woche und Monat (ref = 'tag:JJJJ-MM-TT' usw.).
-- Weitere Aufgaben im selben Zeitraum dürfen gestellt und genehmigt werden, bringen aber keine EP mehr.
-- Optional führt eine Aufgabe direkt zu einer Stelle in der App (goto, z. B. Lounge, Traumwand, Memory).
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.auftraege (
  id           uuid primary key default gen_random_uuid(),
  author_email text not null references public.members(email) on update cascade on delete cascade,
  period       text not null check (period in ('tag','woche','monat')),
  start        date not null,
  body         text not null check (char_length(body) between 3 and 400),
  goto         text check (goto is null or char_length(goto) <= 20),
  target       text not null check (target in ('alle','team','auswahl')),
  recipients   text[] not null default '{}',
  xp           int  not null default 0,
  created_at   timestamptz not null default now()
);
create table if not exists public.auftrag_nachweise (
  id            uuid primary key default gen_random_uuid(),
  task_id       uuid not null references public.auftraege(id) on delete cascade,
  creator_email text not null references public.members(email) on update cascade on delete cascade,
  note          text check (note is null or char_length(note) <= 1000),
  link          text check (link is null or char_length(link) <= 500),
  files         jsonb not null default '[]',
  status        text not null default 'offen' check (status in ('offen','ok','nein')),
  reason        text check (reason is null or char_length(reason) <= 300),
  reviewed_by   text,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (task_id, creator_email)
);
create index if not exists auftrag_nachweise_task on public.auftrag_nachweise(task_id);

-- Ende einer Aufgabe (erster Tag, an dem sie nicht mehr läuft)
create or replace function public.auftrag_end(p text, s date) returns date
language sql immutable as $$
  select case p when 'tag' then s + 1 when 'woche' then s + 7 else (s + interval '1 month')::date end
$$;

-- Ist die Aufgabe für mich (Creator) gedacht?
create or replace function public.auftrag_for_me(a public.auftraege) returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() = 'creator'
     and (a.target = 'alle'
          or (a.target = 'team' and a.author_email = public.my_manager())
          or public.my_email() = any(a.recipients))
$$;

create or replace function public.auftrag_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Europe/Berlin')::date; cur date; nxt date; rl text := public.my_role(); r text;
begin
  if coalesce(rl,'') not in ('manager','lead') then raise exception 'kein Zugang'; end if;
  new.author_email := public.my_email();
  new.created_at := now();
  cur := case new.period when 'tag' then today
                         when 'woche' then date_trunc('week', today)::date
                         else date_trunc('month', today)::date end;
  nxt := public.auftrag_end(new.period, cur);
  if new.start is distinct from nxt then new.start := cur; end if;
  new.xp := case new.period when 'tag' then 5 when 'woche' then 15 else 40 end;
  new.recipients := coalesce((select array_agg(distinct lower(x)) from unnest(new.recipients) x), '{}');
  if rl = 'lead' and new.target = 'team' then new.target := 'alle'; end if;
  if rl = 'manager' and new.target = 'alle' then new.target := 'team'; end if;
  if new.target = 'auswahl' then
    if cardinality(new.recipients) = 0 or cardinality(new.recipients) > 1000 then raise exception 'Bitte Creator auswählen'; end if;
    foreach r in array new.recipients loop
      if not exists (select 1 from public.members m where m.email = r and m.role = 'creator') then raise exception 'Creator nicht gefunden'; end if;
      if rl = 'manager' and not public.manages(r) then raise exception 'nicht dein Creator'; end if;
    end loop;
  else
    new.recipients := '{}';
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.auftraege;
create trigger stamp before insert on public.auftraege for each row execute function public.auftrag_stamp();

-- Nachweis einreichen / ändern (Creator) und genehmigen / ablehnen (Prüfer)
create or replace function public.nachweis_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare a public.auftraege; today date := (now() at time zone 'Europe/Berlin')::date; me text := public.my_email(); pk text;
begin
  select * into a from public.auftraege where id = new.task_id;
  if a.id is null then raise exception 'Aufgabe nicht gefunden'; end if;
  if tg_op = 'INSERT' or me = old.creator_email then
    -- Creator reicht ein
    if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
    if not public.auftrag_for_me(a) then raise exception 'Aufgabe nicht für dich'; end if;
    if today < a.start or today >= public.auftrag_end(a.period, a.start) then raise exception 'Aufgabe ist vorbei'; end if;
    if tg_op = 'UPDATE' and old.status = 'ok' then raise exception 'schon genehmigt'; end if;
    new.creator_email := me;
    new.note := nullif(trim(coalesce(new.note,'')), '');
    new.link := nullif(trim(coalesce(new.link,'')), '');
    if new.files is null or jsonb_typeof(new.files) <> 'array' then new.files := '[]'; end if;
    if new.note is null and new.link is null and jsonb_array_length(new.files) = 0 then raise exception 'Bitte einen Nachweis anhängen'; end if;
    new.status := 'offen'; new.reason := null; new.reviewed_by := null; new.reviewed_at := null;
    new.updated_at := now();
    if tg_op = 'INSERT' then new.created_at := now(); new.id := coalesce(new.id, gen_random_uuid()); else new.created_at := old.created_at; new.id := old.id; new.task_id := old.task_id; end if;
    return new;
  end if;
  -- Prüfer: Leitung, wer die Aufgabe gestellt hat, oder der Manager des Creators
  if not (public.is_lead() or a.author_email = me or public.manages(old.creator_email)) then raise exception 'kein Zugang'; end if;
  if new.status not in ('ok','nein') then raise exception 'Status nicht möglich'; end if;
  new.id := old.id; new.task_id := old.task_id; new.creator_email := old.creator_email;
  new.note := old.note; new.link := old.link; new.files := old.files; new.created_at := old.created_at; new.updated_at := old.updated_at;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  new.reviewed_by := me; new.reviewed_at := now();
  pk := a.period || ':' || to_char(a.start, 'YYYY-MM-DD');
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.creator_email, 'auftrag', pk, a.xp) on conflict do nothing;
  elsif old.status = 'ok' then
    -- EP nur wegnehmen, wenn im selben Zeitraum keine andere genehmigte Aufgabe mehr da ist
    if not exists (select 1 from public.auftrag_nachweise n join public.auftraege t on t.id = n.task_id
                   where n.creator_email = old.creator_email and n.status = 'ok' and n.id <> old.id
                     and t.period = a.period and t.start = a.start) then
      delete from public.xp_events where creator_email = old.creator_email and kind = 'auftrag' and ref = pk;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.auftrag_nachweise;
create trigger stamp before insert or update on public.auftrag_nachweise for each row execute function public.nachweis_stamp();

grant select, insert, delete on public.auftraege to authenticated;
grant select, insert, update, delete on public.auftrag_nachweise to authenticated;
revoke all on public.auftraege, public.auftrag_nachweise from anon;
alter table public.auftraege enable row level security;
alter table public.auftrag_nachweise enable row level security;
drop policy if exists af_read on public.auftraege; drop policy if exists af_add on public.auftraege; drop policy if exists af_del on public.auftraege;
drop policy if exists an_read on public.auftrag_nachweise; drop policy if exists an_add on public.auftrag_nachweise;
drop policy if exists an_upd on public.auftrag_nachweise; drop policy if exists an_del on public.auftrag_nachweise;

create policy af_read on public.auftraege for select to authenticated using (
  public.is_lead() or author_email = public.my_email()
  or (start <= (now() at time zone 'Europe/Berlin')::date and public.auftrag_for_me(auftraege)));
create policy af_add on public.auftraege for insert to authenticated with check (author_email = public.my_email());
create policy af_del on public.auftraege for delete to authenticated using (public.is_lead() or author_email = public.my_email());

create policy an_read on public.auftrag_nachweise for select to authenticated using (
  public.is_lead() or creator_email = public.my_email() or public.manages(creator_email)
  or exists (select 1 from public.auftraege a where a.id = task_id and a.author_email = public.my_email()));
create policy an_add on public.auftrag_nachweise for insert to authenticated with check (creator_email = public.my_email());
create policy an_upd on public.auftrag_nachweise for update to authenticated using (
  public.is_lead() or creator_email = public.my_email() or public.manages(creator_email)
  or exists (select 1 from public.auftraege a where a.id = task_id and a.author_email = public.my_email()));
create policy an_del on public.auftrag_nachweise for delete to authenticated using (public.is_lead() or (creator_email = public.my_email() and status <> 'ok'));
