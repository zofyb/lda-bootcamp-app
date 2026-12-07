-- Update 49 (07.12.2026): Wochenplan, Videoidee der Woche (Wahl + Abgabe + Video der Woche), Video-Feedback vom Manager
-- Wochenplan: Creator plant seine Lives der Woche (Tage, Uhrzeit, optional Plan) und hakt sie ab. Keine EP.
-- Videoidee der Woche: Creator wählt jede Woche Video-Typ + Nische (einmal pro Woche, danach fest),
--   reicht das fertige Video als TikTok-Link ein, die Leitung genehmigt: 15 EP (xp_events kind 'videoidee', ref = Montag der Woche).
--   Die Leitung kann pro Woche EIN Video als „Video der Woche“ markieren (Erfolge-Wand).
-- Video-Feedback: Creator schickt einen TikTok-Link an seinen Manager, der Manager (oder die Leitung) antwortet kurz.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.berlin_monday() returns date
language sql stable as $$ select date_trunc('week', (now() at time zone 'Europe/Berlin'))::date $$;

-- ---------- Wochenplan ----------
create table if not exists public.wochenplan (
  email      text not null references public.members(email) on update cascade on delete cascade,
  week       date not null,
  days       jsonb not null default '{}',
  look       text not null default 'a' check (look in ('a','b','c')),
  done       jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (email, week)
);
create or replace function public.wochenplan_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
  new.email := public.my_email();
  if new.week < public.berlin_monday() or new.week > public.berlin_monday() + 7 then raise exception 'Woche nicht möglich'; end if;
  new.week := date_trunc('week', new.week)::date;
  if jsonb_typeof(new.days) <> 'object' or length(new.days::text) > 3000 then raise exception 'Plan zu lang'; end if;
  if jsonb_typeof(new.done) <> 'array' or jsonb_array_length(new.done) > 7 then new.done := '[]'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists stamp on public.wochenplan;
create trigger stamp before insert or update on public.wochenplan for each row execute function public.wochenplan_stamp();

-- ---------- Videoidee der Woche: Wahl ----------
create table if not exists public.vi_wahl (
  email      text not null references public.members(email) on update cascade on delete cascade,
  week       date not null,
  typ        text not null check (char_length(typ) <= 20),
  nische     text not null check (char_length(nische) <= 20),
  created_at timestamptz not null default now(),
  primary key (email, week)
);
create or replace function public.vi_wahl_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
  new.email := public.my_email(); new.week := public.berlin_monday(); new.created_at := now();
  return new;
end $$;
drop trigger if exists stamp on public.vi_wahl;
create trigger stamp before insert on public.vi_wahl for each row execute function public.vi_wahl_stamp();

-- ---------- Videoidee der Woche: Abgabe ----------
create table if not exists public.vi_abgaben (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members(email) on update cascade on delete cascade,
  week        date not null,
  typ         text,
  nische      text,
  link        text not null check (char_length(link) between 10 and 500),
  status      text not null default 'offen' check (status in ('offen','ok','nein')),
  reason      text check (reason is null or char_length(reason) <= 300),
  votw        boolean not null default false,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (email, week)
);
create unique index if not exists vi_abgaben_votw on public.vi_abgaben(week) where votw;
create or replace function public.vi_abgabe_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); w public.vi_wahl;
begin
  if tg_op = 'INSERT' or me = old.email then
    if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
    if tg_op = 'UPDATE' and old.status = 'ok' then raise exception 'schon genehmigt'; end if;
    new.email := me;
    if tg_op = 'INSERT' then new.week := public.berlin_monday(); new.id := coalesce(new.id, gen_random_uuid()); new.created_at := now();
    else new.week := old.week; new.id := old.id; new.created_at := old.created_at; end if;
    select * into w from public.vi_wahl where email = me and week = new.week;
    new.typ := w.typ; new.nische := w.nische;
    new.link := trim(new.link);
    if new.link !~* '^https://([a-z0-9-]+\.)*tiktok\.com/' then raise exception 'Bitte einen TikTok-Link einfügen'; end if;
    new.status := 'offen'; new.reason := null; new.votw := false; new.reviewed_by := null; new.reviewed_at := null;
    return new;
  end if;
  if not public.is_lead() then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.week := old.week; new.typ := old.typ; new.nische := old.nische;
  new.link := old.link; new.created_at := old.created_at;
  if new.status not in ('ok','nein') then new.status := old.status; end if;
  if new.status <> 'ok' then new.votw := false; end if;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  if new.status is distinct from old.status then new.reviewed_by := me; new.reviewed_at := now(); end if;
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.email, 'videoidee', to_char(old.week,'YYYY-MM-DD'), 15) on conflict do nothing;
  else
    delete from public.xp_events where creator_email = old.email and kind = 'videoidee' and ref = to_char(old.week,'YYYY-MM-DD');
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.vi_abgaben;
create trigger stamp before insert or update on public.vi_abgaben for each row execute function public.vi_abgabe_stamp();

-- Video der Woche: für alle sichtbar (nur @handle, Link, Woche)
create or replace function public.video_der_woche() returns table(week date, handle text, email text, link text, typ text, nische text)
language sql stable security definer set search_path = public as $$
  select a.week, m.handle, a.email, a.link, a.typ, a.nische from public.vi_abgaben a join public.members m on m.email = a.email
  where a.votw order by a.week desc limit 8
$$;
grant execute on function public.video_der_woche() to authenticated;

-- ---------- Video-Feedback ----------
create table if not exists public.video_feedback (
  id            uuid primary key default gen_random_uuid(),
  email         text not null references public.members(email) on update cascade on delete cascade,
  link          text not null check (char_length(link) between 10 and 500),
  note          text check (note is null or char_length(note) <= 300),
  feedback      text check (feedback is null or char_length(feedback) <= 1000),
  fb_by         text,
  fb_at         timestamptz,
  shared        boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists video_feedback_email on public.video_feedback(email);
create or replace function public.video_fb_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email();
begin
  if tg_op = 'INSERT' then
    if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
    if (select count(*) from public.video_feedback where email = me and feedback is null) >= 3 then raise exception 'Du hast schon 3 Videos offen. Warte bitte auf das Feedback.'; end if;
    new.email := me; new.link := trim(new.link); new.note := nullif(trim(coalesce(new.note,'')), '');
    if new.link !~* '^https://([a-z0-9-]+\.)*tiktok\.com/' then raise exception 'Bitte einen TikTok-Link einfügen'; end if;
    new.feedback := null; new.fb_by := null; new.fb_at := null; new.shared := false; new.created_at := now();
    return new;
  end if;
  if not (public.is_lead() or public.manages(old.email)) then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.link := old.link; new.note := old.note; new.created_at := old.created_at;
  new.feedback := nullif(trim(coalesce(new.feedback,'')), '');
  if new.feedback is distinct from old.feedback then new.fb_by := me; new.fb_at := now(); else new.fb_by := old.fb_by; new.fb_at := old.fb_at; end if;
  return new;
end $$;
drop trigger if exists stamp on public.video_feedback;
create trigger stamp before insert or update on public.video_feedback for each row execute function public.video_fb_stamp();

-- ---------- Rechte ----------
grant select, insert, update on public.wochenplan to authenticated;
grant select, insert, delete on public.vi_wahl to authenticated;
grant select, insert, update, delete on public.vi_abgaben to authenticated;
grant select, insert, update, delete on public.video_feedback to authenticated;
revoke all on public.wochenplan, public.vi_wahl, public.vi_abgaben, public.video_feedback from anon;
alter table public.wochenplan enable row level security;
alter table public.vi_wahl enable row level security;
alter table public.vi_abgaben enable row level security;
alter table public.video_feedback enable row level security;

drop policy if exists wp_read on public.wochenplan; drop policy if exists wp_add on public.wochenplan; drop policy if exists wp_upd on public.wochenplan;
create policy wp_read on public.wochenplan for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy wp_add on public.wochenplan for insert to authenticated with check (email = public.my_email());
create policy wp_upd on public.wochenplan for update to authenticated using (email = public.my_email());

drop policy if exists vw_read on public.vi_wahl; drop policy if exists vw_add on public.vi_wahl; drop policy if exists vw_del on public.vi_wahl;
create policy vw_read on public.vi_wahl for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy vw_add on public.vi_wahl for insert to authenticated with check (email = public.my_email());
create policy vw_del on public.vi_wahl for delete to authenticated using (public.is_lead());

drop policy if exists va_read on public.vi_abgaben; drop policy if exists va_add on public.vi_abgaben; drop policy if exists va_upd on public.vi_abgaben; drop policy if exists va_del on public.vi_abgaben;
create policy va_read on public.vi_abgaben for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy va_add on public.vi_abgaben for insert to authenticated with check (email = public.my_email());
create policy va_upd on public.vi_abgaben for update to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));
create policy va_del on public.vi_abgaben for delete to authenticated using (public.is_lead() or (email = public.my_email() and status <> 'ok'));

drop policy if exists vf_read on public.video_feedback; drop policy if exists vf_add on public.video_feedback; drop policy if exists vf_upd on public.video_feedback; drop policy if exists vf_del on public.video_feedback;
create policy vf_read on public.video_feedback for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
create policy vf_add on public.video_feedback for insert to authenticated with check (email = public.my_email());
create policy vf_upd on public.video_feedback for update to authenticated using (public.is_lead() or public.manages(email));
create policy vf_del on public.video_feedback for delete to authenticated using (public.is_lead() or (email = public.my_email() and feedback is null));
