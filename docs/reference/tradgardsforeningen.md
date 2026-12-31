# Trädgårdsföreningen, the garden with the Palm House

A clipped, flowery Victorian garden of 1842 between the moat and Nya Allén. **Since 24 December the game has the villa, the greenhouse, the fountains, the entrance houses and the restaurant. Left: dense trees, shrubs and beds.**
Sources: [tradgard-air], [tradgard-fountain], [tradgard-gate], 2023 and 2026, and [tradgard] in [photos.md](photos.md), the county's care plan for the park, 2006, colour photos of 2005. The park has been worked on since, so beds and benches may stand differently. **Seen** = in a photo, (w) = written, (a) = assumed. Game: 5c85652, and e7b0a16 where it says so.

**On a254ae0f, after #1300:** the belts by the moat and in the middle of the park are closed; along Nya Allén lawn still shows between the trees, and east of the Palm House stand single small trees.

**On 0c2560a76:** the beds east of the Palm House and the rose gardens are planted, with flowers, roses and shrubs, and their web of narrow paths is right: the aerial photos show one. The dense evergreen thicket east of the greenhouse stands since #2608: [from above](parks-and-yards-from-above.md).

**Looked at again in Standard on 75996bf, after #759:** round the fountain at 497,260 a clipped hedge and a ring of round flower beds; loose groups of trees on the lawn and a double row along Nya Allén. Left: the ground still shows between the trees where the photo has closed belts, the web of thin paths east of the Palm House is still there, and the restaurant is still a tall slab, now under a pale green roof.

**Built since (T46), by the aerial photos of 2021 and 2025:** the clipped evergreen cubes at the ends of the rose beds (most of 2021's were gone in 2025: the game has the thirty left then), the small garden inside a hedge at 570,109, and
every round bed at its own place: eight long and eight round ones about the fountain, a large one with six small ones round it and four more on the villa's lawn, three on each side of the Palm House's door, one on the round lawn at 562,148. *Guesses:* what grows in them, and the height of cubes and hedge (by their shadows).
**Left there:** white tables on the lawn south-west of the café, an arch at that garden's gate.

**Built since, looked at in Standard on e7b0a16:** the villa (#715: ochre, porches, trained pears), the greenhouse (#715: white frames), fountains with jets (#718), entrance houses (#719). The table below keeps the older state in its last column.

| What | x,z | Real | In the game |
|---|---|---|---|
| **The director's villa** | 528,111 | **Ochre-orange plaster or boards, two floors**, low red tile roof with two chimneys, wide white eaves. On both gables a **porch on pairs of pale columns** with a balcony on top; dark red windows and doors. The long side is half hidden by pear trees trained flat on the wall. About 8 m to the eaves (a) | Red brick town house, four floors, 13.3 m (guessed height) |
| **Greenhouse** | 569,129 | A row of low glasshouses with white frames and **white-shaded glass roofs**, one taller square house with a hipped roof and lantern | A beige box without windows |
| Palm House | 534,182 | White iron, clear to milky glass. The north side stands on a red brick base | Right since #1087 |
| **Fountain square** | round basin, about 497,260 (a) | A jet and small bowl in the middle, a low clipped hedge round it, then lawn with **round and oval beds in pink, red and white** `#a16354`, palms in the grass in summer. Round the edge a ring of white benches | A flat grey disc in the lawn |
| Old rose garden | between villa and Palm House | Waist to man-high rose bushes in long beds, narrow straight gravel paths | Lawn (built since: both rose gardens are pink gravel with beds between the paths, `pipeline/garden_yard.py`, by the photos of 2021 and 2025) |
| Shore path along the moat | 395,250 | A winding path under willows and poplars leaning over the water, gaps in the trees since the 2000s (w) | Paths on a green slope; trees along the water since (43847963) |

## The restaurant Trädgår'n: the largest fault left
**Built since (#815), looked at on 9106088: a low hall in dark battens with a glass front and a terrace under sails.** What stood there before, for the record: Outline **531,307** (62 x 67 m), height 20.4 m, *guessed*. In the game at that time a **pink town house of six floors** with rows of small windows under a gable, alone on the lawn: from 470,330 facing yaw 65 it is the largest thing in the park.
Real (w, no photo seen): a **low restaurant and concert hall of about 2000 with a glass front towards the park** ([Sweden Herald](https://swedenherald.com/travel/gothenburg/tradgarn)) and a lattice of wood along its gallery ([Arquitectura Viva](https://arquitecturaviva.com/tag/studio-gron-arkitekter)). Height one tall floor, 7 to 9 m, flat roof (a). Setting the height and the glass front already helps.

## What the photos of 2023 and 2026 add
- **From the air** [tradgard-air], from above Nya Allén looking north-west: between the allé and the Palm House the crowns **close into one belt 30 to 50 m deep**, no ground to be seen; a second belt along the moat. `#3a3e11` in shade, `#6a6c32` middle, `#8e9050` in sun, each tree a slightly different green, one chestnut in flower. The middle stays open: two smooth oval lawns with a flower bed cut into them. In the game: see "Looked at again" below.
- **Paths** are few and wide, 4 to 6 m, pink-grey; round the greenhouse whole yards of the same gravel.
- **The café buildings** by the villa: long, one floor, orange-red roofs, pink parasols in front; next to them a dark red wooden house `#935b46` with a pale green sheet roof. **Built since**: the gravel terrace west of the café and along its front, with tables (`src/yards/rose-cafe.js`). A house the map had on that terrace stands on neither photo and is gone.
- **The villa's long side is green** up to the eaves with climbers.
- **The fountain by the Palm House** [tradgard-fountain]: round the basin **a ring of large-leaved plants with pale lilac flowers, waist-high, about 3 m deep**, in July 2023, with a thin rope on short posts round it. **It is the large basin (496,257)** (placed on 31 December by the Palm House's end and the aerial photos of 2021 and 2025): the camera stood at the edge of the round lawn, about 490,275 facing yaw 24, `fov=46`. *Game* on 39cc13fd9 from there: basin, lawn and the beds along its edge are in their places. Real differences (row 339): the clipped hedge of 2005 is gone, the ring of plants stands in its place; **one strong white jet** in the middle, about 4 m high (a), falls back as a veil, and six thinner ones that lean outwards round it. Both built since 31 December; the ring is 1.5 m wide, as the aerial photos show, not 3 m.
- **Behind it two groups of old trees** about 20 m high with dark closed crowns that begin 3 m up; the Palm House shows only between them. *Game* on 39cc13fd9 from the same place: they stand about two thirds as high in the picture, and a third, lower row closes the gap (row 339).
- **A mixed border** along the lawn, knee to waist-high: dark red and pink flowers, some yellow, dark leaves.
- **The gate** [tradgard-gate] (beside the game: [its letters and iron](moat-bridge-and-vasaplatsen.md#the-gate-of-trädgårdsföreningen-at-södra-vägen-row-334)): brick piers about 2 m high with **thick grey stone caps**, black iron gates with scrolls and gold-coloured details, over them an **arch of large pale grey single letters on two dark curved posts**, about 5 m up. To the left the gatehouse: ochre-brown planks laid lengthwise, orange tile roof. A white globe lamp on the low pier. Weeping trees right behind the gate, clipped round bushes in tubs.

**Looked at again in Standard on 43847963**, from 655,335 at 45 m: a belt of trees along Nya Allén, another along the moat, dense groups on the lawns, the middle open, as in the photo. Left: the belts are one or two trees deep with ground showing between them, real 30 to 50 m and closed; east of the Palm House a web of thin paths with small single trees. The same on 68a64dd1; the group south-east of the Palm House is the densest.

## The houses at the gate on Södra Vägen (`src/features/landmarks/garden-gatehouse.js`)
Read off four photos in the care plan [tradgard] (pages 86 and 87: about 1902, undated, 2005, 2005), the city's survey (outlines and eaves) and its aerial photos of 2021 and 2025.
- **Grindstugan** (350,428), 1902, "cottage style" (w): 10.5 m along the park, 5.7 m deep, with a gable 6.5 m wide to the street. **A roof in two pitches, steep below and flat above, clipped at both ends and over the street gable**, orange tiles, a brick chimney where the ridges meet.
  Eaves 3.2 m over the ground towards the street, 2.4 towards the park. Lying boards, yellow-beige in 2005 and dark in 1902; dark brown corners and frames, white sashes, two striped awnings towards the street. The corner by the gate was a glass porch and is closed in.
- **The ticket booth** (365,435): eight sides, 4.2 x 5.3 m at the eaves, yellow boards between brown posts, small windows with white sashes, a pointed tiled roof. **The house with the toilets** (361,442): 9.2 x 5.6 m, the same boards, a hipped roof of red-orange tiles.
- **The café's tables** stand between the cottage and the moat. In 2025 a dark roof of 9 x 10.7 m stands over them, about 2.5 m high (survey); in 2021 it was not there.
- **The café also has the ground in front of the fence and the corner behind it (row 341).** Aerial photos of 2021 and 2025. Towards the walk stand **tables in the open**: in 2025 two straight rows of dark tables with seats, each 12 to 13 m long and about 3 m deep, from (327,417) to (336,426) and from (339,428) to (347,436), with a gap of about 4 m as the way in (a), and along their back
  a white scalloped line (a row of small white parasols or an awning, a); in 2021 loose groups on the same strip. Behind the fence, along its west side from (331,392) to (329,412), **white sails or tents, 3 to 4 m wide, and on eastwards from their northern end** to about (344,404), round a yard of bare red-brown ground with more tables. They were there in both Aprils.
  *Game* (4255c2b0d, 318,440 facing yaw 65; 352,417 from 89 m up): the dark roof is there; lawn and trees where the sails and the yard are, and outside the fence lawn and the edge of an asphalt cycle path, no table. **The game's fence runs along this very strip**, from (328.5,417.5) to (350.6,440.6) in `furniture.json`, within a metre of the table rows: the white line, 2 to 3 m further in, is where it should be (a; the aerial photos do not show the fence itself). The walk there is slabs and gravel ([row 266](landmarks-compared.md#bältespännarparken)).
- *Guesses*: how high break and ridge are, the windows and doors on the sides no photo shows, the hatch to the street, the steel posts, tables and gravel under the café's roof. The word on the gable stands in place of the café's name.
  *Not in the game*: a roof of 6 x 6 m beside the toilets (367,443), and the wooden fence behind them.

## What holds everywhere in the park
- **Paths: fine crushed stone, pink-grey** `#c3a297` in sun, hard and even; in the game pale beige. The **grass edge is cut sharp** and stands a few cm higher (5 cm in old days, w).
- **Lawns even, short and deep green**, no bald patches or flowers in them; the game's has brown patches.
- **Trees in dense groups** with dark trunks and closed crowns down to about 3 m, the lawn between them open: dark walls round bright rooms. In the game now in groups as well, but looser.
- **Shrubs**: rhododendron, lilac and roses in front of the tree groups. In the game in the beds only (0c2560a76).
- **Lamps, only here**: a cast iron post, thinner towards the top, with **one white globe carried by iron leaves**; painted dark red with green leaves (w, 1932). The game has old-town lanterns.
- **Benches**: most are slatted with a softly curved seat, white in the photos; some old ones have iron ends like knotty branches (w). Often in pairs about 1 m apart (w).
- **Fence** all round: wrought iron at the gates and along Slussgatan, elsewhere wooden slats between iron posts, 1904 (w).
- The gatehouse and seed shop at Slussgatan are pale ochre with dark brown details (w).

**Built since:** the main paths are 4 m wide, smooth and pink-grey with a sharp grass edge, those of the rose gardens stay narrow (`src/core/garden.js`); globe lamps on dark red posts with green leaves; the fences and the gate at Södra Vägen ([iron-fences](iron-fences.md)).

**Tree heights and places (T46):** two trees in three have their height from the canopy height map of Meta and WRI (`pipeline/canopy.py`); the rest,
which it doesn't show, are small. Crowns that nobody had mapped have a tree. Along the moat most are 10 to 16 m tall and stand close. Crowns cover 61% of the canopy that map
shows in the garden, over 6% of its open ground (before: 49% and 11%).

**Built since #1087 and #1066, looked at on 9d51c52f:** glass, frames, height, lanterns, porch, yard, oval lawns, round beds, palms in tubs and benches are right; of the list below the closed belt of trees is left.

**The Palm House from the south-east**, photo [palm-air], October 2022, low sun, from about 598,191, 19 m up, yaw 278 (Karlatornet, then being built, falls on the same spot in the game). *Game* on a42af9c9, Standard: plan and proportions right. Differences then:
- **Glass**: you see through the upright walls to the plants; the vaults are milky, pink-grey against the light and grey-blue `#636671` in shade. The game's is dark green below and even blue above.
- **Frames**: strong white posts every metre and a wide white belt under each vault, so that the house reads as white with glass in it; in the game as glass with thin lines.
- **The main house is about 1 to 1.5 m higher up to its vault** than in the game, in two rows of tall windows with a belt between.
- **A small glazed lantern with a flat pitched roof along the top of every wing and end house**, not only on the middle one. The wings' ends slope down like a hip, not a round cut.
- The porch has a pointed roof, not a barrel.
- **Ground: one wide yard of red-brown gravel**, `#966a53` to `#ca8963` in evening sun, 6 to 10 m wide right up to the walls, with oval lawns and three round beds of bare earth in each. **Built since** (`pipeline/garden_yard.py`): one yard from the greenhouse round the Palm House and the fountain to both gates, outlined on the city's aerial photo of 2025. There, at midday, it is pink-grey, about `#af9e96`; the red-brown is the evening sun. The tone in the game lies between the two.
- Along the walls palms in black tubs and green benches; box trees in **barrel tubs** at the yard's edge; one globe lamp on a black post.
- Behind it a closed belt of tall trees.

**Order by effect, what is left:** the belts still show ground between their trees in places; shrubs and beds, the arch at the gate.

Compared in Standard from 560,250; 500,330 from 70 m up; 470,290; 520,150 facing yaw 12; 395,250. Cinematic is not compared yet.
