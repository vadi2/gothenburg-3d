# The old town's front to the river: Stora Tullhuset, Packhuskajen, the canal's mouth (T23, T40, T08, T17, T18)

Source: [bridge-report], the city's report on a new bridge for walkers and cyclists, November 2023: twelve numbered views across the river with a map of where each was taken (its page 33), and two long panoramas of the skyline.
Most under an even cloud cover in summer, two in evening sun, one in bright sun. **Seen** unless marked: (w) = written there, (a) = assumed. Colours are what the pixel shows, "cloud" or "evening" after the light.
The viewpoints' coordinates were read off the report's map, about 3.1 m to a pixel, checked against three known streets: good to about 50 m. The long panorama was taken a little south of its mark, near -790,-63 (a: only from there do church and houses line up).
*Game* = Standard on a254ae0f from the same places, at 13:00. Skyline, Kämpebron, the quay and the view from Hisingsbron seen again on cef0597e: unchanged. The skyline from -790,-63 also in Cinematic (a254ae0f): the same faults, the water green there too, with clearer reflections.

**The largest finding was Stora Tullhuset, the widest house on the whole river front: a cream plaster palace in the game, really yellow-brown brick in parts of three different heights. Built since (T23).** The game's house was
one box 112 m long and 14 m to the eaves, and hid all but the top of the black tower of Tyska kyrkan, which stands clear over the low south wing in the photos.

## Stora Tullhuset, customs and warehouse of 1864 to 1866 (-442,-49)
From across the river (-790,-63 facing yaw 103), left to right:

| Part | What it looks like |
|---|---|
| North end | **Low, one floor**, two small brick gables side by side, each with a round window; pale roofs |
| North wing | **Two floors.** Five large round-arched windows above, smaller arched ones below, one brown arched door. Its own low hipped roof |
| **Middle** | **Three floors, clearly higher and standing forward.** Tall arched windows on the first floor, six in a row; above them **small arched windows in three groups of three**; a brown arched door in the middle. At the corners upright strips of rough stone |
| South wing | Like the north wing: five tall windows, two more on its short end |
| Behind the south wing | A second block as high as the middle, with small arched windows and a glass housing with plant on its roof |
| **South end** | **One floor only**, spread wide under a low hipped roof: towards the river one single arched window and four pairs, each pair under a blind arch; towards the canal a row of about **eleven large arches**, three with brown doors, the rest windows; and a **box of green glass** set into the roof |

- **Walls: yellow-brown brick**, `#85796a` cloud, `#8c7258` evening, under every eave a **close row of small brick arches** and teeth. No plaster, no white window frames, no pilasters in white, no pediment, no clock.
- **Roofs: pale grey to white sheet**, `#dadcdd` cloud, low, hipped, with small chimney-like boxes. From the river they are the brightest thing on the quay.
- *Game*: built after this and its measured drawings in `src/features/landmarks/tullhuset.js` (T23), in the place of a cream plaster palace of one height with a pediment and a clock.
- **The four small pavilions on the quay** (about -487,-40 and -456,-89): low square houses of **pale grey upright boards or sheet**, `#606669` cloud, under a white pyramid with a **small raised box on its tip**. *Game*: built in `src/features/landmarks/quay-pavilions.js`; which side their doors are on is a guess.

## Packhuskajen in front of it
Rebuilt between 2019 and 2021 over 140 m from Stora Tullhuset towards the museum ships (w), with the old stones laid again (w). From about -512,-14 facing yaw 36, evening sun, from the water inwards:
1. **Edge**: one row of long pale granite blocks, `#81848e`, flush with the paving, no rail; small black iron rings and one yellow hook in the paving behind.
2. **Setts**, about 3 m wide (a), large, worn, grey with some red and brown, `#6f6e70`.
3. **A path of large pale granite slabs**, about 3 m wide (a), `#828188`.
4. A strip of setts, then a **wall of smooth pink-grey granite**, about 0.8 m high (a), `#816f65`: the river's flood guard. Benches of dark slats are let into it, and **black steel stairs** go over it to the lower car park behind. Cars stand close behind it.
- **Lamps**: tall black posts with a cross arm and **two black bell lanterns** hanging from it, one every 14 m (survey), most of them on the wall.
- *Game*: built after this and the aerial photo of 2025 (T16): greyer setts, the path of slabs (`street-surfaces.js`), the wall with its gaps, 17 lamps with two bells standing on it and four beside it, at the corner and towards the canal, all where the city's survey has them, five benches (boxes of slats, 5.4 m long, round the wall's front and top) and two flights of steps, by the corner and near -387,-207
  (`src/landmarks/flood-wall.js` says where, `src/features/flood-wall.js` builds them). Still different: the passage behind the gap near -480,-60 is level, really a ramp goes up and down there. The edge along the wall is one row of smooth pale stones, flush with the setts (T08, `onNewEdge`); its bollards are kept, although no photo settles whether they are still there, and the iron rings and the yellow hook are not built.
- The last part by the canal is **older and lower** (w): worn setts with weeds, round granite posts with chains, thick black mooring posts in the water in groups of three, wooden steps, a plank rail, scores of parked bicycles.
- **Ships**: at the quay a white passenger steamer with a black and red funnel; at the south corner two **white archipelago ferries of 30 m or more** (a), one with blue funnels, with rows of small windows. *Game*: small tugs.

**Kajskjul 8** (about -396,-163; w: one of the few harbour sheds of wood left): **cream walls, dark red doors in a row, a long dark grey roof with big skylights**, a white gable towards the south with the name on it. Behind it a second shed of the 1990s (w) with a cream and yellow gable.
*Game* from -292,-168 facing yaw 275: the long one has red brick with white windows, the one in front bare grey-brown boards.

## Kvarnberget above it
- **The navigation school**: **dark red-brown brick**, `#725146` cloud, orange tiles, a square tower with clocks, a green copper lantern and a long pole with a crossbar; a green dome on the right wing. **In the game since** (T23): the brick darker and redder; before it was salmon orange, the brightest house in the picture.
- Right of it (about -234,-123): **a long low house of three floors in dark glass and black sheet**, flat roof. *Game*: five floors of beige plaster under a dark mansard. (Which outline it is, is assumed.)
  **Built since** (T40): outline and photo agree with the aerial photo of 2025: an L with terraces of slabs round a top floor in grey felt, a glass roof 33 m long on that. The base map puts the roof edge 8 m over the school's yard, about 13 m over the rock below;
  the game had it 8 m higher. Guesses: the top floor's height (3 m), the walls to the yard and the street, how the west end's top floor stands back.
- **The hill**: a steep dark rock face and walls of rough stone with dense dark green scrub, trees at the foot. *Game*: pale rock with light grass, like a mountain meadow (T46, T01).
- When the photos were taken there was a building pit for the railway tunnel below it, and Hertziahuset stood behind scaffolding. Leave both out.

## Packhusplatsen to the canal
- **Red-brown brick corner house between Packhusplatsen 3 and the court of appeal** (about -317,26, a): five floors, two small grey balconies one above the other in the middle, a **green copper roof storey with dormers all round**. From the river Tyska kyrkan's tower stands exactly behind it.
- **The court of appeal** (-343,60): warm white `#c5bfb4` cloud, dark stone frames round every window, **a row of small windows right under the eaves**, a deep cornice, pale green copper roof with a **glass frame like a greenhouse on top**. *Game*: right in kind; the glass on the roof is missing.
- **Skeppsbrohuset** (-495,177): **two buildings side by side**. Left a rounded one in **unbroken bands of grey-brown wall and dark window**, above it a dark brown floor set back; right one in a **grid of orange-red tile** with whole bays of blue-grey glass, six floors, white plant on the roof.
  *Game*: one block of dark red-brown brick with white-framed windows in a white grid. (The map has one outline; where the two meet is assumed.) In front stands a **green copper statue on a tall pillar**.
  **Built since** (T40, `src/features/landmarks/skeppsbrohuset.js`). The architects' and the project managers' pages say: two buildings, of the 1930s (the hotel) and the 1960s (the office), rebuilt 2014 to 2016 with a floor more on top; the hotel's old stone
  front was kept, its ground floor is new glass, the office got a new front of sheet in a copper colour. The architects' photos show the hotel from the square and the office's corner. They meet at the quay where the round corner ends, about (-506,150).
  Still guesses: the fronts on Stora Badhusgatan and towards the south go on like the ones on the photos; which panes of the office's two lowest rows are closed with sheet south of the quay; the courtyard's walls.
- **The grey house at Lilla Torget** (-204,184; a: matched by direction and height): **grey stone** `#6d6d67` cloud, round arches along the ground floor, five rows of windows above it (the top one arched), then an attic storey in green copper; a steep green copper roof with a small lantern on it, a mark at the end of the canal from the river. *Game*: **bright yellow plaster** and a plain pyramid.

## Along Stora Hamnkanalen, seen from Kämpebron
From -227,150 facing yaw 292, cloud. Karlatornet stands in the middle between the two rows, with two orange cranes beside it: right in the game.

**South bank, left to right:**
- **Wijkska huset** (-337,167): warm white, grooved stone-like plaster on the two lowest floors, five floors. On the corner **a round tower that rises one tall floor above the eaves**, with pairs of tall round-arched windows, a **broad flat brim like a hat** and only a very low cone of green copper; an iron balcony runs round it on the second floor.
  *Game*: a fat round corner under a **large green dome** that starts at the eaves.
- Next (-361,167): three floors: two of **yellow-brown brick** `#7c6f5c` over a ground floor of dark grey granite with round arches, black sheet roof with round dormers. *Game*: ochre, right in kind.
- Then a **pale grey plaster house with its window shutters closed**, `#8f8a7f`, and the governor's residence in pale pink, `#9c9082`.

**North bank, right to left.** The first two are certain: a second photo, over Kämpebron, shows them at Smedjegatan beside each other ([smedjegatan-report], [Round Kronhusparken](kronhusparken-smedjegatan.md)). Of the other two, which outline is which house is (a): matched by the widths of the fronts and by a camera fitted to Karlatornet and three house corners. The fronts are 28 m (cream), 23 m (1960) and 18 m (ochre) wide on the map.

| House | Real | In the game |
|---|---|---|
| Corner of Smedjegatan, -257,83 | Cream-grey plaster `#a29d92`, **three floors and a low fourth row under the eaves**, rounded corner, low roof of pale grey-green sheet with a railing round the top (from the second photo) | Bright white, 11.5 m, three floors without the low top row, dark red shop front |
| Next, -276,87 | About **1960: six floors as high as its neighbour**, a grid of white window fields between brown-grey plaster strips, `#9d896d`; **dark red-brown balcony boxes**, `#3f2d2a`, single, one above the other, and three in a row on the second floor; edge of green copper | **Cream plaster, an old house** with round-arched shop windows |
| Next, -303,90 | **Cream stone front of about 1880** (a), `#ad9f8a`, heavy frames round every window, and under the eaves **a whole row of small windows close together** | Cream plaster, plain |
| Beside the court of appeal, front at about -328,90 | **The richest front of the row: yellow-ochre plaster**, `#b79976`, a carved bay over two floors carried by a figure, pointed gables over the windows, corners topped by a small green roof | **Orange-red brick** |
| Court of appeal | White over a pink-grey stone floor | Right |

**Built since** (T40, `src/buildings/districts/stora-hamnkanalen.js`): the four houses of the north bank, Wijkska huset with its tower and the grey house at Lilla Torget. What stands above describes the game before.
Still guesses: which outline is the cream and which the ochre house; seventeen small windows under the cream house's eaves (counted off a small picture); the figure under the ochre house's bay is left out; the grey house's lantern and dormers follow the description, its door is not known.

- **The quay walls are nearly black**, `#373630`, old uneven blocks with white streaks where water seeps out. *Game*: pale brown.
- **Granite posts with a chain hanging between them stand along both banks.** *Game*: on the north bank; the south bank and the stretch at Lilla Torget have a green iron rail.
- **Lamps**: grey-green posts with a curved arm and a white globe hanging from it, on some a pair of narrow banners. *Game*: modern flat heads.
- Parked cars stand nose to the water, close together, along the whole north bank.

## The river's colour (T17)
The same river, sampled off five views, near the camera and far out:

| Light | Near | Far |
|---|---|---|
| Even cloud | **neutral grey** `#969695` | `#a8aaaa` |
| Evening, blue sky with clouds | dark blue-grey `#58636c` | `#6b7a85` |
| Bright sun and wind, from Eriksberg | **deep blue** `#436083` with small sharp waves, dark troughs | `#59759b` |
| From high above, sun, by Eriksberg (photo; the city's aerial photos of 2021 and 2025) | nearly black blue-green `#232f33`; `#2d3a30`, `#273c35` | |
| *Game* until 25 December (from the air until 30 December), half clear, 13:00 | **green** `#556559` | `#8a9997` |

It takes the sky's colour every time and is never green in these photos. (The sheltered water at Klippan is, [klippan](klippan-karl-johansgatan-hotel.md); from high above it is nearly black, see the photo row above the game's.)

## How far one sees (T18)
From Hisingsbron (24,-822 facing yaw 235), under cloud: **Masthuggskyrkan, 2.6 km away, is dark and sharp**: `#48434d` in its darkest parts, the green of its cap and the red of its roof can be told apart. Below it stand the whole wooded hill, rows of white slabs with their windows, and two white ferries as high as the houses.
*Game*: a pale blue shadow, `#a0b0be`; **of the hill only a faint outline is left, the houses and the shore below are gone**, and the river ends in mist. The haze is complete at 1.6 km in Standard and 2.2 km in Cinematic, for a reason ([sky and light](sky-and-light.md): to see further costs 16 to 44% more triangles and 35 to 75% more draw calls, far more near Ramberget).
But the river is where one looks along 2 to 3 km of open water, so here it shows most. Perhaps a flat picture of the far shore is enough, as for the hills (a: not tried).

## Far sides of the river
- **Hugo Hammars kaj** (-850,-211, facing yaw 100): **a large plain car park**, dark smooth asphalt with thin white lines, wire fence along the water with weeds in it. On the right the long end wall of a hall in dark red brick with rust running down it, and the crane right against it. Next to it (seen from Elin Svenssons gata) flat gravel with yellow-green weeds behind a grey steel fence.
  *Game*: pale setts, containers, a heap of sand. Since #1660 asphalt behind a wire fence, still without white lines and paler than the real one (29f3a788).
- **Stapelkajen's edge** (-772,-112): a concrete beam with a rusty crane rail behind it, seedling birches in the joints, **mushroom-shaped yellow bollards** 0.5 m high (a).
- **The end of Frihamnen's pier** (-518,-626): cracked asphalt, a row of loose grey concrete blocks along the edge, high grass and yellow bollards between them.
