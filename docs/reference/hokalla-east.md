# The hills east of the golf course at Hökälla (T51)

x -1000 to 0, z -4500 to -4000, between the railway and the slabs of flats at Backa. 246 houses, 97 garages and 176 annexes, where 258 plain boxes of `outskirts.js` stood. Places are x, z in metres.

**Sources.** Outlines, eaves and hedges: the city's base map (Baskarta). The slopes of the link houses: the height of each corner of their roofs in the same map. Kind and colour of the roofs, drives, car parks, pitches: the city's aerial photo of 2025
(Ortofoto), drives of 2017 to 2025. All CC0. No photo from the street was found: **windows, doors and the walls of the villas are a guess**; white walls of the link houses, the flats and the office show at the edges of their roofs.

## What is there
- **83 link houses** of about 2010, in short rows on lanes of their own (-900 to -250, -4500 to -4170), white under grey felt, one or two storeys. Each is two halves that lean on each other: one 5.2 m wide that rises 1.25 m, one 2.8 m wide that drops
  1.4 to 1.8 m. A script of one use found them by those slopes and wrote the line between the halves into "cut" of `pipeline/far/hokalla-east.json`. Four houses like them have only the wide half, (-771,-4470) and (-428 to -409,-4485 to -4473).
  Left with a plain roof, as the program could not pair their corners: (-896,-4094), (-288,-4309), (-438,-4212), (-480,-4084).
- **Villas** of all ages between and south of them (-850 to -350, -4350 to -4000), and under tiles, of about 1990, by the sports ground (-330 to -50, -4500 to -4130). About one roof in five was corrected by eye.
- **By the main road:** the white office with solar cells and a round lift house (-870,-4489); a row of shops up to 9 m high (-857,-4275); flats over a workshop (-795,-4116).
- **Flats:** three small houses under brown sheet round a lawn (-495,-4482; -465,-4457; -432,-4434), and three slabs of three floors (-28,-4136; -27,-4091; -7,-4058) of the same estate as those east of them (brunnsbo.md).
- **The sports ground** (-165 to 85, -4460 to -4100): a field with the lines of American football over those of football, with a roofed stand 90 m long and a car park for about 120 cars; three smaller or older pitches, two tennis courts, changing rooms and a club house under a low gabled roof of dark brown-grey felt, with a flat strip and a white edge along its south and east. The lawn reaches the kerb of the street in the west.

## Guesses
The heights of the lamps (22 and 26 m) and of the stand (3.2 m) come from their shadows, to about 3 m. The flats at (-495,-4482) are 8 m high: three floors are likely. Which pieces of ground are asphalt and which slabs: `pipeline/far_paving.py` takes everything
over 100 m² for asphalt here. Slabs have the tone the photo shows; those in the shade keep one grey. Lanes, walks and woodland paths are OpenStreetMap's lines (`pipeline/far_small_streets.py`), as wide as their kind is as a rule; where Team A lays a real street, its line goes from the file of lanes.
