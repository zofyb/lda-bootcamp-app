-- Update 60: Wochenplan bekommt den Weihnachts-Look aus Adventskalender-Türchen 18 (Zofy 9.12.2026)
-- Erlaubt look = 'x' (Weihnachten) zusätzlich zu a/b/c. Kann gefahrlos mehrfach ausgeführt werden.
alter table public.wochenplan drop constraint if exists wochenplan_look_check;
alter table public.wochenplan add constraint wochenplan_look_check check (look in ('a','b','c','x'));
