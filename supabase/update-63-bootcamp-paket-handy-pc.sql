-- update-63 (Zofy 10.12. + 12.12.): Bootcamp-Paket nach Handy/PC trennen.
-- Handy-Streamer bekommen NIE Greenscreen. Sie bekommen freigestellte Fotos, Sticker UND die freigestellten Videos (WebM).
-- Die Spalte extras.device gibt es seit update-59. Hier wird nur das Greenscreen-ZIP auf "pc" gesetzt.
-- Alles andere (Overlays transparent Teil 1/2, Overlay-Fotos, Sticker) bleibt für alle (device leer).
update public.extras
   set device = 'pc'
 where kind = 'reward'
   and device is null
   and title ilike '%greenscreen%';

-- Falls eine frühere Fassung dieser Datei schon lief: transparente Videos wieder für alle freigeben
update public.extras
   set device = null
 where kind = 'reward'
   and device = 'pc'
   and title not ilike '%greenscreen%';

-- Kontrolle (bitte Screenshot schicken): alle Bootcamp-Belohnungen mit ihrer Zuordnung
select title, coalesce(device, 'für alle') as fuer_wen, path
  from public.extras
 where kind = 'reward'
 order by device nulls first, title;
