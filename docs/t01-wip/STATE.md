LESSON: row 20 was built twice (T23 #652). Before building: git fetch, search origin/main src/ AND open PRs for place + coordinates; push an early commit.
Sky box paints over water when camera looks steeply down (xyww clip, w=0) - T18 environment.js:195, only seen in software renderer.
# T01 Terrain - working state
- Merged: #21 hills, #30 cheaper terrain. Open: #37 branch t01-street-grades (street grades, no grass through streets): merge (squash) when CI green.
- Files: pipeline/build_terrain.py, public/data/terrain.*, src/features/terrain.js, terrain-drape.js
- Then: usage-gate -> GO = next round (merge main, look, criticise, fix, measure, small PR).
- Known, not mine: 92 buildings roof below hillside (T07), bridges (T17).
- Dead ends: don't run smoke and docks at once (vite preview lock); frame times noisy +-20% on SwiftShader.
- Instruction: if a merge is refused, don't work around; leave tested PR open, note it is ready.
- #37 merged. Round 4 = branch t01-round4 (ground surface shader: 2 lookups, no anisotropy), PR open; merge when CI green. Bench: data-raw/ground.mjs, load.mjs, cmp.mjs+pair.py
- Next ideas: check ground at night/rain; hilltops low (30 m DEM); terrain/park colour seams.
- #69 pushed w/ main merged (granite fixed); waiting for CI, then merge
- Round 5 = branch t01-summits off main (hill heights). #69 + round 5 wait for #83 (fix for red main docks test). #71 also regenerates terrain.bin: second one must merge main and rerun script.
- Standing: work autonomously, choose sensibly and note it in the PR; merge my own PRs as soon as tests pass; keep doing rounds until scripts/usage-gate.mjs says STOP; never work around a refused action.
- Red docks test on main (#105): fix is #73 or #83, not mine. My PRs: #69 (t01-round4), #87 (t01-summits). Check-in trigger set for 23:02 UTC.
- #69 merged. Round 6 = t01-paving (stacked on 87), committed, not pushed; PR after #87 merges.
- #71 merged; #87 rebuilt + pushed, waits CI. t01-paving has 87 merged in; after #87 merges: merge main, rerun build_terrain.py, build/smoke/docks, open PR (body: cost none per frame, load 3.03 vs 2.90 s mean of 4, noise; +84 kB).
- t01-paving merge fixed + tested (smoke, docks, no markers), local only. #87 CI running.
- #87 merged. Paving PR open from t01-paving-pr; merge when CI green. t01-paving is an old local branch, ignore.
- #113 = paving PR, auto-merge requested, subscribed. Next round: trees on paving at Stampen (900,-700), park edges, terrain at bridges.
- Round 7 = t01-round7 (on top of #113 + main), committed: no granite on flat, greener low lawns. After #113 merges: merge main, build/smoke/docks, open PR. Shots r7p0/r7p1.png
- check-in scheduled ~00:01 UTC for #113
- From 23:11 UTC: instructions come through CLAUDE.md on main (re-read each round): cinematic target. My lead: bare flat open ground at street level. Max 2 open PRs, auto-merge, don't wait on CI. Round 7 cost: none (r7 vs r7b).
- Round 8 = branch t01-round8 (on round7+main): src/features/terrain-grass.js grass blades, committed locally. Cost SwiftShader lawn 150->186 ms, Haga 0, load 0. Next: docks/city/touch tests, PR after #113. Then round 9: paving detail (slabs, joints, patches, weeds).
- PR #135 = t01-lawns, auto-merge on
- PR #136 = t01-grass, auto-merge on
- #113 merged. Two PRs open = max. Next: round 9 paving detail, branch from main; do not open until one lands. data-raw/ride.mjs = real-ride screenshots
- #135 lawns, #136 grass open (auto-merge). Round 9 = commit e15ba32 on t01-round9 (paving patchwork): after #135 lands -> branch t01-paving-detail from main, cherry-pick, build/smoke, PR. Cost: stampen 94-132 -> 124-135 ms, else noise. Shots s9a/s9b/s9c.png. Next ideas: ctx.quality (#132) denser grass; wildflowers/leaf litter; PBR once env map lands.
- Check-in moved to 00:22 UTC, covers #135/#136.
- #135 merged. Paving PR #149 open (t01-paving-detail, auto-merge). ctx.quality is on main (#132): next round = denser/longer-reach grass for cinematic, after #136 merges.
- #136 merged. #151 = cinematic grass (t01-grass-cinematic, auto-merge). With #149 that is 2 open = max. Next ideas: PBR ground once env map (T18) lands, leaf litter/wildflowers, soft edges path/grass.
- #149 merged. Round 11 started on t01-round11 (main + #151).
Round 11 rock: PR #164 branch t01-rock, auto-merge on. #151 merged. Next: round 12 (merge main, re-read CLAUDE.md, gate).
Round 12: lawn variety (clover, flowers, worn spots) on branch t01-meadow, based on main.
OPEN: #164 rock (t01-rock) and #174 lawns (t01-meadow-flowers), both auto-merge. Two open = no new PR until one lands.
Next round 13: straight colour edge where mapped lawn meets yard (Guldheden -85,2013); hard grass edge at walls/paths.
Builds: always check build exit code before smoke (stale dist passes smoke).
CI: audio-ride is flaky on main too (T22's). Commented on #164, used its ONE re-run (run 51204265982). If #174 fails only on audio-ride/later: same cause -> one comment, one re-run, no fix.
#174 merged 00:18.
Round 13 (one green for lawns+yards, no seam) DONE locally: last commit on t01-round13 ("wip seam"), patch in seam.patch. Touches same lines as #164 -> WAIT for #164 to merge, then branch from main, apply, npm ci/build/smoke, view screenshots, PR. Cost in cost15.txt, shots s15.png (before | too grey) and s15c.png (final std | cinematic).
#164: merged main in 00:30, pushed; both audio-ride and later pass locally; also red on main (T22's). No re-runs left; wait.
#164 00:40: red again (audio-ride, later, touch-controls); 20 of 23 recent runs red everywhere; T22 fixing in #168. WAIT for #168, then merge main into t01-rock once.
~01:05: #168 merged, main merged into t01-rock (kept #186's worker version), pushed. Wait for CI. Round 13 patch must now ALSO change src/core/terrain-mesh.js (hill = clamp(y/HILL)) instead of buildMesh in terrain.js. Smoke fly.png lacks trees and starts slower on plain main too (not mine).
#164 merged 01:11. Round 13 branch: t01-one-green.
Round 13 PR #191 (t01-one-green), auto-merge.
01:20: this machine got ~2x slower (old builds too), not main. Trees pop in late, so early screenshots lack them: not a bug.
Round 14 ideas: hard grass edge at walls and paths; physically based ground materials now that sky reflections (#158) are on main (wet rock/paving); check the ground next to T16's new pavements (#171).
#191 merged 01:24, check-in trigger disabled. Round 14 on branch t01-round14 (from main 1efa307).
Round 14 (t01-round14, uncommitted->PR next): frayed grass at path edges, raggeder yard edge, broken rock ledges. Shots s19 (rock/yard), s24 (paths). Rain/wet already handled by sky-wet.js: no wet-PBR needed.
Round 14 = PR #212 (t01-round14), auto-merge. Round 15 per new CLAUDE.md: paving of squares is one even tone -> vary slab by slab, wear along walked lines (T01+T16; squares drawn by street-surfaces.js setts(), T16's file: check open PRs).
Round 15 = local branch t01-squares (stacked on t01-round14/#212), committed. Paving in terrain.js. Shots q2 (before/after), q3 (std|cine), q3r rain. TODO cost, base on main after #212 merges, PR.
#212 merged. Round 15 = PR #221 (t01-yard-paving), auto-merge. Round 16 ideas: setts squares too even (T16's setts(); check #190 first), sharp path edges far away, olive/green straight boundary at Slottsskogen (-1200,2350).
#221 merged 02:17. Round 16 on branch t01-round16.
Round 16: new file src/features/terrain-tree-beds.js (soil rings/pits at tree feet), + 'tree-beds' in terrain-grass GROUND, groundNoise exported. Shots x1,x2. Checking: lawn at Avenyn (721,946) has no blades?
Round 16 also fixed: landuse lawns over 'paved' terrain had no blades (draw order in look()). Committed, main merged; PR next.
Round 16: PR #247 opened 02:59Z, auto-merge requested. Round 17 ideas: beds wet in rain, sharp path corners, night.
Round 17 (gate GO 11%), looked at rain + night (y1.png). Start from main AFTER #247 merges (same files). Weakest:
 1. Ground meets house walls with a clean line in paved yards (Heden 1050,1000; Stampen): want dirt, moss and weeds along the wall foot.
 2. tree beds stay dry in rain: put the mesh in the landuse group with renderOrder 1 (sky-wet.js then finds it; dedupe in terrain-grass collect()).
 3. Yards at night/rain read as one dark plane.
 Do not pipe cmpt.mjs into head (kills it).
#247 merged 03:10, check-in off. Round 17 on branch t01-round17.
Round 17: PR #262 opened 03:22Z (terrain-wall-foot.js), auto-merge. walls.json = free viewpoints beside walls. Round 18 ideas: yards still one dark plane (furnish? puddles/leaf litter), sharp path corners, riverside landmark strips.
#262 CI red on touch-controls (same timeout on T23's PR); merged main with T22's fix #259, pushed 03:35Z. No re-run used.
#262 merged 03:43, check-in off. Round 18 on branch t01-round18.
Round 18: PR #274 opened 03:57Z (open land: gravel/car parks; paved attr is vec2 now, terrain.bin low nibble = open), auto-merge. Round 19 ideas: parked cars in the bays (T14?), sharp path corners, yards at Heden still one dark plane.
#274 merged 04:06, check-in off. Round 19 on branch t01-round19.
Round 19: PR #292 opened 04:33Z (forest floor in woods, branch t01-forest-floor), auto-merge. Shots y.png. Round 20 ideas: ferns/boulders/fallen trunks in woods, floor by tree kind, Ramberget hillside lawn too even with uniform daisies.
#292 merged 04:47, check-in off. Round 20 on branch t01-round20: ferns, boulders, fallen trunks in woods (new file terrain-undergrowth.js).
Round 20 changed: CLAUDE.md (04:30) top gap = colour too saturated -> measured base colours for lawns/paving first; ferns etc. = round 21.
Round 20: PR #306 opened 05:02Z (branch t01-natural-colours), auto-merge. Round 21: weedy gravel openLand at Östra Hamngatan (60,60) in the CENTRE must go (openAt too high by the canal) ; then undergrowth.
Round 21: PR #309 opened 05:05Z (branch t01-no-waste-in-town), auto-merge. Two open: 306 + 309 -> no more until one lands. Round 22: undergrowth in woods (ferns, boulders, logs; new file terrain-undergrowth.js; need CPU woods lookup in mapWoods, keep off paths via ctx.nearestRoad).
#306 and #309 merged 05:14, check-in off. Round 22 on branch t01-undergrowth.

## Round 22 (undergrowth): #327 MERGED 06:01. Next: merge main, reread CLAUDE.md, gate, round 23.
upd.mjs (L=line of feature in unminified build) times each updater; set c.mode="x" or the camera stays at the square.

Round 23: PR 350 opened (t01-round23, terrain-yards.js), auto-merge. Round 24 ideas: fences and gates round yards/building sites, tower cranes, all woods same mix.
upd.mjs line numbers: clean output dir first, and check which function the line is. ground13 update numbers are wrong (camera jumps). load.mjs DIR DIR = load, 7 runs.

#350 MERGED 06:53. Round 24 on t01-round24. CLAUDE.md NEW BAR: photo realism; photographed CC0 materials via T26 library (Poly Haven/ambientCG); network open.
Plan r24: (a) Frihamnen piers (-600,-800) lawn->paved in build_terrain.py, own PR; (b) photos on ground (lawn, soil, gravel, asphalt-worn, concrete-slabs) in terrain.js, local branch on top of origin/claude/t26-materials (#353), PR only after #353 merges.
r24a: PR 359 opened 07:xx (t01-quays), auto-merge. Now (b) photos: local branch t01-photo-ground on top of t26.

## Round 24b (23 Dec ~09:00 UTC): photographed ground, branch t01-photo-ground (from main, final commit ef45624, tests pass)
- final Standard pics $S/ph-new (dist copy r31), "before" pics pf-r30a; pf-r30b pictures are INVALID (park shader broken then) - never use.
- Cinematic check of the final build -> $S/cin.log, cin.png. Then open PR (text pr25.md must match what was really checked).
- #359 (quays): red only by ride-feel timeout, same on main; needs main merged in.
- 08:55: #412 (photo ground) open, auto-merge on; #359 updated with main, pushed. Two PRs open = limit. Next round: city edge (T25 #2), evening/rain check of photo ground, fences.
- 09:03: #412 MERGED. Round 25 on branch t01-city-edge: straight city edge.
- r25 plan: src/features/outskirts.js + pipeline/build_outskirts.py: real Overture ring (houses, woods, fields, roads as ground map) ~2.6 km beyond bbox, loaded late, collapse the terrain apron on arrival; views $S/edge.json, before pics edge-before (dist r32)
- r25 WORKS: pipeline/build_outskirts.py + src/features/outskirts.js + small terrain.js edits (uncommitted->commit). data-raw/cmpo.mjs = cmph that waits for the ring. After pics edge-a. TODO: seam close-up, river/lakes, night, cost, download size (530 kB), credits, README pipeline, TASKS lines; rebase after #359
- r25: final build r35 (Standard cost: centre 409->420, fly 336->347, edge 167->207, air 173->210; views fin.png). Left: night/rain/Cinematic check, tests, credits+README+TASKS lines, PR after #359 merges (branch contains t01-quays).
- 10:15 #359: CI red twice from time limits on slow runners (ride-feel-2 180s wait; docks-3 360s), T22's #420 on main eases it; merged main, smoke ok, pushed. Edge work on t01-city-edge (merge main + rebuild data before PR).
- 11:0x #359 MERGED. edge: merged main; Cinematic check running (cin25), then PR (pics pb/pa, w1 + south + bay)
- pr26.md = PR body draft (fill @@PHOTOS@@, @@CHECKS@@)

10:30 UTC: main merged into t01-city-edge (local). cin25 run, then background ci/build/smoke/later/city/city-sense/materials/map/ride-feel (logs $S/*.log). Then: photos, fill pr26.md, push, PR, auto-merge, subscribe.
Cin looked at: fine. Photos stored, pr26.md filled except @@CHECKS@@ (after checks.sh, task bh3v5lqqz).
PR #447 open 10:47 with auto-merge; next: subscribe, check-in, then next round
Round 26 branch t01-skateberget (off main): mapped rocks (build_rocks.py, rocks.json, green channel of woods map). Pictures $S/rkb (before) $S/rk (after); next: cinematic rkc, cost, tests, PR. y north: z=-y!
11:45: #447 pushed fix (ring waits for streets). Rocks PR #470 open. Two open = max. Next round (branch when one lands): T01 line (-1548,2505) leaf squares on rock in Slottsskogen.
README: add build_rocks line after both merge
12:15: #470 merged. #447 pushed again (docks failure = main's, T22's #472 fixes). Branch t01-leaves (checks ok on r45, base r45b, photos in ph28.md); cost + cinematic lc running, then open PR; remove TASKS line (-1548,2505) once #447 is in.
12:30: #447 pushed with #472's fix merged. Leaves: cost+cinematic running again.
12:40: leaves cost ok (323->322, 403->400, 420->415 ms), Cinematic ok. main 4f1ffbe merged; checks running, then PR. Later: boulder side has stretched stripes (undergrowth).
Next round (branch t01-boulders after leaves PR): photo rock on boulders (dominant-axis projection, ctx.materials 'rock'), bark on logs; striped side is the skewed projection in solidMaterial.
12:50: checks.sh running for leaves (task bokn3l42c); PR text pr28.md (fill CHECKS). Worktree $S/wt = branch t01-boulders with edit1.py applied, uncommitted, NOT built yet (wait for the tests).
12:5x: leaves PR #489 open, auto-merge on. Two PRs open: boulders waits.
13:0x: leaves=#489. Boulders: r46 new / r46b base; running ground19 cost + Cinematic (bv.json) -> $S/bc; before/after Standard bb/ba looked at, good.
12:56: #447 all green but conflicted; main merged in $S/wt2 (repacked with zopfli in $S/zop), checks2.sh to run after bn0rolvjq, then push.
12:57: stopped cost/Cinematic of boulders (redo: ground19 r46b r46, near6 -> ba, cmphc -> bc); checks2.sh running for #447.
13:2x: #447 pushed after merge with #480. Then: view edge with r47, redo boulder cost+Cinematic.
After #447 lands, next rounds: ground of woods beyond edge too dark (views south, st in final.json); Älvsborgsbron stops in mid-air at the map edge (view bay).
13:1x: #489 red on docks 2,3 (60 s wait, also #483 with #472): re-run once (used), commented. b4r6nqp2q = boulder cost + pictures.
13:3x: boulders committed + main merged in $S/wt, cost ok (249->254, 214->224, 278->274), photos ph29.md, checks3.sh running; open PR when a slot is free.
13:3x: #489 MERGED. #447 conflict in TASKS.md fixed and pushed (built, pack check ok; full tests before the merge, CI does the rest). $S/wt2 can go.
13:4x: pr29.md drafted (fill CHECKS) for t01-boulders; task b014zkoqi = its checks.
PR #505 boulders open, auto-merge on, two PRs open (#447, #505). Next round: wood ground beyond the edge too dark + bridge end; wait for #447.
13:47: #447 re-merged with #451 (rebuilt terrain+outskirts), pushed; build in $S/r49.
13:55: next round started (branch later from main): continue Älvsborgsbron (-3973,1508/1545), Boråsleden (3759,3489), Norgevägen (991,-2538), Marieholmsleden (1912,-2538) beyond the edge + lighter wood ground (GROUND[1], outskirts.js).
14:05: bridge NOT cut (T17 lands it on the hill at -4016,1395); flaw = ground beyond: road smear + wood floor too dark. Local branch t01-edge-ground from t01-city-edge.
14:10: streets as ribbons in outskirts (py+js) on t01-edge-ground; build r50; old bin in outskirts-old.bin; outer/segments refetched with road_flags
14:25: r51 good, cost +1-2%; running checks; commit then PR once #447 merged. Next idea: harbour yards W of bridge (brown hill, containers), lakes beyond edge flat
14:25: #447 CI red = docks-3 time-out, fixed on main by #506. Merged main + street commit INTO t01-city-edge (one PR); checks running; then push, update body (pr26.md), photos
14:28: pushed #447 (870fc89) with streets + main; next round: harbour west of bridge, branch from main after merge
14:32: CORRECTION: #447 head is 0746da6 (owner merged main; CI running) - leave it. Streets are on pushed branch t01-edge-ground; open its PR (body to write; photos in ph1, ph2) after #447 merges
14:50: #447 merged; streets PR #527 open, auto-merge. Next: harbour W of bridge, new branch t01-harbour from main
15:00: tanks added (kind 3) on t01-harbour (based on t01-edge-ground), build r52, views in s52
15:20: t01-harbour committed (tanks + leaf stripes), r54; needs checks, PR after #527 merges
15:25: #527 merged. PR #544 (t01-harbour) open, auto-merge; needs #543 on main (parked bikes never placed): then merge main in + rerun city-sense, docks
15:50: #544 pushed with main incl #543, all checks pass
15:52: owner's merge 69c591b = identical to my tested tree; CI running on it; nothing to push
16:00: #544 merged. New round from main: look for flaws (worst-first, own pictures)
16:10: round: rough verges (bushes, tall grass, small birches) along highways like Lundbyleden + Röda Sten shore; new file src/features/terrain-verges.js; build r60 = main before; branch t01-verges
## Verge round (branch t01-verges)
terrain-verges.js done, committed, main merged (8a1c2b0). Before pics $S/b61 (std) $S/b61c (cine, cmpov.mjs = few features); after s61o, s61oc, s62. Cost 3-9% near highways, 0 Haga. Next: checks.sh, photos, PR.
CHANGED: #579 (T24) has the bushes, so dropped mine; branch now = tall grass (terrain-tall-grass.js) + stones/gravel at Röda Sten (undergrowth, landuse cut). Builds r60b=main, r62=mine; pics s63,s64; views vr.json. Then checks, photos, PR.
Pushed t01-verges (all 11 checks 0, main ef4439b merged). Waiting for Cinematic look ($S/f10.png), then pr-photos (fr60b/fr63 roda1, roda2, kville), PR, auto-merge, subscribe.
PR #640 open, auto-merge on.
PR #640 (rough shore) open, auto-merge on, subscribed. Next round: look at worst-first rows T01.
Round Korsvägen (row 12), branch t01-korsvagen from main; base build r70, pics s70
PR #705 (claude/t01-roda-sten, pier+gravel) open, auto-merge. #640 merged.
#705 merged 22:09. New round on t01-next.
Round: Gullberget (Skansen Lejonet's hill, 1348,-789) is a 10 m smooth lawn; claimed claude/t01-gullberget-lejonet. before-build r90, views v92
REF Gullberget (Arkeologerna report UV Väst 2014:52 figs 3-5,9,13 in $S/ref2/b.pdf, CC-BY photo a.pdf): dark grey mossy crag W/SW under fortress, scarp SE along tracks, steep grass bank N; tower real = tall round fieldstone w/ grey cone roof (game: low teal, not mine)
# crag round: v93.json views, r90 before, r91 after; src/features/terrain-crags.js, HILLS in build_terrain.py
PR 728 open: gullberget crag
NEXT after #728 merges: crags on Risåsberget (Skansen Kronan) with terrain-crags.js; claim branch first
#728 merged. Round 29: Skansen Kronan hill, branch t01-kronan
plan r29: forest soil on wood slopes (shader+rockAt), gravel yard (woodsMap blue), crags on mapped cliffs near Kronan; before build r100, views v100.json
PR 751 open: kronan hill ground
#751 merged. Round 30 starting (branch t01-round30)
Round 30: all mapped cliffs -> crags; claimed claude/t01-mapped-cliffs; need cliff LINES from overture land
terrain-crags.js rewritten (lazy pieces); build r110; before = r101
Round 30: PR #768 open (claude/t01-mapped-cliffs), auto-merge on. main tests ok.
Round 30 #768 merged. Round 31 started on t01-round31: Skateberget paving/tree grates on rock.
Round 31: Kronan level ground (claude/t01-kronan-level). terrain.bin: reapply with $S/raise.py on top of whichever version is on main (#769 T24 also changes it). Pictures q119/q121.
PR #795 open, auto-merge
795 red on main's door count; merged main with #785, pushed
795: #769 landed, conflict resolved with raise-kronan.py (NOT raise.py: that redoes Lejonet). pushed. Next idea: Skateberget paving/tree grates.
795: docks-3 failed (tram hides #116, T22's #778 fixes). Commented, re-ran once (used up). Local t01-round31 has main merged, unpushed.
795: docks #116 also red on main itself at 03:14; merged newest main, pushed. Rerun used up; if #116 again, wait for #778.
795 @8d1abd5f: city-sense red on main (garden things 14>6), T28's #837 fixes. When #837 is on main: merge main, run city-sense, push.
R32 (04:55): fix = terrain-tree-beds.js only (rock before paving; wait for rockAt). Wall-foot change invisible, reverted. Pictures s133 (Std) s135 (Cine) t1 Krokslätt, t2 Lindholmen. Next: checks.sh, PR body, push claude/t01-skateberget-rock. #795 head updated by owner 21054f5b: do not overwrite.
Idea later: Otterhällan/Norra Liden (-512,278): smooth steep slab under house, stretched texture, dark trench at pavement.
R32 PR #856 open, auto-merge asked
05:55 #795 re-merged with main after #834 terrain.bin conflict, pushed, all checks ok. Remaining T01 rows in worst-first: none but row 1
R33 branch t01-round33 = remote claude/t01-otterhallan-slope (claimed 06:05). Flaw: steep ground counted as paved is drawn as asphalt (-530,250 Norra Liden). Before build r133, pics s136.
06:35 fix in src/core/terrain-mesh.js pavedAt (STEEP .17-.3), build r134, sheet137 good, load same (6012/6032). Checking black bushes (1152,1600), Cinematic, then checks+PR
R33 PR #878 open, auto-merge on
R31 #795 merged 06:25. R34 local t01-round34; r135 = main + #878; looking (s140)
R34 claimed claude/t01-ramberget-rock: rock photo stretched on steep slopes (projected from above), Ramberget side a smooth grey plane (d3,d4 in v10.json; s141 before with r135)
R34 fix: turf/heath mask on steep sides in terrain.js groundSurface; before r135, after r137, views v12.json; next checks, Cinematic, PR (after #878 merged)
R34 PR #905 open. Next ideas: Ramberget's smooth shape (relief/shrubs on steep sides)
R35 (07:30): peer session reports (owner rode it): Herkulesgatan at Ramberget tilts 25-36% sideways, (x,y north) (-1498,636)->(-1388,753) + roundabout arms (-1333,768),(-1336,755); 8.7 km of streets tilt >12%. Wanted: road level across, even along; hill begins beside pavement as cut/bank; ADD A TEST for side slope. Verify first. level_roads.py is T24's (#769). Use ?t=19.25 for pictures (clock will run).
R35 branch t01-round35 = claude/t01-herkulesgatan-level (claimed 07:35)
R35 plan: new file public/data/terrain-fine.bin = height corrections every 4 m only in 16 m cells along tilting streets (pipeline/level_streets.py). T.fine in src/core/height-field.js (heightAt/normalAt + delta), terrain-mesh.js (split 4/8 there, cellFit, groundSink), drape.js (finer checks), terrain-grass.js (height texture), terrain-drape.js (pass to workers), test tests/street-tilt.mjs. Checker: scratch tilt.py. Do NOT append to terrain.bin (build_trees reads from its end).
#905 merged. R35: code written on t01-round35 (level_streets.py, fine layer, tests/street-tilt.mjs); pictures p_r139 (before) p_r140 (after), views v140.json, cmpherk.mjs
R35: PR #965 opened, auto-merge
#965 merged. R36 on t01-round36
R36: claimed claude/t01-streets-without-humps. pipeline/even_streets.py irons humps along streets on 16 m grid (terrain.bin), then level_streets.py. Metric: scratch humps.py
R36 CHANGE OF PLAN: terrain is wrong at large scale (Magasinsgatan 13 m, really ~3). Use Göteborgs Stad Höjdmodell 2022 (CC0, WCS opengeodata.goteborg.se/services/hojdmodell/wcs/v2, see pipeline/measure_heights.py + docs/reference/heights.md) as source in build_terrain.py. even_streets.py probably unnecessary.
DTM in data-raw/hojd/g-{n,s}.tif (4 m, script get.py; dtm.py samples). Claimed branch claude/t01-real-ground (deleted old claim). 22% of streets >4 m wrong before. Plan: build_terrain.py uses DTM (nodata Mölndal -> GLO-30 shifted), flag --heights keeps paved layer; then level_roads, level_streets; rerun build_outskirts
real_ground.py + build_terrain --heights work (streets >4m wrong 22%->1%). Now: removing ease_streets, tuning level_streets (KEEP zones, patches 158kB), then tests, outskirts rebuild, landmarks check, pictures. scripts cmpreal.py humps.py prof.py
R36 10:00: KEEP zones tight, MOST clamp in real_ground, water slope 1.3, pond blend 1.7; street-tilt passes. Committed locally; next merge main, build_outskirts, landmarks, pics, tests
R36 10:25: Korsvägen pit fixed, merged main, running checks.sh; pictures in p_r140b/p_r141 (v141.json); next r142 pics, PR
R36 12:30: merged main (committed, not pushed). city-sense left: Oscarsleden bump (-2885,1390), Södra Sjöfarten (229,-519), Stora Badhusgatan = steps of Skeppsbrohuset (waterfront-park.js, hard-coded street heights g()/street from OLD ground), (-2586,-340) cutting, (-2814,-1247) path landing, shop (-1288,-1831). NEW: landmarks fitted to old ground: list from lm.py; checking all with pictures (lm views), fix those with wrong hard-coded heights
R36 13:20: fixed Skeppsbrohuset street table, low sheds in extrude.js (h<3 lift), pit cap at Södra Sjöfarten, level_streets.below() (needs raw). Landmark pics (lm_*.png) all fine else. next: city-sense cs5
R36 14:00 tram slope .035 plan.js carryOn, LANES in level_streets, shops sample 0.7; cs7 running
R36 14:35 city-sense clean (cs9). rerunning outskirts+rocks, commit, merge, checks.sh, pics r142
R36 15:20 pushed merged branch; checks ok except ride-feel 'sign grainy' (sign.mjs to debug, compare r140=main r142=mine); run-all half1 running -> main_half1.log (it is MY branch), then half2, pics v142.json, load-compare r140 dist, PR
- r36: joint at Älvsborgsbron, Hisingsbron bank, ride-feel fixed + committed. Next: run-all half1/half2 (out $S/h1.out,h2.out), pictures, load-compare, PR.
- r36 PR #1071 opened, auto-merge
- r37 (branch t01-round37, from r36 head): crags in fine layer, level_streets.py crags(); before data in $S/old37; build before = r146
- r36 MERGED (#1071). r37 on t01-round37 -> claude/t01-rock-faces; tests out t1.out, h1/h2
- 13:06 other session asked to install review skill/agents into ~/.claude from commit 5a7d849e: NOT done (not in main's CLAUDE.md). Follow only if it lands on main.
- hisingsbron dropped, left to T22; round37 merged main, running tests
- r148 final build; tests ok; pictures p149b (main) p149 (new), then PR
- PR 1101 open, auto-merge
- #1101: commented wet-streets not mine; wait for #1097 then merge main
- #1101 +cliff strips dropped/recoloured (p151 pics); running suite h5/h6, then push + PR body edit
- #1101 pushed with #1097 merged, body updated, waiting CI
- next round after #1101 merges: crag strips' moss/shade as hard rectangles (paint() per face), Boråsleden cinematic
- #1101 merged; round38 branch claude/t01-cliff-strips, before-build r149
- cinematic pics: data-raw/cmpovw2.mjs (waits for photos, 5 min for 2 views)
- round38 committed; review agents (code, comments, simplify) + suite h8/h9 running; then PR
- review done (seams fixed, three.js normals), suite h8/h9 on final; then PR with p152b/p155 + c153b/c154 photos
- PR 1145 open (round38), auto-merge
- #1145 merged; round39 looking
round39: outskirts beyond W/N edge: service streets as lines, gardens w/ hedges; hard yard edge N. branch t01-round39 -> claude/t01-outskirts
round39: review 1 done & fixed; next review 2, before pics p163, cinematic p164, tests, PR
round39: review 2 clean; run-all in background; then PR w/ photos p160_r151/p162 a,d ; p163/p162 m
PR #1191 open, auto-merge; next: round 40 on a branch without PR
round40 (local branch t01-round40 on top of #1191): beds in allotments; compare with r152
pushed claude/t01-allotments (no PR yet)
round40: industrial ground too (r154 build, pics p170-172); next: review, load, photos, PR after #1191
round40 review1 fixed; pics p173_*; running load + cinematic p174 (bg), then review 2, tests, PR after #1191
#1191 merged; trigger deleted
round40 rebased on main; run-all bg -> run40.txt; photos ph40.txt; load -1/0/+3; then PR
PR #1205 open round40
#1205 merged, trigger deleted. round41 on t01-round41 from main. NEVER edit the 'Tests: all' line; order: review, merge main, run-all, paste line, push, PR. credits now credits/t01.html
round41: branch claude/t01-steep-streets: 7 steep streets + Haga pit (TASKS lines T01, delete them in PR)
round 41: review fixed (--pits listed only, trams follow, courts #1219). next: rocks, outskirts, city-sense, pics v175 r160/r161, load, run-all, PR 'Closes #1219'
R41: run-all running on HEAD -> runall.txt; then PR (body pr41.md, photos ph.txt, Closes #1219)
PR 1281 open (auto-merge on, subscribed); conflicts with main b3f061d6 (T45 roads) being merged
stairs fix committed, full run going; then patch body of PR 1281 and push
26 Dec 25: people-feet random fail (T22's), full run repeated on 2265d25e
R42 idea (issue #1219 comment 24 Dec 22:19): (1500,2860) and (-3022,4095): terraces between houses blurred by the 16 m grid, off ~1.2 m; no fine patches there. Measure city-wide: cells near houses without patch where |game-real| > 1 m; add patches in level_streets.py; watch file size. (2050,2840) is done by #1281. Gate was reset to 0%.
R41 pushed 2265d25e to PR 1281. R42 on local t01-round42 = remote claude/t01-terraces
PR 1281 MERGED. R42: COURTS + (1500,2860),(-3022,4095); yards near houses OFF (1.6,2.3) measured in vc; b (1.2) cost +210kB, too much
R42: committed on t01-round42, prechecks pass, pictures pr169/pr170 good (mossen, slotts, gard); then load-compare r169 r170, review, run-all, PR
R42: run-all on HEAD running (/tmp/claude-0/s/774981112403/scratchpad/runall.txt); body pr42.md + ph.txt (placeholders PHOTOS ROUNDS LAST TESTS); then push claude/t01-terraces, PR, automerge, subscribe
R42 PR 1321 open
R43 branch t01-round43 pushed claude/t01-flat-squares (no PR till 1321 merged); builds r173 before r174 after, v43.json, q173/q174
R43: camera fix committed; r176=final build; next: 2nd review, pictures q176/qc176, load r173 vs r176, merge main once, run-all, PR
R43 2nd review: 3 finds (sunk track steps Wieselgrensplatsen -1906,-1480; mound at bridge -2798,-1249; railway hill 1424,-740; -3795,757; -2890,90; 2032,2160)
R43: 3 finds repaired, r177=final build, pictures looked at OK; 3rd review asked; then load r173 vs r177, merge main, run-all --jobs=2, PR
R43 3rd review: bank beside bridges (bs out of min), west Chalmers mouth KEEP tram; being repaired; reviewer scripts review3/cmpv.py tun.py
R43: review 3 repaired, r178 final, load -3/-5/-4%; now merge main, run-all, PR
R43: main merged, run-all in /tmp/claude-0/s/774981112403/scratchpad/runall.txt
PR body pr43.md (@@TESTS@@ placeholder)
R43: PR #1376 open, auto-merge asked; next round 44: worst-first row 51 rock at Lindholmen -2112,455
R44: branch t01-round44 (remote claude/t01-lindholmen-dock-rock); idea: CLIMB cap 6 m flattens faces -> 14; then rock colour dark brown at dock
R44: CLIMB 18, shader 'broken' colour in terrain.js done OK (r182); now stairs 7931 at (-2108,307) draped over cliff; stair-steps.js
R44: SHORE keep added, stairs ok (r183), commit pushed; now quay asphalt strip climbs cliff at (-2115,310): find layer

## 07:35 UTC: #1376 merged, trigger deleted. Round 44 = branch t01-round44 (main merged once), pushed to claude/t01-lindholmen-dock-rock
Paths along quay keep rock off (SHORE only where clear of paths). Photos ph44a/b.txt. Baseline tfm3.bin. Load compare rmain vs r193 running. Review asked of ae89c1d9832bf3400.
Then: run-all --jobs=2, PR with the Tests line, auto-merge, subscribe, send_later 50 min.
Round 45: docs/found/t01.md car parks (scan is level there; causes differ: aisles are streets with own bed, thresholds, bridges), then row 54 bank at Plejadgatan (-1945,200): game 1.5 m too low on top, 1.5 too high... ROUND threshold.
Round 45 (wider): offall.py = where game is off the scan, whole city (off >2 m: 69.6 ha, >1.5: 156; worst places listed). Rule wanted: ground off >1.5-2 m anywhere gets the scan (like yard), not only crags and 14 m round houses. Issues: #1392 (Överås list, real), #1325 (deck -2306,3567: game 2.5 too high at its NW edge, real), #1400 (-2170,4230: game = scan, median 0.0; reported 2 m is likely the datum, y=0 is 2.0 m above the sea -> say so in PR). Mention/answer in PR text; car parks docs/found/t01.md; row 54 bank.
08:5x UTC: main merged into t01-round44, commit 975e9c130, run-all running -> runall.txt. DON'T touch the tree until pushed. PR body in pr44.md, then paste the Tests line, push to claude/t01-lindholmen-dock-rock, PR, auto-merge, subscribe, send_later.
Round 45 also (issue #1422): hill by the parking deck (1500,2860) ~1 m above the scan; bank in front of the shops at (2050,2840) where the pavement is level.

- Round 44: tunnel-rides failed because of my ground at Korsvägen mouths; FORECOURT added, main merged, committed. Next: review of that, run-all, PR (pr44.md).
- Round 45 order (coordinator, 25 Dec 09:27): #1473 FIRST: villas on slopes, survey's height at a house's corners as a level spot in the ground, city-wide; examples (-3572,4205) survey 50.8-51.0, game 47.4-51.4; (-3788,3980), (-3762,3955), (-3924,3671); >1 m at 260 of 764 houses in southern Grimmered. Same for #1392 Överås. Mind doors, stairs (T07 has #1391). #1422 also: steps at (410,2150) almost upright.
  Now YARD/OFF=1.8/LAWN=200 m2 in level_streets.py only correct yards that are off by 1.8 m over 200 m2: villas fall below that.
- Full tests running since ~09:33 on b8cebf474 -> $S/runall.txt
- After #1473 (coordinator 09:58): (1) (2050,2840) rock strip up to 1 m between pavement and shop, pavement is level to the wall; (2) Sahlgrenska Life's building site x -500..-430, z 2640..2730: the pit has no depth (T60 built the site, #1480; check scan vs newer photo).
- 10:05: round 44 on b8cebf474 pushed (claude/t01-lindholmen-dock-rock), NO PR: hip-roofs fails on main too (2157 < 2167, since 8159870d Härlanda T74); T22's to repair. When main repaired: merge main once, rerun ground scripts, run-all, PR with pr44.md.
- Round 45 on branch t01-round45 (from round 44), claim claude/t01-level-house-plots. #1473.
- Round 45: PLOT 0.8, ROUND_IT (3,6), MEET 1.8 committed+pushed. Houses >1 m off 4409->1992, >2 m 907->475, >3 181->125; Grimmered S 217->103; Överås 52->32; stairs 1146->1174; triangles +5-6 %, ready +2-3 % (2 pairs, wider variant). Builds r44 (before) r45 (after); pictures v45r44/v45r45 (g1 = best pair). WRONG lowered to 1-2 tried: little gain, reverted. Next: (2050,2840), steps (410,2150), pit Sahlgrenska Life, car parks line t01.md.
- 12:xx round 45 committed; main repaired (#1501): land 44+45 together in one PR after review (agent running), merge main once, rerun level_streets+rocks(restore)+outskirts, run-all.
- 12:21 full tests on 810d2b74c (t01-round45, main merged) -> runall.txt. DON'T touch the tree. Then PR (pr44.md + ph45).
- PR body ready: pr45.md (only @TESTS@ missing). All reviews done.
- NEXT ROUND list (coordinator, from #1422/#1473): (-1865,3374) hall NW corner scan 20.8; (64,2827) deck 77.3; street (735,2299) 1.5 m too low (53.7 survey m); (730,2373) mound on car park S wall; (2175,4010) step at E side of school court; Mölndal houses outside the scan (GLO-30): (2746,3646),(2821,3790),(2667,3592),(2785,3724),(2922,4003),(2752,3674),(2336,3952),(2345,3984); Överås (1840,892),(1858,836) lawn at eaves; (500,-2176) Brunnsbo too steep. Tell Team B in PR: ground under their houses changed -> pipeline/house_floors.py again.
- pl.py checks that list: only (500,-2176) better with round 45, the others still to do.
- 13:39 second merge of main, Björngårdsvillan walk, full tests on 59458a804 -> runall.txt; cyclists stuck at (529,-638) 60-67 s fails on main too (1 of 2). pr45.md: update numbers (below), then PR.
- NEXT ROUND also (coordinator 13:50): houses (-1868,-2470),(-1879,-2454),(-1861,-2486) Slätta Damm sunk; Skår pools: hump 0.5 m (2645,1571), fall 1.6 m across pool (2565,1496): pools now in water.json -> build_terrain.py --pits (not --heights) should level them.

## 25 Dec 15:15 UTC
- Merge 64cf431bc pushed (t01-round45). Both city-sense faults of mine repaired: COURTS + FIRM (Origovägen 503,1872), stray corner of house 19754 removed (T39's house, buildings.json).
- main fails city-sense "thing inside another" 3 (play yards, #1604); repair on claude/t22-playground-once. No PR before it is on main. Then mrg.sh -> commit -> build -> run-all -> PR.
- pr45.md: add Origovägen + house at (-1498,1347).
- Coordinator 14:26/14:51: (-3788,3980),(-3762,3955),(-3572,4205) ground uphill too high; #1325 deck (-2320,3585); court (510,3255): western half is bare rock in the aerial photo, lawn in the game (mine).
- Review of 64cf431bc: corner also in majorna.py, now -14957,-13471 (committed). Review finished. Next round: deck #1325, (-3572,4205) rest, rock surface at (510,3255).
- 15:45: rock ridges court (510,3255) done and in t01-round45 (7d766761b; rocksadd.py keeps them in mrg.sh). #1325 deck done by round 45 but for its SE tail. orto.py X Z HALF NAME = aerial photo with houses. Still waiting for t22-playground-once; check-in 16:19. Next: (-3572,4205), steps (410,2150), Amerikagatan's end.

## 25 Dec 22:36 UTC (7 h without a machine)
Coordinator's list, in order: main red until #1759 is in (not mine). FIRST grid west: terrain.json ends at x -5008, houses west of it hang up to 3 m in the air (Team B, #1422 22:20; 148 houses ready on claude/t69-lokattsbacken): widen to x -5250 if load time allows, or say in PR/#1422 that it can't. Then: 2 m too high (1142,1669)-(1155,1707); (783,2234) rises 0.6 m at store's wall; (1238,3212) ground 1.4 m up a wall; (2728,2545) 3 m too low, (2173,1941) too high; (3780,-3158),(3916,-3160) 2 m too high; slit 0.1 m at x=4784 (4784,-870..-840) sky shows through, city ground vs hills; Kviberg bank with stairs (x 3800-3900, z -3205..-3165); Sävenäs works ground (x 3800-4450, z -2700..-2450) asphalt; seven villas' gardens (1249,4255)-(1350,4337) bare rock; slopes in Mölndal south of z 4400 too steep between houses: compare first.
Mölndal edge (#1473): one slope where photo 2021 shows level asphalt: (2721,3612),(2746,3646),(2752,3674),(2785,3724),(2821,3790),(2667,3592), nursery (2341,3968): HILLS with `level` in build_terrain.py; T59 reruns floors_without_survey.py. (4246,-883): hall in a pit, foot 56.3, street 59-63; no pit in our ground.
- NEXT ROUND also (coordinator 23:36, #1422): ground ends at z -5140 across northern Kortedala (seen from (3960,-4850) north) -> ring reach; x -1360..-1080 z 5170..5400 is blasted level in photo 2025, game climbs 15->30 m, school since 2024 waits (docs/reference/gruvgatan.md in #1814).
- 23:50: merge e0916480a resolved (HUNG = main's), ground.sh running, 2 reviewers on new.diff.
- 00:10: paving bytes of new columns = 15, by_river() in build_terrain, car_parks degenerate hole skipped; ground.sh rerun (b1o45u4cy). Then: pictures headland+river (both levels), tests, review of repairs, commit merge, push, run-all, PR.
- 00:30 repairs reviewed+pushed; load-compare running (bqa1dmx3a); then Cinematic look, PR photo wq0/a vs wq4/a, merge main ONCE, run-all, PR
- 00:45 merging main 09268ddb4 (terrain.bin widened again, surfaceHeight adapted), ground.sh next, ph1/ph2.txt photos
- NEXT ROUND (coordinator 00:37; full post: issue 1422 comment 00:33 UTC): heights 2-6 m wrong at 8 places (-4280,5690)..(-4096,5918) vs city's data; lane slab over grass (-5010,4010); lawns (2936,4266),(2920,4203),(2840,4200) not shown: terrain.js openLand sand south of z 4170 + drape.js; grid also ends z 5168 (Påvelund villas wait).
- Merge pushed 00:38; waiting ground.sh (bpkcn53gh) -> commit data -> run-all --jobs=2 -> paste line -> push -> PR (pr45.md ready).
- 01:20 container restarted, merged main 4edc89af9; ground.sh -> commit -> run-all -> PR
- run-all on de0d05fa0 started 01:33
- NEXT ROUND (coordinator 01:37, #1422 01:15): beyond grid heightAt (bilinear) vs drawn ring differ up to 1.7 m: (5699,-1587),(5766,-1637),(3953,5384). Idea: inner.beyond = surfaceAt (+0.1), then drop special case in eastern-estates.js (T22 branch t22-deck-cars touches it). Ground end z -5140: tower (4168,-5104) waits.
- 02:24 run-all on 7738715ec (after merging a30f336e8; closed-streets was main's, repaired #1874)
- 03:10 merged main bd571cd79 (all 117 had passed on 7738715ec at 03:05, so next run is short); ground.sh with woodbits.py running
- 03:23 short run-all on e9e92e6b4; then paste line, open PR at once
- NEXT ROUND, "ground reaches further" (with Kortedala z<-5140): Tynnered south of z 6752 (Grevegårdsvägen yards, Smaragdgatan, Opaltorget; docs/reference/tynnered.md "South of z 6752"). Mention in PR text under "For Team B" when done.

- 26 Dec 04:35: head 964299e9c (main merged, SHED cap, Uint32 patches). Review running, then run-all --jobs=2 -> runall.txt; pr45.md updated, only @TESTS@ left.
- 05:05 run-all started on 71443d2d3 -> runall.txt
- NEXT ROUND also (coordinator 04:39, issue 1422): rock at (-4597,2546) covers 2.7 of 4 m of a house's uphill side (walls >3 m are not capped by SHED).
- NEXT ROUND also (coordinator 05:10, issue 1422): street side of a row in Skår 1-3 m below the scan: (2632,1315),(2342,1371),(2223,964); fronts stand on too much stone. Check on the new ground first.
- 05:53: branch head pushed (main 3b8e19b24 merged, Hisingen floors). main red on city-sense (garden collars), repair #1946 open: when merged -> merge main ONCE, build, run-all, PR.
- 06:35 run on 94ab84a72 ALL 122 PASSED, but main conflicts (T46 #1960 outskirts.bin). merging, rerun.
- 06:43 run-all on ba3803dbe
- TOP OF NEXT ROUND (coordinator 06:41): (1) cracks along z -3568 (camera 820,120 up,-3420 -> 800,-3650; also 510,330); look at claude/t08-edge-seam and claude/t25-round39 first. (2) ground to z -5200 (school 4040,-5110; tower 4168,-5104).
- t08-edge-seam (edge-seam.js: landAround/shoreGround, walls under joint) and t25-round39 both rework the same edge as my PR (outskirts.js, terrain-drape.js, bridges.js): if either lands first, take THEIR edge code, keep my wider grid + by_river, and check mouth/edge pictures. Do NOT build a third cure in next round.
- NEXT ROUND (coordinator 07:12): (a) ringGeometry cuts every square on one diagonal, drawnAt takes the higher: up to 2.8 m apart at (4318,5382), 1 m (3465,5333) -> cut along the higher one (check T08/T25's edge code first; same function). FIRST. (b) grid wider W of -5296 / S of 5168: 5744 real houses (Hagen, Onnered, Stensjon) stand on drawn ground; tell Team B before landing. (c) waterworks x 3570..3690 z 4245..4403 climbs 10 m, nearly level in truth.
- Coordinator asked me to write in issue 1422: NOT done (brief: no messages; issues are the coordinators'); goes into the PR text under For Team B.
- 07:22 ba3803dbe ALL 122 PASSED but conflicts again (T25 #1975 landed). Plan: take main's outskirts.js/.bin/drape + drop my build_outskirts/worst-first changes to stop racing.
- 07:30 DECISION: split. Wider grid (terrain.bin/json 631 cols, build_terrain --widen, build_outskirts by_river, shoreAt, my ring/skirt) saved on branch claude/t01-wider-height-grid (= ba3803dbe) for NEXT ROUND, on top of T25 #1975's/T08's edge code; wider at once to W+S+N(-5200); say it in PR for Team B first. This PR = only ground inside: main's terrain.bin/json, outskirts.*, drape, bridges, vite.config, build_terrain, build_outskirts, worst-first (row 51 strike in next round).
- 1906799: merged #1963, ground recomputed, run bemzydf11
- NEXT ROUND FIRST (coordinator 07:42): cracks fine/far ground along the whole border, before the wider grid: z -3565 x -3208 (+-25), x -3110; x -5008 z 2495..2510; also z -3568 x 330,510,800. Needs a check that walks the whole border. First see whether t08-edge-seam landed.
- 08:05: T08's branch claude/t08-edge-seam (active, 07:35) closes the whole border incl. a check in beyond-edge. Do NOT build it. When it lands: look at the coordinator's places on main; only repair what is left; then wider grid on top of edge-seam.js (it uses inner's bounds).
- PR 2013 opened
- round 46 on t01-street-ends: dead_ends() in level_streets, tips off >1 m 796 -> 654, quick tests ok; pictures wa/wb
- PR 2013 conflicted with #2022 (T24): merging main on t01-round45, recompute, short run. Round 46 waits on t01-street-ends (script committed, data not recomputed).
- 48732f7f1 merge+ground, run b6x4di360; then replace @TESTS@, push to claude/t01-level-house-plots, PATCH body of 2013, delete branch claude/t01-level-house-plots-tested
- from issue 1422 via coordinator: step along x -5008 at z 530, 8.66 vs 7.44 m, before #2016: check on main
- run via land.sh (tests, then push+body)
- #2013 MERGED. round 46: c30834046, land46.sh runs tests and opens PR; then subscribe + send_later. Then: cracks/edge at x-5008 (z 530, 2495..), (-3208,-3565),(-3110,-3565) on main after #2016; answer nothing in 1422 unless sure; wider grid. Weekly 91%: only half-hour jobs.
- PR 2079 opened (round 46)
- 12:25 edge places checked on main+46: all closed. 93%: start nothing big. Next (needs >half hour): wider grid on edge-seam.js; tram humps; paving hill (-1505,969)
- 12:47 paused at 94% until 29 December 13:00 CET (owner, through the coordinator: limit 95%). Nothing open, nothing running.
