# T23: two rounds that wait, 31 December
Never open a pull request from this branch: it holds only this file.

Both rounds are built and reviewed, their pictures are on `pr-photos`. They wait for the repair of `parked-cars` on `main` (#2852 and #2853 met: a test without a browser imports `src/yards/near.js`, which uses `import.meta.glob`; T22's).
When it is there: merge `main` into the first branch, `node tests/types.mjs`, `node tests/house-doors.mjs`, `node tests/run-all.mjs`, put its line in place of `@TESTS@`, open the pull request, auto-merge. Then the second, brought onto the new `main` the same way (`@FIRST@` = the number of the first).

## `claude/t23-lorensbergs-villastad`
Title: Lorensbergs villastad: the row and ten villas (T23)

````markdown
Lorensbergs villastad, the hill of brick villas between Götaplatsen and Näckrosdammen, was a group of ordinary white, yellow and pink houses. This builds its English row and ten of its villas from the city's detailed plan, which lists every house with year, architect and photographs.

**What is new**
- **Engelska längan**, Dicksonsgatan 2 to 12: one long row of red-brown brick with the steep garden gable and its round light, round arches and bays, a small dormer over nearly every window, and a wall with board gates along the gardens.
- **Ågrenska villan** and **Högåsplatsen 4** (Ernst Torulf): dark brick with the curved gable, stone doorway, glass bay and garden steps; and the hill's only villa of dark wood.
- **Skyttegatan 1, Lyckans väg 2 and 4** (Arvid Bjerke), **Villa Smedmark, Högåsplatsen 3, Viktor Rydbergsgatan 22, Hvilla Medici** and **Villa Höglund**.
- Walls and foots of granite follow the slope; the real outlines, wings and bays are kept.
- `docs/reference/lorensbergs-villastad.md` says for every house what a source shows, and nine houses have a line for T120.

**A lane moved** (`public/data/roads.json`, T45's data): two pieces of Skyttegatan ran through the first house of the row and its garden wall. They now run beside it, 3 m wide.

**Guesses:** most garden fronts and back walls, some doors, the slope of several roofs, and the exact shade of the bricks: the only colour photographs are of Ågrenska villan. The table in the document lists them house by house. Still ordinary houses: Bengt Lidnersgatan 5, Viktor Rydbergsgatan 18 and 20, Ekmansgatan 7, Lennart Torstenssonsgatan 1 to 6 (these follow in the next pull request).

**Before | After** Lorensbergs villastad from the air, Standard, 14:00
![Before and after: Lorensbergs villastad from the air, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r125/20261231085323-16126.jpg#at=850,1300)

**Before | After** Ågrenska villan, Standard, 14:00
![Before and after: Ågrenska villan, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r125/20261231085326-16289.jpg#at=865,1302)

**Before | After** Engelska längan, Standard, 14:00
![Before and after: Engelska längan, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r125/20261231085328-16353.jpg#at=893,1236)

**What I saw:** 26 cameras before and after, on the street, in the gardens, from the air and one at night. Before: pale plaster boxes in white, red and yellow. After: brown and red-brown brick under tiled hips and gables, close to the university's photographs of Ågrenska villan. After the last change, which only touched colours and the garden steps, I took nine of them again.

**Riding:** from 12 starting points round each of eleven places (the row and every villa) the bike got away every time, 132 of 132, and never got inside a wall.

**Cost:** one merged model per house, 3,200 to 15,800 triangles each. Whole picture in Standard, before and after: 740 and 744 draw calls at Viktor Rydbergsgatan (4.39 million triangles both), 873 and 880 at Hvilla Medici (5.01 and 5.07 million), 739 and 757 from the air (4.14 and 4.21 million). Time until all of the city is there, two runs each on this machine: 182.0 s before (182.0 and 170.1), 180.9 s after (180.9 and 174.7). All of it with software rendering, so no word about frame rates on a graphics card.

**Review:** two rounds by an agent that read and measured the code found 16 and then 8 faults (roofs cutting through gables, windows cut by eaves, open undersides of roofs, a cellar wall hanging above a dip, a collider nobody could see, the lane through the row). All are repaired.

@TESTS@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV98GW2hD5ZqqkovrQT
````

## `claude/t23-lorensberg-lennart`
Title: Lorensbergs villastad: fourteen more villas (T23)

````markdown
The second half of Lorensbergs villastad, the hill of brick villas behind Götaplatsen: fourteen houses that were plain boxes in white, yellow and pink are built by hand from the photographs of the city's detailed plan. With #@FIRST@ the hill is complete but for three houses of 1941 to 1955.

**What is new**
- **On the western side**, by Viktor Rydbergsgatan and Ekmansgatan: no. 18 with its high gable and long dormer; no. 16 behind a court between two low wings; no. 14 with a broad gable, eyebrow dormers and the glazed hall of 1956; no. 12 of yellow brick behind a pale wall; no. 10 with seven windows, a stone portal and round dormers of copper; no. 8 with its balconies and office wing; **Ekmansgatan 3** with a turret, a terrace and a great arch.
- **At the top:** Bengt Lidnersgatan 5, white below and dark boards above; the plastered **Ekmansgatan 7** with its four columns; Viktor Rydbergsgatan 20.
- **In the south:** Lennart Torstenssonsgatan 1 (a swept gable over a porch of white columns), 2, 4 and 6.
- The looks that `districts/ekmansgatan.js` gave three of them are no longer needed; the file is gone.
- `docs/reference/lorensbergs-villastad.md` says for every house what a source shows and what is guessed; fourteen lines for T120.

**Guesses:** most backs and sides, some doors, the slope of the roofs, the shade of the bricks (the plan's photographs are black and white; the yellow of no. 12 and the red plaster of Ekmansgatan 7 have a source).

**Before | After** Lennart Torstenssonsgatan 1, Standard, 14:00
![Before and after: Lennart Torstenssonsgatan 1, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r126/20261231103404-495.jpg#at=781,1475)

**Before | After** Viktor Rydbergsgatan 14, Standard, 14:00
![Before and after: Viktor Rydbergsgatan 14, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r126/20261231103406-561.jpg#at=649,1339)

**Before | After** The western side of Lorensbergs villastad, Standard, 14:00
![Before and after: The western side of Lorensbergs villastad, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/r126/20261231103409-627.jpg#at=663,1300)

**What I saw:** 29 places before and after from the same cameras, from the streets, the yards and the air, one at night. Every house now has the outline, the roof and the windows of its photograph, and from the air the hill reads as one district of brick and tile instead of a mix of boxes. Trees and paths stay where they were, but for those that would stand in a new wall. One fault found and repaired: a slit round three flat roofs. Left as they are: a garden tree close to the southern annex of Lennart Torstenssonsgatan 1, whose crown touches it, and the back of Viktor Rydbergsgatan 12, which trees hide in part.

**Riding:** twelve rides towards each of the fourteen houses from all sides, 168 in all: none got stuck and none got inside a wall.

**Cost:** one merged model per house, 2,700 to 6,500 triangles each. In eight of the views 570 to 938 draw calls, 6 to 26 more than before, and between 40,000 fewer and 94,000 more triangles of 3.2 to 5.6 million. Time until the city is ready, twice each: 174.0 s before (168.8 and 174.0), 173.9 s after (171.8 and 173.9). All of it with software rendering, so no word about frame rates on a graphics card.

**Review:** An independent read-only review of the code and geometry found eleven faults worth repairing, all repaired: a terrace with an open side, a gate that could not be ridden through, a link standing in its neighbour, cellar windows inside garages, two bay roofs through a window or the eaves, an office wing 0.9 m beyond its outline and over a footway, a door that was never drawn, dormer windows half under the tiles, and an eave and a porch lid open at the ends. Helpers four files had each for themselves are now in `lorensberg.js`. The changed corners were looked at again in renders without a browser.

@TESTS@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV98GW2hD5ZqqkovrQT
````

## Next
- The dormers of the corner house at Lilla Torget towards Västra Hamngatan (-245..-232, 200..256): brown-red now, green sheet in the photo.
- New rows with T23 in `docs/reference/worst-first.md`, and `docs/found/t23.md`.
