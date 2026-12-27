# Mistralen, the western edge of Biskopsgården

x -4960 to -4500, z -1500 to -1000. Until 26 December the game drew plain boxes here, and cut each bent slab into short straight pieces. Now it has 70 outlines of Overture Maps
(`pipeline/beyond_edge.py`, strip `mistralen`; `pipeline/blocks/mistralen.py` for the towers), 17 carports, two garages and a shed from the city's base map (`pipeline/missing_houses.json`), and a look for all but the carports and the small sheds (`src/buildings/districts/mistralen.js`).

## Seen in the aerial photos of 2021 and 2025

| Where (x, z) | What |
| --- | --- |
| Ten bent slabs, (-4742,-1307) to (-4633,-1012) | four storeys, 11 m deep, low ridge under grey sheet, a white cap at every 8 m of it; a half-round stair tower of 4.3 m at every 16 to 16.4 m on the side of the entrance, balconies of 3.4 m on the other side, midway between the stairs and at both ends |
| (-4592,-1113) | the same without stair towers: the stairs lie inside, the balconies have a rhythm of their own |
| (-4633,-1012) | its balconies are blue, all others white |
| Six towers, Blåsvädersgatan 14 to 24, (-4813,-1296) to (-4778,-1037) | nine storeys, a stack of balconies at each of the four corners, nearly flat roof with a broad lift house across it: rust-coloured on the northern three. The survey's outline takes the balconies in, so the house itself is 1.7 m narrower on both long sides |
| Byvädersgatan 1 to 33 | 17 white houses of two storeys in a bent row, each under one slope of dark felt that falls 1 m to the west (corner heights of the base map), with a carport at its south-eastern side |
| Byvädersgatan 2 to 8, and 10 to 14 | black under grey tiles, in two wings; grey-brown under red tiles |
| Byvädersgatan 16 to 34 | white villas from about 2015 under grey roofs, the ridge of the eight round the court across the house; a dark roof at (-4508,-1351). Solar panels on both slopes of four villas and on the house at (-4526,-1384), new since 2021. Their court is paved from house to house |
| The nursery (-4744,-1477) | two slopes of taupe sheet, the western one wider |

## The ground

Lanes, paths and 326 bays are OpenStreetMap's (`python3 -I pipeline/far_osm_ground.py RAW_DIR public/data mistralen -4960 -1500 -4500 -1000`), how full each row stands is read off the photo of 2025. By hand in `src/yards/far/mistralen.js`, off the same photo: nine rows of bays that the map lacks, five sand yards and the green rubber round the slide. Which things stand on them is a guess. The eastern court (-4540,-1425) with its terraces and hedges, and the square before the shop (-4746,-1172), pale slabs under the trees that the map has, are by hand too.

## Read elsewhere

- Mistralen: Erik and Tore Ahlsén, 1957 to 1959. The panels are pale fibre cement; the stair towers were glass from top to bottom until the 1980s, when they were clad in sheet
  (the city museum's conservation programme, volume 1, part 2, page 347; the city's report on Biskopsgården's heritage, 8 January 2020). The towers are by Lund & Valentin.
- Storeys, and the colours of the walls of Byvädersgatan 2 to 14: OpenStreetMap.

## Not known

- How high the bands of glass on the stair towers are, and what their doors look like: no photo from the street was at hand.
- Whether the sides of the carports are closed: their northern half lies in the shadow of the houses.
- The colour of the shop's walls at Väderlekstorget (-4718,-1170).
- The nursery has solar cells since 2025: not drawn.
