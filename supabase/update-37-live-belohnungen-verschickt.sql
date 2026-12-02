-- Update 37: Live-Belohnungen abhaken ("verschickt")
-- Die Leitung hakt unter Mehr > Live-Belohnungen ab, welche Belohnung schon verschickt ist.
-- Eigene Tabelle (nicht in backstage), damit die Haken bleiben, wenn ein Monat neu hochgeladen wird.
-- Manager sehen die Haken, nur die Leitung kann sie setzen. Creator sehen nichts davon.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.rw_sent (
  month    text not null check (month ~ '^\d{4}-\d{2}$'),
  handle   text not null,
  reward   text,
  sent_by  text,
  sent_at  timestamptz not null default now(),
  primary key (month, handle)
);
grant select, insert, update, delete on public.rw_sent to authenticated;
revoke all on public.rw_sent from anon;
alter table public.rw_sent enable row level security;
drop policy if exists rws_read  on public.rw_sent;
drop policy if exists rws_write on public.rw_sent;
create policy rws_read  on public.rw_sent for select to authenticated using (public.is_staff());
create policy rws_write on public.rw_sent for all    to authenticated using (public.is_lead()) with check (public.is_lead());
