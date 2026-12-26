# Roofs of southern Krokslätt, house by house

Read by eye off the city's aerial photo of 2025 (CC0), each house turned into its own frame, on 25 December 2026. Places are good to about half a metre. The photo
leans: a roof lies up to 2.7 m north of its walls, the more the higher the house, and everything was moved back by that. Heights of chimneys and dormers are guesses.
What the walls look like was not checked here, but for the preschool below. The table is in `src/buildings/districts/krokslatt-roofs.js`.

| Place (x, z) | Seen | In the game |
|---|---|---|
| The stepped row, 1768,2850 to 1835,2797 | No dormers. The dark bands on the northern slopes are the shadows of chimneys, three or four to a house near the ridge. | Chimneys |
| 1478,2694 | Red tiles, seven fields of solar cells over the whole southern slope, five chimneys. The dark strip to the street is that slope's own shade. | The same |
| 1482,2739 | Pale orange tiles; eight dormers with bright red tops to each side, those in the south with white between them; white chimneys | The same |
| 1310,2659 | Pointed dormers with red roofs on the northern wing: nine to the street, eight to the court. None on the eastern wing. | The same; an orange patch of newer tiles on the eastern wing is left out |
| 1674,2621 | Bright orange-red tiles, hipped, with a steeper skirt all round and small hoods in it, a bay at each end | The same |
| 1831,2719 | Orange-brown tiles, pointed dormers under the same tiles: eight to the street, six to the garden, where two pipes stand above the doors; six chimneys along the ridge. The survey has the roof 1 to 3 m west of the game's old outline, open roofs over two doors at 1821,2712 and 1827,2731, a roofed stack of 2 by 5 m between them at 1823,2722, and flat annexes at both ends. | The same; the stack is drawn as balconies (a guess), and so is the colour of the walls |
| 1828,2355 | Bright orange tiles; nine red dormers to the street, five broad ones and four narrower; to the court a row that takes up nearly the whole slope, some red, some orange | The same. In the photo the broad ones have round tops, here they are flat |
| 1862,2366 | Bright orange, two red dormers by the western end | The same |
| 1801,2364; 1788,2347; 1756,2345 | Pink-red, flat dormers side by side to the street | The same. The south-eastern third of the first has brown tiles, that is left out |
| 1747,2379; 1771,2400; 1803,2382 | Pale orange-brown; the northern third of the first is pink-red with three dormers to the street | One colour to a house, the dormers are there |
| 1055,2374 | A flat blue-grey roof; white in the south and along both ends, perhaps lower there | One height |
| 1498,2897 and 1607,2965 | Flat blue-grey roofs with solar cells over more than half, dark openings, on the second a round stair top. Twice on the first and once on the second a stretch of about 18 m lies lower towards the street or the court. | Without the lower stretches: the photo does not show how deep they are. The survey has the whole edge at one level. |
| 998,2818, the sports hall | Flat, thirteen fields of solar cells, a white room for machines round a corner, a greyer strip in the east. The survey has the roof level at 59.4 to 59.8 m above the sea. | The same |
| 1985,2455, the works by the river | Two halls with a glazed light along the ridge, 35 and 25 m long, about 6.5 m wide, dark to the north and pale to the south; low blue-grey and grey-green roofs round them with white machines, a row of white roof lights at 2030,2504 | The same. The light lies in the slope: whether it stands above it the photo does not show. The southern hall has a level middle in the game, two plain slopes in the photo. |
| 1777,3057, the angled house | Salmon orange tiles, ten small red dormers to the street, none to the garden; two more by the eastern end | The same without those two |
| 2117,3071, round the yard at 2116,3144 | Brown to Mölndalsvägen and to the street in the north, with broad pointed dormers under orange-red tiles; orange-red and plain to the yard; a pale strip along the ridge | The same. The strip lies in the slope here, whether it stands up is not to be seen. How much is brown to the north is a guess: that slope lies in shade. |
| 2146,3120 | Orange tiles, pale green dormers and a green edge along Mölndalsvägen, small roof windows between them; four pairs of machines for cooling sunk into the slope to the yard, green to one side | The machines stand on the slope. The windows of the southern part to the yard are left out |
| 1780,2645, the bent block | Slate grey wings with small white vents, no roof windows. In the court paving round beds with shrubs, a deck along the eastern wing. | The same; the outlines of the beds to about a metre, what grows there is a guess |
| 1582,2566, 1569,2509 and 1557,2626, Buråsskolan | Grey sheet, pale green chimneys along the ridge, a strip of copper at the bend, 1586,2561 | The same |
| 1995,2822; 2002,2853; 2018,2882, the black offices | Dark flat roofs, two white rooms for machines on each | The same. Their place across the house is a guess: here the photo leans the other way, by about 5 m. |

## Doors of the black offices

No photo shows where their entrances are. The game had put one on a long wall of the northern house, almost 2 m below the ground there. That one is gone; a new one stands
on the ground in its end towards Mölndalsvägen (a guess). The southern house keeps its two, which OpenStreetMap has; the middle one is entered through the low shops in front of it.

## Tiles and solar cells

The colour of the tiles on 120 roofs is measured on the same photo: the brighter half of the coloured pixels within the walls, moved back by the lean. They are paler than the rest of the
city's tiles, so these houses keep more of their own colour (`KEPT` in `src/buildings/districts/krokslatt-tiles.js`). Six are grey (there all pixels
count) though the tables called them brown or red. Of three called dark, two are orange and one is brown.
Fourteen more roofs carry solar cells, placed in the frame of each house to about half a metre. At 1332,3220 something dark lies on the roof that may be cells; it is left out.

The preschool at 1354,2918 has mint green walls, seen because the photo leans, and is 8 m high (survey), so two storeys. Its windows are a guess.
