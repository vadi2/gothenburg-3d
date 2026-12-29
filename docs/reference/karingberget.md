# Käringberget and Hinsholmskilen

West of Hagen and Påvelund, x -6592 to -6000, z 3000 to 5168, beyond the height grid (T69). 726 and 592 houses, garages and sheds in place of the plain boxes of `outskirts.js`: `pipeline/far/karingberget.json` and
`hinsholmen.json`, made by `pipeline/western_villas.py`; looks in `src/buildings/districts/karingberget.js`. Read off the City of Gothenburg's base map, height model and air photo of 2025 (CC0) on 26 December.

- **Seen in the photo, roof by roof:** 350 roofs whose shape the program had wrong or could not tell. All the others are the program's.
- **The old coastal artillery regiment** (KA 4) lies between the rock and Käringberget's villas. Six barracks about 17 by 36 m in a row and west of it: red-brown or orange tiles, a ridge along the house, and on the slope to the west
  a dormer 22 m long under red sheet. Yellow plaster, where a strip of a gable shows on the south side.
- **The office at (-6144,3437)** stands round a court of 27 by 18 m, with slopes to both sides all round and mitred corners. The canteen (-6040,3390) is two wings and a middle part under slate-grey sheet.
- **By the quay:** six halls side by side with ridges across the row (-6474,3018), works of four parts (-6405,3040), a red hall (-6287,3116). The big tent at (-6238,3124), 34 by 11 m, is not in the survey: its corners are from the photo, its height is a guess.
- **The school at (-6370,3800)** is from after 2000: two low parts and a strip along the street under sedum, a terrace to the yard, and one more floor between them under dark sheet with solar panels. That floor is 3.2 m by guess: the survey has one height for the whole house.
- **Hinsholmen, south end:** three terraces with a white chimney every 5.3 m (z 5130 to 5170), part of Källängen, see [onnered.md](onnered.md); three groups of three homes round courts behind white walls, one floor, a carport before each.
- **Boathouses** at (-6470,4970): eight side by side, 4 to 11 m wide and 18 to 19 m deep, their gables to the yard where boats stand on land in the photo.
- **The boat yard of Hinsholmskilen**, x -6430 to -6245, z 4610 to 4890: in April 2025 some 580 boats stand there on land, in long rows two and two, stern to stern, most of them sailing boats of 8 to 12 m without masts, a third under
  covers (blue, green, grey, white). More along the road by the water and before the boathouses. `pipeline/boat_yards.py` reads place, length, heading and colour of each from the photo; `src/features/boat-yards.js` draws them.
  The bottoms' colours, the cradles and what is on deck are a guess. The pontoons are nearly empty in that photo.
- **A guess:** windows and doors everywhere, and the walls that do not show: the halls red or grey, the canteen, the offices in the west and the school pale.
