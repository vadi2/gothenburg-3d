# Mölndal beyond the southern edge of the map (x 2340 to 3300, z 4140 to 4640), T54

Offices, halls and shops on both sides of the river and the motorway, the square houses on the slope behind Krokslätts Fabriker, and the hotel tower. The game drew these as plain
boxes (`src/features/outskirts.js`). They are 108 houses of their own now: `pipeline/south-edge.json` (added with `krokslatt_sheds.py`), looks in `src/buildings/districts/south-edge.js`.

**Measured**
- Outlines: Overture Maps. Where the city's aerial photo of 2021 shows parts of different height or with different roofs, the outline is cut there. One office has its court as a hole.
- Roofs: colour, rooflights, plant, solar panels and set-back floors off the same photo. The photo of 2025 ends at z 3290, so `roof_colours.py` cannot read these; the looks carry the colours.
- Heights: from the length of the shadows in that photo, checked on houses in Kallebäck with a measured height (a house of 10 m throws its shadow 13 m east and 9 m north). Right to about a metre where the
  shadow falls on level asphalt, less so on the slope and where it falls on another house.
- The hotel tower: 21 storeys, by what is published about it; that makes 71 m. Its walls: tall narrow strips of glass and of sheet, from dark copper to bare metal.
- The long office by the street (K21): green roof, white plant rooms, solar panels along the eastern edge.
- What the ground is: asphalt everywhere between the halls (`YARDS` in `pipeline/asphalt_yards.py`), except the garden round the villa at (2938, 4264) and the lawns in `pipeline/front_lawns.py`.

**No house there** on the photo, so the boxes are gone (`GONE` in `outskirts.js`): (2987, 4175), (2644, 4192), (3137, 4378), (2585, 4381), (3000, 4396), (3053, 4401). From (2965, 4522) to (3008, 4520) there is a
footbridge over the street, not a house.

**Guessed**
- Every wall: the photo looks straight down. Halls have pale sheet, offices bands of windows, the square houses white plaster, K21 brick red.
- Storeys: from the height. Doors, gates and signs.
- The parking deck at (2535, 4360): 13.2 m high, four floors, its sides open between bands of concrete. The data has 12 m, but there the hill came through the roof in the south-western corner. Measured on the photo of 2021: the
  bays, two stair houses, the plant and the edge along the strip in the west. No car stood on it. Its eight lamps are not drawn, nor the footbridge at (2512, 4336).

**Not done**
- The footbridge at (2981, 4523). In the gravel car park east of the railway (3340, 4460), laid since 25 December off the photo of 2021, the low rails between the rows
  are missing, and the lanes on it show as asphalt, which the photo does not have (streets: Team A's).
- Between the office wings (3080, 4460), before their southern front and round the bays in the wood (3250, 4520) lie asphalt and lawns off the same photo (`pipeline/lackareback_yards.py`). Much is in the shade there: the edges are a guess of a metre or two, and
  that the dark lanes are asphalt is one too. The lines of the bays are missing.
- The villas and the long house with a red roof at (3386 to 3487, 4600), and everything south of z 4640 (west of x 3000 done to z 4690: `molndal-edge.md`).

## In the woods to the east (`eastern-woods.js`)

Off the photo of 2021, seen: two clubhouses under brown sheet by the football pitches, 3640,3590 and 3649,3633, and a small white roof between them; east of them a works, 3714,3662: a hall with a pale roof, its northern
end red and a brown part along the south, two red-roofed houses beside it, one with round ends south of it, and a yard of asphalt. Off the photo of 2025: a cottage with a flat pale roof, 3489,2555.
Guessed: every wall, that the red end is 1.1 m higher, and the cottage's 5.2 m; the data has 2.9 m, and the slope covered 2 m of that. Not done: containers and cars in the yard, the canopy along the pitch.
