# Lackarebäck, Larssons berg and Stensjöberg (Mölndal, beyond the map's south-eastern corner)

x 3380 to 4640, z 4330 to 4782. One can ride here, and until 25 December every house was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/lackareback.json` (put in by `pipeline/krokslatt_sheds.py`), looks: `src/buildings/districts/lackareback.js`.

## Read off data
- **Outlines**: Overture Maps, all laid over the City of Gothenburg's aerial photo of 2021 (CC0; the one of 2025 ends north of here). They fit it. The four long terraces are cut into
  4, 7, 8 and 5 homes, at the steps in their roofs on the photo.
- **Not there any more**: six long and square houses round (4160, 4640), on the photo a field with traces of them. Their boxes are gone too, and one half of a villa's (`GONE` in `outskirts.js`).
- **Colours of roofs**: the same photo, in the tones of that of 2025 as in `roof_colours_molndal.py`. Shape of the roof (flat, with a ridge, in steps): by eye, group by group. Dark tiles
  are a plain grey, darker than was read: the outlines take in pale walls.
- **Five of the six towers on Larssons berg have 5 floors** (OpenStreetMap, `building:levels`); the sixth, no. 2 at (4220, 4559), looks the same and has as many. Flats are from 2018 and have balconies (estate agents' lists). In 2021 the terraces up the hill were being built.
- **Asphalt** by the towers, the small blocks, the school, the nursery and the home for the old: off the photo, `YARDS` in `pipeline/asphalt_yards.py`. The car parks at the four terraces, and the drive and yard of the
  house in the wood at (3585, 4719), too. Between the terraces lies a playground of sand: its outline is off the photo, what stands on it is the game's.
- Names and uses of streets and houses, OpenStreetMap: the villas stand on streets named after the post (Postmästaregatan, Brevbäraregatan, Vykortsgatan), Lackarebäckshemmet at (3430, 4620) is a
  home for the old, the long roofs round (4060, 4700) are Lackarebäcksskolan, (4133, 4565) is Stensjöns förskola, and the round roof at (4368, 4447) is a water reservoir.

## Guesses
- **All heights except the five towers'**: from the kind of house and the length of its shadow. No height was measured: the city's survey ends at its border.
- **The long house in the wood**, (3585, 4719), is set to 6.2 m: the ground rises by about 8 m across it, and at 5 m the hill hid nearly 2 m of its wall.
- **All walls**: colour and material. No free photo from the street was found. The city of Mölndal has a guide to the terraces of Kristinedal (red brick, blue and white boards, 1964), but the
  map puts that name farther east, at (4527, 4577) and beyond the photo.
- Doors stand where the game puts them, not where they are.

## Left as they were
The plant in the woods at (3615, 4324) and what belongs to it. Most houses south of z 4750 and all beyond x 4640: the photo ends there. The cubes of Stensjöberg
and a small block go on to z 4782 like their neighbours. Of the long school at (4119, 4753) it shows only the northern third; the rest of its outline is the map's, and its flat roof a guess.
**Streets**, car parks and bays are the map's since 25 December (`pipeline/beyond_edge_streets.py`), without the lanes to the six houses that are gone.
