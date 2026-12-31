# Cykla genom Göteborg — Gothenburg 3D

Fly over Gothenburg, click a street, land on a bike and ride anywhere. A browser game built with three.js
from open map data, by a swarm of parallel Claude agents (one tiny job each — see `TASKS.md`),
following the approach of the Manhattan "Ride a bike through New York" demo.

## Run
```bash
npm ci
npm run dev        # http://localhost:5173  (?ride&x=0&z=0 to start on the bike, ?walk&x=0&z=0 on foot)
```

## Test
```bash
npm run build && npm run smoke    # headless boot + short ride, screenshots in test-results/
node tests/city.mjs               # 200 landings and short rides all over the map, about 30 s
node tests/city-sense.mjs         # houses on streets, lamps in walls and other nonsense, about 15 s
node tests/run-all.mjs            # every test on the last commit, in a folder of its own; fits in 16 GB, ends with one line for the pull request. After a merge of main: a short run
```

## CI and deploy
Who opens a pull request runs every test in `tests/` first (`node tests/run-all.mjs`; new `tests/*.mjs` files join by themselves) and puts
the line it prints into the text. If that line names the commit at the head, `.github/workflows/ci.yml` only builds the pull request and runs
the smoke test. Without it, it runs every test, a fifth on each of five machines. Screenshots and reports are attached to the
run as `test-results-smoke`, or `-1` to `-5`, and its summary page shows what the change costs in load time and drawing (with the line: only on `main`). A pull request that only
changes `docs/` or the `*.md` files next to it skips all that and passes. `main` gets every test, and is published only when they pass, to
GitHub Pages: <https://vadi2.github.io/gothenburg-3d/>. If `main` breaks, the summary lists the merges since it last passed.

To build for a sub-path yourself: `BASE_PATH=/gothenburg-3d/ npm run build`.

## Rebuild the data
```bash
pip install pyarrow shapely numpy scipy rasterio osmium pyshp pillow
python3 -I pipeline/extract_overture.py data-raw
python3 -I pipeline/extract_layout.py data-raw                # tags of streets from OpenStreetMap, kerbs from the city's base map
python3 -I pipeline/build_city.py data-raw public/data
python3 -I pipeline/street_setts.py data-raw public/data     # which streets are of granite setts or concrete pavers, from OpenStreetMap; build_city.py does it too
python3 -I pipeline/busways.py data-raw public/data         # which service roads only buses use, and how wide they are; build_city.py does it too
python3 -I pipeline/no_pavements.py data-raw public/data    # which streets have no pavement, on which side, from OpenStreetMap; build_city.py does it too
python3 -I pipeline/wire_poles.py data-raw                  # wooden poles with electric wires from the city's base map, for the places listed in the script
python3 -I pipeline/build_rocks.py data-raw public/data
python3 -I pipeline/build_bedrock.py data-raw public/data
python3 -I pipeline/extend_water.py public/data              # the river beyond the edge of the map
python3 -I pipeline/yard_piers.py public/data                 # the two piers under the shipyard cranes
python3 -I pipeline/pier_square.py public/data                # the paved ground of Stenpiren
python3 -I pipeline/paddling_pool.py public/data              # the paddling pool Plaskis
python3 -I pipeline/basins.py public/data                     # the five basins by Skatås and a pond east of Rosendal, and level ground under them
python3 -I pipeline/skar_pools.py public/data                 # three garden pools in Skår that the map lacks
python3 -I pipeline/skar_playground.py public/data            # the outline of a playground in Skår
python3 -I pipeline/cemetery_hedges.py data-raw public/data # the clipped hedges of the cemeteries and parks, from the city's survey
python3 -I pipeline/animal_park.py data-raw public/data    # the fences and pens of Slottsskogen's animal park
python3 -I pipeline/cemetery_walls.py data-raw public/data   # the walls and fences of the cemeteries, with their heights
python3 -I pipeline/painted_court.py public/data             # a painted ball court that no map has; after bays.py
python3 -I pipeline/park_fences.py data-raw public/data      # the fences round sports pitches and in parks
python3 -I pipeline/theatre_square.py public/data             # the setts in front of Stora Teatern
python3 -I pipeline/baltespannar_square.py public/data       # the setts round the fountain of Bältespännarparken
python3 -I pipeline/market_square.py public/data             # Kungstorget: setts from the market hall to the quay
python3 -I pipeline/varvaderstorget.py public/data          # Vårväderstorget in Biskopsgården: slabs between the shops
python3 -I pipeline/gronsakstorget_square.py public/data      # Grönsakstorget: asphalt instead of slabs
python3 -I pipeline/arena_square.py public/data               # the floor in front of Scandinavium, its posts and pines
python3 -I pipeline/arsenal_yard.py public/data              # the yard of Kronhuset: for walking only, lanterns, benches
python3 -I pipeline/beyond_edge.py houses data-raw public/data  # real houses beyond the eastern edge of the map; all lines of it before split_blocks.py
python3 -I pipeline/beyond_edge.py houses data-raw public/data southwest  # the same in the south-west
python3 -I pipeline/beyond_edge.py houses data-raw public/data south  # and south of the hospital
python3 -I pipeline/beyond_edge.py houses data-raw public/data west  # and west and south of Grimmered
python3 -I pipeline/beyond_edge.py houses data-raw public/data southcorner
python3 -I pipeline/beyond_edge.py houses data-raw public/data northwest  # Biskopsgården and Länsmansgården
python3 -I pipeline/beyond_edge.py houses data-raw public/data north  # and in the north
python3 -I pipeline/beyond_edge.py houses data-raw public/data hagen  # and in Hagen, in the west
python3 -I pipeline/beyond_edge.py houses data-raw public/data tuvewest  # and in the west of Tuve
python3 -I pipeline/split_blocks.py public/data               # quarters mapped as one outline, cut into houses
python3 -I pipeline/school_pavilions.py public/data           # three houses the map lacks, by the sports hall in Lunden
python3 -I pipeline/ghosts.py public/data                   # takes away houses only a machine has seen (pipeline/ghosts.json)
python3 -I pipeline/west_ground.py public/data              # the building site in Sanna
python3 -I pipeline/set_heights.py public/data              # measured eaves (docs/reference/heights.md); after a new map first run measure_heights.py
python3 -I pipeline/set_floors.py public/data               # floors, counted on the map or as in the houses round about; after a new map first run read_floors.py
python3 -I pipeline/set_roofs.py public/data                # flat or pitched, off the aerial photo; after a new map first run read_roofs.py
python3 -I pipeline/missing_houses.py public/data            # houses the map lacks, or has only a corner of
python3 -I pipeline/cut_levels.py public/data              # inner city: outlines whose roof jumps, cut into houses with a height each
python3 -I pipeline/roof_colours.py data-raw public/data    # roof colours from the city's aerial photo (600 MB, fetched once); with `new` at the end only of houses without one
python3 -I pipeline/beyond_edge.py roofs data-raw public/data   # the roofs of the houses beyond the edge
python3 -I pipeline/beyond_edge.py roofs data-raw public/data southwest
python3 -I pipeline/beyond_edge.py roofs data-raw public/data south
python3 -I pipeline/beyond_edge.py roofs data-raw public/data west
python3 -I pipeline/beyond_edge.py roofs data-raw public/data southcorner
python3 -I pipeline/beyond_edge.py roofs data-raw public/data northwest
python3 -I pipeline/beyond_edge.py roofs data-raw public/data north
python3 -I pipeline/beyond_edge.py roofs data-raw public/data hagen
python3 -I pipeline/beyond_edge.py roofs data-raw public/data tuvewest  # after split_blocks.py
python3 -I pipeline/roof_colours_molndal.py data-raw public/data  # those beyond the city's border, from the photo of 2021; after all lines of beyond_edge.py
python3 -I pipeline/beyond_edge_streets.py data-raw public/data  # the streets and paths between those houses, with pavements
python3 -I pipeline/beyond_edge_streets.py data-raw public/data northwest west southcorner north slattadamm lackareback southwest south allotments hagen gruvgatan molndal grimmeredsby kavas  # and once more for these, as they were made: a change to one strip needs only its name; again after new bays there, for the lay-bys
python3 -I pipeline/beyond_rails.py data-raw public/data      # the railways and tramways beyond the edge of the map
python3 -I pipeline/munkeback_courts.py public/data          # the gravel walk and the planted courts of Nya Munkebäck
python3 -I pipeline/krokslatt_sheds.py public/data          # garages, sheds and halls of Krokslätt that the map misses, with their roof colours
python3 -I pipeline/krokslatt_sheds.py public/data toltorp-west.json   # the same for the western half of Toltorp
python3 -I pipeline/krokslatt_sheds.py public/data toltorp-east.json   # and for the eastern half
python3 -I pipeline/krokslatt_sheds.py public/data skar-sheds.json  # the same for Skår and Kallebäck
python3 -I pipeline/krokslatt_sheds.py public/data karralund-sheds.json  # the same for Kärralund
python3 -I pipeline/around_houses.py public/data             # aisles end at the wall of their car park, once more for the one krokslatt_sheds.py adds
python3 -I pipeline/krokslatt_courts.py public/data         # lawns in the courts of three blocks in Krokslätt
python3 -I pipeline/church_yard.py public/data                # the gravel in front of the cathedral
python3 -I pipeline/wall_colours.py public/data             # colours of villa walls, read by eye off the leaning houses in those photos (after roof_colours.py)
python3 -I pipeline/stigberg_square.py public/data           # Stigbergstorget: paving round the kiosks, a bed of trees, two low walls; after cemetery_walls.py
python3 -I pipeline/park_gate_square.py public/data         # Linnéplatsen: paving from the end of the street to the park, without the red crossing the map has there
python3 -I pipeline/garden_yard.py public/data               # the wide gravel yard in Trädgårdsföreningen
python3 -I pipeline/park_paths.py data-raw public/data       # paths and drives in parks and cemeteries as wide as the city has measured them
python3 -I pipeline/crowns.py data-raw public/data           # evergreens and woods no map has, from the city's aerial photo; its surveyed trees; tree heights and unmapped trees seen from space
python3 -I pipeline/beyond_edge_green.py data-raw public/data # lawns, pitches, allotments, woods and trees just beyond the edge of the map; after crowns.py
python3 -I pipeline/pitches.py data-raw public/data          # sports pitches: the game, the surface and how they lie
python3 -I pipeline/golf_bunkers.py data-raw public/data     # the golf course's bunkers where the aerial photo shows their sand
python3 -I pipeline/far_pitches.py public/data               # after pitches.py: those beyond the city's streets
python3 -I pipeline/pitch_looks.py data-raw public/data      # the shade of artificial grass off the city's aerial photo of 2025, and a few pitches the map has wrong; after far_pitches.py
python3 -I pipeline/golf_grounds.py public/data              # its greens, fairways and tees, mown round those bunkers (after pitches.py)
python3 -I pipeline/grave_quarters.py data-raw public/data # which quarters of the cemeteries have framed graves, and gravel instead of lawn, from the aerial photo
python3 -I pipeline/gardens.py public/data                   # the southern end of Heden, the yard of Öster om Heden, the square and beds round the mirror pool
python3 -I pipeline/court_lawns.py public/data               # lawns and trees in the courts of Kvillebäcken and Pennygången
python3 -I pipeline/atrium_gardens.py public/data           # gardens in the atrium homes of Högsbohöjd
python3 -I pipeline/hotel_yards.py public/data              # lawns in and beside Hotel Heden
python3 -I pipeline/square_shelters.py public/data           # no grass under the shelters on squares
python3 -I pipeline/cemetery_works.py public/data            # the works yard of Östra kyrkogården is not cemetery; before car_park_ground.py and asphalt_yards.py
python3 -I pipeline/car_park_ground.py data-raw public/data  # the asphalt of car parks; needs the layer infrastructure, and runs after all that changes houses, lawns, roads
python3 -I pipeline/toltorp_lawns.py public/data            # cuts a lane and yards out of a lawn of the map in Toltorp; before asphalt_yards.py
python3 -I pipeline/asphalt_yards.py public/data            # yards of asphalt that no map outlines; always after car_park_ground.py
python3 -I pipeline/beyond_edge_parking.py data-raw public/data # bays, aisles and asphalt of car parks beyond the old edge of the map; after bays.py, torpa_bays.py and beyond_edge_streets.py too; then car_park_fill.py with "new"
python3 -I pipeline/garden_paving.py data-raw public/data    # drives and patios in the gardens of Grimmered, Högsbohöjd, Högsbotorp and Skår north of z 1700, from five aerial photos; after asphalt_yards.py
python3 -I pipeline/toltorp_yards.py public/data            # hedges, fences, walls, drives, patios and pools in the gardens of western Toltorp, traced off one photo; after plot_edges.py too
python3 -I pipeline/build_terrain.py data-raw public/data
python3 -I pipeline/tram_banks.py public/data              # grass along the tramways; only for a terrain.bin from before build_terrain.py did that itself
node pipeline/estate_lawns.mjs public/data                  # lawn between the post-war blocks of the suburbs
python3 -I pipeline/garden_ground.py data-raw public/data   # lawn in place of paving in Kålltorp's yards and gardens
python3 -I pipeline/johanneberg_ground.py public/data        # three places in Landala and Johanneberg it cannot see: two building sites that are none, a court
python3 -I pipeline/small_parks.py data-raw public/data       # the entrance park of Slottsskogsvallen, Fjärdingsparken, places in the west of Slottsskogen, two woods, a gravel pitch and a nursery; after all else that changes lawns, paths, trees, hedges
python3 -I pipeline/garden_yard.py public/data               # once more: small_parks.py has redrawn paths between the rose beds, and the beds lie between them
python3 -I pipeline/park_walls.py data-raw public/data       # the walls in parks; after cemetery_walls.py, small_parks.py, stigberg_square.py, plot_edges.py and park_fences.py
python3 -I pipeline/entrances.py data-raw                    # doors that OpenStreetMap has mapped, for the districts in src/buildings/districts/entrances-mapped.js
python3 -I pipeline/yards_east.py public/data               # gardens and school yards in Överås and Kärralund; after build_terrain.py and car_park_ground.py
python3 -I pipeline/gravel_tone.py data-raw public/data      # which gravel yards are grey, from the city's aerial photo of 2025; after every script that lays gravel
python3 -I pipeline/ramberg_school.py public/data            # paths and trees in the yard of Rambergsskolan; every time after crowns.py
python3 -I pipeline/keillers_pond.py public/data             # the pond in Keillers park and its birches; every time after crowns.py
python3 -I pipeline/wood_edges.py data-raw public/data       # trees no map has at the edges of woods, small woods and gaps in large ones, by heights from space and the photo; last of all that changes trees, lawns, houses or streets
node pipeline/drive_garages.mjs public/data                 # small buildings that a drive runs straight into become garages, with a gate; just before door_ends.py
python3 -I pipeline/door_ends.py public/data                # drives that the map ends inside a house stop at its wall; after every script that lays streets or puts up houses
python3 -I pipeline/build_outskirts.py data-raw public/data  # hills, woods and houses beyond the edge
python3 -I pipeline/far_streets.py data-raw public/data      # only the lines of the small streets there, without making the rest again
python3 -I pipeline/far_lane_moves.py public/data          # those of them that lie elsewhere on the photo, moved there
python3 -I pipeline/far_lanes.py public/data                # its small streets, for the garages there
python3 -I pipeline/outer_woods.py data-raw public/data      # adds the woods no map has (where heights from space and the photo together are sure enough), and says which are pine and spruce and which oak and birch; after build_outskirts.py
python3 -I pipeline/far_yard_ground.py data-raw public/data  # asphalt or lawn between the works out there, and gardens instead of rock on slopes, by pictures from space; after build_outskirts.py, outer_woods.py and build_terrain.py
python3 -I pipeline/far_cemeteries.py data-raw public/data   # Kviberg's, Nya Varvet's and Backa's cemeteries, beyond the city's streets: paths, hedges, walls and trees from the survey, rows of graves from the aerial photo
python3 -I pipeline/far_parks.py data-raw public/data        # after build_terrain.py, build_outskirts.py and basins.py: ponds and lakes beyond the city's streets, level and with their shores, and the golf course at Hökälla
python3 -I pipeline/far_trees.py data-raw public/data        # the trees out there that stand outside woods, from the city's survey and seen from space; after every script that changes houses beyond the edge too
```
The game loads small binary copies (`public/data/*.bin`); `npm run build` and `npm run dev` make those of the map layers when they start, with `pipeline/pack.py`.

Controls — fly: WASD/QE/wheel, click a street to land. Ride: W/S, A/D, Shift sprint, drag or Q/E to look around, R reset to street, F or Esc fly. Click the clock to stop time, drag it to change the time.

## Licence
Code: [GPL-3.0](LICENSE). Data: [ODbL 1.0](LICENSES/ODbL-1.0.txt). Our own texts, pictures and models: [CC BY 4.0](LICENSES/CC-BY-4.0.txt). This covers every version since the first commit;
what is what, and how to name us, is in [`LICENSING.md`](LICENSING.md).

Contains data © Overture Maps Foundation and OpenStreetMap contributors (ODbL). What others made keeps its own licence: see `public/credits.html` and `credits/`.
