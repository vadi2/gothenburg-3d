# Landala

The hill between Kapellplatsen and Guldheden (x -259 to 392, z 1211 to 1925). From photos on Wikimedia Commons ("Kapellplatsen 2 i Göteborg", "Kapellplatsen i
Göteborg 01, 04", "Aschebergsgatan 53-59", "Landalagatan - Aschebergsgatan", "Landalagatan 8-20", "Landala kapell", "Fjäderborgen"), the city museum's
*Kulturhistoriskt värdefull bebyggelse*, part 1, the city's base map (Baskarta, CC0) and its aerial picture of 2025. The heritage report for Karl Gustavsgatan
(city of Göteborg, 2015) shows the pump house. The photos were used as reference only.

**Seen.**

| House | Walls | Roof |
|---|---|---|
| Kapellplatsen 2, 1923 | yellow-brown brick over a dark grey ground floor | steep tiles towards the streets with dormers, pale sheet in the middle |
| its neighbour towards Aschebergsgatan | the same brick, white strips from top to bottom, pale ground floor | tiles, grey-mauve sheet behind |
| Aschebergsgatan's west side, 1915 to 1925 | red-brown brick, five to six floors | dark brown tiles with dormers towards the street; the sheet behind is mauve on the northern corner house, red on the next, red-orange on the third |
| Erik Dahlbergsgatan, 1915 to 1920 | *landshövdingehus*: red brick at the bottom, brown boards above | orange tiles towards the street; the sheet behind is, from the north, mauve (two houses), grey-blue (two), brown-grey, plum |
| Sångsvanen, the block at Aschebergsgatan 53 to 59 | grey-beige render and boards in the north; red boards over pale roughcast at Landalagatan's corner | light red sheet in the north; in the west tiles outside and light red sheet on the flat part; orange tiles in the south, their flat part grey-brown with moss |
| Landalagatan and Kapellgången, 1970s | balconies of pale pink slabs along every floor between dark uprights; smooth beige slabs to the yard; a yellow-brown foot | sheet: red-brown towards the south-west, olive green with moss towards the north-east, there with a row of dark dormers about 8 m apart; the U-shaped house north of them mauve-brown with dormers |
| Landalabergen, 1970s | brown-red brick, a thin line of concrete at every floor, low wide windows | tiles, low |
| Karl Gustavsgatan's new houses | dark red brick, upright white strips | tiles, low |
| Övre Besvärsgatan | nearly black brick, brown balconies, concrete stairwells | tiles, low |
| Landala kapell, 1885 | red boards laid flat, white pointed windows, a slate tower with a thin spire | pantiles |
| Fjäderborgen | a foot of boulders, grey-green boards with blue fields | sheet with a white edge |
| The old Holtermanska hospital, 1894 | yellow render with red brick | pale sheet |

| Aschebergsgatan 23 to 31 and Föreningsgatan 39 to 41, 1910s | red-brown brick | tiles with dormers towards the streets; red, pink, grey or brown sheet behind, a new colour at each house |
| Erik Dahlbergsgatan 40 to 48 | *landshövdingehus* as further south | orange tiles, red sheet behind |
| The four houses by the pond (239,2017 to 358,2128) | three floors of white or cream render on a foot of stone | tiles with hips |
| The pump house of 1905, 15,1436 | white render, brown stone at corners and arches | dark, with hips |

| The two low houses at 41,1483 and 64,1482 | yellow-grey brick | low gables, ridge north to south, tiles orange with lichen; a pale flat roof on the link between them |

Solar cells in the photo of 2025: both slopes of the slab at -16,1538, and the south-western slope of the bent house at 199,1452. Gutters and edges on Karl Gustavsgatan's and Övre Besvärsgatan's
houses are verdigris green.

**Measured.** Where one house ends and the next begins in the two old blocks: read off the roofs in the aerial picture, to about half a metre
(`pipeline/blocks/landala.py`). Roof edges in the base map: 55.2 m above the sea at Kapellplatsen 2, 50.3 m along Erik Dahlbergsgatan. Eaves above the street: 17.2 and 19.8 m, and 11.2 m along Erik Dahlbergsgatan.

The block at 225,1397 has black sheet in the middle of its roof and orange tiles along the edge. Tiles on the slabs and on the brick houses of the 1970s are about `#c99273` in the photo; the game had them much darker.

**Assumed.** The floors of the red row on Erik Dahlbergsgatan (216,1271 to 258,1345): its roof edge is level while the walls measure 16.9, 13.1, 11.8, 9.9 and 10.0 m
from north to south, so the game gives them 4, 4, 3, 3 and 3 floors; nobody has counted them on a photo. The colours of the houses on Erik Dahlbergsgatan one by one, which way the balconies of the southern house on Kapellgången face, and the tint of
every wall that only the aerial picture shows.

**Still wrong in the game.** Kapellplatsen 2 has no half columns. The hospital's red brick trimmings are missing, and its ground floor is grey stone. The yard sides of Landalagatan and
Kapellgången have no stacks of balconies. The solar cells on the bent house at 199,1452 are missing: `cells` works only on a straight roof. The street slopes of Kapellplatsen 2 and of Aschebergsgatan's third house (320,1442) are drawn as sheet instead of tiles, and the sheet in the middle of tiled roofs has the pattern of tiles.
Three outlines by the hospital (286,1882; 274,1863; 307,1894) are no houses in the aerial photo but a car park with trees: `pipeline/ghosts.py` takes them out of the data. The one at 251,1871 is a real shed with
moss on its roof.
A shop on the map at 236,1210 stands in the middle of the street; the base map has nothing there, so it is taken away.

## The large roofs (T59, 25 December, rows 59-2 to 59-7)

Read off the city's aerial photo of 2025 by eye:

- **The closed blocks** at 224,1397, 245,1290 and 300,1440 have tiles only on the slope towards the street. From there sheet goes on to the wall of the yard: dark slate on the first, red to brown on the second, blue-grey, brown and red on the third.
- **Solar cells** at 199,1452: seven fields up the slope towards the south-west, four before the bend and three after it. At 56,1606 (day nursery): three fields towards the yard.
- **Landala torg** (240,1567): two broad hipped roofs of brown sheet, side by side and shifted against each other. Not built: the fans and the lower roofs in the gap between them.
- **The block by the pond** (322,2042): nine houses by the colour of their tiles; the longest, on the east side, is brown.
- **The care home** (595,2525): sheet on the slopes round the court, tiles outside, a square tower at the court's corner and an eight-sided one in the west. The heights of the towers are guesses.
- **The students' house** (556,2581): pale all over, four rows of solar panels. Its roof is folded a little, in the game it is flat.
