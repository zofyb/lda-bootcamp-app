-- Update 55 (8.12.2026): Kommentare auf der Erfolge-Wand für alle (Zofy, Variante B)
-- - Creator, Manager und Leitung können unter Erfolgen kommentieren (Tabelle win_comments gibt es seit update-24).
-- - Gleicher Wortfilter wie im Lounge-Chat (chat_bad, inkl. eigener Wörter der Leitung in settings 'chatfilter').
-- - Wer im Lounge-Chat gesperrt ist (chat_muted), kann auch nicht kommentieren.
-- - Melden-Knopf: Meldungen sieht nur die Leitung, sie kann behalten, löschen oder sperren.
-- - Wer einen Erfolg geteilt hat, darf Kommentare darunter löschen.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.wc_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members;
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade gesperrt für Chat und Kommentare'; end if;
  new.body := trim(new.body);
  if public.chat_bad(new.body) then raise exception 'Kommentar enthält ein gesperrtes Wort'; end if;
  if (select count(*) from public.win_comments where email = me and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Bitte kurz Pause, zu viele Kommentare'; end if;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists wc_guard on public.win_comments;
create trigger wc_guard before insert on public.win_comments for each row execute function public.wc_guard();

create index if not exists win_comments_win on public.win_comments(win_id);

-- Wer den Erfolg geteilt hat, darf Kommentare darunter löschen
drop policy if exists wc_del on public.win_comments;
create policy wc_del on public.win_comments for delete to authenticated using (
  email = public.my_email() or public.is_lead()
  or exists (select 1 from public.wins w where w.id = win_id and w.author_email = public.my_email()));

-- Meldungen
create table if not exists public.win_comment_reports (
  comment_id uuid not null references public.win_comments(id) on delete cascade,
  email      text not null references public.members(email) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, email)
);
revoke all on public.win_comment_reports from anon, authenticated;
grant select, insert, delete on public.win_comment_reports to authenticated;
alter table public.win_comment_reports enable row level security;
drop policy if exists wcr_read on public.win_comment_reports;
drop policy if exists wcr_add  on public.win_comment_reports;
drop policy if exists wcr_del  on public.win_comment_reports;
create policy wcr_read on public.win_comment_reports for select to authenticated using (email = public.my_email() or public.is_lead());
create policy wcr_add  on public.win_comment_reports for insert to authenticated with check (
  email = public.my_email() and public.my_role() is not null
  and exists (select 1 from public.win_comments c where c.id = comment_id));
create policy wcr_del  on public.win_comment_reports for delete to authenticated using (public.is_lead());
