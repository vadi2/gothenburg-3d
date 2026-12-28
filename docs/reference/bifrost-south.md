# The south of Bifrost, Jungfruplatsen and Lindhaga (Mölndal, beyond the city's survey)

x 1000 to 2000, z 5120 to 5730 (T53, 26 December). Until then every house here was one of the plain boxes of `outskirts.js`.
Two places of `pipeline/mapped_places.py`: `bifrost-south` (the yellow blocks and Lindhaga) and `jungfruplatsen` (the red brick blocks). Requests: `pipeline/mapped/`; houses: `pipeline/far/`; ground: `src/yards/far/`; looks: `src/buildings/districts/bifrost-south.js`, and `bifKlover` of `bifrost.js`.
No free aerial photo and no survey reaches here: the photo of 2021 ends at z 4750.

## Read off sources
- **Outlines, stairs, walks, car parks, playgrounds, courts**: OpenStreetMap (ODbL). Every stair and every terraced home has its address as a point there: the doors stand at these points.
- **Bifrost's southern blocks**: four floors, yellow brick, hipped roofs of dark sheet or felt, balconies in pairs between white screens to the south-west and north-west, short bands of windows on the other sides, 1968 to 1971. [National register, Drivbänken and others](http://kulturarvsdata.se/raa/bbr/html/21310000000271). The house of eleven floors by Västerberget: number of floors as on the map.
- **The red brick blocks**: three floors over a cellar with windows, red brick, gabled roofs, 1958 to 1961. [National register, Bågskytten and others](http://kulturarvsdata.se/raa/bbr/html/21310000000263), with photos from 1999, used for reference only:
  Bågskytten (Bågskyttegatan) has deep balconies in white frames and black tiles; Vattumannen (Oxdragargatan) large pale green balconies of a later date; Oxen (Stenbrogatan 1 and 3) upright fields of yellow render at the stairs;
  Vågen (Stenbrogatan 2 and 4, Tvillinggatan 1 to 7) grey render and light blue panels under the windows; Skorpionen (Lammevallsgatan 42, Tvillinggatan 2 and 4) brick more violet over a white socle, and three shops of 1961 in a house of their own.
- **Lindhaga**, between Rågkornsgatan and Axgatan: [174 terraced and lane houses of 1973 and 1974](https://www.lindhaga1974.se/), each with a garage in one of the shared rows. So no home there has a drive.

## Guesses
- Which block name belongs to which street: from the names of the streets and the order in the register's text.
- **Lindhaga's walls and roofs**: pale or yellowish brick with stained boards, gabled roofs, two floors in the terraces and one in the lane houses. The hedges between the gardens; no map has them.
- The bays in the car parks: laid out in their outlines.
- The colour of the balcony fronts in Bifrost (white or brown, says the register); the small houses in the yards; the curved low houses in Bågskytten's yards; the care home at (1342, 5327).
- All heights: from the number of floors.

## The ground
As under "The ground" in [stensjon-south.md](stensjon-south.md): one height every 48 m south of z 5168.

**Checked from space, 28 December** (T53), after T77 had compared the game with OpenStreetMap from straight above. Second source: pictures of 2026 by Sentinel-2, one point for 10 m.
- The two red houses on the grass (1380,5512; 1357,5508) are not there, and gone from the game.
- The football pitch (1397,5234) is bright green turf. The tennis court (1016,5473) looks dull grey-brown: asphalt here, a guess. Both have their lines from `features/pitches.js`.
- The four huts in the courtyard (1587,4989) of `bifrost.json` are not there: lawn.
