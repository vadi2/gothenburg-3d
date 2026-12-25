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
- **The building site** (2555, 3005) (`src/yards/kalleback-site.js`, `src/features/kalleback-site.js`), as on the photo of 2025: gravel and earth, seven heaps, eight containers, cabins of 23 by 8 m, a hoarding all round. *Seen*: places and sizes on
  the ground. *Guess*: heights (hoarding 2 m, cabins two floors, heaps about 1.2 to 2.6 m) and walls. A newer photo will show houses there. East of it paving with three long planted beds along Kallebäcks Torggata: *seen*, but moved off the streets of the map, up to 3 m east and the first 7.5 m south; edges of rusty steel a *guess*; the angled bed further south is **not done**.
- **The courtyard of the large block** (2655, 3022) (`src/yards/kalleback-ring.js`): crossing paths, eight planted beds, a corner of lawn, a round place for play, two rows of growing boxes, a wooden hut (2642, 3029). *Seen*: places
  and sizes. *Guess*: the plants, the hut's height (2.8 m), what the round place is covered with. **Not done:** tables, benches, what stands on the round place.
- **Two more courtyards** in the same file: round the pavilion with the brown roof (2632, 2948) and by the small house (2688, 2943). *Seen*: slabs, outlines of the beds, pale gravel with two beds in it, the brown play surface at 2636, 2935, orange play things at 2645, 2945 and 2618, 2966 (drawn as round rubber only). *Guessed*: that the dark patches in the houses' shadows are beds, and what grows in all of them. *Not done*: benches and the play things themselves; the map's drive at z 2935 crosses two beds round the pavilion, and is not on the photo.
- **The golf course's yard** (3297, 2212): gravel (`yards/kalleback-court.js`), outline off the photo. **Not done:** the bays for sand and soil along its south-west side, the machines.
- **Gardens and lawns** instead of paving: `AREAS` in `pipeline/garden_ground.py`. **Walls, fences and hedges**: `DISTRICTS` in `pipeline/plot_edges.py`.
