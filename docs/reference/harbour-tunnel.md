# The harbour railway's tunnel under Eriksberg and Sannegården (T10)

Hamnbanan, two tracks: the western mouth at (-3771,749), the eastern one at (-2912,110). Row 306 of `worst-first.md`.

**Sources.** Göteborgs Stad, CC0: Höjdmodell 2022 (a height every 0.5 m), Ortofoto 2021 and 2025, Baskarta (the walls, through `plot_edges.py`). The scan is from the years in which the tunnel was built: it shows the pits, not what covers them now.

**Read off the scan** (m above the game's quay; the city's height minus 2.0)
- West: the bed of the tracks falls from 8.0 at x -3973 to 6.1 at the mouth. The ground beside the trough is at 10 to 12.
- East: the bottom of the pit is at 1.4 at the mouth, and the tracks come up to 3.9 at (-2831,43).

**Read off the photo of 2025**
- West: orange plates over the first 10 m, sand-coloured ones over the next 24 m, orange slopes on both sides, a slab of pale concrete between the stairs, pale broad tops on the walls, a grey fence behind each.
- East: one orange plate of about 10 x 12 m, an orange slope in the south, brown fences, and in the north a bank of sand-coloured gravel along the trough.

**A guess**
- How high the plates lie: 13.4 in the west and 8.6 in the east, which is the ground beside them. No photo from the street was found.
- What they are made of: here painted concrete.
- The slope in the tunnel itself, which nobody sees: 3 %.

**How it is built.** `pipeline/harbour_tunnel.py` gives the open tracks their heights (`fl`) and fills the ground; `src/core/trenches.js` digs by them; `src/features/tunnel-mouths.js` builds the troughs, and `src/features/harbour-tunnel.js` the plates, slopes and fences. Beyond x -3973, the old edge of the map, the ground itself has the trough. `tests/harbour-tunnel.mjs` checks the heights and the room for a train.

**Left:** the long ramp for walkers to the north-east of the western mouth, to about (-3678,727), and the stairs at (-3729,722).
