-- Update 26: App-Nutzung für die Agenturleitung
-- Die Leitung sieht pro Tag und pro Person, was in der App passiert ist.
-- Neu protokolliert ab jetzt: App geöffnet, aufgerufene Seiten, gestartete Videos (Tabelle app_log).
-- Rückwirkend aus vorhandenen Daten: Tagesbonus, Lernvideos/Handouts/Quizze, Abgaben, Bewertungen,
-- Hook/Impuls/Kampagnen/Akademie, Geschenke, Folgen, Match-Börse, Erfolge, 1:1-Buchungen, Gespräche u. a.
-- "Sag's uns" bleibt anonym und taucht hier NICHT auf.
-- Lesen darf nur die Agenturleitung (über die Funktionen unten). Einträge in app_log werden nach 120 Tagen gelöscht.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.app_log (
  id    bigint generated always as identity primary key,
  email text not null references public.members(email) on update cascade on delete cascade,
  at    timestamptz not null default now(),
  kind  text not null check (kind in ('open','view','play')),
  ref   text check (char_length(ref) <= 80)
);
create index if not exists app_log_at on public.app_log (at);
create index if not exists app_log_email_at on public.app_log (email, at);
alter table public.app_log enable row level security;
revoke all on public.app_log from anon, authenticated;

-- Eintrag schreiben (jede angemeldete Person nur für sich selbst, höchstens 600 pro Tag)
create or replace function public.log_use(k text, r text default null)
returns void language plpgsql security definer set search_path = public as $$
declare me text := public.my_email();
begin
  if public.my_role() is null then return; end if;
  if k not in ('open','view','play') then return; end if;
  if (select count(*) from public.app_log where email = me and at > now() - interval '1 day') >= 600 then return; end if;
  insert into public.app_log(email, kind, ref) values (me, k, left(nullif(trim(r),''), 80));
  if random() < 0.01 then delete from public.app_log where at < now() - interval '120 days'; end if;
end $$;
revoke all on function public.log_use(text, text) from public, anon;
grant execute on function public.log_use(text, text) to authenticated;

-- Alle Ereignisse zwischen d1 und d2 (Tage nach deutscher Zeit), nur für die Agenturleitung
create or replace function public.usage_events(d1 date, d2 date)
returns table(email text, at timestamptz, day date, kind text, info text)
language plpgsql stable security definer set search_path = public as $$
declare lo timestamptz := (d1::timestamp at time zone 'Europe/Berlin');
        hi timestamptz := ((d2 + 1)::timestamp at time zone 'Europe/Berlin');
begin
  if not public.is_lead() then raise exception 'Nur für die Agenturleitung'; end if;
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
    union all
    select m.email, m.created_at, 'register', '' from public.members m where m.created_at >= lo and m.created_at < hi
  )
  select ev.email, ev.at, (ev.at at time zone 'Europe/Berlin')::date, ev.kind, ev.info
  from ev where ev.email is not null and ev.at is not null
  union all
  -- Tage, an denen ein Creator die App geöffnet hat (gibt es schon seit Update 2, ohne Uhrzeit)
  select a.creator_email, null::timestamptz, a.day, 'day', '' from public.activity a where a.day between d1 and d2;
end $$;
revoke all on function public.usage_events(date, date) from public, anon;
grant execute on function public.usage_events(date, date) to authenticated;

-- Kurzfassung: Anzahl Ereignisse pro Person und Tag (für die Übersicht der letzten Tage)
create or replace function public.usage_days(d1 date, d2 date)
returns table(email text, day date, n int)
language sql stable security definer set search_path = public as $$
  select e.email, e.day, count(*)::int from public.usage_events(d1, d2) e group by e.email, e.day
$$;
revoke all on function public.usage_days(date, date) from public, anon;
grant execute on function public.usage_days(date, date) to authenticated;
