# Western Eklanda in Mölndal

East of x 0 it is T63's: [eklanda.md](eklanda.md). x -445 to 0, z 5450 to 6366, 1.3 to 2.2 km south of the edge of the map. Until 26 December the game drew plain boxes here, some of them five floors tall. Now it has 468 houses: 143 villas, 41 pairs,
66 rows, 35 blocks of flats, a school, two nurseries, a shop, and their garages, carports and sheds. Built by Mölndal from 1991 on as a garden suburb of small streets, each with colours of its own.

Mölndal has no open survey, so the outlines are Overture's (`pipeline/far_without_survey.py`). They were laid on the aerial photo of 2021, and from that photo come the shape and the colour of each roof.
Yards, car parks, paths, playgrounds and some hedges are OpenStreetMap's (`pipeline/far_yards.py`). The drives are made up: from the side where the photo shows the gate (`pipeline/garage_fronts.py`) to the nearest lane.

## Seen

| Where (x, z) | What |
| --- | --- |
| Eklanda Hage, inside the ring, (-440,5480) to (-210,5838) | 1993. Bent blocks of two storeys in cream white and ochre yellow render, brown tiles, white balconies with rounded corners; garages with red roofs. One block of four storeys, (-277,5788) |
| Eklanda Skog, (-160,5820) to (0,5950) | 1998. Two blocks of five and six storeys, (-28,5819) and (-11,5848), and two-storey houses under hipped roofs of beige-brown tiles, in yellow and brick-red render |
| Eklanda Gård, the south, (-267,6268) to (-69,6353) | 2001. Rows of two storeys in burnt orange and ochre render, dark eaves, brown tiles; red wooden sheds, hedges along the paths |
| Eklanda Lund, (-238,5958) to (-83,6200) | rows of two storeys under orange tiles |
| The old people's home (-112,6015) | one long bent house of three storeys |

Hage, Skog and Gård are described with pictures by their landlord, molndalsbostader.se.

## Guessed

- Every height: an ordinary home of two storeys has its eaves at 5.7 m. The shadows in the photo agree (6 m on average over 93 houses; they run 27 degrees west of north and are 1.17 times as long as the house is high). Houses that throw a clearly longer or shorter one have a height of their own (`seen` in `pipeline/mapped/eklanda-west.json`).
- The wall colours of all other streets, Eklanda Lund too: the same manner as the landlord's. No photo from the street was at hand.
- Where doors are, and most hedges between the gardens: OpenStreetMap has hedges mostly between (-305,6150) and (-110,6273).

## Not there

- Pavements, kerbs and lines on the streets. The streets lie as plain asphalt, 5.5 m wide and Eklanda Lund 8 m with its pavement (`LAID` in `pipeline/far_yards.py`), where `src/features/outskirts.js` draws none; once it does, run the script again.
