-- Update 64 (14.12.2026): Trend der Woche nachmachen und einreichen
-- Creator reichen ihr Trend-Video als TikTok-Link ein (eins pro Trend-Woche), die Leitung genehmigt: 15 EP
--   (xp_events kind 'trend', ref = Montag der Woche). Die Leitung kann ein Video als "repostet" markieren.
-- Eingereichte Trend-Videos zählen auch für die Würfel-Energie (+30, wie andere Videos).
-- Video-Feedback zählt für die Würfel-Energie erst, wenn der Manager geantwortet hat (Zofy 14.12.).
-- Braucht update-49 und update-50. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.trend_abgaben (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members(email) on update cascade on delete cascade,
  week        date not null,
  titel       text,
  link        text not null check (char_length(link) between 10 and 500),
  status      text not null default 'offen' check (status in ('offen','ok','nein')),
  reason      text check (reason is null or char_length(reason) <= 300),
  repost      boolean not null default false,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (email, week)
);

create or replace function public.trend_abgabe_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); tw jsonb;
begin
  if tg_op = 'INSERT' or me = old.email then
    if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
    if tg_op = 'UPDATE' and old.status = 'ok' then raise exception 'schon genehmigt'; end if;
    begin tw := (select value from public.settings where key = 'trend_woche')::jsonb; exception when others then tw := null; end;
    new.email := me;
    if tg_op = 'INSERT' then
      new.week := public.berlin_monday(); new.id := coalesce(new.id, gen_random_uuid()); new.created_at := now();
      if tw is null or tw->>'wk' is distinct from to_char(new.week, 'YYYY-MM-DD') then raise exception 'Diese Woche gibt es keinen Trend der Woche.'; end if;
      new.titel := left(tw->>'t', 80);
    else
      new.week := old.week; new.id := old.id; new.created_at := old.created_at; new.titel := old.titel;
      if new.week <> public.berlin_monday() then raise exception 'Diese Trend-Woche ist vorbei.'; end if;
    end if;
    new.link := trim(new.link);
    if new.link !~* '^https://([a-z0-9-]+\.)*tiktok\.com/' then raise exception 'Bitte einen TikTok-Link einfügen'; end if;
    new.status := 'offen'; new.reason := null; new.repost := false; new.reviewed_by := null; new.reviewed_at := null;
    return new;
  end if;
  if not public.is_lead() then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.week := old.week; new.titel := old.titel;
  new.link := old.link; new.created_at := old.created_at;
  if new.status not in ('ok','nein') then new.status := old.status; end if;
  if new.status <> 'ok' then new.repost := false; end if;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  if new.status is distinct from old.status then new.reviewed_by := me; new.reviewed_at := now(); end if;
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.email, 'trend', to_char(old.week,'YYYY-MM-DD'), 15) on conflict do nothing;
  else
    delete from public.xp_events where creator_email = old.email and kind = 'trend' and ref = to_char(old.week,'YYYY-MM-DD');
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.trend_abgaben;
create trigger stamp before insert or update on public.trend_abgaben for each row execute function public.trend_abgabe_stamp();

grant select, insert, update, delete on public.trend_abgaben to authenticated;
revoke all on public.trend_abgaben from anon;
alter table public.trend_abgaben enable row level security;
drop policy if exists ta_read on public.trend_abgaben; drop policy if exists ta_add on public.trend_abgaben;
drop policy if exists ta_upd on public.trend_abgaben; drop policy if exists ta_del on public.trend_abgaben;
create policy ta_read on public.trend_abgaben for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy ta_add on public.trend_abgaben for insert to authenticated with check (email = public.my_email());
create policy ta_upd on public.trend_abgaben for update to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));
create policy ta_del on public.trend_abgaben for delete to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));

-- Würfel-Energie: eingereichte Trend-Videos zählen wie andere Videos (+30)
create or replace function public.wuerfel_energie(e text default null) returns int
language sql stable security definer set search_path = public as $$
  with p as (select coalesce(e, public.my_email()) as em, timestamptz '2026-12-08 00:00 Europe/Berlin' as ab)
  select (
      40 * (select count(*) from public.auftrag_nachweise n, p where n.creator_email = p.em and n.status = 'ok' and n.reviewed_at >= p.ab)
    + 30 * (select count(*) from public.vi_abgaben a, p where a.email = p.em and a.status <> 'nein' and a.created_at >= p.ab)
    + 30 * (select count(*) from public.trend_abgaben t, p where t.email = p.em and t.status <> 'nein' and t.created_at >= p.ab)
    + 30 * (select count(*) from public.video_feedback f, p where f.email = p.em and f.feedback is not null and f.created_at >= p.ab)
    + 10 * coalesce((select sum(least(3, c)) from (
              select count(*) as c from public.chat_msgs m, p where m.email = p.em and m.created_at >= p.ab
              group by (m.created_at at time zone 'Europe/Berlin')::date) t), 0)
    - 100 * (select count(*) from public.wuerfel_wurf w, p where w.email = p.em)
  )::int
  from p
  where coalesce(e, public.my_email()) = public.my_email() or public.is_lead() or public.manages(coalesce(e, public.my_email()))
$$;
grant execute on function public.wuerfel_energie(text) to authenticated;
