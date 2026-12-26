# Sävedalen (Partille), x from 5800 east (T67)

Outside the city: no survey of houses or ground, and the aerial photo of 2025 stops at the border. What is known, and from where:

| What | Source | How sure |
|---|---|---|
| Outlines, streets, walks, car parks | OpenStreetMap, partly through Overture Maps | they lie 1.3 m too far south beside 133 surveyed houses of Sävenäs; left so, as all of them do |
| Shape and colour of roofs, which wall of a garage has the gate | city's aerial photo of 2021 (CC0), by program; every roof north of z -2000 then looked at by eye, about 95 put right | good; dormers to half a metre; 47 of 64 gates, the others look to the street |
| Eaves of villas | off their shadows in the photos of 2015, 2017 and 2021, `pipeline/shadow_heights.py` | with villas it had not seen, 76 % within 1 m, half within 0.52 m (heights dealt out by lot: 48 % within 1 m) |
| Walls of villas, their windows and doors, paths, drives without a garage, hedges | made up: doors and paths go to the street of the house's number | guesses |

## Sävedalens kyrka (6229, -2358)
- Axel Forssén, 1959, consecrated by bishop Bo Giertz on 30 November (parish: svenskakyrkan.se/partille/om-savedalens-kyrka). A frame of concrete faced with red brick, all roofs of slate, a tower on the north-western side of the nave, a sacristy in the south, later offices in the same style (Swedish Wikipedia).
- Photos: the nave has a ridge from end to end; the tower stands before its northern wall with a ridge across, its shadow ends in a gable. By the length of that shadow its ridge is about 15 to 17 m up, the nave's about 13. South of it a house with a hipped roof, east of a court paved in red three low houses with nearly flat grey roofs.
- Not known: the windows. In the game they are tall and narrow. That is a guess.

## Ugglums skola (6110, -2430)
- Photo of 2021: two old wings under hipped roofs of red tiles with dormers on the northern slope of one and along the other, about 8 m to the eaves by their shadows; a long house north of them under grey sheet; a hall with a pale roof; and a new house in the south that was being finished, with builders' sheds round it. The map still has two older houses there.
- Green ball court of 34 by 22 m with a row of shelters along its northern side, a place to play with sand, swings and logs, a car park of three rows south of it.
- Not known: when it was built, and what its walls are made of. Yellow render on the old wings and yellow brick on the long house are guesses.

## Others
- Sports hall (6039, -2361), nursery (6055, -2327), two houses of flats with balconies to the north (6122, -2497 and 6141, -2520): roofs off the photo, walls guessed.
- Five houses of two homes at (5965, -2200), each home with its ridge across and a shed before it, round a car park.
- Small streets: `outskirts.bin` ends with them at x 5830 (`LIVED` in `build_outskirts.py`), so the asphalt comes from `src/yards/far/savedalen-north.js`.
