# Sheds, garages and extensions in Hisingen west of x −2600

Overture's map leaves out most small buildings. In December 2026 893 were added between x −4100 and −2600, z −2540 and 1240 (`pipeline/hisingen-west-sheds.json`, `src/buildings/districts/hisingen-west-sheds.js`):
Jättesten, Kyrkbyn, Kärrdalen, Eriksberg and the edges of their neighbours. Slätta Damm is not among them.

| What | From where |
|---|---|
| Outline | Roof edges ("Takkonturer") in the City of Gothenburg's base map (CC0) that no house of our map covers. Open roofs on posts ("Skärmtak") are a list of their own, below |
| Place | As surveyed. What is built onto a house is moved with it: the map's houses lie 1 to 3 m beside the survey in many places |
| Height | Roof edge in the base map above the ground, as the game counts it on a slope (`lift()` in `pipeline/measure_heights.py`). Those on level ground that this makes lower than a door are 2.1 m high |
| That it still stands | Each looked at in the city's aerial photo of 2025. Left out: terraces, decks, yards, building sites, strips along a wall, and what would stand on a street or path |
| Garage | A driveway of the map ends at it; its doors are in the free wall that faces that way best. Eight in Bräcke, in pairs before three rows of homes, are read off the photo |
| Colour of the roof | The same photo, for 760 of them; the others lie in shade or under trees |
| Shape of the roof | A guess: roofs in the colour of tiles have a ridge (on an extension: one slope), all others are flat with a thin edge |
| Walls | A guess: extensions have the colour of their house as the game paints it, sheds the game's usual shed colours, one colour for a row of equal ones |

30 small houses of the map are gone. Three are a second copy of a shed, a terrace and a pool. Each of the others stood a few metres beside one of these, with no roof in the survey and nothing in the photo.

One thing comes from the photo alone: the low hall with seven bays at (−2671, −794), beside a taller one of the works. The survey does not have it, so its height, 3.5 m, is a guess.

A door of a row house (`terrace` in a look) is not drawn where an extension stands right in front of it. The extension has a door of its own.

## Open roofs

`pipeline/hisingen-west-canopies.json` has 159 roofs on posts in the same area: carports, roofs over terraces, bicycle and bus shelters, the white tents between the halls on Maskingatan, the deep roofs before the shops at (−2800, −162) and (−2752, −206).
Outline and height are from the same base map ("Skärmtak"), from 15 m² up, each looked at in the photo of 2025. Left out: balconies and eaves that the survey calls the same, building sites, sunshades over sand, and what lies in shade.
The two shop roofs are sheets of glass or a grid of steel in the photo; the game draws a closed roof, at most 7 m up where the survey has nearly 10. Where the posts stand is a guess everywhere.
