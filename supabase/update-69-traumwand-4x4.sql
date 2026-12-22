-- Update 69 (22.12.2026): Traumwand nur noch 4 x 4 = 16 Kacheln (Zofy 22.12.).
-- Die App liest die Größe aus settings 'traumwand'; die Datenbank lässt danach nur noch Kacheln 1 bis 16 zu.
-- Ältere Wochen mit 6 x 6 bleiben in der App vollständig sichtbar.
-- Zusammen mit dem nächsten Go ausführen. Kann gefahrlos mehrfach ausgeführt werden.
insert into public.settings (key, value) values ('traumwand', '{"n":4}')
  on conflict (key) do update set value = excluded.value;
