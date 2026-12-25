# The Botanical garden's mirror pool, the sailing ship at Eriksberg, the hotel at Kungstorget, a corner in Haga

Set beside the game in Standard on 193d1d15, 24 December 2026; not compared in Cinematic. **Seen** = in the photo, (a) = assumed or estimated,
(w) = written source. Photo names: [photos.md](photos.md). Colours are what the pixel shows, light and editing included. House numbers as on 62f6bc7f.

## The mirror pool (Spegeldammen), from -969,2716 facing yaw 123
Photos [botanic-pool] and [botanic-pool-red], both October, low sun. Taken from the gate end; the pool's place and length in the game fit the photo.
The map has it as 33 m long, **9.8 m wide at the gate and 5.7 m at the far end**, so that it looks longer than it is
([vagabundler.com](https://vagabundler.com/?p=232633)) (w).

| What | Real | In the game |
|---|---|---|
| **Rim** | A **low edge of pale stone**, 20 to 30 cm above the water (a), sunny `#d8c5a0`, with stone paths about 2 m wide (a) level with its top | Done since #1330: a pale stone rim and paths level with it (cef0597e) |
| **Water** | Nearly black, `#0f1406`, still; mirrors bed, steps and trees whole; a few water-lily pads | Nearly black near the camera, mirrors trees and sky, still with broad ripples (cef0597e) |
| **Statue** | A green-grey bronze figure, about 1.2 m (a), standing in the water in the middle of the far end. A naiad by Carl Milles (w, vagabundler.com); make a figure of our own | A small figure at the far end, since #1330 (cef0597e) |
| **Behind the far end** | **A steep planted bank with a flight of dark stone steps on each side**, about 3 m wide and 15 to 20 steps (a), thin iron rails. Between them a sloping bed in flowing patches of wine red, lime green and orange | A low bank of lawn with a short flight of pale steps on each side and a clipped hedge between them (43847963); since #1330 a bed in pale flowers in front (cef0597e) |
| **Above the steps** | Closed shrubs in layers up the hill: a dark green mass of huge leaves, a wide **Japanese maple**, scarlet in October, blue-green dwarf conifers; at the top tall narrow spruces and, between the crowns, a glass house | Lawn with small round trees; a wood along the top, open in the middle round a plain grey box (43847963) |
| **Along both sides** | **A wall of upright, egg-shaped trees, hornbeam (a)**, 10 to 12 m high (a), foliage from about knee height, crowns touching; benches in front of them | Since #1257 upright egg-shaped trees of the right look, but wide apart, two on the left and one on the right in this view, bare trunk up to about 2 m (a); benches are there (ada963eb) |

Photo [botanic-rock-pond] (October, not placed): a second pond with a natural stone edge below **a dark bare rock face** 8 to 10 m high (a) with heather on top; a path of red-brown gravel; a small open shelter
on grey posts with a steep roof of silver-grey boards. The pool from the air for comparison: -1000,2690 from 45 m up facing yaw 120.

## The sailing ship and the white sheds on Pier 4, from -2905,830 facing yaw 22
Photo [east-indiaman], summer (a), from the water. The three-masted *Götheborg*, a copy of a ship of the 1700s, lies with her bow towards land on the west side of the pier, her stern beside the first shed; middle about -2880,655 (a).
The pier is read off the photo (a); the map marks her at -2855,705. She is shown to visitors there, with guided tours in [2025](https://www.tickster.com/se/en/events/yn8ym9p2dvk1gcr/2025-08-01/guidad-tur-guided-tour) and [2026](https://www.tickster.com/se/da/events/k9x96010uw82k32/2026-04-16/guidad-tur-guided-tour) (w).
- **Size** (w, [Wikipedia](https://en.wikipedia.org/wiki/G%C3%B6theborg_(ship)), [the builders](https://gotheborg.com/project/building.shtml)): hull 40.9 m, 58 m with the bowsprit, 11 m wide, rig 40.5 m above the water.
- **Hull**: weathered brown-black boards `#575150`, white below the waterline, a **bright blue band** `#255990` with yellow mouldings along the top. **Stern** in deep blue `#094482` with two rows of small white-framed windows, a rounded blue top, gilded ornaments.
- **Rig**: three brown masts with yards, sails taken off or furled, very dense dark ropes. It stands far above the houses and is seen from the whole river.
- *Game*: **built** (`src/landmarks/three-master.js`). Berth, heading (bow to land), bowsprit and the two gangways are read off the city's aerial photo of 2021, taken with
  the rig up and the ship as in [east-indiaman]; in the one of 2025 she lies the other way round. She lies 1.6 m further out than in reality, because the map's pier is that much wider.
  Hull, stern and rig follow three photos of her elsewhere: from astern ([Amsterdam 2010](https://gcaptain.com/gotheborg-sailing-tall-ship)), from the port bow
  ([under way](https://tallshipsonline.pl/sailing-ships/gotheborg/)) and close to the bow ([at sea](https://www.stromma.com/en-se/gothenburg/sights/attractions/gotheborg-ship/)). Heights in them are scaled by the published 40.5 m of the rig.
  Assumed: sails rolled up on the yards, what stands on deck and where, exact spots of masts (a few decimetres), the shape of the carvings. Left out: the name on the stern.
- **The sheds** (14023 and 14022, about 15 x 31 and 15 x 28 m): **one floor, white plaster**, `#edede9` in the sun, under the wide eaves a dark red-brown band of timber framing `#382c2f`, low roof in blue-grey sheet `#9ca8b2`, few small doors, a baroque white portal.
  *Game*: built (T48, `pierShed` in `src/buildings/districts/eriksberg.js`). Read off the city's aerial photo of 2023: gabled roofs with the ridge along the pier, the
  northern one blue-grey, the southern one paler. Their shadows, next to those of the mapped 19.5 m houses on the quay, give eaves at about 7.8 and 7.5 m and ridges near 10 and 9.3 m (drawn: 10.1 and 9.7).
  Assumed: the sides towards the north and east, and where each door and window sits. Missing: the timber framing as such (a plain dark band) and the portal.
- **The pier's edge**: close brown timber piles with a row of thicker posts, some with red or yellow tops. *Game*: low piles, right in kind.
- **Behind**: blocks in brick red, cream and yellow, seven to eight floors, white glazed balconies, stepped roofs. *Game*: evenly brick red or cream, flat fronts.

## The hotel at Kungstorget, house 16158, from 128,364 facing yaw 308
**Built since, and right on a8e7f1d1** (#1204; the flags are missing). What follows describes the game before.
Photo [square-hotel], May 2024, looking up. Built 2007, architects Semrén & Månsson ([strawberryhotels.com](https://www.strawberryhotels.com/hotels/sweden/gothenburg/avalon-hotel/about-the-hotel)), on the narrow plot between Kungstorget and Vallgatan (w).
- **A modern house of six floors and a roof terrace.** *Game*: a cream house around 1900 with cornices, small-paned windows, a mansard with dormers and four shops.
- **Short front to the east**, about 11 m: **bands of dark glass from edge to edge** `#426486`, one per floor, between thin cream floor edges; the front is bent inwards a little in the middle. The top floor's right half is an open balcony.
- **On the roof at the right corner a pool with a glass side in blue-green** `#0d7176`, about 4 m wide and 1.3 m high (a), between two black ends; it sticks out over the front. Palms in pots, flagpoles, a row of red letters: invent the name.
- **Long side to the square**: smooth cream plaster, `#a09f9a` in shade, with **tall narrow windows, about 0.6 x 2 m, moved sideways from floor to floor** and small white flower boxes with red flowers. A balcony in black at the corner, above it a set-back floor under a thin roof that sticks out far.
- **Next to it** an ochre-yellow house around 1900 with a steep grey roof and stone gables.
- Lamps on the square: two arms bent like a bow with white domes hanging from them.

## A corner on Kaponjärgatan in Haga, probably house 15548, from -612,928 facing yaw 35
**Built since** as `src/features/landmarks/haga-kaptenen.js` (T47): the corner house, at Kaponjärgatan 4 (the city museum's *Gatuliv kring Järntorget*, p. 12). The house across the side street is not.
Photo [haga-corner], July 2026 (a), evening sun. The house is a guess from the place on the map (-597,910).
- **Two kinds of brick, one above the other**: ground floor in **dark red brick**, above it, from a small toothed cornice, **mottled yellow brick** `#f0caa8` with single darker bricks and red-brown bands at window height; flat arches of upright bricks.
  *Game*: dark red brick above, a grey stone ground floor with a shop, white window frames with gables.
- **Windows** narrow, dark brown frames, one cross bar; no mouldings. Foot about 0.6 m high in painted grey plaster (a). **Dark green awnings shaped like half barrels** over each ground-floor window, a hanging oval sign on an iron arm.
- **Across the side street** (15539, a): red brick with **patterns of diamonds in yellow brick**, thin yellow bands, a round bay on a stepped brick console at the corner, windows with flat curved tops in grey-green frames, foot of rough hewn blocks over a smooth course.
  *Game*: plain red brick with a blank corner.
- Ground: red-brown setts in fans from wall to wall, a flat kerb, moss and grass in the joints by the walls.

## The crane by the containers, crane 10, from -835,-212 facing yaw 163
Photo [crane-containers], May 2026 (a). Place, size and shape in the game fit; the second crane stands where it should. Still different:
- **The machine house is pale, faded blue** `#bfcee3` in the sun, with a white badge on the short side. *Game*: strong dark blue; pale since #1660 (29f3a788).
- The jib is bleached orange `#be724c`, lighter than the legs `#ba6347`. *Game*: jib and legs nearly the same red.
- A diagonal stair hangs in the left leg. The yard is black asphalt with a wall of containers painted in all colours, strings of lamps, a wire fence. *Game*: grey slabs, plain containers; asphalt, painted containers and fence since #1660.

