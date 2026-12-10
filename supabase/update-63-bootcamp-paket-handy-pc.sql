-- update-63 (Zofy 10.12.): Bootcamp-Paket nach Handy/PC trennen.
-- Handy-Streamer bekommen keine Greenscreen-Dateien und keine Videos, nur freigestellte Bilder (Overlay-Fotos, Sticker).
-- Die Spalte extras.device gibt es seit update-59. Hier werden nur die Video-ZIPs des Bootcamp-Pakets auf "pc" gesetzt:
--   "Overlays mit Greenscreen" und "Overlays transparent Teil 1/2" (WebM-Videos).
-- Overlay-Fotos und Sticker bleiben für alle (device leer).
update public.extras
   set device = 'pc'
 where kind = 'reward'
   and device is null
   and (title ilike '%greenscreen%' or title ilike '%webm%' or title ilike '%animation%'
        or (title ilike '%transparent%' and title not ilike '%foto%' and title not ilike '%sticker%' and title not ilike '%bild%'));

-- Kontrolle (bitte Screenshot schicken): alle Bootcamp-Belohnungen mit ihrer Zuordnung
select title, coalesce(device, 'für alle') as fuer_wen, path
  from public.extras
 where kind = 'reward'
 order by device nulls first, title;
