-- Update 34 (01.12.2026): Volles Profil anderer Personen
-- Wer in der App auf eine Person tippt (Lounge, Erfolge-Wand, Match-Börse, Ranglisten, Empfehlung der Woche,
-- Follower, Memory-Album), sieht deren Profil: Bild mit Rahmen, Rufname + @Name, Stufe, Erfahrungspunkte,
-- Streamer-Typ, Abzeichen, gesammelte Rahmen, Follower und Geschenke.
-- Datenschutz: nie der echte Name eines Creators (nur für Leitung/eigenen Manager wie bisher), keine E-Mail-Inhalte,
-- keine Abgabe-Texte, keine Diamanten/Stunden, kein Feedback. Nur die Zahlen, die für Stufe und Abzeichen nötig sind.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create or replace function public.peer_profile(e text default null, h text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m public.members%rowtype; hh text := lower(regexp_replace(trim(coalesce(h,'')), '^@', '')); mh text;
begin
  if public.my_role() is null then return null; end if;
  if coalesce(e,'') <> '' then select * into m from public.members x where x.email = lower(trim(e));
  elsif hh <> '' then select * into m from public.members x where lower(regexp_replace(trim(coalesce(x.handle,'')), '^@', '')) = hh limit 1;
  end if;
  if m.email is null then return null; end if;
  if public.is_blocked(m.email, m.handle) then return null; end if;
  mh := lower(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''));
  if m.role = 'creator' and not exists (select 1 from public.roster r where r.handle = mh) then return null; end if;
  return jsonb_build_object(
    'p', jsonb_build_object('email', m.email, 'handle', m.handle, 'name', case when public.may_see_name(m) then m.name else '' end,
           'nick', nullif(trim(m.nick),''), 'avatar', m.avatar, 'role', m.role, 'frame', public.frame_of(m.email),
           'bootcamp', m.bootcamp, 'created_at', m.created_at),
    'xp',    coalesce((select jsonb_agg(jsonb_build_object('creator_email', x.creator_email, 'kind', x.kind, 'ref', x.ref, 'xp', x.xp, 'created_at', x.created_at)) from public.xp_events x where x.creator_email = m.email), '[]'),
    'subs',  coalesce((select jsonb_agg(jsonb_build_object('creator_email', s.creator_email, 'area', s.area, 'points', s.points)) from public.submissions s where s.creator_email = m.email), '[]'),
    'qres',  coalesce((select jsonb_agg(jsonb_build_object('creator_email', q.creator_email, 'quiz', q.quiz, 'result', q.result)) from public.quiz_results q where q.creator_email = m.email), '[]'),
    'bs',    coalesce((select jsonb_agg(jsonb_build_object('month', b.month, 'handle', b.handle, 'days', b.days, 'rank_d', b.rank_d, 'rank_t', b.rank_t)) from public.backstage b where mh <> '' and lower(regexp_replace(trim(b.handle), '^@', '')) = mh), '[]'),
    'goals', (select count(*) from public.goals g where g.creator_email = m.email and g.done),
    'refs',  (select count(*) from public.referrals r where r.recruiter_email = m.email and r.status = 'ok'),
    'md',    (select count(*) from public.mtask_done d where d.creator_email = m.email),
    'streak3', exists (select 1 from public.activity a where a.creator_email = m.email
                 and exists (select 1 from public.activity b where b.creator_email = m.email and b.day = a.day - 1)
                 and exists (select 1 from public.activity c where c.creator_email = m.email and c.day = a.day - 2)),
    'snaps', coalesce((select jsonb_agg(jsonb_build_object('creator_email', s.creator_email, 'kind', s.kind)) from public.snapshots s where s.creator_email = m.email), '[]'),
    'draws', coalesce((select jsonb_agg(jsonb_build_object('creator_email', d.creator_email, 'level', d.level, 'extra_id', d.extra_id)) from public.level_draws d where d.creator_email = m.email), '[]'),
    'followers', (select count(*) from public.follows f where f.followee = m.email),
    'following', (select count(*) from public.follows f where f.follower = m.email),
    'gifts_in',  (select count(*) from public.gifts g where g.to_email = m.email),
    'gifts_out', (select count(*) from public.gifts g where g.from_email = m.email)
  );
end $$;
revoke all on function public.peer_profile(text, text) from public, anon;
grant execute on function public.peer_profile(text, text) to authenticated;
