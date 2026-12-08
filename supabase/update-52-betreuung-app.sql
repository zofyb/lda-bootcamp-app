-- update-52: Lektion und 1:1-Einladung per App an den Creator schicken (Zofy 8.12.2026).
-- Manager schickt aus der Lektion: Einladung zum 1:1 (kind 'einladung') oder die Lektion als Karte (kind 'lektion').
-- Creator antwortet in der App mit einer echten Nachricht an seinen Manager (mind. 15 Zeichen, z. B. "verstanden, weil ..." oder eine Frage).
-- Nur dann gibt es Punkte für den Manager. Manager markiert die Antwort als gelesen.
-- Kann gefahrlos mehrfach ausgeführt werden.
create table if not exists public.betreuung_post (
  id            uuid primary key default gen_random_uuid(),
  creator_email text not null references public.members(email) on update cascade on delete cascade,
  manager_email text not null,
  chapter       text not null check (char_length(chapter) <= 20),
  kind          text not null check (kind in ('einladung','lektion')),
  body          text not null default '' check (char_length(body) <= 4000),
  status        text not null default 'offen' check (status in ('offen','antwort','gelesen')),
  antwort       text check (char_length(antwort) <= 1000),
  at            timestamptz not null default now(),
  answered_at   timestamptz,
  unique (creator_email, chapter, kind)
);

create or replace function public.bpost_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not (public.is_lead() or public.manages(new.creator_email)) then raise exception 'kein Zugang'; end if;
    new.manager_email := public.my_email(); new.at := now(); new.status := 'offen'; new.antwort := null; new.answered_at := null;
    return new;
  end if;
  if old.creator_email = public.my_email() and not (public.is_lead() or public.manages(old.creator_email)) then
    -- Creator darf nur antworten
    if new.status <> 'antwort' then raise exception 'nicht erlaubt'; end if;
    if char_length(btrim(coalesce(new.antwort, ''))) < 15 then raise exception 'Bitte schreib deinem Manager ein paar Sätze.'; end if;
    new.creator_email := old.creator_email; new.manager_email := old.manager_email; new.chapter := old.chapter;
    new.kind := old.kind; new.body := old.body; new.at := old.at; new.answered_at := now();
  elsif public.is_lead() or public.manages(old.creator_email) then
    -- Manager: neu schicken (zurück auf offen) oder Antwort als gelesen markieren
    new.creator_email := old.creator_email; new.manager_email := old.manager_email; new.chapter := old.chapter; new.kind := old.kind;
    if new.status = 'offen' and old.status = 'offen' then new.at := now(); new.antwort := null; new.answered_at := null; new.body := new.body;
    elsif new.status = 'gelesen' and old.status in ('antwort','gelesen') then new.antwort := old.antwort; new.answered_at := old.answered_at; new.body := old.body;
    else raise exception 'nicht erlaubt'; end if;
  else raise exception 'kein Zugang';
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.betreuung_post;
create trigger stamp before insert or update on public.betreuung_post for each row execute function public.bpost_stamp();

alter table public.betreuung_post enable row level security;
drop policy if exists bpo_read on public.betreuung_post; drop policy if exists bpo_add on public.betreuung_post;
drop policy if exists bpo_upd on public.betreuung_post; drop policy if exists bpo_del on public.betreuung_post;
create policy bpo_read on public.betreuung_post for select to authenticated using (public.my_role() in ('manager','lead') or creator_email = public.my_email());
create policy bpo_add on public.betreuung_post for insert to authenticated with check (public.is_lead() or public.manages(creator_email));
create policy bpo_upd on public.betreuung_post for update to authenticated using (public.is_lead() or public.manages(creator_email) or creator_email = public.my_email());
create policy bpo_del on public.betreuung_post for delete to authenticated using (public.is_lead() or public.manages(creator_email));
