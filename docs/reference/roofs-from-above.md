# Roofs seen from above: Gårda, Stampen's east, Olskroken, Lunden, Bagaregården, Gamlestaden (T41)

Source: Göteborgs Stad's aerial photo of 2025 (CC0, `orto_2025` at https://opengeodata.goteborg.se), read by eye beside a picture of the game from the same height. It answers the lists in [from-above](from-above/middle.md).

| What | Where in the code |
|---|---|
| Colours, north-lights, glass halls, solar panels, planted roofs, raised and sunk parts | `src/buildings/districts/roofs-from-above.js`: one row a house, by the middle of its outline |
| Ten parking decks with their bays and ramps, nine of them with cars, and the cars on the tram depot | `decks-from-above.js`; `src/features/roof-cars.js` puts the cars on the roof as built |
| Houses cut in parts of different heights | `pipeline/blocks/garda_from_above.py` |
| Houses that no longer stand: four annexes at (2780, -672), a villa at (3035, 68) | `GONE` in `pipeline/ghosts.py` |
| Halls and workshops: the roof colour of the photo, not one by lot | `...Seen` and `...Flat` in `works.js`, for x above 1400, z between -2538 and 900 only |
| The old mill, the clothes factory, the head office of 1903 | `src/features/landmarks/gamlestaden-mill.js`, `gamlestaden.js` |

**Measured or read off the photo:** where each part lies, to about half a metre, its colour, how many rows of panels, bays and rooflights there are.
On the tram depot the rows of cars are the photo's; which place is empty is by lot.

**Guesses:** every height that a photo from straight above cannot give: how far a part stands up or lies sunk, the slope of a glass roof, and the lower halves of these houses:
Canonhuset's deck (1669, 155), Göteborgs Fryshus (2061, -2233), the sheds at Marieholm (1646, -2279) and (1624, -2263), the flat part of Lundenskolan (2653, -72), the terrace at (1936, -421), the low court between two offices at (1449, -164).
The four offices at the river have flat roofs round their glass courts; in the photo the sheet slopes a little to all sides.

**Still missing:** the round east end and the small towers of Sankt Pauli kyrka; the roof terrace with a pool at (1545, 165); the paths in the stonecrop at (1693, -515); the thick ducts and planted terraces at (1475, -60);
the canopy along (1911, -1670).
