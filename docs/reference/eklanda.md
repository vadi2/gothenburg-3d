# Eklanda in Mölndal

x -445 to 0, z 5450 to 6390, 2 to 3 km south of the edge of the map. Until 26 December the game drew plain boxes here, some of them five floors tall. Now it has 468 houses: 144 villas, 41 pairs,
66 rows, 34 blocks of flats, a school, two nurseries, a shop, and their garages, carports and sheds. Built by Mölndal from 1991 on as a garden suburb of small streets, each with colours of its own.

Mölndal has no open survey, so the outlines are Overture's (`pipeline/far_without_survey.py`). They were laid on the aerial photo of 2021, and from that photo come the shape and the colour of each roof.
Yards, car parks, paths, playgrounds and some hedges are OpenStreetMap's (`pipeline/far_yards.py`), and so are the drives to the garages (`pipeline/garage_fronts.py`).

## Seen

| Where (x, z) | What |
| --- | --- |
| Eklanda Hage, inside the ring, (-440,5480) to (-210,5838) | 1993. Bent blocks of two storeys in cream white and ochre yellow render, brown tiles, white balconies with rounded corners; garages with red roofs. One block of four storeys, (-277,5788) |
| Eklanda Skog, (-160,5820) to (0,5950) | 1998. Two blocks of five and six storeys, (-28,5819) and (-11,5848), and two-storey houses under hipped roofs of beige-brown tiles, in yellow and brick-red render |
| Eklanda Gård, (-250,5940) to (-150,6135) | 2001. Rows of two storeys in burnt orange and ochre render, dark eaves, orange tiles |
| The old people's home (-112,6015) | one long bent house of three storeys |
| Eklanda Lund, (-265,6255) to (-90,6390) | rows of two storeys in pale render |

The first three are described with pictures by their landlord, molndalsbostader.se.

## Guessed

- Every height: an ordinary home of two storeys has its eaves at 5.7 m. Only the houses that throw a clearly longer or shorter shadow in the photo have a height of their own (`seen` in `pipeline/far/eklanda.json`).
- The wall colours of the private houses: the same manner as the landlord's. No photo from the street was at hand.
- Where doors are, and most hedges between the gardens: OpenStreetMap has hedges only round (-185,6220).

## Not there

- The streets. Beyond the map they are only a grey tint of the ground until they are added to `LIVED` in `pipeline/build_outskirts.py`.
