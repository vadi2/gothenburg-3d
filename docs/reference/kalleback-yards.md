# Kallebäck: what stands between the slabs (T54)

Source: the City of Gothenburg's aerial photo of 2025 (CC0) and its survey of walls, fences and hedges (Baskarta SHP, CC0). The houses are in Team A's `kalleback.md`.

- **Garage decks**, six (`src/features/kalleback-decks.js`): (2502, 2547), (2519, 2594) and (2539, 2642), 28 by 25 m, each with a planted ledge in the north and a square roof of green sheet in the east; (2584, 2758) with a
  bed towards the car park and a small grey roof; (2598, 2807) with a green roof and a bed; (2617, 2854) with a strip of planks and a square pen of sand. *Seen*: places, sizes, roofs, beds. *Guess*: heights, posts, what
  grows there, the sand. A grid of pale slabs built here before was wrong: those spots are sunlight off the windows of the slabs, they go on over lawn and street. **Not done:** a cabin of 1.5 m at (2633, 2853).
- **The three garden decks'** floor is earth-brown with a strip of planting along the west edge: *seen*; what grows there is a guess.
- **The stepped park** (2740, 3055), **the square** (2725, 2980) and **the yard round the green tower** (2757, 2997) (`src/yards/kalleback-steps.js`): paths, long beds, round beds, pale gravel. *Seen*: outlines, less sure (a few metres) where the towers lean over
  them. *Guess*: slabs as the paving, all plants. The ground slopes as the terrain does; the steps and low walls themselves, benches and the play things are **not done**.
- **Parking deck** at (2614, 2512): a pale wall all round, two ways in from the east. *Seen.* It stands a storey above the ground in the south; in the game cars stand on the ground itself, so only the wall is built.
- **Court** at (2565, 2715) (`src/yards/kalleback-court.js`): beige paving with single darker slabs, a lawn, a terrace of grey slabs with a bed, a dry bed and a dark roof in the north, two planters. *Seen.* The slabs' exact pattern, the
  height of the roof (2.5 m) and all plants are a **guess**. **Not done:** the wall and slope north of it, tables and benches.
- **A small flat house** at (2941, 2989), 9 by 9 m: outline seen, 4.4 m high after its shadow (the slab beside it is 9.6 m, measured, with a shadow of 12.5 m). What it is for, and its walls, are a **guess**.
- **The building site** (2555, 3005) (`src/yards/kalleback-site.js`, `src/features/kalleback-site.js`), as on the photo of 2025: gravel and earth, seven heaps, eight containers, eighteen cabins on two floors (23 by 8 m), a hoarding all round. *Seen*: places and sizes on
  the ground. *Guess*: heights (hoarding 2 m, cabins two floors, heaps about 1.2 to 2.6 m) and walls. A newer photo will show houses there. East of it paving from the hoarding to the houses with nine raised beds along Kallebäcks Torggata, five of them bent (`BEDS`): *seen*, and the street winds between them as on the photo (`pipeline/seen_streets.py`); edges of rusty steel a *guess*.
  Containers and cabins are the models of `terrain-yards.js`; on a slope they stand partly on blocks. The gallery and the stairs of the cabins are a *guess*.
  What grows in these beds, in those of the stepped park and of the courtyard below, and between the terraces in Skår and the homes by the works in Mölndal: `src/yards/court-rows.js`, rows of shrubs drawn by `yards.js` like every other bed in the city. Kinds and heights are a *guess*.
- **The courtyard of the large block** (2655, 3022) (`src/yards/kalleback-ring.js`): crossing paths, eight planted beds, a corner of lawn, a round place for play, two rows of growing boxes, a wooden hut (2642, 3029). *Seen*: places
  and sizes. *Guess*: the plants, the hut's height (2.8 m), what the round place is covered with. **Not done:** tables, benches, what stands on the round place.
- **Two more courtyards** in the same file: round the pavilion with the brown roof (2632, 2948) and by the small house (2688, 2943). *Seen*: slabs, outlines of the beds, pale gravel with two beds in it, the brown play surface at 2636, 2935, orange play things at 2645, 2945 and 2618, 2966 (drawn as round rubber only). *Guessed*: that the dark patches in the houses' shadows are beds, and what grows in all of them. *Not done*: benches and the play things themselves.
- **The golf course's yard** (3297, 2212): gravel (`yards/kalleback-court.js`), outline off the photo. **Not done:** the bays for sand and soil along its south-west side, the machines.
- **Gardens and lawns** instead of paving: `AREAS` in `pipeline/garden_ground.py`. **Walls, fences and hedges**: `DISTRICTS` in `pipeline/plot_edges.py`.
- **The switchyard on the hill** (3225, 2880), T55 (`src/features/kalleback-switchyard.js`): *seen* on the photo of 2025: the asphalt, the fence, the three fields and which way their tubes run, three gantries, the grey store (its height, 3.3 m, is
  the survey's). *Guess*: the gantries' 11 m, from the length of their shadows; how many tubes, their heights (6 to 7.6 m), the brown insulators. **Not done:** the outer fence with its gate, the lines that leave to the south-west, the switches.
- **Asphalt off the photo of 2025** (`YARDS` in `pipeline/asphalt_yards.py`, T55): all round the long works hall (2475, 2826), the car parks and bays between it and the slabs, east of the slab at 2925, 2775, by the motorway (3005, 2840), between
  and behind the brick slabs (2960, 3050), and the golf course's machine yard (3500, 2720). **Not done:** the machines there.
- **Ground floors off the city's survey** (T55; `pipeline/house_floors.py`, `districts/skar-floors.js`): 36 houses, sheds and garages in Skår south of z 1700 and in Kallebäck stood 0.5 to 1.7 m (one garage 0.2 m)
  too low in the slope, *measured*. The list also has Däckshuset (3023, 3048), a model of its own that takes its height from the ground at its door: it stands as before.
- **Garages in the wood** (2728, 2545): flat dark roof, asphalt on both sides (*seen*). *Guess*: the walls, and that the doors are on the east side. In the game the ground on the west side lies 3 m below their floor; in the photo it looks level.
- **Riding school** (3891, 3025): black roof and a red gable, a yard of pale dust (*seen*). *Guess*: its windows and the door.
