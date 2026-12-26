# Eklanda (Mölndal, beyond the height grid of the city)

x 0 to 560, z 5740 to 6480: the homes below the wooded hill and on both sides of Frölundagatan, with Eklandaskolan, a second school and a nursery (T63, 26 December). Until then plain boxes of `outskirts.js` on bare lawn, without a street.
`python3 -I pipeline/eklanda.py data-raw public/data` writes `pipeline/far/eklanda-houses.json` (558: 238 houses, eight of them parts of Eklandaskolan, 221 garages, 99 sheds) and `src/yards/eklanda-ground.js` (streets, drives, paths, hedges); then `python3 -I pipeline/far_houses.py data-raw public/data lists`. Looks: `src/buildings/districts/eklanda.js`. Yards, car parks and what one plays on: `src/yards/far/eklanda.js`.

## Read off sources
- **Outlines and lines of streets**: Overture Maps (OpenStreetMap). Checked by eye against the city's aerial photo of 2021, which reaches to about x 620 here (the later ones end at the border). Eight houses in the north-west lie 3 to 5 m off in the map and are moved; outlines that stand for nothing in the photo are left out.
- **Garages, sheds, courts and hedges** the map lacks: traced on that photo.
- **Shape and colour of the roofs**: the photo. White and grey felt shows the blue of the sky there; that is mostly taken out again.
- **Eklandaskolan**: one outline in the map; in the photo three halls under pyramids of sheet, a wing round the yard and low links.
- **The front of the terraces**: the white ones face the street, with gardens and garages behind them in the photo; the three brown ones in the south-east have their doors between their garages and their gardens behind.
- **Cars**: where the photo has rows of them.
- **Age**: Eklanda Skog 1998, Eklanda Gård 2001, a house on Östra Eklanda Höjd 2009 (adverts of estate agents, read for the year only).

## Guesses
- **Heights**: two storeys nearly everywhere, by the shadows: eaves of 5.2 to 6.2 m, the white terraces 6.6 m, the older villas in the west 4.2 m. The city's survey ends at the border.
- **Walls, doors and windows**: no free photo from the street was found. Light boards and render, a door for each home, in pairs where two homes share a wall; the older villas get theirs from the ordinary rules.
- The front of a detached house, or a long side of a pair or row, is the side from which one gets to a street first; where a garage is in the way, the side towards the nearest one.
- Widths of the streets: 7.5 m Frölundagatan, 6.5 m Eklanda allé, 5.4 m the other residential streets, 4 to 5 m lanes and drives.

## The ground
One height every 48 m, from a satellite. On a slope a house would stand on a foot of up to 2 m there, so half of the rise is dug in (`dug` in `suburbs.js`).
No street of the city's own reaches here: Team A's lines end at about z 5110 to 5750. The asphalt here is a yard of `far-yards.js` and can go once real streets come.

## Left for later
The works, the car dealer and the farms south of z 6480 and east of x 560. In the photo most terraces have small roof terraces cut out on the garden side; here their roofs are flat all over.
