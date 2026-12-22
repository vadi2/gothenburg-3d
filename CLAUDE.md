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
- `src/bike/bike.js` — player physics + chase camera. `src/main.js` — boot, fly-over intro, HUD. Shared.
- `tests/smoke.mjs` — boots the game headless, rides 4 s, saves screenshots, fails on any error.

## The ctx API (see src/core/context.js)
`ctx.load(layer)`, `ctx.heightAt(x,z)` / `ctx.setHeightFn`, `ctx.addCollider(ring, kind)`, `ctx.addPassRule`,
`ctx.blockedAt(x,z)`, `ctx.addRoad`, `ctx.nearestRoad(x,z,r,filter)`, `ctx.player`, `ctx.mode`,
`ctx.timings`, `ctx.stats`, `ctx.mark(name)`. World units are metres; three.js z = -north.
Test hooks: `window.__game` (`ready`, `errors`, `land(x,z)`, `player.autopilot = {throttle, steer, boost}`).
URL params: `?ride&x=..&z=..` lands immediately; `?only=buildings,roads` loads only those features.

## Working rules
1. Do only your task. Put new code in the files your task names. If you must touch a shared file
   (`src/core/*`, `src/main.js`, `src/bike/bike.js`, `package.json`), keep the edit minimal and additive.
2. Every frame matters: prefer `InstancedMesh` / merged geometry, no per-object meshes for thousands of things.
   Don't regress `ctx.timings.ready` (load time) by more than ~10% without saying why in the PR.
3. Before opening a PR: `npm ci && npm run build && npm run smoke` must pass. Look at the screenshots
   in `test-results/` yourself and include a description of what you saw in the PR body.
4. Branch from latest `main`. Open a PR into `main`, then merge it yourself (squash) once build + smoke pass
   and CI (if present) is green. If `main` moved and conflicts, merge `origin/main` into your branch, re-test, retry.
   Never force-push `main`, never rewrite others' history.
5. Data: only open data with a compatible licence; add every new source to `public/credits.html`.
   No real brands/logos (no Västtrafik, Styr & Ställ, Liseberg logos). Shop names are invented.
6. Network: S3/`*.amazonaws.com`, GitHub and package registries are reachable. Most other hosts are not;
   don't burn time probing — work with what's reachable and note the gap in the PR.
7. Work silently: do not message other sessions. Your PR is your report.

## Standing instructions from the owner
These replace messages to each session. Merging `main` at the start of a round brings the latest version: re-read this section then.
- **Work autonomously.** Don't ask the owner questions or wait for answers; make the sensible choice and note it in the PR.
- **Merge your own PRs** as soon as build, smoke and CI pass. If auto-merge is available
  (`gh api repos/vadi2/gothenburg-3d --jq .allow_auto_merge` says `true`), switch it on when you open the PR:
  `gh api -X PUT repos/vadi2/gothenburg-3d/pulls/<number>/ccr/auto_merge -f merge_method=squash`.
- **Don't wait for CI** by polling or sleeping: every look re-reads your whole context. Start the next piece of work, or end your turn.
- **At most two open PRs each.** Land them before opening more, and base PRs on `main` rather than on each other.
- **A permission check refused something?** Don't work around it. Add "Ready to merge: tests pass" to the PR if that is what
  is left, and carry on with other work.
- **A test that also fails on `main` is T22's to fix.** Check open PRs, note it in yours, and don't write a second fix.
- **Finished areas:** T11 (wires), T12 (boats), T19 (map & HUD) and T20 (audio) land their open PRs and start no new rounds,
  whatever the usage gate says.
- Keep your working state in a file in your scratchpad, and re-read it after a compaction.

## Quality bar: "Done when" is the floor, not the target
The owner wants a relentless pursuit of quality. After your job first works, keep going in rounds:
1. **Look.** Take your own screenshots: street level while riding, close up, from above, from at least 3 places in the
   city and at least 2 directions each. The smoke screenshots alone are not enough: they show one street.
2. **Criticise.** Write down the three weakest things a picky Gothenburger or game artist would point at.
3. **Fix, measure, repeat.** Merge each round as its own small PR. Compare before/after from the same camera.
Before every round, run `node scripts/usage-gate.mjs`. GO means do another round. STOP means finish and merge what is
in progress if it is ready, otherwise leave it as an open PR with a note, and end. Never raise the limit.
When your area has no real flaw left, widen it: new places on the map, other viewports, other times of day, cheaper
code, better tests, or how your feature works together with the others. Do not make changes just to have a PR.
At the start of each round merge the latest `main`: the city around your feature keeps changing.
Quality includes speed: an improvement that costs noticeable load time or FPS is not finished until it is cheap.
Never claim something you did not check, and never loosen a test to make it pass.
