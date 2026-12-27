# Bosgården (Mölndal, beyond the southern edge of the map)

x 1890 to 3000, z 4640 to 5080: the estates of the 1950s round Hagåkersgatan, the villas among them, the new houses on Safjället, the hospital and the works by the river.
One can ride here, and until 25 December every house was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/bosgarden.json` (147, put in by `pipeline/krokslatt_sheds.py`), looks: `src/buildings/districts/bosgarden.js`, fronts drawn by hand: `bosgarden-art.js`.
Car parks and playgrounds: `pipeline/bosgarden-yards.json`, for `asphalt_yards.py` and `bosgarden_yards.py`.

## Read off
- **Outlines**: Overture Maps. **Floors**: OpenStreetMap where it has them, else the inventory below.
- **The estates** Kellgren, Nordenskjöld, Hedin, De Geer, Björlin, Harald Stake, Leopold and Runeberg: Göteborgs stadsmuseum went through them in 1999 for the national register of buildings
  (Bebyggelseregistret, Riksantikvarieämbetet), with a text and photos of every one (Elisabeth Andersson, CC BY 4.0; only looked at, none is in the game). From it come floors, material and colour of walls, gables
  and stairs, colour and side of the balconies, shape and covering of the roof, the garages in the foot, and the shops by Göteborgsvägen. **It shows 1999**: what was painted since is not known.
- **Safjället**, the three houses at (2147, 4911), (2100, 4937) and (2079, 4909): fronts, floors and materials from the builder's brochure (JM, 2025).
- **The hospital**'s ward block, the nursery at (2527, 4966) and the villas beside it: seen on the same museum's photos.
- **Car parks and playgrounds**: OpenStreetMap.
- **Vänortsgatan 11 to 30**, two large blocks and two rows of terraced homes before them (`pipeline/blocks/vanortsgatan.py`, `src/buildings/districts/vanortsgatan.js`): on the city's aerial photo of 2021, which ends at
  z 4740, all roofs are flat and pale grey, and boxes stand on them. The houses lean in it, so their northern and western fronts show: white, six rows of windows with long dark stripes that step sideways, strips of brown brick
  under the boxes, dark strips beside these. The large fronts lean 9.3 m to the south; the gable of the house at (2672, 4727), about 9.5 m to its eaves, leans about 5 m, so they are about 18 m high. That fits what was
  written about them: two bodies of six and seven storeys, white and red brick, glazed balconies, built about 2013. Outlines: Overture; the shafts, terraces and gardens in them: the photo, moved back by the lean.
  The yards between the houses are asphalt from wall to wall with a lawn in each (`src/yards/far/vanortsgatan-courts.js`), and so is the ground before the blocks, along the bays (`pipeline/asphalt_yards.py`): the same photo.

## Guesses
- **Heights** in metres: from the number of floors. None was measured, the city's survey ends at its border.
- Colours of the ochre house at (2424, 4838) and of the two at (2671, 4878) and (2687, 4947).
- On Vänortsgatan 11 to 30: everything on the sides that face away in the photo (the yards and the front to the tram), where the balconies and doors are, the exact place of each window, and what the dark strips are: drawn as glazed balconies.
  Also how the blocks meet the slope: each has one level for its ground floor, the western one at 8.55 m, with a storey of windows below it where the ground falls; and the ends of the two rows, left without windows.
- The edge of the lawn in the western yard on Vänortsgatan, x 2540 to 2555: it lies in deep shade. The same goes for the lane west of the hall at (2565, 4445).
- The colours of nearly all villas, sheds and garages; which villa along Djäknegatan has yellow and which red brick.
- The new blocks at (1914 to 2043, 4923 to 5014), the one at (2459, 4902), which the inventory does not have, the office at (2009, 4910), and all works, halls and tanks by the river: material, and mostly height.
- The parking house of the hospital and its buildings other than the ward block.
- The pavement before the shops at (2652, 4812) and before the garages, and how many garage doors a wall has: one in each bay of windows, none at an entrance.
- Doors stand where the game puts them, not where they are.
- **Paths** between the blocks: the lines are OpenStreetMap's (`paths` in the yards file). Since 26 December most are real paths of `roads.json` (`beyond_edge_streets.py`); `asphalt_yards.py` lays only the rest, 2.2 m wide, asphalt: the last metres to each door are a guess. So is which wall of a villa's garage has the gates: the one towards the nearest street or drive on OpenStreetMap.

## Left as they were
Everything south of about z 5065, the villas east of x 2990, and the streets (Team A's: the big ones are bare ribbons, the small ones are missing).
