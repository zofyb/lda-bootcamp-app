-- update-53: Manager schlagen neue Fragen + Antworten für den Fragen-Bot vor (Zofy 8.12.2026, Variante A).
-- Die Leitung gibt frei (dann landet der Eintrag in settings.faq) oder lehnt ab. +20 Manager-Punkte pro freigegebenem Vorschlag
-- (berechnet in der App). Kann gefahrlos mehrfach ausgeführt werden.
create table if not exists public.faq_vorschlag (
  id           uuid primary key default gen_random_uuid(),
  author_email text not null,
  q            text not null check (char_length(q) between 5 and 160),
  a            text not null check (char_length(a) between 5 and 1200),
  k            text not null default '' check (char_length(k) <= 300),
  who          text not null default 'alle' check (who in ('alle','creator','staff')),
  status       text not null default 'offen' check (status in ('offen','ok','nein')),
  note         text check (char_length(note) <= 500),
  at           timestamptz not null default now(),
  decided_at   timestamptz
);

create or replace function public.fv_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if public.my_role() not in ('manager','lead') then raise exception 'kein Zugang'; end if;
    if (select count(*) from public.faq_vorschlag where author_email = public.my_email() and at > now() - interval '1 day') >= 10 then
      raise exception 'Höchstens 10 Vorschläge am Tag.'; end if;
    new.author_email := public.my_email(); new.status := 'offen'; new.note := null; new.at := now(); new.decided_at := null;
    return new;
  end if;
  if public.is_lead() then
    if new.status <> old.status then new.decided_at := now(); end if;
    new.author_email := old.author_email; new.at := old.at;
    return new;
  end if;
  -- Manager darf nur eigene offene Vorschläge ändern (Text), nicht den Status
  if old.author_email <> public.my_email() or old.status <> 'offen' then raise exception 'nicht erlaubt'; end if;
  new.author_email := old.author_email; new.status := 'offen'; new.note := null; new.at := old.at; new.decided_at := null;
  return new;
end $$;
drop trigger if exists stamp on public.faq_vorschlag;
create trigger stamp before insert or update on public.faq_vorschlag for each row execute function public.fv_stamp();

alter table public.faq_vorschlag enable row level security;
drop policy if exists fv_read on public.faq_vorschlag; drop policy if exists fv_add on public.faq_vorschlag;
drop policy if exists fv_upd on public.faq_vorschlag; drop policy if exists fv_del on public.faq_vorschlag;
create policy fv_read on public.faq_vorschlag for select to authenticated using (public.my_role() in ('manager','lead'));
create policy fv_add on public.faq_vorschlag for insert to authenticated with check (public.my_role() in ('manager','lead'));
create policy fv_upd on public.faq_vorschlag for update to authenticated using (public.is_lead() or (author_email = public.my_email() and status = 'offen'));
create policy fv_del on public.faq_vorschlag for delete to authenticated using (public.is_lead() or (author_email = public.my_email() and status = 'offen'));
