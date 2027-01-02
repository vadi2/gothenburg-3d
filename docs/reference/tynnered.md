# Tynnered: Smyckegatan, Turkosgatan, Grevegårdsvägen, Juvelgatan (T70)

x -4500 to -4000, z 6000 to 6750. Houses: `public/data/far-houses.json`, areas `frolunda` and `frolunda-north` of `pipeline/far_houses.py`; how they look: `src/buildings/districts/tynnered.js`.
Outlines come from Overture Maps, eaves from the city's base map, roofs and what stands in the yards from its aerial photos of 2023 and 2025 (CC0).

## What the sources say

- The district was planned in 1964 and 1965 under Folke Björk: slabs of three and four storeys round yards without cars, shops in low houses of their own, cars in open parks and on decks outside.
  City museum, *Moderna Göteborg*, <https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_6.pdf>, p. 360.
- **Smyckegatan 2 to 92, Björkhöjdsgatan 1 to 45** (Smyckegården): slabs of the late 1960s in three to six storeys of light yellow brick, done up in the early 1990s. A round house of the same brick with a pale, very flat cone for a roof
  stands among them. The city's paper on new homes there, with photos: `01. Forprovningsrapport 1.pdf`, planbesked Björkhöjdsgatan, 2023.
- **The wash-house** by Grevegårdsvägen (-4024.8, 6722.5): the aerial photo shows orange tiles, a chimney at the ridge, and in the south-east a porch with slabs round the corner to the lane. Walls, windows and the height of the chimney are a guess.
- **Turkosgatan** (Brf Tynnered, 362 homes): 1968, four storeys, yellow brick, hipped roofs, and every stairwell as a white strip up the wall. Planbesked SBF-2023-00522, with photos from the ground and one of the whole district from the air, looking south.
- **Grevegårdsvägen 1 to 40**: pale walls, long bands of glazed balconies (on the photo of 2025 on the southern walls and the outer western one, on the slab in the south towards the yard), red-brown roofs. Seen on that photo from the air.
- **The two square yards north-west of the roundabout**: red brick, pale fields between the windows, black hipped roofs. Same photo.
- **Juvelgatan** (Hackan): four rows of two storeys, white with flat grey roofs, and double garages in front of them. Same photo. On the city's aerial photo of 2025 each home has a pale and a dark vent on the roof and, on the west, all but one a patio of slabs up to a shed;
  the city's survey has the fences between the patios. That these are of boards, their colour, the colour of the sheds' walls and the posts of the three white patio roofs are a guess.
- **Björkhöjdsgatan 20**: about 110 small flats by Botrygg on the site of a preschool, plan in force since September 2017. Building in 2023 on the photo, finished in 2025. Decision of 10 December 2018, *Markanvisning för bostäder vid Björkhöjdsskolan*.

- **Where the houses stand:** Overture's outlines in this district lay up to 2.4 m, mostly 1 to 2 m, beside the roofs the city measured from the air. 64 of its 80 houses were moved onto them (`align()` in `pipeline/far_houses.py`); the sheds are drawn from the survey itself; on the photo of 2025 they now
  end at the feet of the walls. The older houses of Grimmered in `buildings.json` lie off by as much in places and were not moved.
- **Stair doors and balconies:** read off the photo of 2025: each path from the yard ends at a door or its small roof, the balconies hang on both long sides of the slabs at Smyckegatan, but one, and round the yards mostly on the side of the doors, between them. 70 doors, `src/buildings/districts/tynnered-doors.js`, good to about half a metre.
  In the shade of a yard a door is a guess: under the skylight of its stairs. All others, Turkosgatan and Juvelgatan among them, keep the doors the game gives them. The walks to the doors (`src/yards/far/tynnered-walks.js`) go straight out from each door that does not open onto paved ground already, 1.8 m wide; their width is a guess.
- **Solar cells** on five slabs of Smyckegatan, on both yards of Grevegårdsvägen and on the slab south of them: every field measured on the photo of 2025. Over the two wings that point east from the northern side of each yard the ridge lies some 2 m north of the middle in the photo;
  the game has it in the middle, and the fields there a little less high. Those yards end in gables, not in hips.
- **North of the district** (`src/yards/far/tynnered-play.js`): sand, rubber and asphalt of a preschool, two playgrounds and a school, the allotments at -4883, 5611, and the lorries' petrol station at -4680, 5220 with solar cells over the pumps. All placed off the photo;
  what stands on the sand and grows on the plots, the pumps, and how high the roofs are is a guess.

## What is a guess

- The walls of the five new houses at Björkhöjdsgatan: no photo of them from the ground was found.
- The colour of each villa's walls; the walls of the preschool and of both shops; doors and windows of the row houses.
- How often a balcony comes along a slab.
- The height of the noise wall by the motorway, 3 m; at the end of Turkosgatan the walls of the preschool and the doors on the shaded side of the block.
- The height of the villa at (-4211, 6154), 3 m: the survey gives 1.9 m, too low for a house.
- Which play thing stands on which sand, how wide each path is, and which of the counted cars stands in which bay.

## What lies between the houses

Car parks, squares, play courts and bays: traced off the photo of 2025, `src/yards/far-yards-tynnered.js` and `PAVED` in `pipeline/tynnered_ground.py`. Paths and drives: Overture's lines.
The parking decks: the city's survey has their roofs at 28.6 and 22.3 m above the sea, level with the street at the higher end. In the game, where every height is 2 m less, that would be 26.6 and 20.3 m. They stand at 27.05 and 21.25 m, because the game's ground inside their outlines reaches 26.9 and 21.1 m.
The residential streets are missing: the ground beyond the map draws only the larger ones (Team A).

## South of z 6752

There the ground of the game ends (`outskirts.bin`), and houses would hang in the air. Beyond it stand two more yards of Grevegårdsvägen, the row houses round patios, Smaragdgatan and Opaltorget with its new towers. If the ground is ever made longer, move the
southern edge of `AREAS["frolunda"]` to -6990 and run it again: outlines and heights were looked at against the photo already. Then take away `turkosgatan-end-houses.json`, whose houses come with the area, and the two lines of the block in `GONE` of `pipeline/far_houses.py`.

Two groups cross the edge, with their northern ends on the ground: the slabs of Topasgatan, up to 28 m beyond it, and the white block at the southern end of Turkosgatan with its nursery, up to 60 m
(`turkosgatan-end-houses.json`, `src/buildings/districts/turkosgatan-end.js`). Since 2 January `pipeline/far_layers.py` ends such a house at the edge, or leaves it out if little of it would stand. A list of looks
then needs the middle of the box around what is left. The block's yard ends at z = 6751.
