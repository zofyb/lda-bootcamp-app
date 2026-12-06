-- Update 48: Startliste für neue Creator (Zofy 6.12.)
-- Wer alle 8 Schritte der Startliste geschafft hat, bekommt members.start_done (Zeitpunkt).
-- Damit trägt die Person 14 Tage lang den Profilrahmen „Neu dabei“, und auf der Erfolge-Wand erscheint einmalig „ist startklar“.
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

alter table public.members add column if not exists start_done timestamptz;

-- Nur für alle, die NEU in die App kommen (Zofy 6.12.): Wer die App schon einmal geöffnet hat, bekommt die Startliste nicht.
-- Markiert mit 2000-01-01 = „gilt als erledigt, aber ohne Rahmen und ohne Eintrag auf der Erfolge-Wand“.
update public.members m set start_done = '2000-01-01'
 where m.start_done is null
   and (exists (select 1 from public.app_log l where l.email = m.email)
        or exists (select 1 from public.xp_events x where x.creator_email = m.email));

create or replace function public.finish_start() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); m public.members%rowtype;
begin
  if public.my_role() is distinct from 'creator' then return null; end if;
  select * into m from public.members where email = me;
  if m.start_done is not null then return m.start_done; end if;
  update public.members set start_done = now() where email = me;
  begin
    insert into public.wins(author_email, handle, name, path, body)
    values (me, m.handle, m.name, null, 'ist jetzt startklar: alle Schritte der Startliste geschafft 🎉 Sagt Hallo!');
  exception when others then null;  -- z. B. Tageslimit der Erfolge-Wand: der Rahmen zählt trotzdem
  end;
  return now();
end $$;
revoke all on function public.finish_start() from public, anon;
grant execute on function public.finish_start() to authenticated;
