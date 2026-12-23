# Roofs

**Wrong in the game:** colours too dark, surfaces empty.

## Colour
Sampled from [magasin-air] (evening sun and shade) against the game at the same position, 18:00, Standard:
| Material | Photo | Game |
|---|---|---|
| Copper, weathered | `#99a782`, dome `#bfdcbd` | `#7b907a` |
| Pale grey-green painted sheet | `#cad5c9` | no equivalent seen |
| Copper mansard, brown streaks from the ridge down | `#9d9e71`, `#928358` | streaks present, fainter |
| Red painted sheet | `#75433a` to `#824e44` | `#553936` |
| New orange pantiles | `#a85b46` to `#b86047` | not seen inside the moat |
| Light grey sheet | `#b1b9bb` | present, bluer |
| Black sheet or felt | `#4a4841` | present |

A likely cause, read in `src/features/buildings.js` (`addBuilding`, tagged roof colours): copper lightness is limited to 0.42–0.56
and every pitched non-green roof to at most 0.36. In the photo the greens reach 0.80 and new tiles 0.50.

## How common is each colour
- **Inside the moat green is common**, roughly a third of the roofs in [magasin-air] (counted by eye), on ordinary houses too. It is
  *pale*, and mixed roof by roof with red, grey, orange and black. This differs from the note in T25's list that green belongs on a few
  churches and public buildings: make the green paler and break up the runs, but don't remove it.
- **Avenyn** [avenyn-air]: bright red sheet leads, then green, light grey, dark flat roofs. The game has red and black; add grey and green.
- **Haga** [haga-roofs, haga-above]: nearly all red: sheet `#754d4f`, tiles `#815843`. One pale mint roof in view.

- **Haga and Linné from Järntorget** [jarntorget-air]: a nearly unbroken field of **pink-red sheet and tiles**, `#c67d6d` to `#ed9e93` in full sun, far lighter than expected, with single
  copper-green roofs `#b1c7c1` (about one in fifteen, counted by eye). Rows of small skylights and brick chimneys on each.

## What stands on them
Seen in [magasin-air] and [avenyn-air], on almost every house; the game's roofs are nearly empty from above:
- brick or sheet-clad chimneys, 2–6 per house, often painted like the roof;
- rows of skylights, 4–8 along a slope, and long ridge glazing over halls (southwest corner, x -250, z 470);
- small dormers in the mansards, one per window bay; round and arched ones on the grandest houses;
- standing seams about 0.5–0.6 m apart (assumed), always running down the slope;
- flat parts with fan units, ducts, glass courtyard roofs, set-back penthouses with railings;
- roof bridges, ladders and snow rails (assumed usual: hard to see at this size).

The low hall at the southwest corner is one plain dark box in the game. In reality it is three parallel roofs: orange pantiles at the
street, then red sheet with long skylights, then red sheet with chimneys and a row of cooling units.

## Lindholmen from above
Seen [lindholmen-air], against the game at -1500,-260, 190 m up:
- Skateberget is **nearly all red**: orange tiles on the rows of small houses, wine-red sheet on the larger ones. Two or three dark roofs. The game mixes in green and
  black. Chimneys: two to four small ones per house, in line on the ridge.
- Campus and newer blocks: flat or low dark grey roofs covered with **rows of black solar panels** and long skylights. None in the game.
- The old workshop hall is a single black surface with lines of low skylights; the car park's roof is pale concrete with parked cars.
