# The north of the Botanical garden, and the villa by the seal pond

Models: `src/features/landmarks/botanical-garden.js`. Sources: the city's base map (Baskarta, CC0: outlines and eaves with their height above the sea), its ground model and its aerial photo of 2025, and the city museum's
survey "Kulturhistoriskt värdefull bebyggelse", volume 1, pages 237 to 239 (text and photos, looked at only). Positions are x, z in the game.

| House | Measured | Read off a photo or the text | Guessed |
|---|---|---|---|
| Office, 1925, -951,2664 | Outline 20 by 10 m, eaves 7 m over the ground, five steps in front | Red brick with pilasters, seven bays, small panes, low windows over tall ones, a door in the middle, a high hipped tile roof with a chimney at each end of the ridge and three little vents | The back, both ends, how steep the roof is |
| Store house "Stolpboden", -739,2848 | Outline 14 by 7 m, eaves 4.5 m over the ground | Red boards, a high floor, steps up to one wide opening, narrow hatches, benches, tiles; "a tower" for the bell on one gable. The photo from above has its shadow on the southern one | The shape of that tower, the back |
| Glasshouse "Bergshuset", -872,2785 | Outline 16 by 9 m, eaves 4 m; a low annexe at the western end, 4 by 4 m | Ridge along the middle, white bars, brown sheet over the north-eastern corner of the roof | Ridge height, the door, what the annexe is |
| Glass roof "Lökträdgården", -853,2791 | Outline 16 by 13.5 m, 4.1 m high along the south-west and 2.5 m along the north-east, over the floor | Only a roof: the sun shines through and its bars lie as a net on the lawn. The ridge is nearer the south-western side | Ridge height, the posts |
| Old glasshouses, -903,2680; -879,2683; -870,2665; -855,2655 (`landmarks/botanical-old-glasshouses.js`) | Outlines; eaves 3.9, 3.6, 3.3 and 2.8 m | Which way each ridge runs; the second has three roofs, two side by side in the west and one across in the east; the southern slopes whitewashed, the others clear; paths of slabs or asphalt between them | How high the ridges are above the eaves, 1.9 to 2.6 m; the foot of brick; the doors |
| Villa by the seal pond, -1780,2535 | Outline 16 by 11 m, a metre deeper in the south-east under a longer roof; eaves 4.6 m; the northern gable stands out and is higher; a low porch in the north; a canopy over the path in the south, 8.5 by 2.7 m, 2.2 m high | Orange tiles, a crossing ridge with a gable to the north and one to the south, something white like a balcony on the southern one | Every wall, window, door and colour; the posts of the canopy |

The long shed at -936,2886 is dug into the slope: its roof lies about 2 m over the yard in the west and level with the lawn in the east (base map). From above: dark, narrow, a field of glass near its southern end, asphalt before it.
In the game it has three lengths with gates to the yard (`pipeline/blocks/garden_shed.py`); its boards and gates are guesses, and the glass is left out. The work yard behind the office and the ground between the old glasshouses are from the photo of 2025 (`pipeline/pond_terraces.py`, since the map has one lawn there); that all of it is asphalt is a guess.

The survey's "Lusthuset", a white garden house of the 1750s with a tent roof, stood east of the university's houses on the survey's map; the photo of 2025 shows no roof there, so it is not in the game. "Båtsmanshuset" lies south of z 2900.
