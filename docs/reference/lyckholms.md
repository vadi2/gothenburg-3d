# The old brewery at Almedal (T53)

Looked at on 24 December. Walls, floors, years and names of the parts: the city's study of the houses, "Kulturmiljöutredning Skår 40:5, Lyckholms bryggeri" (13 January 2026), with photos of nearly every side;
facts only, no picture of it is in the repository. Outlines: the walls ("Fasad") of the City of Gothenburg's base map; roofs: its aerial photo of 2025 (both CC0). x east, z south, in metres. Built in `src/features/landmarks/lyckholms.js`, without its letters and signs.

## Read off the study and the aerial photo
- (1868,2158) the malthouse of 1891, by the river: red brick over a foot of rough pale blocks, pale stripes on the ground floor, black courses, small arched windows with pale surrounds, in pairs near the corners, a row of tiny openings under the eaves. A stepped gable in zinc at the south-west corner where the kiln stood, red sheet on the roof.
- Its street wall: five bays, every other one wide (pairs of windows, three below the frieze), three dormers, a small stepped gable in the west. In the east it ends at the wall of the old row.
- Its gateway to the yard, at that end: an opening 3.7 m wide and about 4 m high right beside the old row, one pier of grey plaster on the other side, slopes that climb to a clock (6.5 m up) and a small house for a bell. Sizes scaled from the 23.2 m of the wall on the study's photo.
- (1912,2176) the row of 1881 along the street: yellow brick to the street, red with yellow pilasters to the yard. From the west the old malthouse, the brewhouse four metres higher with two round flues, the fermenting cellar with a hoist over the yard.
- (1928,2190) the brewhouse of 1951: a plain cube of yellow brick, tall iron windows, a deep flat eaves.
- The yard: a boiler house, the square foot of its chimney (the chimney is gone), a transformer, and the engine room with a raised middle aisle and a large window.
- (1966,2133) the store of 1895: brick with stepped gables to the street and the railway, a turret at the north-east corner, plaster to the yard and in the north, small roof hoods along the eaves; rusty sheet on its south end, red on the rest.

## Guesses
- Heights: floors counted on photos, 2.4 to 3.5 m each by their use. No drawing with measures was at hand.
- How many windows stand in a row where trees or cars hide a part of the wall, and all of the wall between the brewhouse and the house of 1951.
- The windows in the long wall to the railway: in truth less even than here.
- The yard side of the gateway: no photo of it was at hand, so it is a plain opening.

## Where the walls stand (25 December, issue #1217)
Overture had the malthouse 3 m too far east and 2 m too far south, and the row up to 2 m too far south. `pipeline/brewery_outlines.py` puts all seven outlines on the base map's walls, within 0.3 m; the model stands on the same corners.
The middle of the real opening is then at (1887.1,2173.8), 1.85 m from the corner of the old row at (1888.9,2173.4), and straight through the house at (1884.3,2162.2). The street on the map crosses the wall at (1886.2,2174.1) and (1884.9,2162.1).

## Still wrong
- That street crosses the street wall 0.9 m west of the real middle and the yard wall 0.6 m east of its middle, and it is 4 m wide there. So the game's opening is a little off too, and the pier stands 1.1 m further west than it should. Streets are Team A's (issue #1217): through (1887.1,2173.8) and (1884.3,2162.2), 3.7 m wide, it would fit. Then set `STREET_OFF` in the model to 0.
