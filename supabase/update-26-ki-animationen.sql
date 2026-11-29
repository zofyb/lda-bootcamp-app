-- LIVEdream Academy · Update 26: KI-Animationen mit Sekunden-Credits
-- Neu: Guthaben-Konto (ani_ledger), Aufträge (ani_jobs), Speicher "ki-animationen".
-- Alle Änderungen an Guthaben und Aufträgen macht nur die Edge Function "ani" (Service-Schlüssel).
-- Die App/der Generator darf nur lesen (eigene Daten; die Leitung alles).
-- Kann mehrfach ausgeführt werden.

-- ---------- Guthaben-Konto: jede Buchung eine Zeile ----------
create table if not exists public.ani_ledger (
  id          bigserial primary key,
  uid         uuid not null,
  email       text not null,
  delta       int  not null,                 -- Sekunden: + Kauf/Gutschrift/Erstattung, − Auftrag
  kind        text not null check (kind in ('kauf','auftrag','erstattung','gutschrift')),
  ref         text unique,                   -- Stripe-Session bzw. Auftrags-ID (verhindert Doppelbuchung)
  amount_cent int,                           -- bezahlter Betrag (nur bei Kauf)
  note        text,
  created_at  timestamptz not null default now()
);
create index if not exists ani_ledger_uid on public.ani_ledger(uid);
alter table public.ani_ledger enable row level security;
drop policy if exists al_read on public.ani_ledger;
create policy al_read on public.ani_ledger for select to authenticated
  using (uid = auth.uid() or public.is_lead());

-- ---------- Aufträge ----------
create table if not exists public.ani_jobs (
  id          uuid primary key default gen_random_uuid(),
  uid         uuid,                          -- leer bei Gast-Käufen ohne Konto
  email       text,                          -- bei Gästen: kommt nach der Zahlung von Stripe
  guest_token text,                          -- geheimer Link für Gäste (…/generator.html?job=…&t=…)
  paid_cent   int,                           -- bei Gästen: bezahlter Betrag
  art         text not null,
  format      text not null check (format in ('9:16','1:1','16:9')),
  seconds     int  not null check (seconds in (5,10)),
  schrift     text,
  wish        text not null,
  ref_img     text,
  status      text not null default 'konzept',
  -- (Gast: bezahlung →) konzept → design → animation → freistellen → vorschau → finalisieren → fertig  |  fehler
  progress    int  not null default 0,
  tries_left  int  not null default 2,
  attempt     int  not null default 1,
  concept     jsonb,
  start_img   text,
  end_img     text,
  raw_video   text,
  preview     text,
  final_webm  text,
  final_mp4   text,
  feedback    jsonb not null default '[]'::jsonb,
  fal_req     text,
  error       text,
  consent_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ani_jobs_uid on public.ani_jobs(uid, created_at desc);
-- falls die Tabelle schon in einer älteren Fassung angelegt wurde
alter table public.ani_jobs alter column uid drop not null, alter column email drop not null;
alter table public.ani_jobs add column if not exists guest_token text, add column if not exists paid_cent int;
alter table public.ani_jobs enable row level security;
drop policy if exists aj_read on public.ani_jobs;
create policy aj_read on public.ani_jobs for select to authenticated
  using (uid = auth.uid() or public.is_lead());

grant select on public.ani_ledger, public.ani_jobs to authenticated;
revoke all on public.ani_ledger, public.ani_jobs from anon;

-- Eigenes Guthaben in Sekunden
create or replace function public.ani_balance() returns int
language sql stable security definer set search_path = public as
$$ select coalesce(sum(delta),0)::int from public.ani_ledger where uid = auth.uid() $$;
grant execute on function public.ani_balance() to authenticated;

-- Ist die angemeldete Adresse ein Agentur-Mitglied? (für den Mitgliederpreis)
create or replace function public.ani_is_member() returns boolean
language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.members where email = public.my_email()) $$;
grant execute on function public.ani_is_member() to authenticated;

-- ---------- Speicher: Ergebnisse (öffentlich lesbar über zufällige Pfade) + Referenzbilder ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ki-animationen','ki-animationen', true, 52428800,
        array['image/jpeg','image/png','image/webp','video/webm','video/mp4'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Angemeldete dürfen nur in ihren eigenen Ordner <uid>/ref/ Referenzbilder hochladen (max. 50 MB laut Bucket)
drop policy if exists ka_ref_up on storage.objects;
create policy ka_ref_up on storage.objects for insert to authenticated with check (
  bucket_id = 'ki-animationen'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'ref'
);

-- ---------- Pakete und Preise (Leitung kann sie in der App ändern) ----------
-- Preise in Cent, brutto inkl. 19 % MwSt.  m = Agentur-Mitglieder, n = Normalpreis (n = null: nur für Mitglieder)
insert into public.settings(key, value) values ('ani_packs',
  '[{"id":"s10","sec":10,"m":1300,"n":null},{"id":"s30","sec":30,"m":3600,"n":4500},{"id":"s60","sec":60,"m":6800,"n":8500},{"id":"s120","sec":120,"m":12800,"n":15900}]')
on conflict (key) do nothing;
-- Einzelkauf ohne Konto (Gäste, z. B. auf der Webseite): Preis pro Animation nach Länge
insert into public.settings(key, value) values ('ani_single', '{"5":990,"10":1790}')
on conflict (key) do nothing;
