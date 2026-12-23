# Lindholmshamnen, the new quarter by Karlatornet

About 640 homes from 2018 to 2024 round a dock. **Real: white, sand, brick-red and green blocks with flat roofs. In the game: town houses of 1900** with cornices, arched ground floors, chimneys and
red tile roofs. The outlines and heights in the data are right for the homes; only the look is wrong.
**Seen** = in a photo, (a) = assumed. Photo names: [photos.md](photos.md). Colours come from small, contrasty previews, so take them as a direction. Compared in Standard on d2d38ca from -1380,60, 110 m up, yaw 340 (the same view as [lindholm-city]), and from the street at -1475,-60 yaw 10. Cinematic still to do.

**Why the game does this:** `classify()` in `src/buildings/classify.js` ends with `dist < 1700 ? STONE : LAMELLA`: any larger house without another rule, less than 1,700 m from Gustaf Adolfs torg, becomes a stone house of 1900.
On the north shore that is wrong nearly everywhere; it was shipyard land. A rule "north of the river, never STONE" helps this quarter and the palaces behind the cranes at once
(check the few old brick houses, which need brick walls and not plaster).

## House by house
Positions are the game's own. Which house is which I read from the city's two air photos and the map; (a) where another house hides it.

| Place x,z | Height | Real |
|---|---|---|
| -1515,-110 | 19.6 | **White** `#ebebeb` in sun, `#cdced1` in shade: smooth slabs, laid like bricks, a few greys mixed in near the top. Six floors, end wall to the dock with three tall dark shop openings (a café) |
| -1485,-122 | 13.4 | The same house in **sand** `#ddd5c7` in sun, `#8b876f` in dull light. Four floors, café with tables outside on the dock side |
| -1535,-158; -1507,-186; -1546,-211 | 19.6; 16.5; 22.7 | White and light grey, the upper floors in **grey shingle-like slabs** (a for which is which) |
| -1494,-157 | 10.3 | **Green**, three floors: square slabs on their corner, in several greens, mixed at random; at dusk `#566b70` to `#798790`, so greener by day (a, also the place) |
| -1442,-130; -1465,-153; -1441,-168; -1459,-181 | 10 to 23 | **Brick-red** all over, `#cc876c` in sun, `#4f3f41` in shade: thin fired tiles that overlap like shingles, walls that lean a little (written). Roof **planted, red-brown** `#ab7768`. Balconies scattered, not in rows |
| -1464,-221; -1478,-254; -1497,-265; -1515,-225 | 16 to 26 | Red brick towards Götaverksgatan, dark grey sheet on the others (a) |
| -1408,-202 | 25.8 | **Two houses, not one**: the south half **green** `#93ab76`, a gable towards the park, about seven floors; the north half two floors higher in light **grey**, solar panels on the roof |
| -1398,-228 | 10.3 | **Orange-red** `#f2855a`, three floors, low pitched roof in the same metal; a white one-floor link beside it |
| -1377,-245 | 50.6 | **The green tower**, 16 floors, `#a8ba9b` in sun, `#202b21` in shade, a very low gable on top. In the game white with a flat roof |
| -1542,-81 | 25.8 | Hotel: dark blue **glass** in seven bands with pale metal edges, a glazed roof terrace, the end over the dock on pillars |
| -1417,-68 | 19.6 | Office, two wings: level **white bands** and dark glass bands, a sloping glass wedge between the wings, solar panels on the roof. In the game a white palace |
| -1278,-201 `M1` | 7.3, guessed | The **shipyard's great hall**: see below |

## The metal houses (green, orange, grey; -1408 to -1377)
- Aluminium **diamonds** about half a metre across, folded at the edges (size read off a window; the maker writes 100,000 pieces on 6,000 m², which would be much smaller ones). The joints draw a net of dark lines, clear up to about 50 m and a fine grain beyond.
- **Roof and wall are the same metal and colour**, with no eaves: the wall just turns at a sharp edge. That is the look to get right.
- Windows small and upright, frames in the wall's colour, set flush. Balconies are thin concrete slabs with upright bars in the wall's colour, about 1.5 m deep, one per flat; on the long sides **in pairs, shifted sideways from floor to floor**.
- Ground floor like the others: no shops, no plinth.

## The white and sand houses
- The top edge **slopes** along the house, up to one floor from end to end, and the end walls lean slightly. No eaves, no cornice, no visible roof.
- Windows of three sizes, scattered instead of in columns; thin dark or white frames.
- **Boxes of glass** (bays), one or two floors high, stick out 1 to 1.5 m between balconies with clear glass rails; undersides grey-brown concrete.
- The yard: pale cast concrete in **large slanted fields**, with dark paving between them; raised beds with edges of **rusty steel**, 40 to 60 cm high, some lit from below; plain posts with a flat disc lamp, warm light; rows of bike hoops.

## The great hall, M1 (seen)
- **Dark red-brown brick**, `#392d36` to `#433740` in shade (seen no sunlit side); the game has a pale office wall with cornices and 7.3 m. The brick head house in its western corner has four high floors and a flat roof, and is clearly taller than the three-floor orange house (10.3 m): 20 m or more (a).
- Towards the park: one bay after another of **windows from the ground almost to the eaves**, narrow steel bars, then a wide low **gable with a half-round window**.
- Roof: pale grey felt, a long white glazed ridge, grey plant boxes. Along the north-west side a high part with a row of small upright windows.

## Park and dock
- **Park** round -1345,-150 (the lawn is there): an **oval lawn** inside a light concrete ring about 2 m wide, a smaller round bed or sand pit in its southern half, slim **red posts** in the ring, young trees and tall plants outside it, a climbing net on masts to the east.
  In the game plain lawn with a path. Götaverksgatan has **two rows of limes** close together: right in the game.
- **Dock** (north end, about -1470,-35): **steps and slanted decks of new yellow planks** `#c2b69f`, about 12 cm wide, down to the water, with a triangle of pale concrete in the middle, red lifebuoy posts, wooden loungers.
  In the game cracked asphalt with a container and a flat strip of green.

**Order by effect:** the rule in `classify()`, the red and green houses, the white pair at the dock, M1, planks round the dock, the oval park.
