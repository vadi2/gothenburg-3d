# The edge of the map in Mölndal: Krokslätts Fabriker, the halls by the river and the villas in between

336 houses that lie in no outline of `src/ui/map/districts.js`, x 2003 to 3749, z 3205 to 4140. Used in `src/buildings/districts/molndal.js`, `src/features/landmarks/krokslatt-mill.js` and
`pipeline/roof_colours_molndal.py`. A hundred of them were already described from one photo in `krokslatts-parkgata.md`; they keep that, but for the thirteen below.

## Measured
- **Roof colours** of 338 houses, from the City of Gothenburg's aerial photo of 2021 (`orto_2021`, CC0), which goes on over the border. That of 2025 is blank there, and every roof had been read as
  white. Tones are brought to those of 2025 by the medians of 1,015 roofs both photos show. The same script does the rest of Mölndal: `python3 -I pipeline/roof_colours_molndal.py data-raw public/data -4000 2000`
  (1,469 white roofs west of x 2000 on 24 December).
- **Roof shapes** of the villas: gabled, hipped or flat, house by house in the same photo.
- **Ridges, gables and dormers** of the 90 villas without a roof shape in the data, x 2000 to 2900 and z 3380 to 3930, compared one by one with the same photo (T59, 27 December): 36 were wrong, 35 of them are put right in `src/buildings/districts/krokslatt-dal-roofs.js`.
  Widths are good to about 0.5 m; how steep a gable is, is a guess. Not settled, the photo is too dark or the roof too mixed: 2011,3388; 2202,3520; 2140,3664; 2306,3813; 2034,3860. Left plain: 2035,3526,
  a gambrel with a gable to the south that `gables.js` cannot draw, because the porch makes the box too deep: the edges of the gable would run across the wall.
- **Thirteen roofs corrected in `parkgatan.js`** after it: 2396,3567 is flat and pale; 2318,3577 orange, not brown; 2058,3673 flat with a white edge; dark 2084,3516, 2066,3442, 2087,3699, 2118,3624 (its walls are red-brown, not grey) and
  2145,3583; orange 2056,3525 (gambrel, pale yellow walls), 2263,3606 and 2216,3628; 2165,3617 brown; 2167,3577 has two slopes, not four.
- **Places** of the chimney (2496, 4115) and the two towers (2448, 4074 and 2518, 4070), from the photo of 2021, about 1 m.

## Read off photos and texts
Swedish Wikipedia "Krokslätts fabriker", Mölndals-Posten of 12 May 2024, and photos of 2007 to 2012 on Wikimedia Commons (looked at only).
- The mill was built from 1890 to 1907 by Ernst Krüger, rebuilt in 1986 and listed in 1991.
- 2535, 4082: weaving mill of 1904. Orange-red brick, three floors on a half cellar, a white band at every floor, white panels under the windows, a low gabled roof of pale sheet.
- 2434, 4099: spinning mill of 1907, red brick, flat dark roof. The tower on its yard side has a bell-shaped red roof with a small lantern.
- 2483, 4054: red brick, four floors. 2584, 4070: the office of 1904, yellow-brown brick, three floors, flat.
- East of the road, 2617, 3995: red brick with white ornaments under a hipped red roof; 2646, 3990 and 2646, 4050 lower, red. 2615, 3873: black cladding, cars on its roof.
- East of the river, 2801 to 2922, 4003 to 4106: pale walls with dark strips of windows.

## Second round, off the same photo (T54)
Outlines cut in `pipeline/blocks/molndal_edge.py`, lines good to about 1 m; the photo leans, so roofs lie up to 3 m north of their walls.
- **The two churches** are houses as low as the villas beside them: 2233, 3792 with a small wing, red-brown; 2282, 3597 in two wings, orange, the southern one hipped.
- **Five towers** (2295, 3903 to 2468, 3851): grey roof with a raised strip 13 by 5.6 m; panels on the strip and a field south of it on all but the easternmost. **Slabs and blocks** round them are hipped, not flat.
- **The black hall** (2615, 3873) is a parking deck with some 60 cars, a flat hall with one lantern, four saw-teeth of 6.4 m with glass to the *south* (seen on the photo of 2021, which leans so that south sides show; the photo of
  2025 only shows dark roofing that rises that way), a larger flat hall and a lower one. **South of it** (2646, 4050) a grey house with
  rooflights along its ridge, a red gabled one with a strip on its east side, a low one of sheet.
- **The school in the wood**: hipped and dark, with four white chimneys on the ridge, three dormers to the east and one to the west; the orange house beside it 54 m long, the map had half of it. The nursery school 2340, 3968 is three hipped houses joined.
- **Halls round 2750, 3700 and 2860, 4030**: neutral grey, one pale green; panels on 2757, 3811. The colours read by the program had the sky's violet in them.
- **Asphalt**: the car park by the motorway (2680, 3660), the school's yard and its ball court, in `pipeline/asphalt_yards.py`.

## Third round, off the same photo (T54)
- **A house beside the motorway** (2703, 3752): half under pale sheet, half under orange, and a low flat annexe. **Four halls round a yard** by the river (2667, 4096): black, dark grey, pale, black.
- **Tones** by eye, neutral where the program had read the sky's violet: the works round 2230, 3730 dark green-grey, the one at 2223, 3738 mid grey; the slabs at 2321, 4035 and 2335, 4098 dark, their three neighbours brown; the black hall.
- **The ball court** (2170, 4012): the photo shows a solid edge with a shadow in the east, no fence; nothing is built.

- **Two works with roofs like saw-teeth** (`pipeline/blocks/krokslatt_teeth.py`, photo of 2021): the one at 2164, 3701 has three teeth with glass to the east on its eastern hall, a low part between its two halls; the one at 2223, 3738 one long lantern. *Seen*: outlines, which side is glass.

## Guessed
- The black hall's teeth rise 1.6 m above the hall's roof; cars stand where they stood in 2021, in the paint nearest to theirs (`src/features/krokslatt-deck-cars.js`). Chimneys and dormers of the school: place seen, height guessed.
- The two works: the low part 3.4 m, halls 7.5 m; the teeth begin at the edge of the hall's roof and rise 0.7 to 1.4 m to the glass, by their width (in the table each height counts from the ground under that tooth, and the ground slopes).
- That the annexe is 3.4 m high and the pale hall 4.6 m (from their shadows), and all walls of these two houses.
- Heights of all these, compared with the shadows of the houses beside them: churches 4.8 and 5.4 m, school 7.5, the strips on the towers 1.2. Walls of the churches and the school.
- Height of the chimney (42 m, give or take 6), of the mill tower (28 m to the eaves, 34 to the top) and the stair tower (16 and 20 m), by comparing with the floors beside them in two photos.
- Light render on the villas that no photo shows: nearly all whose wall shows beside the roof are white or pale. Backs of all halls. Which wall has doors.
- That villas the map gives no kind are villas; they get hedges, fences and drives like the others.
- 2346, 4137 is like the five houses north of it.
- The house at 2326, 4037 (grey-green hipped roof) and the low passage from its northern end to its neighbour: outlines and roofs seen on the photo of 2021, the passage's height (3.4 m) guessed.
- The court east of the school in the wood (2175, 4010) has an edge along its eastern side that throws a shadow, wider to the north. That is a step in the ground or a wall; how high is not known, so it is left out.

## Not done
- Heights: Mölndal has no open measured ones, and floors are being worked on elsewhere.
- Glazing bars in the mill's windows, the small brick crosses in the white panels, the glass stairwell on the weaving mill. The wall has faint joints of panels where old brick has none.
- The glass doors of a block of flats on rendered villas.
- Houses cut by the edge of the map.
- The ramp through the deck of the black hall at 2599, 3796.
- The cars in the car park by the motorway, and the green island in it.
- Cars and containers that the map holds for houses.
- Lantmäteriet's photo of 2026 (16 cm, CC BY 4.0) would show more, but needs an account.
