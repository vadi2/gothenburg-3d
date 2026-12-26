# Sävedalen (Partille), x from 5800 east (T67)

Outside the city: no survey of houses or ground, and the aerial photo of 2025 stops at the border. What is known, and from where:

| What | Source | How sure |
|---|---|---|
| Outlines, streets, walks, car parks | OpenStreetMap, partly through Overture Maps | they lie 1.3 m too far south beside 133 surveyed houses of Sävenäs; left so, as all of them do |
| Shape and colour of roofs, which wall of a garage has the gate | city's aerial photo of 2021 (CC0), by program; every roof north of z -1500 then looked at by eye, about 190 put right | good; dormers to half a metre; 47 of 64 gates, the others look to the street |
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

## Bockemossen, Vallhamra torg and the care home (z -2000 to -1500)
- Bockemossen, Broängsvägen, Getekullsvägen and Utåkravägen (6215 to 6355, -1825 to -1600): slabs of flats of two floors under shallow roofs of dark grey corrugated sheet, gables of a pale pink (photo of 2021, which shows them for it leans). Balconies stand on the south and west sides. Rows of garages with flat black roofs. The rest of the walls, and how many doors there are, are guesses. Seven more slabs are left out, as they reach beyond x 6366, where the ground of the game ends: four lie wholly out there, three (6350, -1755; 6359, -1720; the long one at 6352, -1653) stand partly on it.
- Brattåskärrsvägen 97A to E (5880 to 6015, -1630 to -1590): houses of one to three floors joined to each other, all under pale orange roofs, with lifts between two wings and a car park at the entrance. That it is a home for the old is a guess from its shape; so are its yellow brick walls, and the floors are read off the shadows.
- Vallhamra torg 8 (6279, -1520): built in 2017, six floors, Brf Gulsippan (an advert of a flat, hemnet.se). White walls and balconies in the photo. The square grew from 2013 to 2019, its second stage has 150 flats in six houses by Krook & Tjäder and won Partille's building prize of 2019 (mynewsdesk.com/se/partillekommun). Whether no. 8 is one of these six is not known.
- Three older slabs with steep tiled roofs at (5822 to 5935, -1531 to -1518), and a row of homes at (5815, -1591): roofs off the photo, walls guessed.

## Others
- Sports hall (6039, -2361), nursery (6055, -2327), two houses of flats with balconies to the north (6122, -2497 and 6141, -2520): roofs off the photo, walls guessed.
- Five houses of two homes at (5965, -2200), each home with its ridge across and a shed before it, round a car park.
- Small streets: `outskirts.bin` ends with them at x 5830 (`LIVED` in `build_outskirts.py`), so the asphalt comes from `src/yards/far/savedalen-north.js` and `savedalen-middle.js`.
- The ground of the game ends at x 6368: no house, street or hedge from here on reaches farther than 6366 (`END` in `pipeline/unsurveyed.py`).
