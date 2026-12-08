-- Update 58 (08.12.2026): Rising-Star-Rahmen (Stufe 3) in den vier Themen
-- Wie beim Rookie: vier Varianten auf Stufe 3. draw_level_reward (Update 33) gibt jedem den Rahmen seines Themas
-- (Feuer, Eis, Schatten, Natur), das seit dem Rookie-Rahmen feststeht. Bilder und Clips liegen in der App (frames/rising-*).
insert into public.extras (title, note, path, sort, level, variant, audience, category)
select v.title, null, v.path, 910 + v.n, 3, true, 'all', 'Freischaltungen'
from (values
  (1, 'Profilrahmen Glutschwinge',   'frame:rising-feuer'),
  (2, 'Profilrahmen Frostschwinge',  'frame:rising-eis'),
  (3, 'Profilrahmen Silberschwinge', 'frame:rising-schatten'),
  (4, 'Profilrahmen Waldschwinge',   'frame:rising-natur')
) as v(n, title, path)
where not exists (select 1 from public.extras x where x.path = v.path);
