-- Update 44 (04.12.2026): Push-Benachrichtigungen wieder aus (Zofy 4.12.: „diese ganzen Einstellungen wird keiner machen“)
-- Stoppt alles, was Benachrichtigungen verschickt: Zeitpläne aus Update 42 und 43, Vormerken in push_enqueue.
-- Löscht die angemeldeten Geräte. Tabellen und Funktionen bleiben (leer und still), damit nichts anderes kaputtgeht.
-- Kann gefahrlos mehrfach ausgeführt werden, auch wenn Update 43 nie gelaufen ist.
-- In Supabase: SQL Editor > New query > alles einfügen > Run

do $$ begin
  begin perform cron.unschedule('lda-push'); exception when others then null; end;
  begin perform cron.unschedule('lda-push-termine'); exception when others then null; end;
end $$;

-- Nichts mehr vormerken (alle Auslöser laufen über diese Funktion)
create or replace function public.push_enqueue(p_emails text[], p_kind text, p_title text, p_body text,
                                               p_url text default '/', p_dedup text default null)
returns int language sql security definer set search_path = public as $$ select 0 $$;
revoke all on function public.push_enqueue(text[], text, text, text, text, text) from public, anon, authenticated;

-- Nichts mehr verschicken, was noch wartet, und Geräte abmelden
update public.push_outbox set sent_at = now(), result = 'push aus' where sent_at is null;
delete from public.push_subs;
