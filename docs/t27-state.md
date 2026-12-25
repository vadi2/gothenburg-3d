# T27 (C++ film renderer): state on 25 December 2026, 16:45 UTC
Kept on branch `t27-state` only; not meant for `main`. The session is being closed after the PR of `t27-leaves`; this is what the next one needs.

## Where things stand
- **Film:** out since 25 December, 15:00 UTC: `gothenburg-short-film.mp4` in the release `renderer-latest`, 71.25 s, cut run 51802878636. Looked at from start to end, two pictures a second, and sent to the owner.
- **#1628, merged:** live film page without lights through passers-by, `--guests`, `cut.json` of this film. The Renderer workflow on `main` (run 51814066655) publishes the page with it; check that it ended well.
- **`t27-leaves`, the last PR (#1657, auto-merge on, all 96 tests passed at the second full run):** skimmia in the cafés' plant boxes (`renderer/tools/plants.h`). The film still shows the old plants.

## How to render the film again
1. `renderer/shots/film/settings.json`: which shots, parts and pictures. Push to a branch `film/<name>` (workflow "Film"): one run at a time, three computers in all, some 4 to 6 hours for a few shots.
   The run on Avenyn for tram, fog and headlights with 8 rays a pixel took from the evening of the 24th until 04:27 UTC.
2. Look at the frames, also at the joins between the parts. Lights on people, umbrellas or the car would be a fault.
3. `renderer/shots/film/cut.json`: for each shot the run, parts, first and last picture. Push to `cut/<name>` (workflow "Film cut"): 6 to 15 minutes, and it **replaces the film in the release at once**.
4. Flicker: `python docs/t27-tools/flow.py out.png <frames in a row>` (needs numpy and opencv); p99 in this film: from above 5.4, tram 10.9, headlights 6.0, fog 6.2.
- **The frames expire about 5 January:** every shot is in run 51675949379, the café in 51695647249. After that a new cut needs everything rendered again; the film itself stays in the release.
- A café with the new plants: only shot `35-cafe` has to be rendered. The city changes daily, so look at the guests first; `--guests 0` to `4` seats them differently.

## Local tests without a graphics card
`gbg-compile` with the options of `renderer/tools/film-scenes.sh`, then `gbg-render --flight <file> --size 720x302 --spp 12` (25 s a picture). `docs/t27-tools/plants-camera.txt` is the close view of the plant boxes.
Live picture: `--live 30 --every 9 --step 0` or `.02`, then `flow.py`.

## Files on the owner's computer
Nothing is recorded here: this session never worked on it. All that is needed is in git, in the release, and in the two runs above.

## Next, by weight
1. Live page: a tram's window hides the tree lights behind it, because a glass pixel keeps the pane's distance (`M_GLASS` in `pathtrace.wgsl`); the film looks through. One or two single lights still show at the edge of a passing umbrella.
2. A twig in front of a person in front of a light: the light fades over some five pictures instead of going at once (film and live).
3. Headlights shot: faint bluish patches of haze drift lower left as the car comes close. Old, cause not looked into.
4. Plant boxes have no earth and are closed with a board.
5. `renderer/tools/compile.cpp`, `bothSides`: `at4` is not zeroed (`V3 at4[4] = {}`); harmless, read once times 0.
6. The scene for the café has 3.71 of at most 3.72 million triangles; when the city grows, `gbg-compile` takes away detail by itself.

## Older notes
What the user asked for: Avenyn flickered and was blurry, on the film page and in the video. On 24 December the user got a new film (70.5 s) with new 2-avenue and 3-headlights; tram, fog and café were still the old ones, because the new ones had lights shining through people. They asked to render those again the same night.

### 25 December, 15:15 UTC: the film is out
Cut run 51802878636, 71.25 s, in the release `renderer-latest`; watched from start to end and sent to the owner. What "Next" says about the film below is done.
Left: the PR of `t27-cafe` (live lights, `--guests`, cut.json, notes). Reviewed, nothing open. It waits for main's `city-sense` (play in play, T22: branch `claude/t22-playground-once`).
Then: merge origin/main once, `node tests/run-all.mjs`, paste its line, PR, auto-merge, subscribe. Before/after: live umbrella pair, `--at=640,953`; not the old café (real brand).
After that: next renderer round, the plant boxes' leaves (too shiny, angular), see `renderer/NOTES.md`.

### Done
- #910, #939 merged. Film page has the new version (package of 24 December, 19:20 UTC).
- Repair of the lights' memory: branch `t27-avenyn-cut` (code, note, and cut.json of the film the user has). Checked on frames of tram, headlights and fog. Pull request: see GitHub, branch `t27-avenyn-cut`.

### Running on GitHub without this session
- Film run **51675949379**, branch `film/avenyn-passers` (the city as in run 51543410571, plus the repair): 21-tram, 99-fog, 3-headlights (22 to 119), parts a b c, 8 rays a pixel. Expected to end about 01:30 to 04:30 UTC on 25 December.
- The same run copies the frames of all other shots of the film under their old names ("Keep ..." jobs), because the originals expire from 28 December, 19:02 UTC. All are kept for 12 days, until 5 January.

### Next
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
