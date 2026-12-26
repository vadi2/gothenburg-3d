# Vasaplatsen and the blocks west of it

Points are x east and z south in metres. Letters say where a fact comes from: (p) four street photographs of 1977 and fifteen of no. 2 from 2007, Riksantikvarieämbetet, CC BY
(pub.raa.se/dokumentation/0be0fee0-2be3-4eda-b996-8ea58f435675, 0c8d4d09-43e9-46c0-bada-18f406697d5b, b7903106-3512-4009-aa01-482426ae86da and 01e3990a-bc14-4fa7-ac3a-99516137f54f; no. 2: the search for "Rydboholm" at kulturarvsdata.se, such as 88e489cd-4aca-4cd1-8915-fcc3474ebfd4); (o) the city's aerial photo of
2025; (h) the city's book on its heritage, the part on Vasastaden; (g) guess. No photo is in the game or the repository.

## East side: `src/features/landmarks/vasaplatsen-east.js`
| House | What is seen | Guessed |
|---|---|---|
| No. 2 (145,762), listed | Orange-brown brick with cream and blue-black bands, plum ground floor with round arches over a red and white striped foot, red frieze, bays on stone consoles, pointed gables, grey sheet pyramids, little pointed dormers between brick piers, stone portal, plastered yard with a round stair tower (p, o) | The fronts to Götabergsgatan (as the one to the square) and to the avenue |
| No. 4 (169,810), Hjalmar Cornilsen 1897 (h) | Yellow brick, red-brown foot, round tower with copper dome, lantern and onion, stepped gable between two hanging turrets, green balconies, door under an oval window (p). Pale grey sheet with dark roof windows; it was green in 1977 (o) | Storgatan beyond the corner, whether the balconies are still green, the yard |
| No. 6 (182,826) | Dark grey roughcast, pale stone, six floors, two stacks of recessed balconies with stone railings under pointed gables (p). Pale green copper with green dormers; patterned slate in 1977 (o) | The southern end, today's shops, the yard |

Heights are counted in storeys on the photographs. No. 6 is 2 m higher at the eaves than no. 4 there, though the height in the data was the lower one.
Nos 8 and 10 (206,846 and 222,872) are not on the photographs and keep the colours they had by lot.

## West side and the blocks behind: `src/buildings/districts/vasaplatsen.js`
| House | Walls | Roof |
|---|---|---|
| (114,855), (130,873) | Yellow-brown brick with dark courses, dark brown ground floor, a flat bay from the first floor up with balconies beside it (p) | Brown, broken (o); red and green in 1977 (p) |
| (133,888) | Hidden behind the obelisk on the photo: brick like its neighbours (g) | Red (o) |
| (137,901) | Pale grey brick with dark courses, bay under a pointed white gable (p) | Grey-green to the street, red behind (o) |
| (145,925) | Palace with stone hoods and pilasters, a corner pavilion under a hood of sheet (p). Its hoods are simpler in the game | Pale blue-grey (o) |
| (19,856), (2,858) | Pale plaster to Storgatan (o) | Violet; orange tile (o) |
| (47,850) | Orange-red brick to Storgatan (o) | Flat and pale grey within steep green copper (o) |
| (74,840), (93,835) | Grey-beige and grey to Storgatan (o) | Pale grey; red (o) |
| The other fourteen between Vasaplatsen and Viktoriagatan | Yards: white, cream or grey-white plaster (o). Street fronts: light plaster, which (h) calls the most common there (g for each single house) | (o) |

## The green: the fountain and the Segerstedt monument

Read on 26 December 2026 off the city's aerial photos of 2017 to 2025, its survey (basin, seat wall, hedge) and two photographs in the city's own news: the place by day and lit in the evening
(https://vartgoteborg.se/p/vasaplatsen-far-ny-belysning/). Used as references only. Built in `src/features/landmarks-city/vasaplatsen.js`, the ground in `pipeline/vasaplatsen.py`.

- **Fountain**, 1897 (Swedish Wikipedia, "Vasaplatsen, Göteborg"). Middle (172.6,877.75). **Seen:** a round basin, rim 0.32 m wide, 4.72 m to its outer edge, its top 0.6 m above the paving (survey). In the middle a
  polished bowl 1.9 m wide of brownish, reddish grey stone, 1.8 m above the water, on a turned stem with a knob; under it a square plinth in two blocks. Thin jets fall in a bow from the knob into the
  basin. The city calls it granite, a blog about the city's fountains porphyry, by an unknown maker (https://suswitt.blog, 14 April 2022). **Assumed:** water welling up in the bowl, the depth of the basin.
- **Ground.** **Seen** in 2025: grey paving under the whole ring of paths, about 19.5 m across, its middle 3 m south-east of the basin's. A bed 1.4 m wide against the rim from the east round to the
  south-west, a crescent 2 m wide south-east of it, a narrow bed in the east, with a path of 2 m between them.
  **Assumed:** setts, which is what OpenStreetMap says of the ring of paths; the photos only show an even grey.
- **Monument to Torgny Segerstedt**, Ivar Johnsson, unveiled on 31 March 1955 (Swedish Wikipedia, "Torgny Segerstedtmonumentet"). Middle (151.05,828.3). **Seen:** a three-sided pillar of pale, pinkish-grey
  granite from Hunnebostrand, 10 m high, its edges cut off, getting narrower upwards from about 1.9 to 0.9 m, with a small pyramid of three sides on top; a three-cornered foot of 3 m a side, one corner to the
  east. It carries words from his leader of 8 October 1940. **Assumed:** the height of the foot, and on which side the words stand.
- **At night.** **Seen:** cold, greenish white light from a lamp under the water on the bowl's underside and stem; the pillar lit in warm light from its foot, two of its sides brighter than the third. **Assumed:** where the lamps lie.
