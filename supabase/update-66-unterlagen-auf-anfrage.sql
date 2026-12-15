-- Update 66 (15.12.2026): Unterlagen "nur auf Anfrage" (Zofy: Setup-Anleitung für GoXLR + LIVE Studio)
-- Creator sehen die Unterlage gesperrt und können Zugang anfragen. Manager haben immer Zugang (Zofy 15.12.). Freigeben kann NUR die Person aus
-- der Leitung, die die Unterlage hochgeladen hat (owner_email). Die Freigabe bleibt dauerhaft gespeichert.
-- Die Datei selbst ist im Speicher geschützt: nur Leitung und freigegebene Personen bekommen einen Link.
-- Optional: ask_text = Frage, die allen Creatorn einmal als Pop-up gestellt wird (Ja / Nein / Vielleicht später).
-- Braucht setup.sql und update-6. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.extras add column if not exists on_request boolean not null default false;
alter table public.extras add column if not exists owner_email text;
alter table public.extras add column if not exists ask_text text check (ask_text is null or char_length(ask_text) <= 300);

create table if not exists public.extra_requests (
  extra_id   uuid not null references public.extras(id) on delete cascade,
  email      text not null,
  status     text not null default 'offen' check (status in ('offen','frei','abgelehnt')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  primary key (extra_id, email)
);
alter table public.extra_requests enable row level security;

-- Wer darf über eine Unterlage entscheiden? Nur die Leitungsperson, die sie hochgeladen hat.
create or replace function public.extra_owner(x uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_lead() and exists (select 1 from public.extras e
    where e.id = x and e.on_request and lower(coalesce(e.owner_email,'')) = public.my_email());
$$;

-- Darf ich diese Datei aus "unterlagen" laden? (alles Normale wie bisher; geschützte nur Leitung, Manager + Freigegebene)
create or replace function public.unterlage_ok(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() is not null and (
    public.my_role() in ('lead','manager')
    or not exists (select 1 from public.extras e where e.on_request and e.path = p)
    or exists (select 1 from public.extras e join public.extra_requests r on r.extra_id = e.id
               where e.on_request and e.path = p and r.email = public.my_email() and r.status = 'frei'));
$$;

-- Anfrage: neu angelegt immer als 'offen', Zeiten setzt die Datenbank
create or replace function public.extra_req_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.email := public.my_email(); new.status := 'offen'; new.created_at := now(); new.decided_at := null;
    if not exists (select 1 from public.extras where id = new.extra_id and on_request) then raise exception 'Diese Unterlage braucht keine Anfrage'; end if;
  else
    new.extra_id := old.extra_id; new.email := old.email; new.created_at := old.created_at;
    if new.status is distinct from old.status then new.decided_at := now(); end if;
  end if;
  return new;
end $$;
drop trigger if exists extra_req_stamp on public.extra_requests;
create trigger extra_req_stamp before insert or update on public.extra_requests
  for each row execute function public.extra_req_stamp();

drop policy if exists xreq_read   on public.extra_requests;
drop policy if exists xreq_insert on public.extra_requests;
drop policy if exists xreq_update on public.extra_requests;
drop policy if exists xreq_delete on public.extra_requests;
create policy xreq_read on public.extra_requests for select to authenticated using (
  email = public.my_email() or public.is_lead());
create policy xreq_insert on public.extra_requests for insert to authenticated with check (
  public.my_role() is not null and email = public.my_email());
create policy xreq_update on public.extra_requests for update to authenticated
  using (public.extra_owner(extra_id)) with check (public.extra_owner(extra_id));
-- Eigene offene/abgelehnte Anfrage zurückziehen (z. B. neu anfragen), oder die Besitzerin entzieht den Zugang
create policy xreq_delete on public.extra_requests for delete to authenticated using (
  (email = public.my_email() and status <> 'frei') or public.extra_owner(extra_id));

grant select, insert, update, delete on public.extra_requests to authenticated;

-- Speicher: geschützte Dateien nur für Leitung + Freigegebene
drop policy if exists unterlagen_read on storage.objects;
create policy unterlagen_read on storage.objects for select to authenticated using (
  bucket_id = 'unterlagen' and public.unterlage_ok(name));

revoke all on function public.extra_owner(uuid), public.unterlage_ok(text) from public;
grant execute on function public.extra_owner(uuid), public.unterlage_ok(text) to authenticated;

-- Prüfung (sollte 3 Zeilen mit true zeigen)
select 'extras.on_request' as was, exists (select 1 from information_schema.columns where table_schema='public' and table_name='extras' and column_name='on_request') as ok
union all select 'extra_requests', to_regclass('public.extra_requests') is not null
union all select 'unterlage_ok', exists (select 1 from pg_proc where proname='unterlage_ok');
