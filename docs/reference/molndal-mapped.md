# Mölndal beyond every survey and photo

x from 4000 east, z from 5400 south, and what the survey left out north of that (T64). The free aerial photos end at z 4745, the city's height survey well before that. What is known here comes from maps alone, so a house here is right in place, outline and mostly in kind, and made up in its looks.
All of it is built by `pipeline/mapped_places.py` from one short file for each place, `pipeline/mapped/<place>.json`: how to add one is written at the top of the script. Other sessions can use it for their part of Mölndal.

| place | x, z | houses |
|---|---|---|
| `glasberget` | 4000 to 5000, 5425 to 6110: Glasberget, Ryet, the works by Grevedämmet | 305, of which 118 garages and sheds |
| `kikas` | 4000 to 4700, 6110 to 6750: Glasbergsskolan, Kikås | 470, of which 153 |
| `kikas-east` | 4700 to 6360, 6110 to 6750: villas, a nursery, the cemetery's chapel, the recycling centre, farms | 127, of which 56 |
| `bosgarden-south` | 2000 to 3000, 5020 to 5570: [bosgarden-south.md](bosgarden-south.md) | 215 |
| `molndal-torg` | 2000 to 3000, 5570 to 6000: [molndal-torg.md](molndal-torg.md) | 232 |
| `aby-east`, `aby-south` | 2000 to 3000, 6000 to 6750: [aby-east.md](aby-east.md) | 404, 88 |
| `gunnebo` | 5000 to 6360, 5380 to 6110: Gunnebo with its park and farm, Herkulesgården, Hedegatan; the manor and the orangery by hand ([gunnebo.md](gunnebo.md)) | 81 |
| `radasjon-north` | small pieces from z 4000 on: Sjöstigen and the houses west of it, Slottsviken, the last ones by Stensjön, and the row north of Glasberget | 61, of which 16 |
| `radasjon-villas` | the villas round the northern bay of Rådasjön, x 4784 to 5690, z 4195 to 5045; their houses are lists of their own ([radasjon.md](radasjon.md)) | 319, of which 107 |

## From open data
- **Outlines**: Overture Maps (OpenStreetMap, sheds mostly from satellite pictures). Under 12 m2 left out.
- **Storeys**: `building:levels` in OpenStreetMap where it is there; **the street of a house** from its address.
- **Streets, footpaths, car parks, playgrounds, pitches, the land of works, schools and preschools**: OpenStreetMap.
- **Trees outside the woods**: canopy heights from space by Meta and the World Resources Institute, as in the rest of the city. They are in `far-trees.bin` already (`pipeline/far_trees.py`, T02). They miss trees below about 4 m. The few that would stand on a drive or a street are left out: `FELLED`.
- The ground: one height every 48 m, from a satellite, as `outskirts.js` draws it.

## Made up, by lot from the place of each house
- **All colours, materials and roofs**, and the height of a storey (2.75 m). Where the map has no number of storeys: one or two for a villa, two for flats. The flats of one street are alike.
- Doors: on the wall towards the street of the address, if no other house stands before it; a second one to the garden. Paths and drives go from there to the street, or to a footpath, clear of all houses; a third of them are of gravel. `src/yards/far/molndal-drives.js` has eight more drives and eight more paths, eleven of these traced on the photo of 2021; five paths beyond it are guesses. A few houses have none, where no such way of 45 m was found.
- Hedges, as `build_outskirts.py` makes them up closer to the city; here along the small streets as well.
- The two halls of the nursery and the chapel: only that they are there, and their outlines, is known.
- A narrow outline longer than 17 m, up to 7.6 m wide, is taken for a row of garages. On a slope it goes down in steps.
- Halls on industrial land and at the recycling centre: 4.4 to 6.4 m high, with tarmac for 16 m around them.
- At each preschool one playground, in the widest open spot of its yard; where the map has only the house, of the ground 24 m round it.
- How many cars stand in the car parks.
- A house whose uphill wall would drown in the slope is higher.

The ground of the game ends at x 6368 and z 6752: no place goes beyond that.
Left out though a map has them: a house in the middle of the playground on Alkegatan (seen from a satellite only), and three small ones on the road through the recycling centre.
Slottsviken by Rådasjön (6293,5224): of wood, 1890s, by Louis Enders, in a "German castle style"; its Blockhuset (6313,5158): notched logs, 1930s (sv.wikipedia.org/wiki/Slottsviken). Colours, storeys and roofs of both are guesses, and the castle has no tower here because no source we may use shows one.
