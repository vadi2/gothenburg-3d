# Heights, storeys and roofs of all houses

Where the height of a house in `public/data/buildings.json` comes from, how good it is, and which sources were looked at (24 December 2026).

## Which value wins
1. A value set by hand from a photo (`src/buildings/`: `look`, the named houses, the district tables).
2. `e: 1`: **measured** height of the eaves above the ground, from the city's base map. The roof comes on top of it.
3. A height or number of floors that the map (Overture, OpenStreetMap) gives.
4. `g: 1` without `e`: a **guess**: the middle height of the 25 measured houses most like it in class, size, width and surroundings
   (`pipeline/guess_heights.py`, called by `set_heights.py`).

`g` stays on a measured house, so that hand-set tables that only touch guesses still work. Code that makes up a height must leave
houses with `e` alone (`isMeasured(b)` in `src/buildings/classify.js`).

## How the measured ones are made
`pipeline/measure_heights.py` downloads two open datasets and writes `pipeline/heights.json` (centre of the house, eaves height, in decimetres).
`pipeline/set_heights.py` puts them into `buildings.json`; it needs no download, so a build without the network gives the same city.
- **Göteborgs Stad, Baskarta** (CC0): outlines of roofs whose corners carry a height above sea level, one for each part of a house. It is the
  *eaves*, not the ridge: checked against houses with known floors. The map holds no ridges, so it says nothing about the shape of a roof.
- **Göteborgs Stad, Höjdmodell 2022** (CC0): the ground, at 2 m here. It agrees with the city's own spot heights within 0.2 m.

A house gets the height that 40% of about a hundred points inside it stay under, each with the height of the nearest roof edge. A tower on a wide
low base therefore gets the height of its larger part. For 71 houses the map's own height is much greater and is kept (church towers, towers on a base).

## How much rested on a guess
| | before | after |
|---|---|---|
| Buildings on a guess, of 23,736 | 19,601 (83%) | 4,851 (20%) |
| Share of the wall area on a guess | 67% | 8% |

The guesses that are left were tried blind on 14,644 measured houses, each square kilometre guessed from the others: 2.7 m off along the
walls where the old rule was 4.3 m off; 0.7 m off for the middle house (was 2.0). Worst are offices (5.3 m) and industry (3.6 m).

What is left is mostly in Mölndal, outside the city's map: Toltorp (all), Toltorpsdalen (90%), a quarter of Krokslätt and Kallebäck.
The old guesses were mostly too high, by 2.5 to 3 m in Tolered, Majorna, Bjurslätt and Annedal; in Vasastaden 1 m too low.

## Checked against sources that were not used to make them
| | houses | before | after |
|---|---|---|---|
| Floors in OpenStreetMap, the guess tried blind on houses whose floors are known (3.0 m a floor + 0.6): mean error | 3,219 | 4.7 m | 1.6 m |
| the same: more than 3 m wrong | 3,219 | 68% | 15% |
| Floors counted in photos, in the files of this folder (3.2 m a floor + 0.5), where the game had a guess: mean error | 23 | 4.9 m | 2.0 m |
| the same: more than 3 m wrong | 23 | 17 | 4 |

A floor is not a height, so 1 to 1.5 m of what remains is the ruler's own error.
Median eaves by number of floors: 1: 3.9 m, 2: 6.5, 3: 10.1, 4: 12.2, 5: 15.8, 6: 18.9, 7: 19.9, 8: 21.9, 10: 29.4, 12: 32.

## Sources that were not used
| Source | What it would give | Why not |
|---|---|---|
| Lantmäteriet, Ythöjdmodell (0.25 m) and laser points | The real shape of every roof, Mölndal too; by far the best source | Free and open, but the download needs an account (answers 401). **Worth an account of the owner's** |
| Lantmäteriet, Byggnader | Better outlines, no heights | The same account |
| GlobalBuildingAtlas | A height for each house | Non-commercial licence |
| Overture Maps, newest release | 434 heights, 3,821 numbers of floors, 4,956 roof shapes here | In use already |
| OpenStreetMap directly | The same floors as Overture | Used as the check |
