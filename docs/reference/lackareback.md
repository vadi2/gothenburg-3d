# Lackarebäck, Larssons berg and Stensjöberg (Mölndal, beyond the map's south-eastern corner)

x 3130 to 4640, z 4245 to 4782. One can ride here, and until 25 December every house was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/lackareback.json` (put in by `pipeline/krokslatt_sheds.py`), looks: `src/buildings/districts/lackareback.js`.

## Read off data
- **Outlines**: Overture Maps, all laid over the City of Gothenburg's aerial photo of 2021 (CC0; the one of 2025 ends north of here). They fit it. The four long terraces are cut into
  4, 7, 8 and 5 homes, at the steps in their roofs on the photo.
- **Newer than the photo**: six long and square houses round (4160, 4640), Larssons berg 19 to 37 and 51 to 73. The photo of 2021 shows a field with beds of gravel ready for them; OpenStreetMap has them with
  addresses and, for one, two floors. Until 25 December this page called them gone. Now in `pipeline/lackareback-rest.json`, with the next two; looks in `lackareback-rest.js`.
- **The court by Gunnebogatan**, (3190, 4655): eleven blocks round a lawn with a common house and three sheds. OpenStreetMap has 47 addresses there (Gunnebogatan 68 to 160), one door every 4 m on the outside. The photo
  shows pale flat roofs, dark and brown stretches of wall towards the lawn, and pale balconies on them. Two floors: their shadows are 8 m long where the sun stands at about 35 degrees.
- **The waterworks** of the city of Göteborg, (3615, 4324), opened in 1968: two blocks of five bays, each with a shallow ridge from north to south, a flat hall at each end, a low part between them, a wing to the east, a round tank of
  5 m and a pump house with a white roof at (3605, 4435). The wall towards the tank shows on the photo: red brick. A small house on the rock stands at (3707, 4296), 9 m east of where the map has it.
- **No houses**: seven of the map's outlines west of the waterworks and one south of it are parked vehicles, stores, trees or bare ground, and one box stood in the yard east of the northern bays. Their boxes are gone, and one half of a villa's (`GONE` in `outskirts.js`).
- **The last villa at the edge of the photo**, (4703, 4756), west of Kristinedal: the photo shows the northern half of it, under a dark flat roof like those beside it. In `lackareback-rest.json` too.
- **Colours of roofs**: the same photo, in the tones of that of 2025 as in `roof_colours_molndal.py`. Shape of the roof (flat, with a ridge, in steps): by eye, group by group. Dark tiles
  are a plain grey, darker than was read: the outlines take in pale walls.
- **Five of the six towers on Larssons berg have 5 floors** (OpenStreetMap, `building:levels`); the sixth, no. 2 at (4220, 4559), looks the same and has as many. Flats are from 2018 and have balconies (estate agents' lists). In 2021 the terraces up the hill were being built.
- **Asphalt** by the towers, the small blocks, the school, the nursery and the home for the old: off the photo, `YARDS` in `pipeline/asphalt_yards.py`. The car parks at the four terraces, and the drive and yard of the
  house in the wood at (3585, 4719), too. Between the terraces lies a playground of sand: its outline is off the photo, what stands on it is the game's.
- Names and uses of streets and houses, OpenStreetMap: the villas stand on streets named after the post (Postmästaregatan, Brevbäraregatan, Vykortsgatan), Lackarebäckshemmet at (3430, 4620) is a
  home for the old, the long roofs round (4060, 4700) are Lackarebäcksskolan, (4133, 4565) is Stensjöns förskola, and the round roof at (4368, 4447) is a water reservoir.

## The new homes on the hill in Kikås (T64)
x 4228 to 4440, z 4390 to 4663, the northern part of Larssons berg. Houses: `pipeline/kikas-hill.json`, looks: `src/buildings/districts/kikas-hill.js`, yards: `src/yards/far/kikas-hill.js`.
- **Read off the photo of 2021**: 29 cubes, whose outlines on the map lay up to 4 m beside their roofs, now where the roofs are, but for six (4256, 4409; 4365, 4494; 4379, 4497; 4398, 4504; 4414, 4513; 4429, 4526): the game's street lies up to 2 m beside the
  real one there, and they stand 0.9 to 2 m farther from it; 20 lower parts with a garage, beside a cube or between two; the roofs' felt
  (one middle grey for all, from the roofs read again on 27 December in the tones of the newer photo of 2025); solar cells on four of the cubes; the turning place with its eight bays, drives, terraces, hedges, bare rock and dry grass on the slopes.
- **From the map**: the five pairs in the west, each now a house at both ends with a lower part between, and the two rows in the south. In 2021 most of these were being built, under white sheets.
- **Guesses**: that those have the same grey roofs as the finished ones; that walls are white and lower parts dark grey (the photo shows a pale edge round most cubes, nothing more, and no free picture from the street was
  found); which cubes are dark; two floors, 6 m (6.5 in the pairs and rows), and 3 m for the lower parts, from the shadows; the drives of the
  pairs in the west; that the lower part at (4322, 4436), where no drive shows, has no garage.

## Guesses
- **All heights except the five towers'**: from the kind of house and the length of its shadow. No height was measured: the city's survey ends at its border.
- **The long house in the wood**, (3585, 4719), is set to 6.2 m: the ground rises by about 8 m across it, and at 5 m the hill hid nearly 2 m of its wall.
- **The waterworks' heights**: shadows give about 15 m for the northern hall, 9 for the bays, 6 for the southern hall and 8 for the wing, over the ground beside them. In the game that ground climbs 10 m from west to east
  (a coarse model from satellites; in truth the yard is nearly level), so each part has a floor and a height of its own that bring the roofs level. In the west the walls are up to 5 m too high, in the east too low.
- That its other halls are of the same red brick and have no windows, and the windows of the wing. That the homes of the court are the same on both floors, and which stretches of it are dark.
- **The newest terraces**: everything but place, outline and the number of homes. They are drawn like their neighbours of 2018: white, with flat roofs.
- **All walls**: colour and material, if not said above. No free photo from the street was found. The city of Mölndal has a guide to the terraces of Kristinedal (red brick, blue and white boards, 1964), but the
  map puts that name farther east, at (4527, 4577) and beyond the photo.
- Doors stand where the game puts them, not where they are.

## Left as they were
Most houses south of z 4750: the photo ends there. Beyond x 4640 lies Kristinedal ([kristinedal.md](kristinedal.md)). The cubes of Stensjöberg
and a small block go on to z 4782 like their neighbours. Of the long school at (4119, 4753) it shows only the northern third; the rest of its outline is the map's, and the flat roofs there a guess.
Since 28 December the northern part has the ridge that the photo shows (`pipeline/blocks/lackarebacksskolan.py`): both slopes are the same pale metal, the eastern one only looks blue, in shade. The hall beside it, (4065, 4725), has no
ridge: it is a high hall with a flat white roof, and a lower part along its north and east.
**Streets** are the map's since 25 December (`pipeline/beyond_edge_streets.py`), without the lanes to the six houses that are gone.
