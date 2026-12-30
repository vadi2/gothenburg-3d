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
  *eaves*, not the ridge: checked against houses with known floors. The map holds no ridges, so it says nothing about the shape of a roof; for that see below.
- **Göteborgs Stad, Höjdmodell 2022** (CC0): the ground, at 2 m here. It agrees with the city's own spot heights within 0.2 m.

A house gets the height that 40% of about a hundred points inside it stay under, each with the height of the nearest roof edge. A tower on a wide
low base therefore gets the height of its larger part. For 71 houses the map's own height is much greater and is kept (church towers, towers on a base).

**Over the sea, not over the ground** (T48, 30 December, Hisingen west of x -2600 so far). The heights were measured from the ground as the game had it on 24 December. Where the ground was corrected
since, or a house stands on a slope, its eaves came to lie up to 4 m too high or low. `pipeline/eaves_over_sea.py` builds the houses as the game does, compares their eaves with the base map over the sea and changes the
height by the difference: about 260 houses there. For another part of the city: change `ours()` in it. Look at a few in the aerial photo first: where a house is newer than the base map, that has a slab or the house before it.

## How much rested on a guess
| | before | after |
|---|---|---|
| Buildings on a guess, of 23,736 | 19,601 (83%) | 4,851 (20%) |
| Share of the wall area on a guess | 67% | 8% |

The guesses that are left were tried blind on 14,644 measured houses, each square kilometre guessed from the others: 2.7 m off along the
walls where the old rule was 4.3 m off; 0.7 m off for the middle house (was 2.0). Worst are offices (5.3 m) and industry (3.6 m).

What was left on 24 December was mostly in Mölndal, outside the city's map: Toltorp (all), Toltorpsdalen (90%), a quarter of Krokslätt and Kallebäck.
The old guesses were mostly too high, by 2.5 to 3 m in Tolered, Majorna, Bjurslätt and Annedal; in Vasastaden 1 m too low.

`tests/heights.mjs` counts them in two parts since 26 December (issue #1911): 3,318 where the city has been surveyed (at most 3,950, a limit that only goes down) and 2,367 beyond the survey (at most 2,950).
A real house beyond the border with a guessed height is nearer to the truth than the box of `outskirts.js` it replaces, which nothing counts: the pull request that brings such houses may raise the
second limit by their number, and says so. The place decides which part a house is in: `tests/lib/survey-area.js`, drawn round the roofs of the survey, without small patches by themselves, by `pipeline/survey_edge.py`.

## Checked against sources that were not used to make them
| | houses | before | after |
|---|---|---|---|
| Floors in OpenStreetMap, the guess tried blind on houses whose floors are known (3.0 m a floor + 0.6): mean error | 3,219 | 4.7 m | 1.6 m |
| the same: more than 3 m wrong | 3,219 | 68% | 15% |
| Floors counted in photos, in the files of this folder (3.2 m a floor + 0.5), where the game had a guess: mean error | 23 | 4.9 m | 2.0 m |
| the same: more than 3 m wrong | 23 | 17 | 4 |

A floor is not a height, so 1 to 1.5 m of what remains is the ruler's own error.
Median eaves by number of floors: 1: 3.9 m, 2: 6.5, 3: 10.1, 4: 12.2, 5: 15.8, 6: 18.9, 7: 19.9, 8: 21.9, 10: 29.4, 12: 32.

## How many floors
`pipeline/set_floors.py` gives a house with a measured height its number of floors, and needs no download. It writes `pipeline/storeys.json` (x, y, floors), which the
build puts into the `buildings.bin` that the game loads, as `f`; `buildings.json` does not have them. A house whose middle has moved by more than 1 m since, or whose height no longer fits,
has no number until the script runs again, and gets 3.1 m a floor:
- **Counted** (2,719 houses, `f` above 0): `building:levels` in OpenStreetMap, read by `pipeline/read_floors.py` into `pipeline/floors.json`. Left out where a floor
  would be under 2.5 or over 6 m (475 houses): there somebody counted the attic or the cellar too, or the map's outline is another one.
- **Estimated** (4,325 houses from 7 m up, `f` below 0: `-4`): as many as fit when their floors are as high as in the four counted houses nearest to them,
  where alike in height, use and size also counts as near. Houses that a table in `src/buildings` draws after a photograph ignore an estimate.
- The others have 3.1 m a floor, as all had before.

One height for all floors cannot work: half of the counted houses have floors of 3.8 m or more inside the moat; in Vasastaden that
is 3.7 m, in Linnéstaden 3.3, in Guldheden 3.2 and in Annedal 2.8.
A house for flats with floors under 2.9 m is therefore drawn as a block of after 1930 and not as an old stone house (`classify`), except in the stone town: Vallgraven, Vasastaden,
Lorensberg and Heden, where every block of flats over 100 m2 is a stone house (T40, after the city museum's conservation programme).
A landshövdingehus has three floors by definition: where the count says more, it is mostly the attic, and the height decides (3.1 m a floor). Floors that stand set back on the roof (`set`) are taken off the count.

| 1,617 counted houses from 7 m up, each estimated without its own count | right | right, by wall area | more than one off |
|---|---|---|---|
| 3.1 m a floor | 56% | 46% | 6% |
| like the counted houses round about | 74% | 66% | 4% |
| the same, with nothing known within its square of 250 m | 65% | 58% | 7% |

`python3 -I pipeline/set_floors.py public/data check` prints this table. Of 41 houses whose floors the files in this folder give after photos,
13 were right before and 21 are now.
A wrong number is best corrected in OpenStreetMap, or by a line in `BY_HAND` in `set_floors.py`.

## Flat or pitched
Which roof a house gets: the shape that a person tagged on the map (`rs`, 4,900 houses), then one set by hand in `src/buildings` (`LOOKS[..].roof`), then
`ro`: `"flat"` or `"pitched"`, **read by a program off the city's aerial photo** (Göteborgs Stad, Ortofoto 2025, CC0, 0.25 m), then the rule in
`planRoof` for the style of the house. `pipeline/read_roofs.py` downloads the photo, looks at each roof of more than 60 m2 and writes `pipeline/roofs.json`;
`pipeline/set_roofs.py` puts that into `buildings.json` and needs no download. The program learnt from tagged roofs and from 360 that were read by eye
(`pipeline/roofs-by-eye.json`: x, y, pitched). A wrong roof is best corrected by a line there: it goes before what the program thinks.

More examples did not make the program better at the roofs it was unsure of, 30% of the wall area without a tag. So 418 of the largest of these
were read by eye as well (a fourth value 0: a result, not an example to learn from): 96 of them were drawn wrong, 14 still are. Eight of these follow a
table in `src/buildings` that says otherwise, the others have an outline too crooked for a slope. About 4,000 houses of more than 60 m2 have no `ro` and
no tag; 3,200 of them have no table either and keep the rule. Some 330 of those are larger than 600 m2: the photo shows many of them too badly to tell.

It was sure about 6,775 roofs; the others keep the rule. With these the game drew 675 houses flat that had a slope, and 255 with a slope that were flat:
together 8% of the length of all walls.

| Check | Result |
|---|---|
| 100 of the roofs it would change, read by eye before its answers were looked at | to flat: 46 right, 2 wrong, 17 not to be told on the photo; to pitched: 29 right, 0 wrong, 6 not to be told |
| 147 houses drawn by lot, each judged by a program that had not seen its part of the city: wrong kind of roof | before 35 (24%), after 22 (15%) |
| of these, the flat ones that the game drew with a slope | before 19 of 39, after 11 |

What is still wrong is mostly among the roofs it was not sure of: low slopes in felt or sheet metal, and houses in the shadow of a higher one.
It knows no angle, and does not tell a gable from a hip. Of the houses with a slope
on the photo and no tag, 59 are still drawn flat, most with an outline too crooked for the roofs the game can build, and about 50 have a slope round a flat middle.

**Hipped roofs over bent houses.** A corner house or a closed block is no box, so for a long time it got a slope round its edge and a flat deck in the middle:
about 2,000 houses, with the deck over more than half of the roof on average. `src/buildings/hip-roof.js` closes it: all walls move inwards at the same speed,
and where they meet runs a ridge or a valley (the "straight skeleton" of the outline). Stone houses keep their steep foot, with a low upper roof of at most 2.6 m
on it; the others have one slope from the eaves to the ridge, less steep where it would rise more than 5 m. A deck stays where the ridge would be more than
13 m from a wall (80 houses), and on about a dozen crooked outlines. `tests/hip-roofs.mjs` counts both.
For a house whose total height is known (tagged, or in a table in `src/buildings`), the roof now takes its real share of it, so its eaves lie lower.
Where the height comes from a number of floors or is a guess, the eaves stay where they were, within about 0.3 m.

## Which way the ridge runs
The game lays the ridge along the longer side of a house. In a row of houses deeper than they are wide that is wrong: the ridge runs along the street,
from one party wall to the next. `set_roofs.py` finds these from the outlines alone (a neighbour along both long sides, both ends free; the last house
does as its neighbour does) and sets `rx: 1`: 942 houses, most in Kungsladugård, Lunden, Örgryte and the terraces north of the river. Of 60 drawn by lot and
looked at on the photo, about 50 have a slope; on all but three or four of these the ridge does run along the row. `b.way`, set by hand, goes first.

## Sources that were not used
| Source | What it would give | Why not |
|---|---|---|
| Lantmäteriet, Ythöjdmodell (0.25 m) and laser points | The real shape of every roof, Mölndal too; by far the best source | Free and open, but the download needs an account (answers 401). **Worth an account of the owner's** |
| Lantmäteriet, Byggnader | Better outlines, no heights | The same account |
| GlobalBuildingAtlas | A height for each house | Non-commercial licence |
| Overture Maps, newest release | 434 heights, 3,821 numbers of floors, 4,956 roof shapes here | In use already |
| OpenStreetMap directly | The same floors as Overture | Used as the check |
