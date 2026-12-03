-- Update 40 (03.12.2026): App-Meldungen (Zofy 3.12.)
-- Creator und Manager melden Probleme mit der App oder schicken Wünsche für die App, NICHT anonym:
-- Text + bis zu 3 Screenshots (Bucket "nachweise", Ordner = eigene E-Mail, ist schon freigegeben).
-- Die App hängt automatisch an, auf welcher Seite und welchem Gerät gemeldet wurde.
-- Nur die Agenturleitung sieht alle Meldungen, setzt Neu / In Arbeit / Erledigt und kann antworten.
-- Die Antwort sieht nur, wer gemeldet hat.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.app_reports (
  id           uuid primary key default gen_random_uuid(),
  author_email text not null references public.members(email) on update cascade on delete cascade,
  kind         text not null default 'problem' check (kind in ('problem','wunsch')),
  body         text not null check (char_length(body) between 3 and 2000),
  files        jsonb not null default '[]',
  page         text check (page is null or char_length(page) <= 120),
  device       text check (device is null or char_length(device) <= 300),
  status       text not null default 'neu' check (status in ('neu','arbeit','erledigt')),
  answer       text check (answer is null or char_length(answer) <= 1000),
  answered_at  timestamptz,
  answer_seen  boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists app_reports_author on public.app_reports(author_email);

create or replace function public.app_report_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if public.my_role() is null then raise exception 'kein Zugang'; end if;
    new.author_email := public.my_email();
    new.body := trim(new.body);
    if new.files is null or jsonb_typeof(new.files) <> 'array' or jsonb_array_length(new.files) > 3 then new.files := '[]'; end if;
    new.status := 'neu'; new.answer := null; new.answered_at := null; new.answer_seen := true;
    new.created_at := now(); new.updated_at := now();
    return new;
  end if;
  if public.is_lead() then
    -- Leitung: Status und Antwort
    new.id := old.id; new.author_email := old.author_email; new.kind := old.kind; new.body := old.body;
    new.files := old.files; new.page := old.page; new.device := old.device; new.created_at := old.created_at;
    new.answer := nullif(trim(coalesce(new.answer,'')), '');
    if new.answer is distinct from old.answer then
      new.answered_at := case when new.answer is null then null else now() end;
      new.answer_seen := new.answer is null or old.author_email = public.my_email();
    else new.answered_at := old.answered_at; end if;
    new.updated_at := now();
    return new;
  end if;
  -- Wer gemeldet hat, darf nur die Antwort als gelesen markieren
  if old.author_email is distinct from public.my_email() then raise exception 'kein Zugang'; end if;
  new := old; new.answer_seen := true;
  return new;
end $$;
drop trigger if exists stamp on public.app_reports;
create trigger stamp before insert or update on public.app_reports for each row execute function public.app_report_stamp();

grant select, insert, update, delete on public.app_reports to authenticated;
revoke all on public.app_reports from anon;
alter table public.app_reports enable row level security;
drop policy if exists ar_read on public.app_reports; drop policy if exists ar_add on public.app_reports;
drop policy if exists ar_upd on public.app_reports; drop policy if exists ar_del on public.app_reports;
create policy ar_read on public.app_reports for select to authenticated using (public.is_lead() or author_email = public.my_email());
create policy ar_add  on public.app_reports for insert to authenticated with check (author_email = public.my_email());
create policy ar_upd  on public.app_reports for update to authenticated using (public.is_lead() or author_email = public.my_email());
create policy ar_del  on public.app_reports for delete to authenticated using (public.is_lead());
