# Gothenburg 3D — rules for every agent

A browser game: fly over Gothenburg, click a street, land on a bike and ride anywhere.
three.js + Vite, no framework. Built by many parallel agents, each doing ONE tiny job from `TASKS.md`.

## Layout
- `pipeline/` — Python (pyarrow, shapely) that turns Overture Maps data into `public/data/*.json`.
  `extract_overture.py` (S3, anonymous) → `build_city.py`. Coordinates are decimetres, x=east, y=north
  around Gustaf Adolfs torg. Raw downloads go in `data-raw/` (git-ignored).
- `src/core/` — `context.js` (the `ctx` API every feature uses), `geo.js`, `spatial.js`. Shared: change only if your task says so.
- `src/features/*.js` — **one file per feature, auto-discovered** (`import.meta.glob`). A feature is
  `export default { name, order, async init(ctx) {} }`. Lower `order` runs first (environment 0,
  terrain should be 5, buildings 10, water 15, roads 20, furniture 40+). Use `ctx.onUpdate(fn)` for per-frame work.
- `src/core/loading.js` — knows what the city still waits for; `src/ui/loading-screen.js` stays up until nothing is left.
- `src/core/i18n.js` — the game speaks Swedish to who prefers it, else English. Every text a visitor can see or hear read out: `t('English text')`, and its Swedish in
  `public/language/sv.js`. `tests/language.mjs` finds what is missing. `?lang=sv` or `?lang=en` shows either. Street names, signs and shops are Swedish for everybody.
- `src/bike/bike.js` — player physics + chase camera. `src/main.js` — boot, fly-over intro, HUD. Shared.
- `tests/smoke.mjs` — boots the game headless, rides 4 s, saves screenshots, fails on any error.
- `tests/types.mjs` — finds misspelled names, names used before they exist or hidden by another, and calls with too many arguments, without a browser: the TypeScript compiler reads our
  plain JavaScript (`tsconfig.json`). Run `node tests/types.mjs` (about 10 s) after every change to code, before the slow tests.
  It reports only what is almost certainly wrong; if yours is right all the same, it says how to pass it. The game stays JavaScript: no types to write, no build step.

## The ctx API (see src/core/context.js)
`ctx.load(layer)`, `ctx.heightAt(x,z)` / `ctx.setHeightFn`, `ctx.addCollider(ring, kind)`, `ctx.addPassRule`,
`ctx.blockedAt(x,z)`, `ctx.addRoad`, `ctx.nearestRoad(x,z,r,filter)`, `ctx.player`, `ctx.mode`,
`ctx.timings`, `ctx.stats`, `ctx.mark(name)`. `ctx.quality` is `'standard'` or `'cinematic'` (`?quality=`, or the
switch in the weather panel, key T): read it once in `init`, it never changes while the city runs (`src/core/quality.js`). World units are metres; three.js z = -north.
**The city appears finished.** The loading screen waits for every download, `ctx.spare()` step and `ctx.later()` job, and `__game.ready` means that
all of it is there, or was given up, which the console then says. Whatever else your feature starts itself (a worker, a promise, a timer) must be waited for: `ctx.background(name, promise)`,
or `ctx.waitFor(name, () => stillBusy)`. Nothing may arrive or pop up once the screen has gone; `tests/loading.mjs` watches that. What is only
built near the rider is built before a landing or a jump on the map (for at most 4 s; `__game.land` in tests does not wait), and otherwise well ahead of the bike.
Test hooks: `window.__game` (`ready`, `errors`, `land(x,z)`, `player.autopilot = {throttle, steer, boost}`).
**The clock runs** (a whole day in 15 minutes, from 19:15). `?t=19.25` in the address or `ctx.sky.setTime(h)` makes it stand still:
use one of them for every picture, or before and after show different light. Whatever listens to `ctx.sky.onChange` is called in every frame.
URL params: `?ride&x=..&z=..` lands immediately; `?only=buildings,roads` loads only those features.

## Working rules
1. Do only your task. Put new code in the files your task names. If you must touch a shared file
   (`src/core/*`, `src/main.js`, `src/bike/bike.js`, `package.json`), keep the edit minimal and additive.
2. Every frame matters: prefer `InstancedMesh` / merged geometry, no per-object meshes for thousands of things.
   Don't regress `ctx.timings.ready` (load time, until all of the city is there) by more than ~10% without saying why in the PR.
3. **You run the tests, not GitHub** (owner, 24 December): it has 20 machines for all of us, and a PR waited 22 minutes for one. Before you open a PR, and before
   every later push to it, in this order:
   a. Finish the review below, and its repairs. Merge `origin/main` once, now, as the last thing before the tests. Commit.
   b. `node tests/run-all.mjs`: the tests on your last commit, about 45 minutes. If your branch changes only houses, yards and their data, it leaves out by itself those of the keys, the sound, the traffic, the page and
      loading, half of the time (30 December, `tests/lib/house-run.mjs`: the list, and why). One file elsewhere, and all run: so keep other changes in a pull request of their own. `main` always runs all. Run no other browser, pictures or build beside it: the memory runs out, and tests
      begin again. Meanwhile read, research, write code and run `node tests/types.mjs`. Until the PR is open, or updated with the tested commit, commit further work on another branch.
   c. Paste the line it prints at the end, `Tests: all <n> passed on <commit>, ...`, into the PR text, and **then** push that commit and open the PR.
   **Do what the run says under "Next".** `main` moves every few minutes: that is no reason to merge it again. Without a conflict push the commit that passed, however far behind it is (GitHub
   tests it merged into today's `main`). With one, merge and commit nothing else: after a conflict in lists, houses, data or documents the next run is a short one of a few minutes, if all tests passed here in the
   last 3 hours. After one in `docs/` and `*.md` at the top only, it takes seconds: run it all the same, for its line. An open PR gets `main` only when GitHub shows a conflict or a failed test that `main` has repaired. (24 December: 205 merges of `main` in 68 PRs, half of them without a conflict.)
   GitHub compares the commit in that line with the head of your branch when you open the PR or push. The same: it only builds and runs smoke and types. No line, or one for an
   older commit: it runs all tests, as before. Never write or change the line by hand. Only `docs/` or `*.md` at the top changed: no tests and no line.
   A few failed tests run once more, alone, at the end of the same run; the line still says passed if they pass then, and names them. Go on and push: that costs you no other run. Not tests your branch changes.
   **A test must not depend on how fast the machine is** (owner, 25 December: GitHub's are shared, the same test takes up to 3.5 times as long from one run to the next). Step the game with a clock of your own, or wait for
   the thing itself with a generous limit, never for a number of seconds; compare with the usual frame, not with milliseconds. Nothing extra to run for a PR:
   every night the tests that open the game themselves (not those on the shared city, which step it) run in a browser that is slow on purpose (`slow-tests.yml`; `node tests/run-all.mjs --slow --only=<name>` if you want to look yourself). What fails there, or passes only the
   second time on `main`, is in the issue "Tests that depend on luck or on a fast machine", T22's.
   A test fails: repair it first. It fails on `main` too: keep your branch without a PR until the repair is on `main` (T22 makes it, see below), then begin again at a.
   On `main` GitHub runs all tests, and publishes the game only when they pass. Look there once, at the start of your next round: a test your own merged PR broke is yours to
   repair, before anything else.
   Look at the screenshots
   in `test-results/` yourself and include a description of what you saw in the PR body.
   For anything visible, add one to three before/after pairs of your main change: take the "before" with the same camera before you start, then run
   `node scripts/pr-photos.mjs before.png after.png "Avenyn, Cinematic, 19:15" --at=545,800` and paste what it prints into the PR body, unchanged.
   `--at` is x,z of the place in the picture: a pin on the city, seen from above, shows visitors your change there. Leave it out only if the change has no place of its own. It stores
   them on the branch `pr-photos`, never in the game's own history. Use pictures you have already taken and looked at; don't open the
   pair again. Only pictures of the game, no reference photos. If it can't store them, open the PR without.
   **Review your own change first, every time** (owner, 24 December: mandatory for every session, and for every agent a session starts). Use the skill
   `review-own-change` before you open a PR, and again on what you changed because of a review: run `/review-pr` over your diff against `origin/main`,
   take the simplifications, skip the nits, check every other finding by running it on `main` and on your branch, fix what is true, and repeat until
   a round brings nothing that holds. An agent that cannot start agents of its own leaves its diff to the session that started it, which does this.
   All of it is in `.claude/`: the skill, the six reviewers (`agents/`) and the command. The skill's "Tests" and `open-pr` mean rules 3 and 4 here.
   Is a reviewer missing from your list of agents (a session older than these files)? Start a general agent with "Follow .claude/agents/<name>.md" and the diff.
   Say in the PR in one or two lines what the review found and what you did about it.
4. Branch from latest `main`. Open a PR into `main`, then merge it yourself (squash) once build + smoke pass
   and CI (if present) is green. If `main` moved and conflicts, merge `origin/main` into your branch, re-test, retry.
   Never force-push `main`, never rewrite others' history.
5. Data: only open data with a compatible licence; add every new source to the credits: one `<li>…</li>` in `credits/t##.html`, a file with
   your number (the build puts them into the page; don't add to the list in `public/credits.html`, where every two PRs met).
   Only the block of photographed materials stays there: `scripts/fetch-materials.mjs` writes it.
   What we make is open too, each part under its own licence: code GPL-3.0, data ODbL, our texts, pictures and models CC BY 4.0 (`LICENSING.md`; owner, 27 December). A source must allow that.
   No real brands/logos (no Västtrafik, Styr & Ställ, Liseberg logos). Shop names are invented.
6. Network: open since 23 December, 06:20 UTC. If a site answers 429 (too many requests), wait as long as it asks and try
   once more, then use another source: all sessions share the same few addresses. Never work around a refusal.
7. Work silently: do not message other sessions. Your PR is your report.

## Standing instructions from the owner
These replace messages to each session. Merging `main` at the start of a round brings the latest version: re-read this section then.
- **The weekly limit is 98%, for both teams** since 24 December, 16:30 UTC (it was 95%). Each team has the limit of its own Claude account. The owner set it; it replaces any other number you were given.
  **Until the next weekly reset it is 95%, for both teams** (owner, 26 December): Team A's is on 29 December, 12:00 UTC, Team B's is that of its own account. Until then run `node scripts/usage-gate.mjs 0.95`,
  and at 95% push your work and pause. After the reset it is 98% again.
  Above 90%, start only what you can finish in half an hour and push your branch after every step (not to a pull request that waits for its tests): at 100% a session stops in the middle of what it does.
- **The map grows no further** (owner, 29 December: "Let's not grow Gothenburg out any longer and focus on refining what we got"). For both teams: no ground, houses, streets, water or data beyond the edge
  the city has on that day, and no new districts. Refine what is there: what is wrong against a real photo first, and the places people know and visit before the outskirts. Where the ground ends under a house or right behind it,
  repair that spot and move the edge no more than it needs. Lines in `docs/` that ask for more land are off. Work of this kind that is on a branch without a pull request stays there.
- **Wear is the exception** (owner, 30 December: "Too many houses have things running off windows or the roads are bad - the city looks better than this, let's make it nicer by removing some of these things and keeping
  maybe 10%"). For both teams. About one house in ten and a tenth of the length of the streets may look worn: runs under windows and gutters, plaster or paint come off, soot, damp, spray; cracks, patches, oil, dirt in the gutter.
  Chosen once per house or stretch of street, not per effect; works and back walls first, hardly ever in the streets people know. The rest is well kept, but not flat: the grain of the photographed materials and soft shadows stay.
  T07 (walls) and T16 (streets) build the choice into the shared code; everybody else uses it once it is on `main`, and until then adds no wear. Don't bring dirt or damage back from a reference photo, in a model of your own either, unless the place is known for it.
- **Little on the screen at a time** (owner, 30 December). While riding, the clues are on by default; the news of the day's improvements is off until the visitor switches it on in the menu (T104 builds that).
  No text, button or card covers another: whoever adds one measures that at 360x640 and 412x780.
- **Work autonomously.** Don't ask the owner questions or wait for answers; make the sensible choice and note it in the PR.
- **Merge your own PRs** as soon as build, smoke and CI pass. If auto-merge is available
  (`gh api repos/vadi2/gothenburg-3d --jq .allow_auto_merge` says `true`), switch it on when you open the PR:
  `gh api -X PUT repos/vadi2/gothenburg-3d/pulls/<number>/ccr/auto_merge -f merge_method=squash`.
- **Don't wait for CI** by polling or sleeping: every look re-reads your whole context. Start the next piece of work, or end your turn.
  Before you end a turn or start a full test run, push your work to a branch without an open PR (yours is open: `git push origin HEAD:refs/heads/claude/t##-<place>-next`): when all our
  machines are taken (about 30 at once), no timer or event can wake you, and what you did not push may be lost.
- **One open PR each** (since 24 December; it was two): GitHub tests 20 things at a time for all of us. While yours waits, keep the
  next rounds on a branch without a PR, and open that as one PR when the first is in. Don't push small touches to a waiting PR: it goes to the back of the queue. Base PRs on `main`.
- **A permission check refused something?** Don't work around it. Add "Ready to merge: tests pass" to the PR if that is what
  is left, and carry on with other work.
- **Lowering a limit in a city-wide test** (`city-sense`, `queues`): leave room for what is in checks at the same time, about 10 above the count
  you measured, or 20% if that is more. Limits of 0 stay 0. A limit right at the count turned `main` red three times in one night: two PRs, each
  fine by itself, met. Raising a limit that exists is still not a fix.
- **A test that also fails on `main` is T22's to fix**, unless your own merged PR broke it. Look whether a repair is open, don't write a second one, and wait for it as rule 3 says.
  Whoever repairs it pushes the branch before testing. The same test red in two finished runs of `main` in a row, and 30 minutes after the second no branch or PR with a repair: T22 opens a PR that
  reverts the PR that broke it, also one of Team B (the only exception to "Two teams"), but only if it is certain which one it was: a run of `main` covers several merges. It says so in that PR. A revert
  does not count as T22's one PR and needs no full local run: the failing test, smoke and types; without the line GitHub runs all tests. The author brings the work back on a fresh branch:
  revert the revert, then the repair. (25 December: `main` was red for 18 of 26 hours of tests, and nothing goes live while it is.)
- **Finished areas:** T04 (rider, bike, bike-share), T05 (load time), T11 (wires), T12 (boats), T19 (map & HUD), T20 (audio) and T21 (touch,
  camera) land their open PRs and start no new rounds, whatever the usage gate says. T04 still fixes faults in its area. A fault that belongs
  to one of the others goes to whoever finds it. Still keep an eye on load time in your own work (rule 2).
- **Inspectors from the street** (owner, 25 December). Team A's ground, every street at eye height: T03 south of the river, T35 Hisingen and the east (T41's part). They work like T71 does
  for Team B: each fault seen twice, then a line in `docs/found/t##.md` of the session whose ground or subject it is. Small, certain faults of placement they repair themselves.
- **The past of the houses** (owner, 25 December: "click on a building to learn its past. agents are discovering a lot of info as they go along"). T120 builds it: `src/ui/histories.js`, with the stories
  in `public/data/histories.json`. Only T120 writes in that file. **Whoever learns something about a house, in either team, writes one line into `docs/found/t120.md`**, in the next pull request: name, a point (x, z) inside
  the house, when and for whom it was built, by which architect, what happened to it, and the address of the page that says so, looked up, not from memory. T120 checks it at the source, writes the text and deletes the line.
  T120 also goes through what `docs/reference/` and the heads of our own files know already, then through the city museum's conservation programme.
- **Cars, buses and lorries** are all T14's. T28 now makes **what stands between the houses in the suburbs and housing estates**: hedges, beds,
  yards, globe lamps, sheds, playgrounds. Not in Chalmers, Guldheden and Högsbo (T35); single trees stay with T02, streets with T16.
- **What to do next:** the highest row in `docs/reference/worst-first.md` that is your area and that nobody has an open PR on. While your
  PR is in its checks, start that row instead of waiting for the timer.
- **Claim a row before you build it** (the heat plant and Stenpiren's paving were each built twice on 23 December, half an hour apart). Take only
  rows with your number in the Area column; if there are several, the first does the whole row unless the row says who does what. Then look:
  `git ls-remote origin | grep -i <place>`. Nothing there: push your new branch at once, before any code, with the place in its name
  (`git push origin HEAD:refs/heads/claude/t16-stenpiren`). A branch there without a PR, and with no commit for three hours, is free again.
- **Who builds which house** (one house was built twice on 23 December). T23: old houses and named buildings. T09: monuments, squares,
  fountains, theatres, museums. T08: the river, cranes and the harbour's landmarks. T35: Chalmers, Guldheden and Högsbo. T36: Nordstan,
  the blocks by Hisingsbron and Kvillebäcken. Districts since 24 December, for every ordinary house in them (x, z in metres, roughly):
  T39 Majorna, Masthugget, Kungsladugård (x below -900, z 900 to 3400). T40 Inom Vallgraven, Vasastaden, Heden, Avenyn (x -600 to 1400, z -100 to
  1600). T41 Gårda, Olskroken, Lunden, Bagaregården, Gamlestaden (x above 1400, z below 900). T42 Johanneberg, Krokslätt, Örgryte (x above 500,
  z above 900, not T40's). T43 Lindholmen, Lundby, Brämaregården, Backaplan, Ringön (north of the river, x above -2600). T47 Haga, Linnéstaden, Olivedal,
  Annedal. T48 Eriksberg, Sannegården and Hisingen west of x -2600. Rows of T07 in `worst-first.md` that lie in a district go to that
  session. T07: every house outside the districts, and all shared wall and roof code.
  Across the whole city: T44 heights, storeys and roof shapes from open data. T45 the layout of streets (width, lanes, who may use them).
  T49 all cycle paths (place, width, surface, lines, signs, crossings).
  **The look of the whole picture** (owner, 24 December, afternoon). T35: the sun's shadows as seen from the air. T36: trees from 50 m to the horizon and from the air
  (T02 keeps them up close). T42: the ground between the houses in the inner city, courtyards first (T28 keeps the suburbs). Haze, sky and light stay with T18.
  Faults in Nordstan, by Hisingsbron and in Kvillebäcken still go to T36; the districts T35 and T42 had are Team B's ("Two teams").
  T46 parks, cemeteries and woods: what is where in them; T02 keeps how trees look. Before you build one, search `src/` and the
  open PRs for its name and its place.
- **Two teams** (owner, 24 December, evening). Two coordinators, each in a Claude account of its own, work in this repository. They cannot message each other: only GitHub issues connect them.
  Where this differs from the lists above, this counts.
  **Team A** has T01 to T50, and T101 and up. **Team B** has T51 to T99. The number in the branch name says whose a branch or pull request is. Only that team switches its auto-merge,
  updates it from `main`, closes it or solves its conflicts. A branch of the other team is never free, however old it is.
  **Team B's part:** Johanneberg, Landala, Guldheden, Änggården, Krokslätt, Skår, Kallebäck, Överås, Kärralund, Kålltorp, Torpa, Björkekärr, Högsbotorp, Högsbohöjd, Grimmered, Brunnsbo, Slätta Damm, Härlanda, much of what lies in no
  outline in the south and east, and most of what lies beyond the old edge of the map (x -3973 to 3759, z -2538 to 4141). The exact lines, and which session has what: "Who has which ground" in `docs/team-b.md`. **Team A looks there before it touches a house or a yard.**
  How they work, and what is about to land where: `docs/team-b.md`, for every session of Team B, which reads "How to work" there again at the start of every round. T58 compares it all with photos and keeps Team B's list, `docs/reference/worst-first-team-b.md`. T71 looks at the same from the street: doors, ground floors, gaps, things that float or stand in each other. It writes what it finds into `docs/found/t##.md`, under the number of the session whose ground it is.
  There Team B has every house (place, height, storeys, roof, material, colour, doors, ground floor), the named buildings, and the yards: what stands between the houses and what the ground there is made of.
  Team A starts nothing new on houses or yards there. It lands what it had open or pushed by 24 December, 16:00 UTC: #920, #998, #1014, #1052, #1085, #1094, and the branches `t42-orgryte`,
  `t42-kalleback`, `t42-inner-yards`, `t44-floors`. Since #1126 came in (24 December, 18:32 UTC), every height and number of storeys there is Team B's too.
  **Team A keeps, in the whole city:** every other house, streets and lanes (T45, T16), cycle paths (T49), the height of the ground and rock (T01), trees, parks and woods (T02, T36, T46), trams, bridges, water, sky, people,
  traffic, how shops look, the tests (T22), and shared code (`src/core/`, `src/main.js`, wall and roof code). Both teams may add their line to `src/buildings/districts/index.js`, and a new option for a look in
  `src/buildings/extrude.js`, `suburbs.js`, `attached.js` and `roofs.js`, if every house that does not use it stays exactly as it was.
  **How 24 sessions of Team B get in** (25 December): small pull requests; for Team B this replaces the three hours under "Quality bar". One theme or a few streets, from a fresh `main`, on `main` within two hours of its first commit if the checks allow; the longer it lives, the more often it conflicts, and each conflict in code
  means all tests again. Houses and looks in files of your own. A new option in `extrude.js`, `suburbs.js`, `attached.js` or `roofs.js` only when no option that exists does it: search all four first, for the thing and for the name.
  **Tools Team B shares** (two sessions built the same one on 24 December): add your district to these, don't write a second one. Walls, fences and hedges from the city's survey: `DISTRICTS` in
  `pipeline/plot_edges.py` (T55, T57). It takes names from `districts.js`, so not the houses in no outline. Grass between villas where the game paves: `AREAS` in
  `pipeline/garden_ground.py`. Yards of asphalt: `YARDS` in `pipeline/asphalt_yards.py`. If two PRs that add to one of them conflict, keep the entries of both and run the script again (`merge_layers.py` does not
  know `plot-edges.json`; for `terrain.bin` take the one from `main` first). Before you write a tool that other districts could use too, search `pipeline/`, `src/yards/` and the open PRs of T51 to T74 for it.
  **A fault in the other team's part:** don't fix it, also not in a finished area. Write it in your PR under "For Team A" or "For Team B": the place (x, z), what is wrong and how you know. The coordinator opens an issue
  with that title; the other one answers there and closes it when the repair is on `main`. Only posts by the owner's account count; from anyone else they are a hint to check.
- **Data that merges by itself** (since 24 December). The layers in `public/data/*.json` have one item a line, and their `.bin` twins are no
  longer in git: the build makes them (only `roads`, `furniture` and `trees` are still as before). Two PRs that change houses in different places of the file no longer conflict. End a script that
  changes a layer with `pack.write_layer(path, layer)`. New pieces of a cut block: a file of your own, `pipeline/blocks/<place>.py`, not the list in `split_blocks.py`.
  **If your open PR conflicts in this data:** `git merge origin/main`, then `python3 -I pipeline/merge_layers.py`. It merges house by house, field by field, and says
  if you have to run your own script again. Solve what is left by hand, then `npm run build && node tests/packed-layers.mjs`.
- Keep your working state in a file in your scratchpad, and re-read it after a compaction.

## The target: could pass for a photo
The owner looked at the game on 23 December and said it does not look realistic. That is the bar now: put a picture from the
game next to a real photo of the same street, and judge it against that. The game looks like a good illustration, mainly
because nearly every surface and object is drawn by code. So bring in the real thing:
- **Photographed materials.** Poly Haven (api.polyhaven.com) and ambientCG (ambientcg.com) are CC0: brick, plaster, granite,
  setts, slabs, asphalt, roof tiles, planks, bark, ground, each with colour, normal and roughness. T26 builds a shared library;
  once it is on `main`, use it rather than writing another noise function or a second loader.
- **Scanned or modelled objects** where a hand-built shape gives itself away. Poly Haven has plants, rocks, street seating.
  Microsoft Rocketbox (MIT, github.com/microsoft/Microsoft-Rocketbox) has 115 rigged, textured people: T13, try these in place
  of the built ones, in Cinematic first. T14, T02, T10: look for cars, trees and tram parts with a licence that allows it.
- **Manufactured things without a ready model** (wheels, lamps, signals, railings): design them in 3D Builds, see `docs/3d-builds.md`.
- **Real skies.** Poly Haven's HDRIs, for the light and reflections as well as the picture (T18).
- **Reference photos.** Before a round, look at real photos of the place or thing (web search, Wikimedia Commons) and copy its
  real proportions, colours and materials (dirt and damage only as "Wear is the exception" allows). A photo used only as reference never goes into the repository.
  Start with `docs/reference/README.md`: facts already read off real photos, and `worst-first.md`, the largest differences per area.
- **Licences.** What ships must be CC0, MIT, CC BY or similar, checked on the asset's own page, with a line in
  the credits (rule 5). No non-commercial, "editorial" or unclear licences, nothing taken from Google Maps, Street View or
  other people's games, and no recognisable real person or brand.

What still gives the picture away, from Avenyn and Haga at 19:15 in both levels: walls with one even tone and razor-sharp
edges (T07), people like plastic figures with identical poses, also behind shop windows (T13, T15), cars with flat paint and
boxy bodies (T14), flat dark asphalt (T16), tree crowns of one solid mass (T02), a sky and light without glare, haze or
bounce from sunlit walls (T18).

**Two quality levels.** *Standard* must stay smooth on a normal laptop and keeps the load time and frame budgets below.
*Cinematic* may need a strong graphics card and larger downloads, and may later ship as a downloadable app. T06 owns the
switch: `ctx.quality`, set in the game or with `?quality=cinematic`. It is on `main`: use it.
Expensive work goes behind the switch; it never slows Standard down. Compare both levels from the same camera in the PR.
**Sizes.** Standard may fetch at most 8 MB of photo textures in all, behind the loading screen, and stay within its frame
budget. Cinematic fetches what is near the rider, through `ctx.later`: round the start behind the loading screen, further places well ahead of the bike; keep `public/cinematic/` under 200 MB in all. Textures as
WebP at 1k (2k only for what fills the screen), models compressed with meshopt.
**Keep it portable:** build models as plain geometry with named materials, so they can be exported to glTF for another engine.

## Quality bar: "Done when" is the floor, not the target
The owner wants a relentless pursuit of quality. After your job first works, keep going in rounds:
1. **Look.** Take your own screenshots: street level while riding, close up, from above, from at least 3 places in the
   city and at least 2 directions each. The smoke screenshots alone are not enough: they show one street.
2. **Criticise.** Write down the three weakest things a picky Gothenburger or game artist would point at.
3. **Fix, measure, repeat.** Small rounds may share one PR and one test run, for about three hours of work at most (Team B: two, see "Two teams"): a full run takes half an hour.
   A PR that conflicts in code a second time is split: what is finished and stands alone goes in first, the rest when that is in. Compare before/after from the same camera.
Before every round, run `node scripts/usage-gate.mjs` (with `0.95` until the reset, see "The weekly limit"). GO means do another round. STOP means finish and merge what is
in progress if it is ready, otherwise leave it as an open PR with a note, and end. Never raise the limit.
When your area has no real flaw left, look at it in other ways, not further out (the map grows no further): other viewports, other times of day, cheaper
code, better tests, or how your feature works together with the others. Do not make changes just to have a PR.
At the start of each round merge the latest `main`: the city around your feature keeps changing.
Then look at "Found by inspection": the lines under your number at the end of `TASKS.md`, and the file with your number in `docs/found/` if there is one. Fix
those first, and delete each line in the PR that fixes it. Found something for another agent of your team? A new line in `docs/found/t##.md`, with their number, not in `TASKS.md`.
Quality includes speed: an improvement that costs noticeable load time or FPS is not finished until it is cheap (Standard level).
Never claim something you did not check, and never loosen a test to make it pass.
