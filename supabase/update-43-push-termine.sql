-- Update 43 (04.12.2026): Push-Erinnerungen für Termine (Zofy 4.12., Ideen 1 bis 4)
--   1 Am Vortag um 18 Uhr: „Morgen 18:00: 1:1 mit …“ (Creator und Manager/Leitung)
--   2 Eine Stunde vor dem 1:1, an beide Seiten
--   3 Manager/Leitung bekommen Bescheid, wenn ein Creator ein 1:1 bucht; bei einer Absage die jeweils andere Seite
--   4 Am Vortag um 18 Uhr auch für eigene Termine/Meetings und LIVEdream-Kampagnen aus dem Kalender (nicht TikTok)
-- Neue Benachrichtigungs-Art 'termin' (beim Werkzeug einzeln abschaltbar).
-- Texte nennen Creator nur mit @TikTok-Namen, nie mit Klarnamen.
-- Baut auf Update 42 (Push) auf. Kann gefahrlos mehrfach ausgeführt werden.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

-- Wochentag + Datum + Uhrzeit in Berliner Zeit, z. B. „Fr 05.12., 18:00 Uhr“
create or replace function public.push_when(t timestamptz) returns text
language sql stable set search_path = public as $$
  select (array['Mo','Di','Mi','Do','Fr','Sa','So'])[extract(isodow from t at time zone 'Europe/Berlin')::int]
         || ' ' || to_char(t at time zone 'Europe/Berlin', 'DD.MM., HH24:MI') || ' Uhr'
$$;

-- Mit wem ist das 1:1? (aus Sicht des Creators)
create or replace function public.push_owner_txt(e text) returns text
language sql stable security definer set search_path = public as $$
  select case when (select role from public.members where email = e) = 'lead' then 'der Agenturleitung' else 'deinem Manager' end
$$;

-- ---------- 3: neues 1:1 gebucht / abgesagt ----------
create or replace function public.push_t_booking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if tg_op = 'INSERT' then
      perform public.push_enqueue(array[new.owner_email], 'termin', 'Neues 1:1 gebucht',
        public.push_at(new.creator_email) || ' · ' || public.push_when(new.starts_at) || ' · ' || new.how
          || coalesce(' · „' || left(new.topic, 80) || '“', ''),
        '/?go=termine', 'bknew:' || new.id);
    elsif tg_op = 'DELETE' and old.starts_at > now()
          and exists (select 1 from public.members where email = old.creator_email)
          and exists (select 1 from public.members where email = old.owner_email) then
      -- wer absagt, bekommt selbst nichts (push_enqueue lässt die eigene Person weg)
      perform public.push_enqueue(array[old.owner_email], 'termin', '1:1 abgesagt',
        public.push_at(old.creator_email) || ' hat das 1:1 am ' || public.push_when(old.starts_at) || ' abgesagt.',
        '/?go=termine', 'bkdel:' || old.id);
      perform public.push_enqueue(array[old.creator_email], 'termin', 'Dein 1:1 wurde abgesagt',
        'Das 1:1 mit ' || public.push_owner_txt(old.owner_email) || ' am ' || public.push_when(old.starts_at)
          || ' findet nicht statt. Du kannst im Kalender einen neuen Termin buchen.',
        '/?go=termine', 'bkdel:' || old.id);
    end if;
  exception when others then raise warning 'push: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists push_change on public.bookings;
create trigger push_change after insert or delete on public.bookings for each row execute function public.push_t_booking();
revoke all on function public.push_t_booking() from public, anon, authenticated;

-- ---------- 1, 2, 4: zeitgesteuert (alle 15 Minuten) ----------
create or replace function public.push_tick_termine() returns void
language plpgsql security definer set search_path = public as $$
declare
  nb timestamp := now() at time zone 'Europe/Berlin';
  d date := nb::date;
  h int := extract(hour from nb)::int;
  x record;
begin
  begin
    -- 1: Vortag ab 18 Uhr (einmal pro Termin und Person)
    if h between 18 and 21 then
      for x in select * from public.bookings
                where (starts_at at time zone 'Europe/Berlin')::date = d + 1 loop
        perform public.push_enqueue(array[x.creator_email], 'termin',
          'Morgen ' || to_char(x.starts_at at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr: dein 1:1',
          'Mit ' || public.push_owner_txt(x.owner_email) || ' · ' || x.how, '/?go=termine', 'bkday:' || x.id);
        perform public.push_enqueue(array[x.owner_email], 'termin',
          'Morgen ' || to_char(x.starts_at at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr: 1:1 mit ' || public.push_at(x.creator_email),
          x.how || coalesce(' · „' || left(x.topic, 80) || '“', ''), '/?go=termine', 'bkday:' || x.id);
      end loop;

      -- 4: eigene Termine/Meetings und LIVEdream-Kampagnen, die morgen starten (TikTok-Kampagnen nicht)
      for x in select * from public.calendar
                where status = 'live' and kind <> 'tiktok' and starts = d + 1 loop
        perform public.push_enqueue(array(
            select email from public.members
             where (x.audience = 'all') or (x.audience = 'lead' and role = 'lead')),
          'termin',
          case when x.kind = 'termin' then 'Morgen' || coalesce(' ' || nullif(trim(x.at_time),'') || ' Uhr', '') || ': ' || left(x.title, 60)
               else 'Morgen startet: ' || left(x.title, 60) end,
          case when x.kind = 'termin' then 'Termin im Kalender. Tipp drauf für alle Infos.'
               else 'Neue LIVEdream-Kampagne. Tipp drauf für alle Infos.' end,
          '/?go=kalender', 'calday:' || x.id);
      end loop;
    end if;

    -- 2: eine Stunde vorher (kommt zwischen 60 und 45 Minuten vor Beginn)
    for x in select * from public.bookings
              where starts_at > now() + interval '10 minutes' and starts_at <= now() + interval '60 minutes' loop
      perform public.push_enqueue(array[x.creator_email], 'termin',
        'In einer Stunde: dein 1:1',
        to_char(x.starts_at at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr mit ' || public.push_owner_txt(x.owner_email) || ' · ' || x.how,
        '/?go=termine', 'bkhour:' || x.id);
      perform public.push_enqueue(array[x.owner_email], 'termin',
        'In einer Stunde: 1:1 mit ' || public.push_at(x.creator_email),
        to_char(x.starts_at at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr · ' || x.how,
        '/?go=termine', 'bkhour:' || x.id);
    end loop;
  exception when others then raise warning 'push_tick_termine: %', sqlerrm; end;
end $$;
revoke all on function public.push_tick_termine() from public, anon, authenticated;

do $$ begin
  begin perform cron.unschedule('lda-push-termine'); exception when others then null; end;
  perform cron.schedule('lda-push-termine', '*/15 * * * *', 'select public.push_tick_termine()');
exception when others then raise notice 'Zeitplan konnte nicht angelegt werden: %', sqlerrm;
end $$;
