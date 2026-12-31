# Halls that trams and trains drive into

Read off pictures on 31 December 2026 (T10). None of the pictures is in the repository. Code: `src/buildings/districts/rail-halls.js` (which hall, where its tracks meet the walls) and
`depot-art.js` (`trackGates`, which draws the fronts). `tests/depot-gates.mjs` compares the gates with the tracks in `roads.json`.

| Hall | Place (x, z) | What the pictures show | Source |
| --- | --- | --- | --- |
| The tram depot on Ringön | (4, -1772), (390, -1918) | The hall is 330.9 × 67.2 m, the workshop 102.7 × 67.6 m. Smooth wall slabs, tall folding gates of four leaves, about 3.7 m wide and 5.1 to 5.5 m high, blue in the model. Narrow upright windows in pairs. Eight gates in the workshop; at the hall's west end 5 + 1 + 3 | The engineers' model, construsoftbimawards.com/de/?p=177101 |
| The depot in Sävenäs (Team B's) | (3522, -2061) | One half red, one pale, blue posts between. Gates in pale frames, blue leaves with three rows of glass, a plinth, a signal over each gate | aarsleffrail.com/projects/savenas-train-depot |
| The long hall in Olskroken | (1811, -1237) | Pale front, red corners, 36 arched rooflights, about 6 m from one to the next. Six tracks run through it, on a flat yard | The city's aerial photo of 2025 |
| Two halls below Skansen Lejonet | (1323, -693), (1319, -637) | Grey roofs, flat yard. The narrow one has a warm wall | The same |

**Guesses:** the colour of the gates everywhere but in Sävenäs (blue on Ringön comes from the model, not from a photo), the height of all gates except those on Ringön, and the walls of the halls at Skansen
Lejonet, by the engine shed in Gamlestaden (3162, -2031) and in Backaplan (-367, -1608).

The tracks into the two halls below Skansen Lejonet were taken for tunnels, because they run on under a roof. `pipeline/shed_tracks.py` lists such tracks and puts them back on the ground.
