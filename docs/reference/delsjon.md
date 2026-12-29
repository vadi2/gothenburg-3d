# From the camping ground to Delsjön (beyond the map's old eastern edge)

x 3759 to 4640, z 200 to 2500. One can ride here, and until 25 December every house was one of the plain boxes of `outskirts.js`, many of them missing.
Houses: `pipeline/beyond_edge.py houses|roofs data-raw public/data southeast` (`split_blocks.py` between the two), then `pipeline/krokslatt_sheds.py public/data delsjon.json`.
Looks: `src/buildings/districts/delsjon.js`. The strip north of z 200 is in `kalltorp.md` and `torpa.md`.

## What stands here
- **The camping ground** (3760 to 3840, z 270 to 455): two rows of cabins under small gables, a third row under nearly flat dark roofs, two long houses for kitchens and showers, each in two halves under a grey roof that rises to its north end, a house with a wing at the south end. The two white cabins at (3767, 342) belong to a row in `karralund.js`.
- **Skatås** (3990 to 4280, z 205 to 470): about 40 long wooden huts of one floor, on a wooded slope and round a field, and the large house of the sports centre at (4107, 366).
- **The riding ground** (4550 to 4640, z 700 to 960): huts and two club houses.
- **A yard with stores** in the wood (4520 to 4580, z 1000 to 1085), one hall white.
- **The allotments** (3960 to 4310, z 995 to 1265): some 190 cottages and sheds, a club house at (4107, 1036): two gabled parts, the northern one under a redder roof. Reddish gravel paths between the rows.
- **The café in the wood** (3852 to 3912, z 1842 to 1876): two houses, one under reddish tiles, one under grey-green sheet, and two sheds. Tables on three gravel terraces, about thirty on the photo, 26 here: `src/yards/delsjon-cafe.js`. Its hedges and fences are in the city's survey.
- **By the lake** (3860 to 4230, z 1370 to 1945): a large hall, houses by the old basins, three villas, boat houses.

## Read off data
- **Outlines**: Overture Maps, each looked at over the City of Gothenburg's aerial photo of 2025 (CC0). 32 of them have no house in it (caravans and pitches, cars, a ski jump, benches, beds): `GONE` in the script.
  The sports centre's outline is redrawn off the photo, because the map lacks its western part. The wing at (3831, 450) is not in the map: outline off the photo, height a guess.
- **Eaves**: the city's survey, 283 of 304 houses. A cottage here is 2.1 to 3.1 m high at the eaves, the large hall 8.1 m, the sports centre 5.8 m.
- **Colours of roofs**: the same photo. For the dark huts, the stores and the hall one dark sheet, by eye.
- **Shape of the roof**: by eye: gables nearly everywhere, flat only on the sports centre and the wing at (3831, 450).
- **Asphalt and gravel**: car parks at Skatås, the lanes, pitches and bays of the camping ground east of x 3759, the depot at (4078, 475), the yard of the stores, and round the boat house: off the same photo,
  `YARDS` and `GRAVEL` in `pipeline/asphalt_yards.py`. No tree grows on them: asphalt is known to `outskirts.js`, the gravel is in `src/yards/outskirts-clear.js`.
- **Reddish gravel**: the paths, the club house's yard and the southern car park of the allotments, three yards at Skatås, and round the café in the wood: off the same photo, in `src/yards/delsjon-ground.js`, drawn by `pitches.js`.
- **The last villa in the south** (3780, 2453): eaves 5.1 m by the survey, which the shadow on the photo bears out; a steep, narrow roof, and in the south-west a low part with a terrace on it, its height a guess.
- **Fences, walls and hedges of the allotments**: the city's survey, 5.1 km of fences, 1.2 km of hedges and 0.6 km of walls that the game shows in and around them (`pipeline/plot_edges.py`, "Allotments by Delsjövägen"). That a fence is of pickets or of steel mesh, and its colour, is a guess.
- **Bushes there**: where five photos show a garden overgrown, `pipeline/garden_bushes.py`; bare fruit trees count as well. Which bush it is, is invented.
- **Lanes there**: reddish, 2 to 3.4 m wide, laid between the surveyed fences and hedges, which lie right on the photo of 2025 (`LANES` in `src/yards/delsjon-ground.js`). Traced on the photo to about a metre: the common beds under the power line and the gravel strip of 3.5 by 15 m beside them. What grows in the beds is invented.
- **Where the ground floors stand** on the slopes: the city's survey, 15 houses, `pipeline/house_floors.py`.

## Guesses
- **All walls**: colour and material. No free photo from the street was found. The huts are red or brown boards with white corners, the cottages in the colours the game gives to wooden houses.
- The slopes of the roofs, and where the doors are.
- The height of the two long houses: about 2.4 m in the south of each half and 3.7 m in the north, by their shadows.

## Left
- Small sheds and greenhouses in the allotments that the map does not have. Caravans.
- The side paths to the cottages there are the map's thin ones, not traced.
- The ski jumps at (4425, 1225) are no houses: nothing stands there now.
- **Streets, lanes, woods, pitches, the riding ground at (4610, 870), the basins at (4150, 1530) and the ground** are still the plain ones of `outskirts.js`, and Team A's.
