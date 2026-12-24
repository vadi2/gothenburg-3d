# The edge of the map in Mölndal: Krokslätts Fabriker, the halls by the river and the villas in between

336 houses that lie in no outline of `src/ui/map/districts.js`, x 2003 to 3749, z 3205 to 4140. Used in `src/buildings/districts/molndal.js`, `src/features/landmarks/krokslatt-mill.js` and
`pipeline/roof_colours_molndal.py`. A hundred of them were already described from one photo in `krokslatts-parkgata.md`; they keep that, but for the thirteen below.

## Measured
- **Roof colours** of 338 houses, from the City of Gothenburg's aerial photo of 2021 (`orto_2021`, CC0), which goes on over the border. That of 2025 is blank there, and every roof had been read as
  white. Tones are brought to those of 2025 by the medians of 1,015 roofs both photos show. The same script does the rest of Mölndal: `python3 -I pipeline/roof_colours_molndal.py data-raw public/data -4000 2000`
  (1,469 white roofs west of x 2000 on 24 December).
- **Roof shapes** of the villas: gabled, hipped or flat, house by house in the same photo.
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

## Guessed
- Height of the chimney (42 m, give or take 6), of the mill tower (28 m to the eaves, 34 to the top) and the stair tower (16 and 20 m), by comparing with the floors beside them in two photos.
- Light render on the villas that no photo shows: nearly all whose wall shows beside the roof are white or pale. Backs of all halls. Which wall has doors.
- That villas the map gives no kind are villas; they get hedges, fences and drives like the others.
- 2346, 4137 is like the five houses north of it.

## Not done
- Heights: Mölndal has no open measured ones, and floors are being worked on elsewhere.
- Glazing bars in the mill's windows, the small brick crosses in the white panels, the glass stairwell on the weaving mill. The wall has faint joints of panels where old brick has none.
- The glass doors of a block of flats on rendered villas.
- Houses cut by the edge of the map; the two churches (2233, 3792 and 2282, 3597), the schools at 2133, 4017 and the small halls round 2730, 3680, which keep the game's own look.
- Cars and containers that the map holds for houses.
- Lantmäteriet's photo of 2026 (16 cm, CC BY 4.0) would show more, but needs an account.
