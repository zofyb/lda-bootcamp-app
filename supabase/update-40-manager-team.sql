-- Update 40: Manager sehen, was ihre Creator in der App machen + Glückwünsche
-- 1) Manager bekommen die App-Nutzung ihrer EIGENEN Creator (Aktivitäts-Ampel, Team-Feed, Wochen-Zusammenfassung).
--    Die Leitung sieht weiter alles. Seitenaufrufe ("Seite: ...") bekommen Manager nicht, nur echte Aktionen.
-- 2) Neue Tabelle cheers: Manager gratulieren ihren Creatorn mit einem Tippen (Stufe, Abzeichen, Erfolg usw.).
-- 3) Die App-Nutzung zeigt zusätzlich: Aufgaben-Nachweise, Lounge-Chat, Traumwand, Glückwünsche.
-- "Sag's uns" bleibt anonym und taucht nirgends auf.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

-- Glückwünsche
create table if not exists public.cheers (
  id         uuid primary key default gen_random_uuid(),
  from_email text not null references public.members(email) on update cascade on delete cascade,
  to_email   text not null references public.members(email) on update cascade on delete cascade,
  ref        text not null check (char_length(ref) <= 80),
  what       text check (what is null or char_length(what) <= 120),
  body       text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now(),
  seen_at    timestamptz,
  unique (from_email, to_email, ref)
);
create index if not exists cheers_to on public.cheers (to_email, created_at);
alter table public.cheers enable row level security;
revoke all on public.cheers from anon;
grant select, insert, update, delete on public.cheers to authenticated;
drop policy if exists cheers_read on public.cheers;
create policy cheers_read on public.cheers for select to authenticated
  using (to_email = public.my_email() or from_email = public.my_email() or public.is_lead());
drop policy if exists cheers_add on public.cheers;
create policy cheers_add on public.cheers for insert to authenticated
  with check (from_email = public.my_email() and to_email <> public.my_email() and seen_at is null
              and (public.is_lead() or (public.my_role() = 'manager' and public.manages(to_email))));
drop policy if exists cheers_seen on public.cheers;
create policy cheers_seen on public.cheers for update to authenticated
  using (to_email = public.my_email()) with check (to_email = public.my_email());
drop policy if exists cheers_del on public.cheers;
create policy cheers_del on public.cheers for delete to authenticated
  using (from_email = public.my_email() or public.is_lead());
-- Creator dürfen nur "gesehen" setzen, sonst nichts ändern
create or replace function public.cheers_guard() returns trigger language plpgsql as $$
begin
  if new.from_email <> old.from_email or new.to_email <> old.to_email or new.ref <> old.ref
     or new.body <> old.body or coalesce(new.what,'') <> coalesce(old.what,'') or new.created_at <> old.created_at then
    raise exception 'Nur gesehen markieren erlaubt';
  end if;
  return new;
end $$;
drop trigger if exists cheers_guard on public.cheers;
create trigger cheers_guard before update on public.cheers for each row execute function public.cheers_guard();

-- Alle Ereignisse (intern, nicht direkt aufrufbar)
create or replace function public.usage_events_all(d1 date, d2 date)
returns table(email text, at timestamptz, day date, kind text, info text)
language plpgsql stable security definer set search_path = public as $$
declare lo timestamptz := (d1::timestamp at time zone 'Europe/Berlin');
        hi timestamptz := ((d2 + 1)::timestamp at time zone 'Europe/Berlin');
begin
  if d2 < d1 or d2 - d1 > 62 then raise exception 'Zeitraum höchstens 62 Tage'; end if;
  return query
  with ev(email, at, kind, info) as (
    -- neu protokolliert
    select l.email, l.at, l.kind, coalesce(l.ref,'') from public.app_log l where l.at >= lo and l.at < hi
    -- Erfahrungspunkte-Aktionen
    union all
    select x.creator_email, x.created_at, 'xp:' || x.kind,
           case x.kind when 'camp'  then coalesce((select c.title from public.calendar c where c.id::text = x.ref), '')
                       when 'extra' then coalesce((select e.title from public.extras e where e.id::text = x.ref), '')
                       else '' end
    from public.xp_events x where x.created_at >= lo and x.created_at < hi
    -- Bootcamp-Fortschritt
    union all
    select p.creator_email, p.video_at, 'video', coalesce((select a.title from public.areas a where a.n = p.area), 'Thema ' || p.area)
    from public.progress p where p.video_at >= lo and p.video_at < hi
    union all
    select p.creator_email, p.quiz_at, 'tquiz', coalesce((select a.title from public.areas a where a.n = p.area), 'Thema ' || p.area)
    from public.progress p where p.quiz_at >= lo and p.quiz_at < hi
    union all
    select p.creator_email, p.handout_at, 'handout', coalesce((select a.title from public.areas a where a.n = p.area), 'Thema ' || p.area)
    from public.progress p where p.handout_at >= lo and p.handout_at < hi
    union all
    select s.creator_email, s.submitted_at, 'submit', coalesce((select a.title from public.areas a where a.n = s.area), 'Thema ' || s.area)
    from public.submissions s where s.submitted_at >= lo and s.submitted_at < hi
    union all
    select s.rated_by, s.rated_at, 'rate', coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = s.creator_email), '') || coalesce(' · ' || s.points || ' P.', '')
    from public.submissions s where s.rated_by is not null and s.rated_at >= lo and s.rated_at < hi
    union all
    select q.creator_email, q.created_at, 'quiz', q.quiz || ': ' || q.result from public.quiz_results q where q.created_at >= lo and q.created_at < hi
    union all
    select n.creator_email, n.created_at, 'snap', n.kind from public.snapshots n where n.created_at >= lo and n.created_at < hi
    union all
    select v.creator_email, v.created_at, 'survey', '' from public.survey v where v.created_at >= lo and v.created_at < hi
    -- Gemeinschaft
    union all
    select mp.author_email, mp.created_at, 'match', '' from public.match_posts mp where mp.created_at >= lo and mp.created_at < hi
    union all
    select ml.email, ml.created_at, 'matchlike', '' from public.match_likes ml where ml.created_at >= lo and ml.created_at < hi
    union all
    select w.author_email, w.created_at, 'win', left(w.body, 60) from public.wins w where w.created_at >= lo and w.created_at < hi
    union all
    select wc.email, wc.created_at, 'wincomment', left(wc.body, 60) from public.win_comments wc where wc.created_at >= lo and wc.created_at < hi
    union all
    select f.follower, f.created_at, 'follow', coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = f.followee), '')
    from public.follows f where f.created_at >= lo and f.created_at < hi
    union all
    select g.from_email, g.created_at, 'gift', g.kind || '|' || coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = g.to_email), '')
    from public.gifts g where g.created_at >= lo and g.created_at < hi
    union all
    select g.to_email, g.opened_at, 'giftopen', g.kind from public.gifts g where g.opened_at >= lo and g.opened_at < hi
    union all
    select ma.owner, ma.created_at, 'memory', '' from public.memory_album ma where ma.created_at >= lo and ma.created_at < hi
    union all
    select r.recruiter_email, r.created_at, 'referral', '@' || r.recruit_handle from public.referrals r where r.created_at >= lo and r.created_at < hi
    union all
    select b.creator_email, b.created_at, 'bootapp', '' from public.boot_apps b where b.created_at >= lo and b.created_at < hi
    -- Termine und Betreuung
    union all
    select bk.creator_email, bk.created_at, 'booking', to_char(bk.starts_at at time zone 'Europe/Berlin', 'DD.MM. HH24:MI')
    from public.bookings bk where bk.created_at >= lo and bk.created_at < hi
    union all
    select t.manager_email, t.created_at, 'talk',
           case when t.creator_key like 'h:%' then '@' || substr(t.creator_key, 3)
                else coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = t.creator_key), '') end
    from public.talks t where t.created_at >= lo and t.created_at < hi
    union all
    select t.creator_key, t.answered_at, 'talkok', '' from public.talks t
    where t.status in ('ok','nein') and t.creator_key not like 'h:%' and t.answered_at >= lo and t.answered_at < hi
    union all
    select mt.manager_email, mt.created_at, 'mtask', left(mt.body, 60) from public.mtasks mt where mt.created_at >= lo and mt.created_at < hi
    union all
    select md.creator_email, md.at, 'mtaskdone', '' from public.mtask_done md where md.at >= lo and md.at < hi
    union all
    select gc.by_email, gc.at, 'guide', coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = gc.creator_email), '')
    from public.guide_checks gc where gc.by_email is not null and gc.at >= lo and gc.at < hi
    union all
    select gn.by_email, gn.at, 'note', coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = gn.creator_email), '')
    from public.guide_notes gn where gn.by_email is not null and gn.at >= lo and gn.at < hi
    union all
    select c.created_by, c.created_at, 'cal', left(c.title, 60) from public.calendar c where c.created_by is not null and c.created_at >= lo and c.created_at < hi
    -- neu seit Update 40: Aufgaben-Nachweise, Lounge-Chat, Traumwand, Glückwünsche
    union all
    select an.creator_email, an.created_at, 'auftrag', coalesce((select left(au.body, 60) from public.auftraege au where au.id = an.task_id), '')
    from public.auftrag_nachweise an where an.created_at >= lo and an.created_at < hi
    union all
    select cm.email, cm.created_at, 'chat', '' from public.chat_msgs cm where cm.created_at >= lo and cm.created_at < hi
    union all
    select wt.email, wt.created_at, 'wall', '' from public.wall_tiles wt where wt.created_at >= lo and wt.created_at < hi
    union all
    select ch.from_email, ch.created_at, 'cheer', coalesce((select coalesce('@' || m.handle, m.name) from public.members m where m.email = ch.to_email), '')
    from public.cheers ch where ch.created_at >= lo and ch.created_at < hi
    union all
    select ch.to_email, ch.seen_at, 'cheerseen', '' from public.cheers ch where ch.seen_at >= lo and ch.seen_at < hi
    union all
    select m.email, m.created_at, 'register', '' from public.members m where m.created_at >= lo and m.created_at < hi
  )
  select ev.email, ev.at, (ev.at at time zone 'Europe/Berlin')::date, ev.kind, ev.info
  from ev where ev.email is not null and ev.at is not null
  union all
  -- Tage, an denen ein Creator die App geöffnet hat (gibt es schon seit Update 2, ohne Uhrzeit)
  select a.creator_email, null::timestamptz, a.day, 'day', '' from public.activity a where a.day between d1 and d2;
end $$;
revoke all on function public.usage_events_all(date, date) from public, anon, authenticated;

-- Agenturleitung: wie bisher alles
create or replace function public.usage_events(d1 date, d2 date)
returns table(email text, at timestamptz, day date, kind text, info text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_lead() then raise exception 'Nur für die Agenturleitung'; end if;
  return query select * from public.usage_events_all(d1, d2);
end $$;
revoke all on function public.usage_events(date, date) from public, anon;
grant execute on function public.usage_events(date, date) to authenticated;

-- Manager: nur die eigenen Creator, ohne Seitenaufrufe (Leitung: alle Creator)
create or replace function public.team_events(d1 date, d2 date)
returns table(email text, at timestamptz, day date, kind text, info text)
language plpgsql stable security definer set search_path = public as $$
declare me text := public.my_email(); is_l boolean := public.is_lead();
begin
  if not (is_l or public.my_role() = 'manager') then raise exception 'Nur für Manager und Leitung'; end if;
  return query
  select e.* from public.usage_events_all(d1, d2) e
  join public.members m on m.email = e.email and m.role = 'creator'
  where (is_l or m.manager_email = me) and e.kind not in ('view');
end $$;
revoke all on function public.team_events(date, date) from public, anon;
grant execute on function public.team_events(date, date) to authenticated;

-- Kurzfassung pro Creator und Tag (für Ampel und 14-Tage-Kästchen)
create or replace function public.team_days(d1 date, d2 date)
returns table(email text, day date, n int)
language sql stable security definer set search_path = public as $$
  select e.email, e.day, count(*)::int from public.team_events(d1, d2) e group by e.email, e.day
$$;
revoke all on function public.team_days(date, date) from public, anon;
grant execute on function public.team_days(date, date) to authenticated;
