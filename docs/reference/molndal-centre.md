# The middle of Mölndal, Kvarnbyn and Forsåker

x 3000 to 4000, z 5168 to 5960 (west of x 3375; elsewhere from z 5405). Until 26 December every house here was one of the plain boxes of `outskirts.js`.
What is known of each house: `pipeline/open/molndal-centre.json`. `pipeline/open_places.py` makes the lists out of it. Looks: `src/buildings/districts/molndal-centre.js`, those of the garages and of plain villas in `stensjon-far.js`.

There is no survey and no free aerial photo here: the city's end near z 4750 (looked up for every year from 2015 to 2025). Outlines, streets and car parks: Overture Maps (OpenStreetMap, Microsoft), as for the city itself.

## Read off photos
Oblique air photos in the [study for the railway by Trafikverket](https://bransch.trafikverket.se/contentassets/9ba69fa5282e4141b2c981d467e29427/samrad-3/kapitel-7-7.2-fordjupade-analyser.pdf) (chapter 7.2) and on the pages of
[Forsåker](https://forsaker.se), [Papyr](https://papyr.se) and [Kvarnbyn](https://www.kvarnbyn.net). Only looked at, nothing of them is in the game.

- **The station** (3021, 5752), "Knutpunkt Mölndalsbro", 2001 to April 2003, by Wingårdhs: `src/features/molndal-station.js`. It stands up at the level of the bridge, with the trams, the slip road and the motorway passing below. OpenStreetMap has the outlines, the stairs,
  the footbridge and the levels. The article and photos of "Årets byggen 2003" (NCC; only looked at) say the rest: a tram hall like the bow of a ferry, its roof rising to the north, where the end leans out over pale round columns behind dark slats with four bands of windows; clear glass in dark steel, with single panes in
  orange, yellow, red, pale blue and pale green, and slate low down in the south; an open roof of sheet over boards on square wooden columns, with a long rising point; a roofed footbridge with high glass over the motorway; a hall over the railway platform with a dark head and stairs down inside.
  **Guesses:** every height, where the columns stand, the paving of the forecourt, which panes have a colour. The game's bridge has no bus lanes; it rises over the tracks (`riseOver` in `outskirts.js`) to a little above the floor of the hall, so the forecourt slopes up to it. The footbridge goes on eastwards in OpenStreetMap; that part is not built.
  The three glass shelters on the platform (OpenStreetMap: `shelter`) and the hall over it were villas in the game until then.
- **By the bridge** (3300, 5600): Kvarnbyskolan, three floors of red brick under steep orange-red tiles, two low flat wings beside it; the fire station (3234, 5500), a grey block, a low hall and a red gable; a hotel of
  cream plaster under a dark red roof (3163, 5617); offices in beige brick and beige-pink plaster behind it.
- **North of it**: the police (3129, 5305), three floors, brown-red with bands of windows, a pale flat roof; white offices with ribbon windows (3152, 5425); a zig-zag of flats in red-brown brick (3213, 5244).
- **On the slope**: slabs of six floors, long sides grey-white, gables orange-brown (3285, 5315 and two more); Störtfjällsgatan, red brick with a row of cross gables edged in white under dark grey roofs.
- **Kvarnbyn's new blocks**: a white tower with dark windows (3763, 5459), sixteen floors by its builder; two white ones of nine to ten; dark brick with saw-teeth of grey sheet (3680, 5515); a long beige house with green stairwells (3772, 5500).
- **The mills by the rapids**: Stora Götafors (3759, 5588), four to five floors with a higher tower at its western end, red brick, windows in grey-green frames; the flour mill (3716, 5604) and Lilla Götafors (3811, 5563) with brown tiled
  gables; F-fabriken (3799, 5551) with large windows; cream plaster in the old laundry (3854, 5551) and in the city museum (3879, 5522).
- **The small houses round them**: boards in white, cream, pale yellow, pale blue and grey, one or two floors, orange to brown tiles, brick chimneys.
- **Forsåker**: the long paper mill of 1896 (3502, 5765), red brick with a dark roof in the north-east, patched white under a long white one in the south-west; Kromofabriken (3413, 5882), five floors, grey-brown, yellow brick under wide iron windows, the top dark red, with a low white wing; the barn of dark stone (3654, 5910); Villa Korndal (3321, 5737), cream plaster, steep slate-grey
  roofs, a stair tower with a spire in the corner between its two halves; Tibellska villan (3225, 5864), pale wood under a red roof.

## Guesses
- **All heights** are storeys counted in the photos, or those of the map, times 3.1 m. None is measured.
- **Which small house has which wall, roof and height**: by lot within what is usual there. Front doors look to the nearest street, garages to the street that is easiest to reach. Hedges are made up as closer to the city.
- **Walls and roofs of these**: three houses in Forsåker (3542, 5770; 3492, 5809; 3606, 5764), an office at (3703, 5635), and the five blocks of flats on the hill round (3900, 5870).
- **The stone of the barn** is drawn as dark render: no look for rubble stone exists.
- **The bent, plastered house** at (3615, 5573) and the bricks of (3737, 5573).

## Not right yet
- **Forsåker is being rebuilt**: about thirty of its forty mill buildings are gone, eleven stay. The map still has some of the others. One (3386, 5831) is not on the air photo and is left out; whether the three named above still stand could not be seen.
- **Small streets** are drawn only to about z 5540; further south they are a grey blur, so drives and paths there end at a street that one hardly sees. Team A's; `pipeline/far_streets.py` can do it.
