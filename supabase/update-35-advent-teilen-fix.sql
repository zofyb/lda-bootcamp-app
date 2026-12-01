-- Update 35: Bereits geteilte Adventskalender-Beiträge auf der Erfolge-Wand bereinigen (2.12.2026)
-- Der Live-Tipp wird nicht mehr verraten: "einen Live-Tipp: „…“" wird zu "einen Live-Tipp".
-- Ändert nur den Text. Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run
update public.wins
   set body = regexp_replace(body, 'einen Live-Tipp: „[^“]*“', 'einen Live-Tipp')
 where body like '🎄 Adventskalender%' and body like '%einen Live-Tipp: „%';
