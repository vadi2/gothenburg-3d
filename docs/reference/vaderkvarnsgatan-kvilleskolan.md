# Brämaregården: the green board house at Väderkvarnsgatan and Kvilleskolan

From colour photos in [vaderkvarn-plan] (December 2021): the block from its open side, the school's front, and the district from the air.
**Seen** unless marked (a) = assumed.
Compared on e3cde5295 at 13:00, in Standard only.

| Look from | Yaw | What |
|---|---|---|
| -1101,-1177 | 192 | the board house (a) |
| -1050,-1192 | 215 | Kvilleskolan |
| -1190,-1600, 330 m up | 165 | the district from the north |

## The block (-1135,-1165), open to the east
*Real*: a landshövdingehus: **two floors of grey-green upright boards over a ground floor in dark red plaster**, white window frames, a four-sided roof of brown-red tiles with roof windows. A pink house with a gable behind it.
In front a row of limes, a clipped hedge, a lawn and an asphalt path.
*Game* (25 December): grey-green boards over dark red plaster, white frames, roof windows. Still missing: the clipped hedge and the row of limes along the path, which is paved with slabs.

## Kvilleskolan (-1072,-1165)
*Real*: **mottled yellow-brown brick** with patterns in dark red brick, **wine-red window frames**, double doors under round arches, gables with steps and red sheet on their edges.
Built in 1910, "förbländertegel" with lime mortar; the street and south-western fronts were repaired by the masonry firm whose [page](https://fcmureri.se/kvilleskolan/) shows that gable. Eaves 11.9 m over the street (base map); five chimneys along the ridge, a spiral iron stair on the south-western gable, FOLKSKOLA over the doors.
*Game*: built by hand since 25 December, `src/features/landmarks/kvilleskolan.js`. **Guesses**: the north-eastern gable (as the other one, without the stair) and the back (windows as in the street front).

## From the air
*Real*: **every house has its own colour**: yellow, pink, mint, grey-green, white, brown; roofs of orange-red tiles with rows of dark red dormers; trees in the yards.
*Game*: since 25 December the seven blocks round Kvilletorget are cut into 51 parts (houses, two cross wings) at the seams of their roofs, each with its own walls, tiles and dormers: `src/buildings/districts/bramaregarden-blocks.js`.
Since 26 December also the four blocks south of them, down to Lundbyleden (26 parts), and the V-shaped block at (-1275,-1045), whose houses the map already knew one by one. Seams, tiles, dormers and most walls: the city's aerial photo of 2025, where a house's low sun side shows. **Not sure**: the front of the house at (-1123,-960) is pale blue on the photo, which may be cloth on a scaffold, so it stays white.
The same day the five blocks at the edges (25 parts, `pipeline/blocks/bramaregarden_edges.py`): two north of the square, one west of the tram, one along it and one by Lundbyleden. The long house round three sides at (-1197,-1351) and the yellow one at (-1195,-1160) are of the 1980s by their looks: grey tiles, bay windows and small gables across the roof. **Missing in the game**: those gables and the bays, and the balconies cut into their roofs.
**Where the colours come from**: this air photo (about 2012: Kville market hall is a building site in it), and the fronts facing north that lean into the city's orthophoto of 2025. A house painted since, on a side that neither shows, has its old colour.
Each dormer is where the orthophoto has it, to a metre or so along the roof; all stand near the eaves. Nobody's picture shows the walls north of z -1290 and west of the tram: those houses have pale colours by lot, apart from the white fronts at (-1344,-1179) and (-1326,-971).
**Jägaregatan 2 to 8** (29 December). The housing association Jägaren shows number 4 and its neighbours before and after its repair of 2021 (cdn.naturskyddsforeningen.se, "redovisning-projekt-energieffektivisering-brf-jagaren-2021.pdf"); the architects of the repair of the two slabs in 2005 show door 8F (arkitektgruppen-kba.se/bostad.html). Which house is which: the order along the street, the dark roof and the orange tiles, compared with the aerial photo.
- Number 4 (-1201,-893), of 1937: yellow boards upright over a ground floor of dark grey render, white windows, a red door; on the yard side pale grey render, two stairwells with a column of windows, red doors.
- Number 2 (-1188,-874): grey-brown boards over ochre render, dark brown windows. The corner north of number 4, probably number 6 (-1217,-909): red render from the pavement up, four floors, black sheet on the attic, white windows.
- The two slabs (-1267,-905) and (-1281,-934): pale blue-green boards over blue-grey render with an off-white plinth, grey-green windows, oak doors in frames of grey stone. Eaves 11.8 and 12.2 m above the sea over ground at 1.4 and 1.8 m: 10.4 m high.
- The corner across the street (-1232,-958): white over yellow brick with arched openings, brown windows, orange tiles, small red dormers at the eaves and a roof window behind each. On the cut corner a stack of balconies: aerial photo, and a canopy in the base map.
- **Not sure**: the walls on the rest of the street, which no photo shows, and of (-1206,-971) round the corner; they keep what the aerial photo shows. The cut corner of the V at (-1284,-997) has the same balconies and canopy.
**Heights**: the eaves in the base map, part by part: 11.1 to 12.1 m above the sea, over ground at 1 to 2 m; along Brämaregatan 12.9, by Hisingsgatan 13.5 on higher ground. The edge blocks: 12.8 to 13.1 north of the square, 15.6 to 16.9 west of the tram, 13.9 to 15.1 along it, 10.9 to 11.9 by Lundbyleden.
**The porcelain factory of 1898** (a guess): the part north of (-953,-1208). Its eaves are 1.6 m above its neighbour's, the air photo shows four even rows of windows in a yellow wall there, and the orthophoto wide glazed dormers. The game had it at (-923,-1181), by the address Kvillegatan 10; that part has the eaves and windows of an ordinary house.
The house in the largest yard was a bare slab in the orthophoto; the base map, which is newer, has a flat house of about 3 m there.
