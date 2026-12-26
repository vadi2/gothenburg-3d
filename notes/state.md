# T49 state (25 Dec, 12:10 UTC)
- #1529 merged. Branch claude/t49-brunnsbo (worktree riders/): Brunnsbo/Landala footways, Per Dubbsgatan aisle, riders' house corner fix, route test knows lanes + one-way, COURT at Margretebergsgatan's junction (needs: python3 pipeline/level_streets.py public/data /home/user/gothenburg-3d/data-raw, then build, underpasses/street-tilt/bike-routes tests).
- To do: lower missing/narrow/step limits after measuring; (-715,1684) line in docs/found/t49.md: check (test ran with that place); docs table; review; merge main; run-all; pictures; PR ("For Team B": T72 may add pavilion (-93,-2383); T62/T54 aisle at (-441,2184) gone).
- Overlap of paths with streets: 15.5 km in data, handled by src/traffic/walls.js (cars keep off), path drawn on top: no action.

12:45 merged main into brunnsbo, run-all running -> S/ra.txt; then photos (kb/ka junction saddle, t-*-top), PR
13:12 PR 1582 acc9b96ff8fcce7a9fab9e766ea3c2801ba26de49dcd7b419ed1cf4fe330f972 open, auto-merge on; next: ground at (2006,2601) (2239,3255) (-1249,-550) on new branch
13:35 branch t49-ground-by-paths (on top of brunnsbo): COURTS Mölndalsån done+pushed; Lindholmen (-1249,-550) is NOT a fault: game keeps land >=2 m above sea -> correct docs/found. running: md pictures S/mb*,ma*, route test S/br3.txt. next: steps (-1251,695) (-2685,93) (-1734,-78) (-371,-1500)
13:13 PR #1582 MERGED. t49-ground-by-paths: rebase its 1 commit on origin/main after run3.sh is done, rebake terrain-fine only if terrain/roads differ
13:35 COURTS Mölndalsån DROPPED (grass through the street, steps unchanged). next: read steps.txt
13:50 new branch claude/t49-steps from main (t49-ground-by-paths abandoned; remote delete refused 403, leave). probe up/drawn.mjs -> drawn.txt
14:00 t49-steps: path-rise.js climbs to track beds, tram-platforms.js keeps off all cycleways, test follows the route; run4.sh -> br4o/br4.txt plat-*.json
13:55 t49-steps: level-paths.js (raised paths meet streets), pastEnd in plan.js, onGround rails in path-rise; now 4 COURTS boxes for humps -> gr.txt/br7.txt
14:26 t49-steps committed (15 steps, bridge-heights check), review agent running, cinematic photos sca/scb; photos std sta*/stb* (tramtop best). then merge main, run-all, PR
14:50 t49-steps: review findings fixed, main merged; walk 752->628 none new; round 2 review, then run-all (S/ra2.txt), pr body from pr-new.md; photos sca/scbtramtop.png (cinematic 19:15), sta/stbtramtop (std 14)
14:52 review round 2 clean; run-all -> S/ra2.txt, photos md in S/ph.txt
15:25 t49-steps 6800ca397: run-all all ok but city-sense (3 play+play, also on main; T22 branch t22-playground-once repairs). NO PR until that is on main; then merge main, run-all, PR (photos in ph.txt). meanwhile: classify walk-new.json steps, more work on same branch
- 16:26 t49-ground (on top of t49-steps) = ground LANDS, passages.js, maritime terrace; review next, then ff t49-steps, merge main (T22 repair is in), run-all, PR
- review 1 of t49-ground repaired (7 findings) and pushed; review 2 on fa48ab273..HEAD running; then merge main, run-all, PR (photos: szahog/szbhog Cinematic 19:15, sva/svb)
- review 2 repaired + pushed; review 3 (small) running; then merge main, run-all, PR
- main merged + rebaked (f. ways_down/underpass code of T24 combined); run-all next
- run-all 1 failed: rondo path + landings; repaired (4529d6841), main merged; small review 4 running, then run-all
- review 4 clean, rebaked; run-all 2 started
- For next round (coordinator, 25 Dec): (1) long waits of cyclists at lights (490,-735)/(529,-638), 69 s on main run 51816027360: look first, riders.js crossings are mine; (2) lanes west of Grimmered drawn as yards (#1670), no bike route knows them -> found/t49.md
PR text ready: pr-g.md (TESTLINE to replace); short run on 6bbd9c21f in runall.log
PR 1717 open from claude/t49-ground (caa0f176c), auto-merge asked
#1717 merged. Now branch claude/t49-lights-wait: riders walk round standing cars (jam), time to cross (ACROSS), flee; tests in tests/cyclists.mjs (QUICK env line must be removed!)
Round t49-lights-wait: cause = driver stops nose on the path & waits for cyclist, cyclist waits for car. Repaired in riders.js. Next round found: 291 places where a cycle path crosses a lane drivers do not know as crossing (up/unknown.mjs, up/unknown.txt) -> lane.zebras; queue at lights (515,-709): head of queue room 0, misses greens, rarely total lock (T14 -> docs/found/t14.md)
21:15 Review round 1 repaired (riders-r5.js = safe copy). Old: 41 waits>30 s in 45 rides (up/m_old.txt); first version 21; cause of rest: car rolls on a little -> jam reset (CREEP=1 now). Measuring r5 -> up/m_new2.txt. Then: city.sh for "through a car" share, review round 2, merge main, run-all, PR.
r5 measured: 0 waits >30 s in 45 rides. Now city.sh r5_ x4, old_ x4 -> up/r5sum.txt
round 2 repaired (riders-r6.js). measuring r6: up/m_new3.txt, up/r6sum.txt (city.sh)
round 3 repaired: riders-r7.js; measuring r7 -> up/m_new4.txt, up/r7sum.txt
final riders-r10.js; committing, merge, run-all -> runall.log, PR text pr-w.md
22:30 branch rebased on main & pushed; main red (city-sense, stutter, histories): waits for #1759 to land, then merge main + run-all + PR (pr-w.md). Meanwhile next round: branch t49-crossings-known
22:55 zebras round: branch claude/t49-crossings-known (uncommitted in riders/): unknown 291->2; queues+cyclists pass. measuring up/onpath.mjs (old: standing 1857 moving 2081, cyclist in car 12). send_later set for #1759
23:00 #1759 merged. lights-wait merged with main; run-all running -> runall.log. zebras committed on t49-crossings-known: standing on paths 1857->470; check (-3940,3455) 172->221; needs test+review
PR 1809 open, auto-merge
23:45 t49-crossings-known committed w/ test (0 of 4964 unknown, 208 ms in headless build); queues test running; review next
#1809: conflict t14.md solved in worktree mainchk (branch lights-wait checked out THERE); short run -> runall2.log then push + new Tests line
00:09 UTC: #1809 run in mainchk still at its end (smoke repeats alone after OOM); new check-in ~00:59. crossings-known reviewed clean, pushed, waits for #1809's merge.
00:3x: conflict t49.md solved in mainchk, short run runall3.log; then Tests line + push
01:0x: #1809 pushed 796d13ff2, auto-merge on. Next: Formansgatan + tomb path points
footpaths script committed on crossings-known; after #1809 merge: new branch from main, cherry-pick commits after lights-wait, run footpaths_by_photo.py, level_streets, review, run-all, PR
00:24 #1809 MERGED; rebasing crossings-known onto main
crossings-known-2 = the branch for the PR (on main b7641f090). photos up/v/o-*.png n-*.png (std 14:00). review of footpath part running; then merge main, run-all (runall4.log), PR
pr-x.md = body for crossings PR, fill @@REVIEW@@ @@SMOKE@@ @@TESTS@@
coordinator: footpaths through shed (1920,2660) and pump house (-4176,1566): checking (up/ovz.py), for crossings PR or found/t49
AFTER review f1: add to PATHS in footpaths_by_photo.py: ([19163,-26544,19228,-26690,19291,-26666,19218,-26522] -> [19033,-26596,19038,-26660,19060,-26735,19100,-26730,19255,-26662,19291,-26666,19218,-26522]) # Krokslätt garden (1920,2660): no path through shed; walk along western house + south of lawn (photo 2025). Then data, level_streets (fresh terrain-fine from origin/main), build, look (up/ovz.py for overlay), run-all, PR pr-x.md
note in docs/found/t49.md: outskirts.bin path 931 through pump house (-4176,1566): photo shows no path, only pipes (#1835)
01:1x run-all on ee1c84eab in riders -> runall4.log
01:50 run-all: only closed-streets failed = red on main (docs/found/t22.md, T22 repairs far-yards.js:66). crossings-known-2 waits WITHOUT PR; when repair on main: merge main, run-all, PR (pr-x.md; smoke seen ok). Meanwhile branch t49-ground-again (terrain-fine catch-up)
ground remade looked good (go-/gn- pics); decision: include terrain-fine in crossings PR (after merge of main rerun level_streets on it). waiting for t22-deck-cars
02:0x run-all -> runall5.log on crossings-known-2 with ground; pr-x.md must be edited: ground part
02:3x all 117 passed c646bfb1a; roads conflict merged; short run runall6.log -> then PR
02:5x short run: only keyboard failed (known flake on main; repair on t22-tree-crowns). crossings-known-2 waits; check-in ~03:30. Meanwhile branch t49-slant-crossings in S/mainchk (based on crossings-known-2)
Linnegatan: seg 15950 w110 wrong -> 56 (inner edge code 0 not 3066), 15952 w35 -> 54 (outer edge code 3068). up/cross.py. cause street_widths.py EDGE; checking city wide
03:0x BIG: 17 km of cycle path under the street beside it (up/under.py; 378 pairs). next round = script pipeline/kerbs_by_paths.py: street w/shift from surveyed kerb on path side + other side. branch claude/t49-kerbs-by-paths
03:2x kerbs-by-paths committed in mainchk (contains crossings-known-2). Plan: ONE PR of both from claude/t49-kerbs-by-paths, body pr-x.md extended. review -> merge main -> run-all -> PR
03:24 mainchk merged main+kerbs v2 (94 pieces), next: re-review, run-all, PR body pr-y.md
03:45 run-all on aa3656cd6 in mainchk -> runall7.log; then fill @@TESTS@@ in pr-y.md, push, PR title 'Streets off the cycle paths beside them on 10 km; drivers know every crossing (T49)'. next round: grass strips between street and path (T45's line, 35 km)
04:15 doors repaired by main; run-all on a6fa287dd -> runall8.log
04:44 PR 1928 open, auto-merge
04:45 round: claude/t49-kerb-strips in riders; fill gaps <=0.8 m street<->path with paving, up/strip.py measures
26 Dec 05:xx: #1928 merged. t49-kerb-strips: code done, pictures ok, review running, then run-all+PR
05:3x run-all running on kerb-strips, log up/runall.txt; then PR (body pr-ks.md), photos s3/s6 stb->fi
NEXT ROUND (branch claude/t49-ride-side after kerb-strips PR): divided paths (f 2/3) with guessed w 46: the survey's pair of 3072-ish edges (~2.4 m) is the RIDE half only; now the 4.6 m is centred on the pair/at the kerb.
 Put ride half on the pair, walk <=2 m beyond (dividedPath: walk=min(2,w*.43)). up/pe.py lists them (off 11 km; pictures up/v/in3.jpg confirm). Also: Karl Gustavsgatan 19267 w58, Södra Vägen 20033, Första Långgatan 9575. Robertshöjd after #1910.
05:5x run-all on e2d9f26c6: only city-sense failed (garden thing inside another 5>4), red on main (#1938), T22 repairs. PR for kerb-strips WAITS for that. Photo lines up/ph.txt
06:19 kerb-strips A+B: committed 02f7ea479, pictures ok, PR body pr-ks.md drafted (placeholders), review of ride_side running. Next: repairs, merge main (recipe on roads conflict), run-all, open PR
06:57 review round 3 clean; main merged; run-all running -> /tmp/claude-0/s/646766523543/scratchpad/run-all-ks.txt; then PR from pr-ks.md
07:33 coordinator: Grimmereds by streets x -5000..-4130 z 4350..5150 next, one small PR (T49), see beyond_edge_streets.py
land.sh running (merge+data+run-all+push+PR), log land.txt; then auto-merge, subscribe, check-in; then Grimmereds by in mainchk
11:05 grimmereds: streets in data (mainchk, uncommitted->commit), next RED in grimmered_grounds.py, level_streets, build, look, review, run-all, PR; land.sh round 2 running
11:50 merged grimmereds into claude/t49-kerb-strips (one PR); data.sh = data recipe incl. both; land.sh must call data.sh; pr-all.md body
12:15 merging main 28f445c97 (uncommitted MERGE), RED lanes removed, data job; then pics -> photo pair -> fill @PHOTOS@ in pr-all.md -> commit -> land.sh
12:43 committed; land.sh FIRST=1 running -> land.txt; then auto-merge, subscribe, send_later
12:49 PAUSE until reset 29 Dec 13:00 CET (coordinator, 95%). Branch pushed. land.sh (25837) frozen; finish.sh opens PR if run passes; no new run. If not landed: merge main, data.sh, run-all, PR with pr-all.md
12:48 the run DIED after 4 min: freezing land.sh ended its task and took run-all with it (my mistake). No PR. After the reset: fetch, merge main, data.sh, build, run-all, PR with pr-all.md (land.sh without FIRST does it all).
