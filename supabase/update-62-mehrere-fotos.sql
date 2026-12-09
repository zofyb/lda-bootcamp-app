-- update-62: mehrere Fotos pro Kampagne (Kalender) und pro Akademie-Inhalt (Zofy 9.12.)
-- Neue Spalte images (Liste von Dateipfaden im Speicher "unterlagen"). Die alte Spalte image/path bleibt das erste Foto (Vorschau),
-- damit der Lark-Bot und ältere Einträge unverändert weiterlaufen. Rechte: wie bisher (nur Leitung schreibt), keine neuen Regeln nötig.
alter table public.calendar add column if not exists images text[];
alter table public.extras   add column if not exists images text[];
notify pgrst, 'reload schema';
