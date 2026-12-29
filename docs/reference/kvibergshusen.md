# Kvibergshusen and the south of Kortedala: beyond the northern edge (T54)

x 3200 to 3759, z -3330 to -5090: the rows and flats behind the old stables, Kvibergshusen, the estate under tiles north of them, the ring at Gregorianska gatan and Julianska gatan, the slabs and towers at Halvsekelsgatan,
the works west of them. Until 25 December plain boxes of `outskirts.js` stood here. The houses are in `public/data/far-houses.json`, made by `python3 pipeline/far_houses.py data-raw public/data kvibergshusen`
(only the lines of this area change), their looks in `src/buildings/districts/kvibergshusen.js`, the ground between them in `src/yards/kvibergshusen-yards.js`.

## Measured or read off
- **Outlines** Overture Maps, small ones off the city's base map; **eaves** off the base map. One that the photo of 2025 no longer shows, by the ball court (3651, -4288), is in `GONE` in `far_houses.py`.
- **Roofs**, their shape, colour, lift houses and solar panels: the city's aerial photo of 2025 (CC0). Tall houses lean outwards on it, so it also shows a wall: the balconies in the west of both slabs, the white ones along the
  south of the estate under tiles and the small red ones in its north, the white ones at Halvsekelsgatan.
- **Yards**: asphalt, lanes, bays and how full they were, courts, play yards and the hedges of the long car park, off the same photo, to about a metre.
- **Garden hedges** here and in kviberg-tram.md: Baskarta by Göteborgs Stad, CC0, through `pipeline/far_hedges.py` (`pipeline/far/kviberg-gardens.json`), but for three that are car park in the photo and three broad ones in Kvibergs Terrasser, which are made by hand.
- **The three flats with gables across** (3593, -3380; 3626, -3430; 3657, -3479): place and width of the gables, the tiles and the hoods on the ridge off the same photo. How steep the gables are and how high the hoods, is a guess.
- **Kvibergshusen** (Beväringsgatan): the southern slab (3586, -3595) is 240 m long, 13 m wide and 35 m high, twelve floors, of 1960 (Folke Blomqvist and Erik Friberger); the northern one (3549, -3761) 42 m high, fourteen floors, of 1961
  (Lennart Green). On the museum's photo from the east the southern one is white, with strips of small red balconies set in the wall about every seventh window and a dark red gable; the northern one pale cream.
- **The ring at Gregorianska gatan** (1956, Sven Brolid and Jan Wallinder): five towers of three corners, twelve to thirteen floors, once render, since the 1980s pale blue-grey sheet, balconies at the pointed corners; round them a "town wall" of red
  brick, three to four floors, smooth outside and with small balconies inside.
- **The five towers** as in the museum's photo of the two northern ones, taken from Julianska gatan's loop: ribbed sheet, small windows in white frames, and **one** stack of white glazed balconies round a pointed corner, over a dark open
  ground floor with a white post. It is the eastern corner of (3448, -4697) and the southern one of (3502, -4690). The corner of the other three, the tall studio windows at the next corner and the wall away from the stack are guesses.
- **Lyktan** (3515, -4551), the kiosk of 1956 by the same architects: a light house of yellow and blue panels under large windows on a slab of concrete between two rocks, the path from the street under it, a stair along its eastern wall and
  stone steps up the southern rock (two photos in the same book). Its outline: OpenStreetMap, way 718816117. The balcony and the neon sign of 1956 are gone. The rocks are not in the ground of the game: `src/features/lyktan-banks.js`.

## Guesses
- All other walls: only roofs, and here and there a strip of a wall, are seen. The church (3655, -4569), the schools, the shop, the towers at Halvsekelsgatan and the works have walls after what is usual for their time.
- The colour of the new house by the barracks (3692, -3782), and that it is as high everywhere as its highest part.
- Which sort of thing stands in each play yard. How high hedges are.

## Left
- The towers at Gregorianska gatan: sloping roofs round a three-cornered shaft for light (written); in the game they are flat.
- The stepped eastern side of the northern slab; the low glazed parts at the northern ends of the three flats under orange tiles (3593, -3380; 3626, -3430; 3657, -3479).
- The grey dormers on the old stable (3726, -3520): the shared roof code draws none on a roof with wings.
- The ramp of the smaller parking deck (3617, -4431).
- The gardens north of (3435, -4440), beds with little fences.
- Two houses on the line to the east, (3757, -4838) and (3755, -5065), come with the area `kortedala` (T68, #1800).

## Sources
- Göteborgs stadsmuseum, "Moderna Göteborg", volume 3, part 2: https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_2.pdf , printed pages 109, 110 (Kvibergshusen) and 120 to 123 (Gregorianska gatan)
