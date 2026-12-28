# Works on both sides of Söderleden, west and south of Eklanda in Mölndal

x -1000 to 0, z 4000 to 6750, without [Eklanda](eklanda-west.md); the ground of the game ends at z 6750. Until 26 December the game drew plain boxes here. Mölndal has no open survey: outlines are Overture's
(`pipeline/far_without_survey.py`), roofs and yards are read off the city's aerial photo of 2021, some of them of 2025. `pipeline/mapped/langeberg.json` has what was put right by hand, `src/buildings/districts/langeberg.js` the looks.

## Seen on the photo

| Where (x, z) | What |
| --- | --- |
| (-685,6140) | the largest office: a square of 70 m with a grey roof and a cross of glass over the middle, about 25 m high, with three lower parts and a hall under white roofs. South of it a half-round car park in five rings |
| (-767,5882), (-875,5884) | the prison: long houses, 10 to 12 m to the eaves, under low roofs of red sheet, inside two fences. |
| (-745,5812), (-726,5830) | the prison's northern house, built after 2021 (photo of 2025): a flat slab of 62 by 11 m, the northern half of its roof glass, the southern black, with a lower wing of two arms under pale ribbed roofs. Roads of asphalt on both sides of the fence and a yard between the wings |
| (-1000,5573) to (-905,5760) | a works yard under the rock (2025): crushed rock, a dug-up part, retaining walls, huts, containers, heaps, a hall with a dark roof. The slabs of halls being built go on west of it |
| (-847,5989) to (-828,6088) | a riding stable: two halls with low ridges, two stables, paddocks of sand |
| (-798,6617) | a shop, 190 m long, with car parks on three sides. In 2025: a dark roof with five rows of solar panels in the north and two large fields in the south, a part raised by about 5 m, pale sheet over the round corner |
| (-564,6449), (-498,6454) | an office under pink-red sheet, and one under orange sheet round a triangle of glass |
| (-511,6579) | two halls with a street of glass between them, dark roofs with roof lights, a long glass pyramid on the eastern one |
| (-207,6567) | an office like a cube with a small glass pyramid |
| (-149,6658) | a store of 12,700 m2 with two fields of solar cells |
| (-138,4656), (-115,4703), (-156,4688) | three homes in the wood under red tiles; the first in two storeys. What their walls look like is a guess |
| (-730,5630) | huts and pens in the wood |

## How the heights were found

By shadows: in this photo they run 27 degrees west of north and are 1.17 times as long as the house is high. Of the houses over 90 m2 those whose shadow falls on open ground have that height, the others one by their kind
(`EAVES` in `far_without_survey.py`) or by hand (`seen`). In Eklanda the same way gave 6 m for homes of two storeys and 11.1 m for a house of four.

## Guessed

- Every wall: what it is made of, its colour, windows, doors and gates. No open photo from the street was found.
- The heights of what was put up after the photo: the prison's northern house (11 m, its wing 6.3 m, by their shadows in 2025, whose length for a metre is not known exactly), the hall in the works yard (5 m), all above the middle of their ground (in `drawn` the prison's are about 2 m lower, for the game stands them on the upper part of the slope), a hall at (-173,6426), and the height of a tent hall at (-176,6391).
- Which of the bays are taken. The bays themselves are OpenStreetMap's where it has them one by one, else rows are put where the car park has room, and twelve are set by hand after the photo.

## Not there

- The low ridges on the red sheet of (-564,6449), which is flat in the game; the main building of the prison (-767,5882) and the orange roof at (-498,6454) have only a sloping edge, no ridge.
- The rows of small trees in the beds of the fan-shaped car park (-635,6225): the beds are there, bare.
- Pavements and lines on the small streets, as in Eklanda; the gates of the prison, the fences and gates of the works; goods and containers in the yards, but for the works yard at (-950,5690).
