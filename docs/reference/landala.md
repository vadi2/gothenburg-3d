# Landala

The hill between Kapellplatsen and Guldheden (x -259 to 392, z 1211 to 1925). From photos on Wikimedia Commons ("Kapellplatsen 2 i Göteborg", "Kapellplatsen i
Göteborg 01, 04", "Aschebergsgatan 53-59", "Landalagatan - Aschebergsgatan", "Landalagatan 8-20", "Landala kapell", "Fjäderborgen"), the city museum's
*Kulturhistoriskt värdefull bebyggelse*, part 1, the city's base map (Baskarta, CC0) and its aerial picture of 2025. The heritage report for Karl Gustavsgatan
(city of Göteborg, 2015) shows the pump house. The photos were used as reference only.

**Seen.**

| House | Walls | Roof |
|---|---|---|
| Kapellplatsen 2, 1923 | yellow-brown brick over a dark grey ground floor | steep tiles towards the streets with dormers, pale sheet in the middle |
| its neighbour towards Aschebergsgatan | the same brick, white strips from top to bottom, pale ground floor | tiles, brown sheet behind |
| Aschebergsgatan's west side, 1915 to 1925 | red-brown brick, five to six floors | brown edge, red sheet in the middle |
| Erik Dahlbergsgatan, 1915 to 1920 | *landshövdingehus*: red brick at the bottom, brown boards above | tiles towards the street, grey-blue or brown sheet behind |
| Sångsvanen, the block at Aschebergsgatan 53 to 59 | grey-beige render and boards in the north; red boards over pale roughcast at Landalagatan's corner | dark red sheet in the north, red tiles in the south |
| Landalagatan and Kapellgången, 1970s | balconies of pale pink slabs along every floor between dark uprights; smooth beige slabs to the yard; a yellow-brown foot | brown sheet |
| Landalabergen, 1970s | brown-red brick, a thin line of concrete at every floor, low wide windows | tiles, low |
| Karl Gustavsgatan's new houses | dark red brick, upright white strips | tiles, low |
| Övre Besvärsgatan | nearly black brick, brown balconies, concrete stairwells | tiles, low |
| Landala kapell, 1885 | red boards laid flat, white pointed windows, a slate tower with a thin spire | pantiles |
| Fjäderborgen | a foot of boulders, grey-green boards with blue fields | sheet with a white edge |
| The old Holtermanska hospital, late 1800s | yellow brick with bands, pointed blind arches and cornices of red brick, on boulders | mansard of pale sheet |

| Aschebergsgatan 23 to 31 and Föreningsgatan 39 to 41, 1910s | red-brown brick | tiles with dormers towards the streets; red, pink, grey or brown sheet behind, a new colour at each house |
| Erik Dahlbergsgatan 40 to 48 | *landshövdingehus* as further south | orange tiles, red sheet behind |
| The four houses by the pond (239,2017 to 358,2128) | three floors of white or cream render on a foot of stone | tiles with hips |
| The pump house of 1905, 15,1436 | white render, brown stone at corners and arches | dark, with hips |

**Measured.** Where one house ends and the next begins in the two old blocks: read off the roofs in the aerial picture, to about half a metre
(`pipeline/blocks/landala.py`). Roof edges in the base map: 55.2 m above the sea at Kapellplatsen 2, 50.3 m along Erik Dahlbergsgatan. Eaves above the street: 17.2 and 19.8 m, and 11.2 m along Erik Dahlbergsgatan.

The block at 225,1397 has black sheet in the middle of its roof and orange tiles along the edge. Tiles on the slabs and on the brick houses of the 1970s are about `#c99273` in the photo; the game had them much darker.

**Assumed.** The floors of the red row on Erik Dahlbergsgatan (216,1271 to 258,1345): its roof edge is level while the walls measure 16.9, 13.1, 11.8, 9.9 and 10.0 m
from north to south, so the game gives them 4, 4, 3, 3 and 3 floors; nobody has counted them on a photo. The colours of the houses on Erik Dahlbergsgatan one by one, which way the balconies of the southern house on Kapellgången face, and the tint of
every wall that only the aerial picture shows.

**The old Holtermanska hospital** (`src/features/landmarks/holtermanska.js`). **Seen** in the design programme "Nya Holtermanska" of 19 May 2021, page 6 (city of Göteborg, plan "Bostäder och
lokaler vid fd Holtermanska sjukhuset"): the south pavilion's street sides, the yard sides of both kinds of house, the passage on white posts. **Measured:** plans and the bays that stand forward, eaves at 55.3 to 55.6 m (pavilions),
53.5 (office), 53.8 and 52.0 (kitchen house) and 49.0 m (passage) in the city's survey; heights on the wall off the photo, with the survey's eaves and ground as the scale. **Assumed:** the north pavilion's street sides are
the south one's mirrored, the backs of the two plain houses. The game's ground lies about 2.3 m lower than the survey's round the yard, but right at the tram stop: each house keeps its height above the ground at its own door.

**Still wrong in the game.** Kapellplatsen 2 has no half columns. The yard sides of Landalagatan and
Kapellgången have no stacks of balconies. 
Three outlines by the hospital (286,1882; 274,1863; 307,1894) are no houses in the aerial photo but a car park with trees: `pipeline/ghosts.py` takes them out of the data. The one at 251,1871 is a real shed with
moss on its roof.
A shop on the map at 236,1210 stands in the middle of the street; the base map has nothing there, so it is taken away.
