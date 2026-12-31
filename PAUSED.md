# T41 paused, 31 December 2026

This branch is `claude/t41-roofs-from-above` (commit a9c3561f1) plus this file. Go on in that branch, not here. No pull request is open.

**Before a pull request, delete:** this file (`PAUSED.md`), if this branch is used after all.

## Done
- Round 24: 55 places seen from the air between Gårda and Gamlestaden repaired; docs, pictures, load time and two rounds of review are finished.
- Commit 1db49af52 passed all 151 tests on 29 December. After that `main` conflicted in `old-villas.js`; the merge is a9c3561f1.
- On a9c3561f1 only the build, smoke, `packed-layers`, `grey-roofs` and `roof-colours` ran. The full run was cut off part of the way, with no failure up to there. **It has not passed.**

## Next
1. Read `CLAUDE.md` again (rules may have changed), run `node scripts/usage-gate.mjs`.
2. In `claude/t41-roofs-from-above`: merge `origin/main` once. On 31 December `main` was 420 commits ahead and conflicted in eight files: `docs/found/t43.md`, `docs/reference/from-above/middle.md`, `pipeline/ghosts.py`, `districts/index.js`, `extrude.js`, `roof-works.js`, `roofs.js`, `roof-cars.js`. Look first whether others repaired the same places since. In `src/buildings/districts/works.js` drop the `...Seen` looks: `asSeen` of #2438 does the same now. Keep `...Flat`. Change the line about it in `docs/reference/roofs-from-above.md`. Have that small change reviewed.
3. `node tests/run-all.mjs --jobs=2`, do what it says under "Next", put its line in the text below, push, open the pull request with auto-merge.

## After that, by place (x, z)
- Roofs still open in part: `docs/reference/roofs-from-above.md`.
- From Team B's comments on #1422: preschool yard 2790,255; terraces 3179,-541 and 3222,-566; Redbergslid 2822,-1145 (hipped, tiled, pale dormers); 3345,-2560 (orange tiles on its eastern side; look whose ground it is first).
- Örngatan's long piece 2197,-1024; houses south of Kärralundsgatan 3225,-411 and 3258,-415 (red dormers).
- Bagaregården: 2895,-1308; 2973,-1310; from 2675,-1510 on; slabs near 2930,-1800; the curved gable of Vättlefjäll; pilasters on Kungälvsgatan; the school's clock turret.
- Lunden: 2667,-671; 2464,-221; 2370,-238; 2438,-187; 2659,-446; 2709,-613; 2001,-63; 2011,-19; 2021,22; 2033,61; 2734,-69.
- Olskroken: 1827,-91; 1979,-1196; 1924,-437; 1897,-881; 2109,-921; Ånäsvägen 48 to 50 (red hatches, brackets).
- Stampen: 1708,-332; 1576,-660; 1743,-391. Gamlestaden: 2271,-2307; 2474,-2515; shop fronts at the square. Gårda: windows of the mill's tower.

## Text for the pull request
Title: Gårda to Gamlestaden: roofs, parking decks and halls as seen from the air (T41). `TESTS` is for the line the run prints. After step 2, correct the text where it no longer fits.

Seen from the air, 87 places between Gårda and Gamlestaden did not match the city's aerial photo of 2025. This repairs 55 of them. 27 of the rest are ground, yards and roads, which belong to other sessions; five are roofs that are still open in part.

**What changed**
- **Roofs:** north-lights, glass courts, solar panels, planted roofs and roof colours on 39 houses (`roofs-from-above.js`), among them SKF's halls, the offices at the river, Drivhuset, Gamlestaden's school and the low halls of the old mill.
- **Parking decks:** ten decks that were closed roofs now have bays, nine of them cars. The tram depot in Gårda has its 219 cars. `roof-cars.js` now takes the height of the roof as built, because on a slope the cars stood inside the house.
- **Heights and outlines:** six outlines cut into parts (`pipeline/blocks/garda_from_above.py`), such as the shed at Marieholm, 67 m long and not 150. Five houses that no longer stand are gone.
- **Halls in Gårda, Olskroken and Marieholm** that have a flat roof in the open data no longer get a ridge (`works.js`, only there). Their colours come from the photo since #2438.

**Guesses:** all heights of what stands on the roofs and of the lower halves. They are listed in `docs/reference/roofs-from-above.md`, with what is still missing.

**Before | After** The tram depot in Gårda, Standard, 14:00
![Before and after: The tram depot in Gårda, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t41-roofs-from-above/20261229192349-18024.jpg#at=1656,-98)
**Before | After** SKF's factory in Gamlestaden, Standard, 14:00
![Before and after: SKF's factory in Gamlestaden, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t41-roofs-from-above/20261229192352-18089.jpg#at=2989,-2425)
**Before | After** A block in Gårda from above, Standard, 14:00
![Before and after: A block in Gårda from above, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t41-roofs-from-above/20261229192355-18153.jpg#at=1459,217)

**What I looked at:** all 52 views from straight above beside the photo, eight oblique ones, and four in Cinematic, which show the same roofs. Smoke screenshots: Gustaf Adolfs torg from the air and from the bike, with its people, trees and copper roofs, as on `main`; none of the changed houses is in them.

**Load time**, two runs each: 22.7 and 22.6 s on `main`, 22.8 and 22.5 s here, without a graphics card. No difference.

**Meeting #2438:** T07 repaired three of the same villas meanwhile. After another look at the photo, 2637, -1587 keeps T07's roof (mine was wrong), and 3104, -402 keeps mine, which also draws the annex.

**Own review:** it found two cut halls whose heights were overwritten by lot, three gables outside their house, two lost roof colours, a school's class that no pipeline script set, tiles running through a glass roof, and SKF's office of 1913 raised by 7 m by mistake. All are repaired.

**Issue #1310** (the brick house at 2797, -2389): its 24.4 m and 8.9 m are heights above the sea. The ground is at about 7 m, so the 17.4 m and 2.8 m already on `main` are right. New here: its hipped roof.

TESTS

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV8hwH2hSDfkt8sRcf4
