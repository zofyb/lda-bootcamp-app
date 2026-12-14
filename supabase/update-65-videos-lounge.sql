-- Update 65 (14.12.2026): Videoidee- und Trend-Videos in der Lounge teilen (Zofy: Variante A)
-- Beim Einreichen kann der Creator "In der Lounge teilen" wählen und muss dann einen kurzen Text schreiben (15–300 Zeichen,
--   Wortfilter wie im Chat). Gepostet wird erst, wenn die Leitung das Video genehmigt, und zwar im Namen des Creators.
-- Braucht update-31, update-49 und update-64. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.vi_abgaben add column if not exists share_text text check (share_text is null or char_length(share_text) <= 300);
alter table public.vi_abgaben add column if not exists shared_at timestamptz;
alter table public.trend_abgaben add column if not exists share_text text check (share_text is null or char_length(share_text) <= 300);
alter table public.trend_abgaben add column if not exists shared_at timestamptz;

-- Chat: Nachricht im Namen des Creators, nur wenn der Freigabe-Trigger das für diese eine Zeile erlaubt
create or replace function public.chat_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members; sh text := nullif(current_setting('lda.share_as', true), '');
begin
  -- Update 65: genehmigtes Video wird im Namen des Creators geteilt (nur aus dem Freigabe-Trigger gesetzt)
  if sh is not null then me := sh; end if;
  if sh is null and public.my_role() is null then raise exception 'kein Zugang'; end if;
  select * into m from public.members where email = me;
  if public.is_blocked(m.email, m.handle) then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.chat_muted where email = me) then raise exception 'Du bist gerade für den Chat gesperrt'; end if;
  new.body := nullif(trim(new.body), '');
  if public.chat_bad(new.body) then raise exception 'Nachricht enthält ein gesperrtes Wort'; end if;
  if (select count(*) from public.chat_msgs where email = me and created_at > now() - interval '10 minutes') >= 30 then raise exception 'Bitte kurz Pause, zu viele Nachrichten'; end if;
  if new.img is not null and (select count(*) from public.chat_msgs where email = me and img is not null and created_at > now() - interval '1 day') >= 15 then raise exception 'Höchstens 15 Bilder pro Tag'; end if;
  new.email := me; new.created_at := now(); new.role := m.role;
  new.handle := nullif(regexp_replace(trim(coalesce(m.handle,'')), '^@', ''), '');
  new.name := public.pub_name(m);
  -- Nach 7 Tagen weg
  delete from public.chat_msgs where created_at < now() - interval '7 days';
  return new;
end $$;

-- Videoidee der Woche: Freigabe teilt das Video in der Lounge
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
    new.share_text := nullif(trim(coalesce(new.share_text, '')), '');
    if new.share_text is not null then
      if char_length(new.share_text) < 15 then raise exception 'Schreib bitte mindestens 15 Zeichen zu deinem Video.'; end if;
      if char_length(new.share_text) > 300 then raise exception 'Höchstens 300 Zeichen.'; end if;
      if public.chat_bad(new.share_text) then raise exception 'Dein Text enthält ein gesperrtes Wort'; end if;
    end if;
    new.shared_at := null;
    new.status := 'offen'; new.reason := null; new.votw := false; new.reviewed_by := null; new.reviewed_at := null;
    return new;
  end if;
  if not public.is_lead() then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.week := old.week; new.typ := old.typ; new.nische := old.nische;
  new.link := old.link; new.created_at := old.created_at; new.share_text := old.share_text; new.shared_at := old.shared_at;
  if new.status not in ('ok','nein') then new.status := old.status; end if;
  if new.status <> 'ok' then new.votw := false; end if;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  if new.status is distinct from old.status then new.reviewed_by := me; new.reviewed_at := now(); end if;
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.email, 'videoidee', to_char(old.week,'YYYY-MM-DD'), 15) on conflict do nothing;
    if old.share_text is not null and old.shared_at is null then
      begin
        perform set_config('lda.share_as', old.email, true);
        insert into public.chat_msgs(email, body) values (old.email, left('🎬 Meine Videoidee der Woche: ' || old.share_text || E'\n' || old.link, 500));
        perform set_config('lda.share_as', '', true);
        new.shared_at := now();
      exception when others then perform set_config('lda.share_as', '', true);
      end;
    end if;
  else
    delete from public.xp_events where creator_email = old.email and kind = 'videoidee' and ref = to_char(old.week,'YYYY-MM-DD');
  end if;
  return new;
end $$;

-- Trend der Woche: Freigabe teilt das Video in der Lounge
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
    new.share_text := nullif(trim(coalesce(new.share_text, '')), '');
    if new.share_text is not null then
      if char_length(new.share_text) < 15 then raise exception 'Schreib bitte mindestens 15 Zeichen zu deinem Video.'; end if;
      if char_length(new.share_text) > 300 then raise exception 'Höchstens 300 Zeichen.'; end if;
      if public.chat_bad(new.share_text) then raise exception 'Dein Text enthält ein gesperrtes Wort'; end if;
    end if;
    new.shared_at := null;
    new.status := 'offen'; new.reason := null; new.repost := false; new.reviewed_by := null; new.reviewed_at := null;
    return new;
  end if;
  if not public.is_lead() then raise exception 'kein Zugang'; end if;
  new.id := old.id; new.email := old.email; new.week := old.week; new.titel := old.titel;
  new.link := old.link; new.created_at := old.created_at; new.share_text := old.share_text; new.shared_at := old.shared_at;
  if new.status not in ('ok','nein') then new.status := old.status; end if;
  if new.status <> 'ok' then new.repost := false; end if;
  new.reason := case when new.status = 'nein' then nullif(trim(coalesce(new.reason,'')), '') else null end;
  if new.status is distinct from old.status then new.reviewed_by := me; new.reviewed_at := now(); end if;
  if new.status = 'ok' then
    insert into public.xp_events(creator_email, kind, ref, xp) values (old.email, 'trend', to_char(old.week,'YYYY-MM-DD'), 15) on conflict do nothing;
    if old.share_text is not null and old.shared_at is null then
      begin
        perform set_config('lda.share_as', old.email, true);
        insert into public.chat_msgs(email, body) values (old.email, left('🔥 Mein Video zum Trend der Woche' || coalesce(' „' || old.titel || '“', '') || ': ' || old.share_text || E'\n' || old.link, 500));
        perform set_config('lda.share_as', '', true);
        new.shared_at := now();
      exception when others then perform set_config('lda.share_as', '', true);
      end;
    end if;
  else
    delete from public.xp_events where creator_email = old.email and kind = 'trend' and ref = to_char(old.week,'YYYY-MM-DD');
  end if;
  return new;
end $$;
