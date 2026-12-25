# Mölndal's edge: x 2000 to 3000, south of z 2500 (T59)

The works, offices, schools and homes west of the motorway, south of the city's border, in no outline of `districts.js`. See also `south-edge.md`, `molndal-works.md` and `molndal-krokslatt.md` (T54, T53).
Sources: the city's aerial photo of 2021 (CC0) reaches all of it, that of 2025 only as far south as z 3290. There is no survey, no height model and no drawn map of the city here.

## Heights without a survey

In the photo of 2021 a metre of height throws a shadow 1.3 m to the east and 0.9 m to the north. Read off it so far: (2821, 3790) 9.5 m, (2757, 3811) 9 m, the station at the power yard 6 m.
Good to a metre on level ground, worse where the shadow falls on a slope.

## Floors

The ground is one height every 30 m from a satellite, so the game has an even slope where the photo shows terraces with asphalt from wall to wall: round (2721, 3612), (2746, 3646), (2752, 3674), (2785, 3724), (2821, 3790),
(2667, 3592) and the nursery (2341, 3968). Houses there sank to their eaves. `pipeline/floors_without_survey.py` gives them a floor of their own, in `src/buildings/districts/floors-molndal.js`: the middle height of the ground below the
house, and more where the slope would still cover most of a wall. Downhill they stand on a high base for it. That is a guess that hides a fault in the ground. If the ground gets its terraces, run it again: most of the list goes away.

## The power yard at (2800, 3880)

`src/features/landmarks/molndal-switchyard.js`, its ground `pipeline/molndal_yards.py`.

| What | How known |
|---|---|
| Fence, both gates, lanes, gravel, lids over the cables, foundations, small boxes | photo of 2021, to about half a metre |
| The gantries: where they run and where their posts stand | the same |
| Their heights: beams at 14, 12 and 9 m, posts to 16 and 14.5 m | shadows, to a metre |
| Two transformers, the southern one between walls of concrete, and the pipes from the house to both | photo; the walls about 4 m by their shadow |
| Switchgear in four bays of three poles, two more places with bare foundations | place and number off the photo; what the apparatus looks like is a guess |
| The house: outline, flat grey roof with 13 small roof lights | map and photo; 6 m by its shadow. Brick, windows and doors are a guess |
| The lines from gantry to gantry | seen in the photo, how many is a guess. Those that leave across the street are left out |
