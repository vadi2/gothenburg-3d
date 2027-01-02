# Sahlgrenska: the hospital round Per Dubbsgatan

Between x -655 and -120, z 2400 and 3010. **Written** = the city museum's *Kulturhistoriskt värdefull bebyggelse i Göteborg*, volume 1 part 2; **photo** = the city's
aerial photos of 2021, 2023 and 2025 (Ortofoto, CC0), which show south fronts, north fronts and roofs (see [norra-guldheden.md](norra-guldheden.md)); **map** = the
city's base map (Baskarta, CC0); a **guess** is marked. Looks: `src/buildings/districts/sahlgrenska.js` and `sahlgrenska-roofs.js`.

- **The ward slab** (written: 1957 to 1958, more than 15 floors; drawn with 18, a guess). Measured in the photos: 141 × 12 m, from about -398,2743 to -285,2830. The north wall is pale yellow brick with
  small windows, the south wall and the western end are red brick, the roof grey between white edges, a lift house in copper on top. Map: the edge of its roof lies 92.8 m above the sea,
  the lift house 96.4 m, the ground 34 to 39 m, so it is 56 m high (its shadow of 2021 had given 63 m, too much). It was 62 m long before, in the same direction.
- **Round it** (photo): wings of three to six floors under low copper roofs, eaves at 59.4 m (map), two later blocks to the south-west under white roofs that rise from 60.7 to
  65.9 m (map), drawn flat.
- **The pavilions of 1896 to 1906** (written): red brick. **The nurses' home of 1932** (written): red tiles with dormers.
- **North of the street**: Göteborgs sjukhem of 1903 under slate, the institute for the disabled of 1912 and 1928 under steep tiles (written; roofs photo).
- **Behind the hospital**, -410,2666: a low house under a pale roof, new since 2023 (photo and map). **Guess:** its walls.
- **The car park with the helipad**, -605,2627 (`src/features/landmarks/per-dubb-car-park.js`). Written, in the board papers of the city's parking company
  ([2018](https://goteborg.se/wps/PA_Pabolagshandlingar/file?id=20522), [2019](https://goteborg.se/wps/PA_Pabolagshandlingar/file?id=12809), [helipad and stair](https://goteborg.se/wps/PA_Pabolagshandlingar/file?id=16947)):
  the brick front came loose and was to be replaced by an open screen of rust-red weathering steel and some bright steel, with a stair outside. Base map: edge of the roof 53.1 m above the sea, the deck 55.5 m, the
  street 38.4 m. Photo of 2025: the nine-sided deck, its rings, cross and H, the bays, two stair houses. **Guess:** how the bars are spaced, four floors below the roof, the way in, the stair's flights.
- **The dental school**, -484,2498: three wings round a lower middle with rows of lanterns on a dark roof (photo; map: the western and eastern wings 27.3 m high, the northern one 21.1 m on higher ground). **Guess:** the middle's height, 23 m, and the walls.
- **Cut along their roofs** in `pipeline/blocks/sahlgrenska.py` (map; each piece with the height of its own edge): the central complex, -329,2800, one block of 22.6 m before, in 15 pieces of 3.3 to 24.2 m;
  the old pavilion on the hill, -607,2720 (28.3 m with parts of 6.1 and 9.1 m, was 6.9 m all over); clinical pathology, -187,2652 (16.7 m, low parts of 4.2 to 10.5 m); -232,2704. The planted roof at -210,2611 lies 1.9 m above the ground, it was 9.2.
- **Cut along their roofs** in `pipeline/blocks/anggarden.py` (photo and map): the cancer clinic at -276,2640, the pavilion at -554,2725, the old institution at -625,2465.
- **Roofs seen from the air** (photo of 2025; `src/buildings/districts/sahlgrenska-roofs.js`): between the wings of the cancer clinic, -243,2660, nine roofs at different heights in olive, copper and grey, one
  with a red edge. Pale dormers in both slopes of -246,2620, small brown ones all along -655,2695, at -411,2597 four to the yard, three on the outer side of each wing and one in its end, and a wing across in the middle, two decks with machines in the copper of -475,2578. The nursing home at
  -630,2470 has blue-grey sheet and two round turrets to the road. **Guess:** how far each of the nine stands up (0.5 to 3.3 m), the height of the turrets.
  The wing at -531,2564: a gable to Per Dubbsgatan, five wide dormers on that side and one in the western end, five copper vents on the ridge. **Guess:** the windows in the dormers, the height of the vents.
- **Roofs in steps** (photo of 2025; each measured in its own directions, the lean of the roof taken out by comparing with the map's outline). The northern wing of the central complex, -320,2753: copper with its ridge along the street, on it five blocks,
  grey-green and pale green in turn, 11 to 23 m long. The ward slab: machines under a frame of steel beams along the whole roof, one across every 4.9 m, and two pale lift houses. The Biotech Center, -648,2363: four dark wings with white edges, a spine
  across, a glass roof with a dark strip along its middle on either side of it, eleven exhausts and two rows of eight fans at each end in the north-east (`hospital-roofs.js`). -197,2719: flat and grey, a green machine room with two slots in it.
  **Guess:** heights over the roof (3.6 to 4.4 m for the blocks, from shadows; 3 m for the frame, how thick its beams are), where each machine stands.
- **The four old houses by the hospital's helipad** in the photo of 2025 are gone since: see [sahlgrenska-life.md](sahlgrenska-life.md).
- **The two angled houses at -609,2405 and -569,2446**, cut in `pipeline/blocks/guldhedens_terraces.py`: eaves of the base map, 63.7 and 60.7 m above the sea, and 57.7 and 57.6 m in their south-western parts, 26 and 21 m
  long, where the photo shows the fold across the roof. In the photo that step is a steep strip of sheet; in the game it is a wall. Salmon walls: the strips of wall seen from above at the south-western ends. **Guess:** the height of the
  porch at -605,2409. Left out: the bays of grey sheet at the south-western ends.
- Left out: the dark field (solar panels?) in the street slope of -411,2597, the small dormers of the nursing home.
- The long low house at -614,2754 has a rib across its dark roof every 2.9 m, the two south-east of a dark field white (photo of 2025, the same in 2023). **Guess:** that the dark field is glass, the height of the ribs, and the low edge round the roof.
- **Guess:** the walls of most later houses, floors of the wings.
- **Three covered walkways** in a line from Medicinareberget to the hospital (`src/features/landmarks/per-dubbsgatan-walkway.js`), heights in the game, roof edges from the base map: over Medicinaregatan, -350,2564, roof at 66.3 m,
  under it the road at 57; over Per Dubbsgatan, -337,2620, roof at 54.2; over Blå stråket, -332,2685, roof at 54.7 m, 18 m over the square, on two pairs of thick round columns, 9 m to each side of the middle (their shadows in the photo of 2025).
  **Guess:** windows, how thick they are, the legs of the first.
- **Heights compared with the base map** for every house north of z 2900: corrected were the house by the street at -200,2789 (a rim of two storeys under a white roof, 6.1 m, and the hall inside it, set back 2.5 to 4.7 m, whose 9.5 m stay a guess from its shadow), the low house at -348,2513 (5.9 m) and the pavilion in Slottsskogen at -1638,1847.
