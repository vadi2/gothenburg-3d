# T13 People: paused on 31 December 2026, until after the reset

**Done:** round 63, people across the whole width of wide pavements and as many of them as the city counted. All of it is on `claude/t13-crowd-next`
(98fd634a3, `main` of 31 December, 10:20 UTC, merged; reviewed; the affected tests passed one by one). A full test run on that commit was going when the pause came.

**Next**
1. Is there a pull request from `claude/t13-crowd-next`, open or merged? Then nothing is left of this round.
2. None: take `claude/t13-crowd-next` (not this branch), merge `origin/main` once, `npm ci`, `node tests/run-all.mjs`, look at the smoke pictures,
   and open the pull request with the text below: put what the pictures show and the line of the run in place of the two marks. Then auto-merge.
3. Then the next round, the largest gap seen close up: hair is one smooth shape from about 13 m, with fringes cut straight. After it: the dark gap at the lap
   under the hoodie of woman_03 when she sits, the tear at her pocket, tops that stand off over the seat, edges at the neckline of woman_02 and woman_03 in level 2,
   the gap at the collar of man_03 when he turns his head, dots along the jaw at 13 m, clothes too much alike in colour.
4. Not checked yet: the frame rate on a real graphics card; the load time against `main`.

**Delete before a pull request:** this file. This branch is `claude/t13-crowd-next` plus only this file.

---
Text of the pull request, "People use the whole pavement, as many as the city counted":

T13. People on a wide pavement walked in one thin strip, and how many there were followed the number of shops. Now each group keeps to a place of its own across the pavement, and 22 streets of the centre have as many walkers as the city has counted.

**What changed**
- `src/features/people/flow.js` (new): passers an hour per street, read off the map on p. 25 of the city's "Stadslivet i centrala Göteborg", shared out over the paths the map has along each street; and where one can walk beside a path, for each 8 m of it: clear of walls, carriageways, cycle paths, trees, lamps and tables.
- `people.js`: groups choose their next path early, go over to a narrower stretch in time, and are back on the path itself before a crossing. Overtaking stays on the pavement. Who makes way for a visitor keeps their lane, and somebody overtaken no longer crosses to the visitor's other side at the last moment. The loading screen waits for the widths.

**Measured** (Standard, 17:00, walkers per 100 m of street, a mean over 24 s of the game; taken before the last small repairs, which do not change how many there are)

| Street | before | now |
|---|---|---|
| Avenyn | 67.8 | 90.7 |
| Korsgatan | 78.9 | 49.9 |
| Kungsgatan | 41.4 | 38.9 |
| Linnégatan | 27.1 | 32.7 |
| Vasagatan | 35.5 | 37.1 |
| Östra Hamngatan | 18.3 | 19.6 |

- On a cycle path or in a lane: Avenyn 31 to 33% of the walkers before, 23% now; Linnégatan 68% and 42%; Vasagatan 36% and 22%. In a wall: none.
- Measuring the widths costs 0.6 to 1 ms a frame for about a second after a new area comes near, and about 0.1 s of the loading.

**What it does not do**
- The counts are from 2012 and drawn as the thickness of a line, so each may be a quarter off.
- Östra Hamngatan stays far below its count (about 63 per 100 m): the map has few footpaths there. On Linnégatan and Södra Vägen the only path is the middle of a shared cycle path, so many still walk on it.
- Not checked on a real graphics card.

**Review**: four rounds. The first found leaps to the side where people turn round, posts no longer avoided in narrow stretches, and people beside a zebra crossing instead of on it; the second, two leftovers of these; the last two, small faults in the repair of what the tests had found (a crash where a group on a square turned back, and walkers who drifted back into the way of a visitor overtaking them). All repaired. The visitor now overtakes a lone walker with at least 0.67 m between them in 263 tries over all the footpaths of the test; before the repair the worst was 0.24 m.

**Tests**: `people-posts` now also checks that walkers use the width of wide pavements (47 to 65% of their steps there are more than 1 m beside the middle of the path) and that none goes through a wall.

**Before | After** Avenyn, Cinematic, 17:00
![Before and after: Avenyn, Cinematic, 17:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t13-crowd-next/20261231103141-29503.jpg#at=500,760)

**Before | After** Fredsgatan, Cinematic, 17:00
![Before and after: Fredsgatan, Cinematic, 17:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t13-crowd-next/20261231103143-29577.jpg#at=200,100)

@@SMOKE@@

@@TESTS@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV8npE5DpfLAYN3BZNN
