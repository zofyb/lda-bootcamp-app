-- Update 68 (19.12.2026): LIVEdream-TikTok-Filter in der App (Zofy 18.12., Variante C: Kachel + Filter-Aufgabe)
-- Creator posten ein Video mit einem unserer TikTok-Filter und reichen den TikTok-Link ein.
-- Pro Filter eine Einreichung je Creator. Die Leitung genehmigt: 15 EP (xp_events kind 'filter', ref = Filter-Kennung).
-- Die Filter selbst (Namen + Links) stehen in der App (kreativ.js, FILTERS), nicht in der Datenbank.
-- Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.filter_abgaben (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members(email) on update cascade on delete cascade,
  filter      text not null check (filter ~ '^[a-z0-9-]{2,40}$'),
  link        text not null check (char_length(link) between 10 and 500),
  status      text not null default 'offen' check (status in ('offen','ok','nein')),
  reason      text check (reason is null or char_length(reason) <= 300),
  reviewed_by text,
  reviewed_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (email, filter)
);

create or replace function public.filter_abgabe_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email();
begin
  if tg_op = 'INSERT' or me = old.email then
    if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
    if tg_op = 'UPDATE' and old.status = 'ok' then raise exception 'schon genehmigt'; end if;
    new.email := me;
    if tg_op = 'INSERT' then
      new.id := coalesce(new.id, gen_random_uuid()); new.created_at := now();
    else
      new.id := old.id; new.filter := old.filter; new.created_at := old.created_at;
    end if;
    new.link := trim(new.link);
    if new.link !~* '^https://([a-z0-9-]+\.)*tiktok\.com/' then raise exception 'Bitte einen TikTok-Link einfügen'; end if;
    new.status := 'offen'; new.reason := null; new.reviewed_by := null; new.reviewed_at := null;
    return new;
  end if;
  if not public.is_lead() then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.filter := old.filter; new.link := old.link; new.created_at := old.created_at;
  if new.status not in ('ok','nein') then new.status := old.status; end if;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  if new.status is distinct from old.status then new.reviewed_by := me; new.reviewed_at := now(); end if;
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.email, 'filter', old.filter, 15) on conflict do nothing;
  else
    delete from public.xp_events where creator_email = old.email and kind = 'filter' and ref = old.filter;
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.filter_abgaben;
create trigger stamp before insert or update on public.filter_abgaben for each row execute function public.filter_abgabe_stamp();

grant select, insert, update, delete on public.filter_abgaben to authenticated;
revoke all on public.filter_abgaben from anon;
alter table public.filter_abgaben enable row level security;
drop policy if exists fa_read on public.filter_abgaben; drop policy if exists fa_add on public.filter_abgaben;
drop policy if exists fa_upd on public.filter_abgaben; drop policy if exists fa_del on public.filter_abgaben;
create policy fa_read on public.filter_abgaben for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy fa_add on public.filter_abgaben for insert to authenticated with check (email = public.my_email());
create policy fa_upd on public.filter_abgaben for update to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));
create policy fa_del on public.filter_abgaben for delete to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));

-- Prüfung: muss "true" zeigen
select to_regclass('public.filter_abgaben') is not null as filter_abgaben_da;
