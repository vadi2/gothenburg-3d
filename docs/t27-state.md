# T27 (C++ film renderer): state on 24 December 2026, 22:10 UTC
Kept on branch `t27-state` only; not meant for `main`.

What the user asked for: Avenyn flickered and was blurry, on the film page and in the video. On 24 December the user got a new film (70.5 s) with new 2-avenue and 3-headlights; tram, fog and café were still the old ones, because the new ones had lights shining through people. They asked to render those again the same night.

## 25 December, 15:15 UTC: the film is out
Cut run 51802878636, 71.25 s, in the release `renderer-latest`; watched from start to end and sent to the owner. What "Next" says about the film below is done.
Left: the PR of `t27-cafe` (live lights, `--guests`, cut.json, notes). Reviewed, nothing open. It waits for main's `city-sense` (play in play, T22: branch `claude/t22-playground-once`).
Then: merge origin/main once, `node tests/run-all.mjs`, paste its line, PR, auto-merge, subscribe. Before/after: live umbrella pair, `--at=640,953`; not the old café (real brand).
After that: next renderer round, the plant boxes' leaves (too shiny, angular), see `renderer/NOTES.md`.

## Done
- #910, #939 merged. Film page has the new version (package of 24 December, 19:20 UTC).
- Repair of the lights' memory: branch `t27-avenyn-cut` (code, note, and cut.json of the film the user has). Checked on frames of tram, headlights and fog. Pull request: see GitHub, branch `t27-avenyn-cut`.

## Running on GitHub without this session
- Film run **51675949379**, branch `film/avenyn-passers` (the city as in run 51543410571, plus the repair): 21-tram, 99-fog, 3-headlights (22 to 119), parts a b c, 8 rays a pixel. Expected to end about 01:30 to 04:30 UTC on 25 December.
- The same run copies the frames of all other shots of the film under their old names ("Keep ..." jobs), because the originals expire from 28 December, 19:02 UTC. All are kept for 12 days, until 5 January.

## Next
1. All jobs of run 51675949379 green? Look at frames: tram 60, 90, 145; headlights 105 to 119; fog 10 to 40: no lights on people, umbrellas or the car. Does the headlights shot join at 54/55 and 87/88?
2. `renderer/shots/film/cut.json`: set `run` to 51675949379 for **every** shot. New: 21-tram a b c last 149; 99-fog a b c last 139; 3-headlights a b c first 22 last 119. The others keep their parts and first/last (2-avenue a b c).
3. Push to `cut/<name>`, look at the film (expected 72.1 minus .9 = about 71 s), measure flicker with `docs/t27-tools/flow.py`, send it to the user, PR for cut.json.
4. The café stays the old one: in the new version the back wall is smeared. Cause not known.
5. Open: `shaders/sparks.wgsl` of the live page has a similar memory. Does somebody passing a lit tree get lights on them there? `showing()` sees only distance; the actor is in `film[].direct.w`.

State 24 December, 23:40 UTC: the repair of the lights is on `main` (#1277), and the live page was published with it at 23:23. The film run needs until about 04:30 UTC on 25 December.

State 25 December, 00:50 UTC: weekly limit reset (0%). The café's smeared wall was the shop photo itself (a real brand painted out); today's city has another room there. The café is rendered
again from today's `main` with other guests (`--guests 2`, branch `t27-cafe`): run 51695647249 (branch `film/cafe`, parts a b c, last 89), which waits for 51675949379. In `cut.json` the café gets
that run, all other shots 51675949379.

State 25 December, 01:45 UTC: branch `t27-cafe` (live page: no lights through passers-by; `--guests`) is reviewed; its only failing test is `cyclists`, which fails by chance on `main` too. It goes into
one PR with the new `cut.json`: merge `main`, run all tests, then open it. The café was checked at full size (pictures 28 to 47 of a local run): lit bar, no smear, flicker 7.0 instead of 8.1. Expected: film run done about 04:30, café about 06:00.
