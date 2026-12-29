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

Works, shops and offices are different: by the game's own rule their floor was level with the highest corner, and at the other end they stood on 2 m of bare concrete with no gate where one can drive in. The 34 of `HALLS` in that
script begin at the middle height of the ground along their walls. Ten more are built into a bank (`BANKS`, `LOWER`): they begin at the lower street and are higher by what that takes, so their roofs stay where they were.
That they have storeys down there is a guess; the photo shows roofs only.

Since 25 December the same script does Gruvgatan, Bifrost and Bosgården (T62). There the garages beside villas have a floor level with the ground before their gates; where the slope is too steep for that, 0.7 m of the wall stays free uphill.

## The works round Flöjelbergsgatan, (2660, 3530) to (2855, 3865)

Off the photo of 2021, `src/buildings/districts/flojelbergsgatan.js`:

| House | Roof | Guess |
|---|---|---|
| (2718, 3674), the long house | ridge along it, orange-red tiles on both sides: the sun of the photo, from the south-west, makes it pale pink to the west and red-brown to the east; vents beside the ridge | walls ochre, as the bit of its northern gable that the photo shows |
| (2705, 3647) | flat and red, a grey patch in the south-east left out | pale blue-grey walls, seen at its northern edge |
| (2752, 3674) | orange-red to the west with a large grey field on it, dark brown to the east; the grey roof of a box on the eastern side left out | walls |
| (2785, 3724) | pale green, a long box with lights on top, a lower one at the north end, panels at the south | height of the boxes, 1.8 and 1.2 m |
| (2821, 3790) | the northern half grey, the southern one white, a stair house at the east side | how much higher the white half is, 0.5 m |
| (2730, 3752) | slate grey, a long ridge with a hip in the east and a wing to the south; a low dark lean-to in the corner (`pipeline/blocks/flojelbergsgatan.py`) | red brick, lean-to 3.4 m |

Added in `pipeline/molndal-edge-sheds.json`: a shed (2692, 3626) and an open roof over cars (2796, 3780). All ground between the houses is asphalt: three yards in `asphalt_yards.py`. The bays and how
full they are, counted by hand: `pipeline/molndal_bays.py`, its first 14 rows. Eight more (`STEEP` there) are left out until the ground has its terraces: now it falls 0.8 to 3.4 m over the length of a bay, in front of (2785, 3724) and
round (2696, 3640). The row of 13 along (2718, 3674) is left out as well: the lane of the game runs over it (`UNDER_LANES`).

## Large roofs, and yards round them

`src/buildings/districts/molndal-tops.js`, off the photo of 2021. Walls as they were, a guess there too.

| House | Seen | Guess |
|---|---|---|
| (2196, 2848), the car dealer | dark felt round a field of pale sheet; the low hall in the east (2244, 2838) in brown felt with two red-brown heads of stairs | height of the boxes |
| (2331, 3155), the southern hall of the mill | one white rooflight 46 m long, a shorter one behind it, a box in the east; no other plant | that the two are rooflights |
| (2495, 3442), the shop | five boxes in a row; west of it an open roof under solar panels; north of it a low pale part | what lies under its eastern edge, in the shade |
| (2377, 4067) and (2401, 4042) | ridges with a pale and a darker side; by their shadows about 8 and 6 m high, not 15 and 12 | |
| (2488, 3410) | a store of pale sheet | walls |
| (2023, 3942), the pre-school in the wood | three houses in a row, each with its ridge and tiles between pale edges, the middle one 2 m wider on both sides | yellow brick |
| (2399, 3783) and (2427, 3773), another | gabled, orange-brown tiles | brick |
| (2619, 3889), the black hall | three groups of plant, two low boxes at the southern edge, no strips of glass | height of the boxes |

The block at (2337, 3569): its western wing is a house of its own, cut off along the hips, so the rest got a flat lid. Both have a `joined` roof now: one ridge round the yard. The three yards of that quarter are
mostly green in the photo, half in the shade: `pipeline/molndal_yards.py`, the paths in them a guess. Asphalt behind the mill, round the shop and behind the black tower: `asphalt_yards.py`, their bays in `molndal_bays.py`, without
those where a lane of the game runs. The play yard at (2535, 4247) is as small as in the photo, with asphalt from house to house round it.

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

## The southern end, x 2560 to 3000, z 4130 to 4690

| What | Seen | Guess |
|---|---|---|
| 68 rows of bays with cars, `pipeline/traced_bays.py` | place, direction and number off the photo of 2021 | which bays are full: the game decides. Left out where a lane of the game runs (2673, 4295 to 4337; 2560, 4487; 2908, 4520) or a house stands (2704, 4308) |
| (2823, 4617) and (2826, 4646), a white house in two parts | white sheet, the southern part cut off askew; by its shadow about 8.5 m high | windows and doors |
| (2801, 4636), (2784, 4626), (2792, 4662), long sheds | pale grey sheet with a ridge, the eastern slope darker; eaves at 4.5, 4 and 3 m by their shadows | walls, gates |
| (2769, 4633) with a black part at (2775, 4654) | flat, pale parapet; about 5 and 4 m | what it is; walls and gates |
| (2466, 3705), the brick office round a court | terracotta sheet; a flat grey strip lies on the western wing; the court is paved, bays before the southern front | height of the strip, 1 m above the ridge |

The five are in `pipeline/molndal-edge-south.json`; where they stand the game had four plain boxes. Not done: the open store between the two long sheds (2790, 4648), the lorries.

`src/buildings/districts/molndal-south-roofs.js`, off the same photo:

| Roof | Seen | Guess |
|---|---|---|
| (2930, 4443), offices round a court | white roof over the hall in three pieces, four fields of solar panels, two rows of plant with a house between them, small vents | heights, 1 to 2.2 m. The low pale house in the court with nine boxes on it (2931, 4442) is missing |
| (2947, 4522), works | some fifty square vents, a field of smaller things on dark ground, four ducts, three houses for plant, coolers | heights, 0.5 to 3 m. The passage over the eastern part, and its bridge over the street, are in `src/features/landmarks/sodra-porten-bridges.js`, see `molndal-gaps.md` |
| (2867, 4106), a hall in three parts | dark felt, ten long roof lights, vents; pale offices along its western end | the offices are 8 m higher than the hall by their shadow, to 2 m |
| (2965, 4612), a deck for cars | nine gaps along the northern edge, two walls, four huts, 22 cars where they stood that day | the bays' lines are worn: how many; open sides between bands, four decks from the lower road, the roof 5 m above the upper one. The ramp along the south is part of the roof |

The school in the wood (2133, 4016): asphalt from its eastern wall to the edge of the court, which stands on a wall with a fence (`src/yards/traced-fences.js`). In truth the court is level and the wall over 2 m high; the ground of the game slopes there.

Smaller things, off the same photo: the white shelter in the car park at (2666, 3651) (its height of 4.2 m, the posts and the glass along one side are guesses); the sawtooth hall at (2922, 4366) is pale grey with six dark ridges; the long shed at (2801, 4636) has pale sheet to the west and grey to the east; the yellow house at (2415, 3745) has pale boxes along its ridge, no windows in its roof, and five lawns between the ways to its doors (`pipeline/front_lawns.py`).

## The street east of the motorway, z 3920 to 4400

`src/buildings/districts/mill-street-roofs.js`, off the photo of 2021; heights by the shadows.

| House | Seen | Guess |
|---|---|---|
| (2921, 4011), the long house | a storey more, 3.2 m, over the middle of its western side, half under darker felt; two groups of plant north and south of it | its windows |
| (2958, 4142), the hall south of it | one grey roof in two parts, coolers at the joint. Nothing red, as the game had it | grey sheet on the walls |
| (2958, 4097), the gatehouse | orange tiles, the ridge along it, grass on two sides | pale render |
| (2873, 4258), the large hall | dark felt in bands from wall to wall, about 7.5 m each; a white group of plant in the middle, a row of it along the western wall | that the bands are low ridges, 0.55 m |
| (2892, 4170) and the office at its end (2863, 4178) | a bare roof with two worn seams; the office throws a shadow 6 m longer than the hall's roof is high, so it is 14 m, not 5 | four floors |
| (2879, 4372) | a low hipped roof, 10 m to the ridge | |
| (2976, 4216), (2981, 4287), (2994, 4286) | plant and a pale court; vents only; a pale roof | that the court is glazed |

North of the long house lies no hall but a yard for cars with a wall round it (2900, 3950). The bays before the long house are left out: the ground of the game falls 1.7 to 2.3 m over the length of a bay there.

**Cars that stood as houses.** All 178 outlines under 110 m2 that are no villas, and those under 260 m2, looked at one by one on the photo: 19 lay on cars, lorries, empty bays, lawns or bare asphalt, and are `gone` in
`pipeline/molndal-edge-sheds.json`; two garages stood 2 and 4 m beside their roofs and are `moved`.

**Asphalt and cars, z 3910 to 4210.** Off the same photo: asphalt from wall to wall behind the shopping hall (2612, 3945), round the works by the river (2650, 4060), west and north of the mill (2390, 4120), and round the three
halls east of the motorway (2840, 4050), in `asphalt_yards.py`; 11 rows of bays with the cars counted in them, in `molndal_bays.py`. Along the lanes that the map has as
aisles the game lays the bays itself and leaves out any row of `bays.json` in the same place: there only the share of full ones is given (`LANES`). Five lawns between the halls: `molndal_yards.py`. Left out: the row along the hall's own wall, where the ground falls 1 m over the length of a bay. Five more rows with 36 cars before the two halls north of the mill (2225, 3445).
At (2870, 3890) the photo of 2021 shows a plot levelled for building, about 45 by 70 m, bare below the railway. The game has a wooded slope there: bare ground on a slope looks like a wall of concrete, so it stays as it is until the
ground has its terrace. What stands on the plot now is not known.
