-- Update 47: Monatsbericht für die Agentur (Leitung > Monatsbericht, Zofy 6.12.2026)
-- Eine Funktion, die alle Zahlen eines Monats auf einmal zusammenzählt (nur für die Agenturleitung).
-- Diamanten, LIVE-Tage und Stunden kommen weiter aus der Backstage-Liste (Tabelle backstage), die die App schon lädt.
-- Kann gefahrlos mehrfach ausgeführt werden.

create or replace function public.month_report(m text)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d1 date; d2 date; lo timestamptz; hi timestamptz; r jsonb;
begin
  if not public.is_lead() then raise exception 'Nur für die Agenturleitung'; end if;
  if m !~ '^\d{4}-\d{2}$' then raise exception 'Monat als JJJJ-MM angeben'; end if;
  d1 := (m || '-01')::date; d2 := (d1 + interval '1 month')::date - 1;
  lo := d1::timestamp at time zone 'Europe/Berlin'; hi := (d2 + 1)::timestamp at time zone 'Europe/Berlin';

  select jsonb_build_object(
    -- aktive Tage pro Person: { email: [1, 2, 5, ...] } (Tag im Monat)
    'act', coalesce((select jsonb_object_agg(x.email, x.ds) from (
        select u.email, jsonb_agg(distinct extract(day from u.day)::int) ds from public.usage_days(d1, d2) u group by u.email) x), '{}'::jsonb),
    -- meistgenutzte Seiten (Aufrufe)
    'pages', coalesce((select jsonb_agg(jsonb_build_object('k', p.k, 'n', p.n) order by p.n desc) from (
        select case when l.ref like 'lernen:%' then l.ref else split_part(l.ref, ':', 1) end k, count(*)::int n from public.app_log l
        where l.kind = 'view' and l.at >= lo and l.at < hi and coalesce(l.ref,'') <> '' group by 1 order by 2 desc limit 16) p), '[]'::jsonb),
    'plays',    (select count(*) from public.app_log l where l.kind = 'play' and l.at >= lo and l.at < hi)
              + (select count(*) from public.progress p where p.video_at >= lo and p.video_at < hi),
    'extras',   (select count(*) from public.xp_events x where x.kind = 'extra' and x.created_at >= lo and x.created_at < hi),
    'tasks_ok', (select count(*) from public.auftrag_nachweise a where a.status = 'ok' and a.reviewed_at >= lo and a.reviewed_at < hi),
    'mtasks',   (select count(*) from public.mtask_done d where d.at >= lo and d.at < hi),
    'subs',     (select count(*) from public.submissions s where s.submitted_at >= lo and s.submitted_at < hi),
    'bootapps', (select count(*) from public.boot_apps b where b.created_at >= lo and b.created_at < hi),
    -- geprüfte Aufgaben und bewertete Bootcamp-Abgaben je Prüfer: { email: n }
    'reviews', coalesce((select jsonb_object_agg(z.e, z.n) from (
        select y.e, count(*)::int n from (
          select a.reviewed_by e from public.auftrag_nachweise a where a.reviewed_by is not null and a.reviewed_at >= lo and a.reviewed_at < hi
          union all
          select s.rated_by from public.submissions s where s.rated_by is not null and s.rated_at >= lo and s.rated_at < hi) y group by y.e) z), '{}'::jsonb),
    -- 1:1-Termine je Manager/Leitung: { email: n }
    'bookings', coalesce((select jsonb_object_agg(b.owner_email, b.n) from (
        select owner_email, count(*)::int n from public.bookings where starts_at >= lo and starts_at < hi group by 1) b), '{}'::jsonb),
    'talks',    (select count(*) from public.talks t where t.created_at >= lo and t.created_at < hi),
    -- Stufen erreicht (Belohnung freigeschaltet): [{ e, l }]
    'levels', coalesce((select jsonb_agg(jsonb_build_object('e', d.creator_email, 'l', d.level)) from public.level_draws d where d.drawn_at >= lo and d.drawn_at < hi), '[]'::jsonb),
    'wins',     (select count(*) from public.wins w where w.created_at >= lo and w.created_at < hi),
    'matches',  (select count(*) from public.match_posts mp where mp.created_at >= lo and mp.created_at < hi),
    'mlikes',   (select count(*) from public.match_likes ml where ml.created_at >= lo and ml.created_at < hi),
    'gifts',    (select count(*) from public.gifts g where g.created_at >= lo and g.created_at < hi),
    'refs',     (select count(*) from public.referrals r where r.created_at >= lo and r.created_at < hi),
    'refs_ok',  (select count(*) from public.referrals r where r.status = 'ok' and r.decided_at >= lo and r.decided_at < hi),
    'reports',  (select count(*) from public.app_reports a where a.created_at >= lo and a.created_at < hi),
    'reports_done', (select count(*) from public.app_reports a where a.created_at >= lo and a.created_at < hi and a.status = 'erledigt'),
    -- neu registriert je Rolle
    'new', coalesce((select jsonb_object_agg(n.role, n.c) from (
        select role, count(*)::int c from public.members where created_at >= lo and created_at < hi group by 1) n), '{}'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.month_report(text) from public, anon;
grant execute on function public.month_report(text) to authenticated;
