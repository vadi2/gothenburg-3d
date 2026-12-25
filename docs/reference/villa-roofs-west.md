# Villas on western Hisingen: the shape of their roofs (x west of -2600, north of the river)

Source: the city's aerial photo of 2025 (open data, CC0), read by eye, one villa at a time, on 25 December 2026. The outline of the map and the ridge the game drew
were laid over the photo. Table: `src/buildings/districts/villa-roofs-west.js`, in the words of `src/buildings/gables.js`.

**1264 villas looked at** (detached, semi-detached and "house" from 60 m² that have no look of their own): 1171 that the game drew under a plain roof, and 93 whose
crooked outline gave them a flat roof or hips on all sides. **535 have a new roof**; for the others the roof in the game agreed, or the photo did not show another one clearly.

- Of the 1171, 203 had their ridge at right angles to the real one. The game lets it run along the longer side, and many of these houses are nearly square.
- 257 of them have a gable or a wide dormer across, 81 of these more than one. Within about 120 m of (-3000,-1200) half of the villas have one to each side.
- Nearly all of the crooked ones have ridged roofs with wings, not hips.

**The houses without a type** (the same day): 210 of 70 m² and more, and the 112 largest of the 169 from 45 to 69 m², that the map draws without saying what they are, or
that the first round had left out. Nearly all are villas too. **104 of these have a new roof**: 32 with a gable or dormer across, 29 with the ridge at right angles to
the one in the game, 14 nearly flat ones (felt or stonecrop), 8 hipped, the others with wings or a low pitch.
Below 45 m², and the 57 smallest up to 69 m², nobody has looked: mostly garages and sheds.

**Houses in two heights** were cut later (villa-parts-west.md); their rows were moved to the parts.

**Four pairs of homes by the road to Älvsborgsbron** (about (-3695,-2510)) were one outline each, under one roof. In the photo each home stands a few metres back from the next,
with a ridge of its own: `pipeline/blocks/farjenas_pairs.py` cuts them.

What it does not tell:
- **Where a gable sits and how wide it is** was noted roughly: in the middle or towards one end. The table then has it a quarter of the ridge from the middle, and 0.42 of the ridge
  wide, from 3.4 to 6.5 m. Small ones are narrower.
- **How steep a roof is** can only be guessed: no open data has the heights of ridges. 49 of the crooked ones, under dark felt and with little difference between their sunny and their
  shaded side, got a low pitch (0.4 metres up for each metre in); all others keep the game's usual one. Low houses with wings
  got as much less as the game's own limit asks for: no roof higher than 0.8 of the walls.
- Dormers were noted only where they were plain to see. Houses with several small ones may lack them.

Left as they were, though they are wrong or doubtful: (-3048,-1993), house and annexe side by side; (-3781,318), house and garage joined at a corner;
(-3084,-2026), hipped, but its walls are only 1.9 m high in the map and the game puts a flat roof on everything below 2 m.
