**The crane firm's yard and the rows of blue containers north of Backaplan, and the tram depot's yard on Ringön, as in the aerial photo.** These are the last three lines of T36 in `docs/reference/from-above/middle.md`; its heading goes with them. The waste ground round about came in the pull request before this one.

- **Crane yard (-765,-2440):** grey asphalt with mast sections in light green lattice, jibs on wheels, trailers with counterweights, two mobile cranes (one with its boom 31 m up), small lifting machines, sheds and lorries. A loop road that the photo does not have is gone.
- **Containers (-955,-2321):** 58 in four rows, in faded blue. The house the map had there is gone.
- **Tram depot (-250,-1705):** asphalt between the rails and the red-brown strip along the north side.

Read off the city's aerial photo of 2025 (CC0): `docs/reference/crane-yard.md`.

**Shared:** three blues are added to `PAINTS`. The crane yard's lists reach the shared ones through `src/yards/steel-yards.js`, so that this adds no names to the long lines where every session meets.

**Guesses:** heights are from shadows; the sides of everything are not seen from the ground. **Not as in the photo:** the painted bays in the depot are not there.

**Before | After** The crane yard north of Backaplan, Standard, 14:00
![Before and after: The crane yard north of Backaplan, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t36-lifting-machines/20261231061923-13801.jpg#at=-700,-2360)
**Before | After** The rows of containers, Standard, 14:00
![Before and after: The rows of containers, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t36-lifting-machines/20261231061926-13867.jpg#at=-925,-2275)

**Seen in the pictures.** Standard at 14:00: all three places from above, the crane yard and the containers from the ground. Cinematic: the crane yard from the ground at 14:00 and from above at 19:15. Places and colours match the photo but for what is named above.

**Cost,** software rendering, one run each, so rough. Before and after, ms a frame: the crane yard from above 649 and 727, in it 574 and 653, the containers 483 and 641, the tram depot 864 and 934. The models are one mesh of 40,000 triangles, drawn to 800 m. No new downloads. `timings.ready` 232 s before, 235 and 251 s after.

**Own review** found, all fixed: container rows, a mast section and a box in each other, rows touching the hall behind them, and containers and ground in the wrong colours. `tests/crane-yard.mjs` is new: 148 things, none in another, in a house or in a street. It shares its helpers with `tests/goods-yard.mjs` (`tests/lib/things.mjs`).

Tests: all PASTE THE LINE FROM run-all HERE

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV9Q13qYgG4Vx52RDJE
