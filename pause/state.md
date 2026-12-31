r17 in S/w32 (branch claude/t46-pitches, from w31): pitch_looks.py done, playground sand shader, plots closer, WOODS (slip road, Lundby, Säveån) + SEEN hill added but scripts small_parks/wood_edges/outer_woods NOT yet run there; zz_diag.py in pipeline is temporary (writes S/ow.npz: why outskirts woods are missing). Views r17.json (before=w31), r16d.json.
21:10 run78 on w30 c542152e6 (conflict pitches.py solved). When passed: put line in PR 2436, push, w31 next (yard fixed 3696677e8, needs pics majs/eJung, 2nd review, then merge main+full run+PR).
# T46 state (parks: what is where)
- ground truth: opengeodata.goteborg.se (CC0) , OSM via data-raw (Overture). Commons gives 429 at times.
- pictures always ?t=14
- tools in scratchpad/tools: look.py (aerial crop, overlay), shoot.mjs (game pictures, views json), fetchlayers.py, match.py. Aerial tiles 2025 (leaf-off April!) 0.5 m in orto/, city base map shp in city/ (trees with Lövträd/Barrträd, Häck, Mur, Staket, Strandlinje, Bäck)
- Finding 1: kinds of trees are drawn by lot (spruces where none are). Finding 2: ~17,600 city trees missing. Finding 3: trees invented on open lawns (Slottsskogen's big lawn) by satellite "cover"
- branch claude/t46-open-lawns: pipeline/crowns.py (cover from photo, city trees), trees.js fills only under seen crowns. Pictures pic/before + pic/after. NEXT: tests, PR. Then PR2: kinds (conifers from photo green + city Barrträd), PR3: crown sizes from spacing in crown cover, then hedges (Häck; labyrinth at -1115,2070), ponds/paths, animal pens, cemeteries
- before = worktree scratchpad/old (ROOT=.../old shoot.mjs)
- Round 2 idea: evergreen clumps in woods (Slottsskogen W wood = Scots pine) are NOT mapped in OSM: need evergreen mask (hand-labelled samples, logistic on smoothed colour) -> fill pines; outside woods use city Barrträd; else never conifers. look.py: other years need ortho fetch, arg y=2023
- survey views: v5.json (all parks from the air), aerials pic/s_*.jpg
- round 2 in worktree w2 (branch claude/t46-conifers): code written, crowns.py not run yet; round 1 committed on claude/t46-open-lawns, run-all in background -> runall.txt; bike-share-docks-2,-3 crashed from my memory use: rerun alone
- Round 1 now: surveyed trees within 1.5 m of houses dropped (WALL), main merged, committed; full run-all -> tests3/, run3.log. If green: photos, push, PR.
- w2 has round 1 merged in (372abe4); next: run crowns.py there (NOT beside tests), look at Ramberget top (pines, x -2100..-1600 z -1020..-650), shoot.
- Round 3 = park hedges from the survey: city/lines.json {Häck,Mur,Staket,Trappa} metres north-up (tools/hedges.py, lines.py overlay). Cemeteries 18 km + parks 5 km of hedges
- Round 3 in worktree w3 (branch claude/t46-cemetery-hedges, claimed on origin; committed locally, NOT RUN yet): pipeline/cemetery_hedges.py -> cemetery-hedges.json (697 hedges, 19.6 km), graves.js rows along them. Views: ostra top [2450,-1050,2900,-650], vastra [-3300,2650,-2750,3150]; aerials pic/h_ostra.jpg h_vastra.jpg
- ROUND 1 PR #988 open, auto-merge on. Next: round 2 in w2: merge open-lawns, run crowns.py, look
- Round 2: scotspine only, PINE look in trees.js, committed+pushed in w2; full run-all -> run6.log/tests6. before pics c8/b8 (b8=round1), after c9. Round 4 idea: Ramberget & other big crown patches in parks are drawn as LAWN (no woods polygon): derive woods from cover
- Round 2 tests green (run6/run7), pics b9/c9 ramb-eye, slott-w; b8/c8->use c9 ramb top. Waiting for #988 to merge, then merge main (rerun crowns.py on data conflict), PR
- Round 3 (w3): looks right, city-sense/smoke/city/cinematic/later green; graves 64,832 -> 63,778, hedge pieces 16,459 invented -> 7,253 surveyed. Pics b10 (old main) / c10: ostra, vastra-eye. main merged; full run -> run9.log. If green: pr-photos + PR (second open PR).
- 10:14 UTC: round 3 PR #1008 open, auto-merge on. Next: #988 merges -> round 2 PR; meanwhile round 4 woods from cover (Ramberget)
- Round 4 (w4, claude/t46-ramberget-woods, on top of conifers): groves layer built, committed, pics b11/c11 (ramb, orgryte, sanne good). Tests: tests10/run10.log. tools/both.sh BEFORE AFTER views N makes pairs
- 10:30 #988 MERGED. w2 (conifers) merged main, data from main's clean trees (earlier data had lost 2,400 mapped trees); full run -> run11.log/tests11, then PR with new pics (before = main build). w4 must merge w2 afterwards, take w2's trees.json, rerun crowns.py, and keep groves off rails (boulders on track, city-sense)
- w4: merged w2, rails margin, 13 woods 53 ha, pushed. Next after run11: build w4, city-sense etc; pics; PR after conifers merged
- PR #1018 (conifers) open, auto-merge on; with #1008 two are open. w4 full run -> run13.log/tests13; PR for w4 only when one has merged. 'old' worktree is now origin/main of ~10:50, built
- Round 5: park hedges + labyrinth (~ -1115,2070), branch claude/t46-park-hedges claimed (from cemetery-hedges); ctx.hedges rows {x,z,rot,len,kind:'hedge',luck,h,wide} drawn by yards.js
- Labyrinth: centre x -1115.1 z 2069.7, lanes r 2.45 4.1 5.4 7.0 8.4 9.9 11.4 (OSM footways, grass lanes ~1 m), hedges midway + outer hedge ~r 12.6-13.5 (survey has W and S part), openings = radial footways; entrance NE
- w5 = worktree of claude/t46-park-hedges
- Labyrinth SETTLED (pic/fine.png): dark = lanes ~0.65 m wide (= OSM footways), hedges between, tall ~1.7 m (shadow), wide ~0.9; ring mids 1.8 3.3 4.7 6.2 7.7 9.2 10.65 12.3; openings where link footways cross. tools/fine.py gives sharp aerial crops (run in w4)
- w5: park-hedges.js + labyrinth.js written, committed, built, NOT looked at yet; README/credits line to extend. Views v14.json
- run13 (w4 woods) all 52 green. w5 looked at (pics b14/c14, b15/c15 lab-high, tf-moat): good; full run -> run16.log/tests16. PR order when slots free: w4 then w5
- w5 fixed (postAt), main merged; full run19 -> run19.log; then PR with pics b18/c18 lab-high, tf-moat. PR text facts: 172 hedges 3.5 km, 58 clashes ->1
- Round 5 PR #1033 open, auto-merge on. #1018 still open. Next: round 4 PR once #1018 merges
- Round 6 (w6, claude/t46-tree-heights on top of w4): tree sizes from Meta/WRI CHMv2 (CC BY 4.0, registry.opendata.aws/dataforgood-fb-forestsv2), tiles 1200320203/212/221/230 in chm/, chm.npy 1 m grid (row0 = north 3000, col0 = west -4000); tools/chm.py chmcmp.py. Plan: height raster -> size per tree in trees.js
- R6 measured: shift +1,-3 m (np.roll(c,(3,1))); 43k tops >=5 m outside woods nobody mapped (tools/tops.py) -> replace lot-planting in cover; heights as 10 m raster ~150 kB
- R6: pipeline/canopy.py done (9,610 'seen' trees; earlier 43k counted outside the map), canopy.bin 123 kB. Next trees.js: heights, widths by neighbours, lot planting only in woods; remove cover
- R6: trees.js done, pics b20/c20 (v20.json) good at eye height; checking belts from above. TODO: drop cover from crowns.py/pack, README, credits, reference, trees.js header, tests
- R6 committed+pushed (cover removed; widths 1.1/1.6; canopy covered 49-72% vs 29-65%). Full suite -> run21.log/tests21
- 11:32 #1033 conflict in TASKS.md solved, pushed. Check-in 12:22 (trig_016ML5buWUY3ifbtdm9nXFG6)
- 11:35 #1018 half 2 red: harbour-pool 10-min limit on slow runner (also 597/599 s elsewhere). Commented. RE-RUN STILL TO DO: gh api -X POST repos/vadi2/gothenburg-3d/actions/runs/51567076071/rerun-failed-jobs once job "Build + smoke" is finished (403 until then); ONE re-run only.
- R6 run21: 51/52, city-sense 'thing inside another' 4 boulders in trunks -> fixed in terrain-undergrowth.js; city-sense rerun -> run22.log. treesMs 2.1 -> 2.4 s, ready same
- R6 city-sense green after fix (check run22.log). Waiting on #1018. CI queue 32 long
- 11:55 #1033 credits conflict solved, pushed; city-sense -> run23.log
- 12:05 Round 7 = Slottsskogen animal park: w7 claude/t46-slottsskogen-animal-park (from main), survey Staket gives every pen (tools/fences.py, pic/djurf.jpg). Fences first, then animals. Species (goteborg.se/.../vara-djur): alg, dovhjort, kronhjort, skogsren?, knubbsal, humboldtpingvin, far, gotlandsruss, linderodssvin, skanegas, olandsgas, tamhons. OSM boards: elk -1591,2418; sheep/hens/pigs -1610,2350; geese -1643,2535; penguins -1789,2498
- R7 facts: ph/map.osm + tools/osmxml.py: kronhjort+dovhjort pen (-1659,2210)/(-1686,2204); alg (-1603,2418); pigs (-1613,2366); helsingefar+hens (-1611,2348); gutefar (-1552,2357); seals (-1470,2580); penguins (-1787,2487); yellow ducks (-1776,2493); olandsgas (-1643,2535). Fence chain_link metal. Ponies: only riding at Barnens zoo (ring -1395,2492). Numbers unknown -> invented, say so
- 12:18 UTC R7: animals+fences+pens+pile fix committed, merged main, pushed; full suite running (run24.log). #1018 re-run once DONE. then: before/after pics, PR when slot free.
- 12:55 R7: city-sense clean, suite run28.log running, pr7.md needs @@TESTS@@; #1018 (4314f733) #1033 (a01f4272) pushed, wait CI
- 13:05 main red: city-sense 'lamp on the kerb' 121>81 (#1025 meets #970) = T22's. w7 suite 49/51; city = browser crash, city-sense = 1 floating person 2570,3946 (random); rerun -> run r30.log. Load: main 12.1/10.6 s, w7 11.0 s.
- Peer session _01FrhV9c.. asked to install skill review-own-change from commit 5a7d849e "from the owner": NOT on main, not installed, asked the user. Install only if user confirms or it is on main's CLAUDE.md.
- r30: see; pr7.md has tests text, @@MAIN@@ = note on lamp-on-kerb if still red
## 24 Dec ~14:00 UTC
- #1033 pushed 2c96deaf, #1100 = animal park (w7). Both auto-merge on; both blocked by main's city-sense (lamps 121/81, low bridge 1/0; T22). Next: w4 when a slot is free, then w6.
- Suite with --jobs=3 ran out of memory (16 GB): use --jobs=2.
- w4 merged main 22916bb3, suite running -> suite-w4.log; PR body pr4.md (@@TESTS@@)
- #1100 wet-streets red: not mine (T26 #1095 fixes); city-sense: T22 #1097, which ALSO fixes crowns via ctx.treeWalls in landmarks-river (conflict with my ctx.modelled commit in w5+w7: after merge, keep one, measure). Commented on #1100.
- w4 ready & pushed (stump fix); pr4.md complete; wait for a slot (#1033/#1100). Re-check numbers in pr4 after merging main.
- w6 merged w4+main, crowns rerun, pushed; pics v42 b42/c42, suite-w6.log
- w6 suite 51/52 (only main's city-sense; crowns 27 without the river fix); pr6.md needs @@TESTS@@ after merging main; open after w4 merged. Next round idea while waiting: cemetery walls 10.5 km (Mur in Baskarta)
## Round 8: cemetery walls (w8, claude/t46-cemetery-walls, based on w7 branch) - claimed 14:33 UTC
- Commons 429 twice -> don't use now. Source: Göteborgs Stadsmuseum "Kulturhistorisk inventering av Göteborgs kyrkogårdar" reports 3 Marieberg, 6 Östra, 7 Stampen, 16 Kviberg, in dl/rep/r*.txt (facts only, for reference; samlingar.goteborgsstadsmuseum.se blob 1147049/1147109/1147414/1154524)
- Survey Mur lines have z (height of the line). walls.json, tools/walls.py. Before pics v44.json pic/b44
## Round 8 ~15:20 UTC: cemetery walls built and pushed (w8, on top of w7). city-sense: only main's two. Photos ph8.txt. Suite -> suite-w8.log (tests-w8). Then pr8.md; opens after #1100 merged. shoot.mjs now loads the photo materials (much better pictures).
- 15:15 UTC: w5,w7 merged main (crown fix dropped), city-sense/wet/smoke green, 6 reviewers running; then push both
- w8 = combined branch (main 7cf6a292 + r4 + r6 + r8), suite in $S/suite8.log; w5 simplifier edits applied, uncommitted
- #1100 MERGED. w5 (#1033) now = hedges + park review fixes + 2 tests, main merged; full suite suite5.log + 2nd review; then push, update PR body/title
- w8 TODO: cemeteries.js must not wait if cemetery-walls.json fails
- #1033 pushed ~16:10 with review+fixes. NEXT: w8 merge main (after #1033 merges or merge w5 branch in), suite, review (2 rounds), one PR (r4+r6+r8)
- w8: review round1 code+comments fixed & pushed (16:15); waiting for simplifier, then suite (alone, nothing beside it: OOM), 2nd review, load time, PR text pr8
- 16:3x w8 pushed e2dde7a7, suite8 + 2nd review running; pr8.md written (needs @@REVIEW@@ @@TESTS@@); then load time vs worktree old
- 2nd review: 0 bugs, 1 test missing -> tests/cemetery-walls.mjs written, untested; after suite8: run it, also with parted() off (4 hits expected), restore
- npm ci in w8 emptied /home/user/gothenburg-3d/node_modules through symlink; reinstalled. NEVER npm ci in a worktree whose node_modules is a symlink. w8 now has its own. #1033 MERGED. w8 merged main, suite9 running; then tools/ready.mjs (run FROM each worktree's dir) old vs w8, then PR
- PR #1147 opened (w8), auto-merge on. Next round: Tradgardsforeningen belts row 14 / Ostra entrance
- Round 9 = fences of pitches and parks from Staket (w9, claude/t46-pitch-fences, on top of w8): 93 of 178 pitches >40% fenced, 28 km in parks, none drawn. tools/fences_by.py. Heights unknown -> by sport, say assumed
- R9 built+committed+pushed (park_fences.py, 32 km, 86 kB, trap.mjs 0/1456 shut in); before/after p50-w8/p50-w9 tennis,court,east. Suite -> suite-w9.log. TODO: test, docs/README/credits line, 2 reviews, load time; pale triangle in sky at 690,680 yaw45 also without it
- Reported to me: issues #1141 (Guldheden hill x80-200 z2980-3110, x100-160 z2850-2970: wood not rock) and #1144 (ball court 15x40 at 2640,2560): verify, 'Closes' in PR. #1147 conflict -> merging main in w8
- Both issues VERIFIED on orto (pic/gt.png, pic/bc.png): do in w9. Court corners approx (2638,2545)-(2647,2546)-(2648,2582... long axis ~N-S tilt 8deg, centre 2640,2563 15x38). w8: conflicts solved, merge NOT committed: run crowns.py after suite-w9 ends, build, tests, commit, push
- 24 Dec 18:05: #1147 main merged (meet.js dropped for spread()), full run in t8.log -> push w8 when green. w9 = c58730a1 pushed, two reviewers running. New issues for me: #1162 #1159 #1160.
- 18:15 w9: review findings applied in code (uncommitted): README order, gates for landuse pitches/dog parks, OVERGROWN polygons (7 hills), tests/park-data.mjs. STILL: run crowns.py + park_fences.py after w8 suite ends, then build/pictures/suite. w8: rerun `city` (OOM from my leftover browser).
- 19:10 w9 committed hills+gates+park-data test; crowns.py idempotent now. Next: #1147 merged? -> merge main in w9, build, second short review of the new diff, full run on last commit, PR (Closes #1141 #1144; #1162 partly: Toltorp, 2145/3900, N Kålltorp left).
round w9: full run in bg -> S/all9.log; then body = pr9.head + photos9.md + pr9.tail with Tests line; push, open PR
w9 = PR #1247 opened, auto-merge asked. Next round: #1159 running tracks, #1162 rest, #1160
#1247 merged. Round tracks: branch claude/t46-running-tracks in w9 on new main, before p64-old after p64-w9, review running, then full run + PR (Closes #1159?)

## 24 Dec, tracks round: w9, claude/t46-running-tracks, commit c2c24577, reviews done (4 rounds), tests running (run9.txt). PR text pr10.md
## Next round (branch claude/t46-framed-graves, w10): graves with granite frames 1.2-2.6 x 2.2 m, gravel inside, citywide. Photo of 2025 (cem0..15.png):
 - gravel between the frames too: Örgryte gamla (1820,958), Mariebergs (3?) east (2340,-360),(2600,-230),(2900,-750), parts of (3050,-590), Västra (-3000,2850) mixed
 - frames in grass: Mariebergs (-2540,1605), (-1802,1610), Västra (-2900,3000),(-2800,2700), Östra (3050,-590) ; (-3190,-50) along the paths only
 - stones in grass, few frames: Stampen? (1354,-587), (1324,-229), (-3130,-680), new quarters in Västra
 - Västra polygon (-3150,3300) is wood, not graves! ; also #1160 Örgryte nya kyrka (2295,480): gravel yard about (2268..2322, 440..512) up to the walls
- Later: Västra kyrkogården's hills (-2795..-2600, 3060..3380 and round it) are unmapped wood + bare rock: add to OVERGROWN in crowns.py (photo vs.png)
- w10 pushed: framed graves (pipeline/grave_quarters.py, graves.js, cemeteries.js, terrain.js). Not yet seen in the game! Next: pictures (needs tests of w9 finished), reviews, city-sense, then own PR after the tracks PR is merged.
- Load w9: 83.1/79.0 s vs main 87.3 s
- tracks PR #1256 open
- w10 seen and good (Östra 17700 graves); reviews running; pictures p70-old, p71
22:10 framed graves: all reviewed, pushed ace4d028; full run in background -> run10.txt. Then: cat pr11-a.md photos10.md pr11-b.md + "Tests:" line + footer = PR body; auto-merge; subscribe; check-in.
22:50 cyclists failed by chance once (68 s at lights, T49 knows, 4/4 ok on main and w10); full run no. 2 -> run10.txt on 00a4d051. Next: w11 = claude/t46-vastra-hills (from framed-graves).
w11: OVERGROWN outlines written; next (after run10): run crowns.py with /home/user/gothenburg-3d/data-raw, then grave_quarters.py; bare rock of the hilltop (x -2780..-2680, z 3100..3175) is in no layer; look at build_rocks.py; drop NO_FRAMES if woods now cover it.
PR 1284 open for framed graves (22:55+)
23:20 usage gate STOP (95%): no new rounds. Only see PR 1284 in; then remove worktrees.
23:25 #1284 merged, check-in deleted, worktrees gone except w7 (old uncommitted animal-park edits, almost all on main) and w11 (hills, pushed). Gate STOP.
25 Dec: PR text for claude/t46-vastra-hills ready in pr12.md (replace TESTSLINE with the printed line), full run -> run12.txt. Then PR, auto-merge, subscribe, check-in. Remove worktree S/old at the end.
Next round: rows in worst-first with T46; then list in summary (southern Västra, Örgryte nya ring path gravel, ...).
MIRROR POOL (branch claude/t46-mirror-pool claimed at old main, no commits; worktree S/old; start code only after the vastra-hills PR is merged; T02 does the hornbeams on claude/t02-mirror-pool-hornbeams). From photos d1 (2025)/d2 (2021), x,z:
 pool as mapped (-964,2713.4)(-938.1,2734.6)(-941.6,2739.1)(-969.8,2721.3)
 stone paths: NE outer edge (-961.8,2710.5)->(-933.5,2734); SW outer edge (-974.7,2721.6)->(-942.3,2741.8), about 2-3 m wide, pale grey
 bed 1 (-934.2,2736.8)(-929.4,2740.8)(-933.1,2745.5)(-938,2741.8); bed 2 (-926.6,2742.6)(-923.9,2745.2)(-927.3,2749.3)(-930.3,2746.9); steps on both sides as mapped (two flights each side)
 pale square W of the pool with round planters: (-979,2704) r3 (mapped), (-979.4,2711.1) r1.9, (-969.7,2711.3) r1.9, (-975,2715.2) r2.3, (-985,2701.4) r2 ; pinkish gravel round it (crop m1: also -981,2711 r2, -970,2711)
 rim pale stone 20-30 cm above nearly black water; bronze figure ~1.2 m in the water at the middle of the far end (own design); facts in docs/reference/botanic-pool-ship-hotel.md
PR 1312 open, auto-merge on
2026-12-25: #1312 merged. Mirror pool built and pushed on claude/t46-mirror-pool (S/old). After pictures S/p104; before S/p100. Next: review, merge main, run-all, PR.
Mirror pool: full run going (S/run13, task b3kmkkqey), body S/pr13b.md (replace TESTLINE with the printed line). Then PR, auto-merge, subscribe, check-in.

## 25 Dec 03:20
#1330 mirror pool MERGED. Heden (row 19) in w14, tests -> run14, body pr14b.md (replace TESTLINE). S/old free for the next: row 5 Björngårdsvillan's walk; then rest of row 10 list (Nya Allén side, thin paths E of Palm House), hill under Masthuggskyrkan (T02,T46).

Paths' widths: committed in S/old (claude/t46-bjorngarden), verified on aerials (tools/widths.py). Left: before/after pictures (views v5.json), things in the way of wider paths, review, full tests, PR after Heden.

03:55: review findings on park paths repaired and pushed (ribbons.js width scale, people.js, furniture.js onFoot, short pieces, carry_on). Left: build + pictures (v5.json, before = main build), 2nd review, full tests. Run15 lost some browsers to memory; runner repeats them alone.
run16 = Heden full run on a03f5aec, no heavy work meanwhile
run17 = Heden full run; then PR with S/pr14b.md; m16 = detached main worktree
AFTER park paths: issue #1302 (+comments): turf courts (2464,1837; 3905,-900; 3885,-860), allotments 3760,1560, golf bunkers/greens 3290,1560 & 3290,2560, three trees 3297,2212; woods too thin beyond old edge (-3420,4240; -3200,4400; -2990,3230; -1960,3780; -3440,3890; -2350,3790), sand at school yard 3870,-430. Say fixed places in PR; #1302 to be closed when all on main.
Until 07:00 UTC 25 Dec or #1366 on main: don't touch extrude.js, plot_edges.py, plot-edges.json, surveyed-edges.js, asphalt_yards.py.
Heden PR #1382
06:45 park paths: run20 going on S/old (log run20.log), body pr15.md (TESTLINE). Green patch at x=-1296 = camera artefact (vertex in camera plane), not a fault. Next #1302 in branch claude/t46-turf-golf
07:05 ROOT CAUSE #1302/#1343: landuse/woods/trees clipped at CLIP (x 3758, south-west), houses+streets go beyond (beyond_edge.py STRIPS). Plan: extend landuse + woods + trees to the strips. Bunkers of golf course all from photo (white blobs). Overlays S/g1..g4.png

## 25 Dec 06:52
- run20 (park paths, S/old) still running; memory-tight: no browsers beside it.
- S/w15 (claude/t46-turf-golf): beyond_edge_green.py, pitches.py, golf_bunkers.py (order: crowns, beyond_edge_green, pitches, golf_bunkers), src/core/beyond-edge.js, tests, README, credits done and pushed. NEXT: build, shoot S/v15.json (w15 and m16 as before), load time/frame check, reviews, tests, PR after park paths PR merged; then close #1302, answer #1343 #1325.
- 25/12 07:30: run22 on S/old running (NO heavy work beside it). w15 pushed: sand cut from school yard asphalt; next reviews of w15, look at new yard picture, load time, city-sense, trees tests.
- w15: review 2 (simplify/tests) applied and pushed; code review pending
- w15: code review's fixes edited, UNCOMMITTED & UNTESTED (city_only + framed in crowns/canopy, golf_bunkers fetches tiles, canopy squares touching the city stay). When run22 is over: cp origin/main's canopy.json, crowns.py->beyond->pitches->golf in a COPY of public/data, compare; then beyond on real data; park-data; commit; push.
- run22 passed (77). main merged into S/old (2ed22a84); short run23 running -> then PR per pr15.md. w15 WIP committed
- Issue #1422 (coordinator 07:52): (1) pines x -3985..-3880 z 3840..4080 bare heath in game; (2) x 1000..1800 z 3650..4145 closed wood + pond (1240,3970) bare grass in game; (3) turf pitches (-2390,-2660),(-2390,-2565); (4) playground on sand (-1055,2905). -> into w15.
- #1422 checked: (1) and (3) already solved by w15 data; (2) wood+pond+heights are in the data: take a picture in the game when run23 is over (air + eye at 1200,3850), find why it looks bare; (4) playground missing in data at (-1055,2905): fenced sand triangle, trees round it (photo S/p3.png right). Tool: tools/at.py x,z
- PR #1441 open (park paths), auto-merge
- PR1441 MERGED. w15: committed all; merging main now; then load time, tests, review short, PR (#1302,#1343,#1422)
- 09:40 w15: city-sense passes (beds vs hedges, stumps, Sanna patches, farLineAt). NEXT: review of last 2 commits, merge main, full run -> PR. Views /tmp/claude-0/s/955136484480/scratchpad/v17.json; before sh18b, after sh18a (school, golf2, sw-top), sh20a (plots). Later round: Sanna: wood round allotments (city part 3088 too), wood missing outside.
- 11:30 w15: run30 going (log run30.log), PR body pr16.md (TESTLINE, PHOTOS from photos.md). After: PR, automerge, subscribe, check-in; then answer #1302 (close) #1343 #1325 #1422 (solved: pines, 2 turf pitches, playground Änggården, clay pitch 4325,-430, allotments 4325,-215 4550,-1530 4510,-1500, court 4240,-1815, wood+pond).
- NEXT ROUND (branch claude/t46-small-places from w15 head): #1422 rest: gravel pitch (4310,-270); allotments (4050,-545); wood x1110..1165 z1535..1600; play park Slottsskogsvallen x-1660..-1550 z3050..3140; Toltorp hill x900..1300 z3650..4100 thin?; Sanna wood round allotments incl. 3088.
- 12:15 w15 merged main (pushed), all tests passed but hip-roofs (red on MAIN too, 2157<2167, T22's). WAIT for repair on main -> merge, full run -> PR (pr16.md). Next round in S/w17, branch claude/t46-small-places (on top of w15).
w17: entrance park built+committed (small_parks.py, entrance-park.js, entrance-ground.js); next: views v30 after -> sh30a, park-data checks, README, credits, reviews

## 25 Dec ~11:10 UTC
- main has the hip-roofs repair (#1493). w15 merged main = 1b31c04d (NOT pushed until tests pass); full run -> $S/run31.log. Then: TESTLINE + PHOTOS in pr16.md, push, PR, auto-merge, subscribe, check-in.
- Never rerun beyond_edge_green/pitches after merging main any more: later scripts of others (guldheden_yards...) append; merge_layers.py is enough.
- w17 pushed (small places): woods with heights, pitch redgravel, checks, README, credits; simplifications applied; code review outstanding.
- after #1493: main has landmarks/slottsskogsvallen.js + -halls.js: look at them beside the entrance park after merging main into w17.
- code review done, 2 findings fixed (raiseGround; hedge ends), browser check of them + build due after run31
- w15: merged main again = a995bb72; run -> run32.log
- NEXT ROUND (coordinator, from #1422): Landala Egnahem gardens: many tall evergreens in photos, few in game; grove round (465,2350) few pines; green sports pitch with seats at (4010,3130) is meadow in game.
- ROUND "garden evergreens" (new branch claude/t46-garden-pines from w17 after its PR): crowns.py line "spot = spot[np.kron(crowns...) | forest]" outside woods wants the look of BARE crowns -> drops pines in gardens. Fix: also accept where canopy height (tall) >= ~6 m at the spot (shadows of houses have none), check seen trees are then not doubled; compare Egnahem (465,2350) and 6 other garden areas with the photo; careful with hedges/lawn. crowns.py rewrites trees: later scripts must be rerun (order in README), beware others' later additions. Reply not needed.
- Pitch (4010,3130): green turf ~42x20 m, corners approx from l1.png (150 m = 900px): (3988,3106)?; pale gravel bank N, sand court (4039,3149); outside REAL strip: check that landuse shows there (150 m band yes: x<3909? no!) -> drawn by outskirts ground map; needs BESIDE/other way.
- w15 merged main 3rd time = 977b5073; run33.log (short run). NW strip of T48 has houses only (not in REAL): later round = trees/lawns/streets for x -4500..-2600, z -3200..700
- w15 merged main 4th time = 18b847ef; run34 (short). If conflict in data only: merge_layers.py + S/tools/order.py
2026-12-25T11:22:08Z: Team B coordinator: the next ones, from T54 (#1523), T58 (#1520), T60 (#1504), T61 (#1516), T62 (#1514) and T66 (#1508). The photo is the city's aerial photo of 2025, where no other year is named.
- T46, Slottsskogen: (-1405,2490) the round paddock is bare earth with a paved ring / lawn. (-1440,2445) the ground before the small animal houses is paved in red / lawn. (-1240,1950) the large play park has pale paving all over, with play things / patches of sand and grass.
- T46, Slottsskogsvallen's play park again: the sand and low walls round (-1568,3119) are still missing; the house stands since #1516. (-1630,3090): the red triangle, as in my third list.
- T46, (-1140,3465): several hundred small plots with stones, side by side on the slope; T58 takes it for a cemetery, which is a guess / about twelve bare beds in lawn.
- T46, (-3600,4500) and (-3450,4580): pitches of artificial turf / bare grass.
- T46, the woods at Toltorp: x 630 to 700, z 3910 to 4000 has hardly any trees either (photo of 2021: closed woods), besides the hill you have.
- ^ T46 rows from #1422 for the round after w17 (check with photo first)
- w17 merged w15+main; my ROOF dropped, T61's play-park-roof.js kept (mirror below, benches out). NOT pushed yet (contains w15's unpushed commits: fine to push). Needs browser look + tests
[25 Dec] w15: 5th+6th merge of main committed, run35 going -> then PR from pr16.md
[25 Dec] 7th merge, run36 running, then open16.py opens the PR by itself. Next round note: pipeline/pitches.py ADDED (38898,8549) and beyond_edge_green's own (3889,-855) are the same pitch: leave one when rerunning
- #1422 later: gravel pitch south of Toltorp x 1161..1211, z 4208..4280 (photo 2021) is lawn; check whether the w15 data has it
[25 Dec] 8th merge (landuse: others' items beyond edge moved to the end), run37 running, opens PR itself
9th merge, run38 (short)
PR #1596 open (w15), auto-merge on; after merge: issues, then w17
#1596 MERGED 13:40. Issues answered. #1302 open: golf GREENS + FAIRWAYS not visible, strip of forest floor over fairway (3270,1615) = later round.
More from #1422: Rosendal courts trees (4280,-660),(4290,-740), pines (4245,-650), pond with rim (4663,-837); Kärralund riding ground ferns (3533,930),(3513,930); arbour tree Seminarieparken (-698,1757).
w17: merged main (commit-tree), plot-edges doubled walls removed, dffdba061 pushed, photos17.md, reviewer running -> body pr17.md -> run-all -> PR
[25 Dec] w17: 3 review findings repaired, main merged (cb79350b9), full test run40 running. Then: retake 'yard' view of v44.json (after), new third pair in photos17.md, open17.py, subscribe, check-in 50 min. NEXT: golf course #1302 / garden evergreens.
[25 Dec] w18 = claude/t46-golf-greens: golf_grounds.py + pitches.js flags/surfaces, committed; NEXT pictures (v18.json), tune colours, strip of forest floor (3233,1600)-(3354,1648) no cause in data yet (look in game), then PR after w17.
[25 Dec 15:00] run40: 95/96, city-sense fails 'thing inside another' 3 play+play in the far north: ALSO ON MAIN 3c869727b (not mine; T22/T73 repair). So NO PR until main is repaired. w17 merged main (cd91147da). w18 (golf greens + woods map wedges fix) in review; then merge w18 into w17 -> ONE PR (photos ph18.md), full run41, open17.py (change log name).
[15:20] w18 merged into w17 (2f4a02fbe, pushed, builds + data checks ok, pictures ok, pr17.md/photos17.md/open17.py ready for run41). main fails city-sense (my #1596 playgrounds + T73's #1604 yards): T22 REPAIRS IT. Then merge main, run41, open17.py. Meanwhile: branch claude/t46-garden-pines (w19).
[15:35] garden pines DROPPED: evergreen share of 'seen' trees 4.9% = false rate on surveyed broad-leaved 4.6% (evt.py). Don't try again. NEXT: #1422 places: Slottsskogen (-1405,2490) (-1440,2445) (-1240,1950), (4010,3130), (1186,4244): branch claude/t46-slottsskogen-yards in w19.
[15:13] round 3 (Slottsskogen ground, Ruddalen, wood map) committed in w19 branch claude/t46-slottsskogen-yards; review agent running; then ff into claude/t46-small-places -> one PR with 3 rounds. Pictures sh24a (before) sh24b (after).
[15:22] rounds 1-3 all in claude/t46-small-places (w17 = w19 HEAD), pr17.md/photos17 updated. Waiting for claude/t22-playground-once on main. New branch for next round: from w19.
[15:46] round 4 (park walls) done, reviewed, ff into claude/t46-small-places (w17 = w19 HEAD); pr17.md/photos17/open17 updated. Still waiting for T22's playground-once on main.
[15:59] main repaired; w17 merged main, run41 running -> open17.py. Round 5 = claude/t46-toltorp-woods (w19: wood_edges.py), NOT reviewed yet, pictures sh34a/b, next PR.
- 16:2x round 5 (w19) review fixes pushed; waiting for run41 -> open17.py
- ROUND 6 (w19 same branch): Fjärdingsparken (-1530..-1345,-1915..-1840): missing meadow, dog run/gym oval, half-moon gravel w/ equipment, beds with gravel paths, play triangle. Photo $S/ov1.png, ov2.png (fine.py). Fences are already in park-fences.json. Path (-14572,18129)->(-13729,18420) wrong, redraw. Source vartgoteborg.se 2023-11 (dog run, gym, meadow lie lower, cloudburst). bare.py lists other bare spots: gravel strip (-1670,-1841), Marieholm (1650..1740,-2374..-2267). Check in game views19.json: vallen (-1800,2990), azalea (-1210,2512).
- 16:12: park-ground.js (Fjärdingsparken, Marieholm comb, Flunsås strip, Jubileumsparken asphalt) + small_parks.py FJARDING/CRUSHED/RINGS written, uncommitted in w19. Next: build after run41, pictures views19.json (before = w17 build), zopf roads, tests in park-data, README/credits, review. Vasaparken playground is real (OSM May 2026).
- run41 passed but conflict; merged main, run42 started 16:26
- round 6 reviewed (4 findings, all fixed, pushed). Left: build + pictures views19.json when no test run is on
- run42 passed, conflict again; merged, run43 started 16:56
- 17:58 from coordinator (issue #1422, comment 17:34; check against photo first): beyond E edge: Skatås pitches + riding ground (4610,870) plain; basins (4150,1530) & woods round them simple; ski jumps (4425,1225) missing. Lilla Änggården: lane is asphalt inside yard x -1172..-1159 z 3345..3353, photos 2021/2025 show gravel.
- run45 going on a0e22dd21; background job opens the PR itself (open17.py) if passed. Then: subscribe, check-in, close #1302.

18:20 run45: only cyclists failed (0.10%), known T49 fault (docs/found/t49.md, noted there), not mine: alone 0.00-0.02% on both. Merged main -> e19e58679, run46 started; open17.py reads run46.log. Canopy rows are {'h': str}: S/canmerge.py merges cell by cell.
19:25 run47 on w17 (1e5bf8a25); cyclist-nose.patch = repair taken back (review: trams, queues). w19 pictures ok (sheet19.png), 'before' still to take from w17.
20:00 run47 all 106 passed 1e5bf8a25, conflict; run48 short
20:06 Coordinator (T.B, #1422 19:42; verify on photo 2025) NEXT ROUND: riding ground x 4560..4675 z 690..890 = oval gravel track + second one + 2 cross paths inside, sand arena south (4578..4664, 790..812+), north (4610..4670, 690..703); five basins round (4150,1530) = dark rectangles ~25x20 with gravel path between, ragged blue in game; paths in W of allotments x<4090 reddish gravel (look at #1734 first); ferns on pens/paddocks (3533,930) [in w17], (3513,945), (3610,360): check after w17 (T66 #1739 did Kärralund too).
land.sh N does merge+tests+open by itself (started for 48)
20:40 pitches.js/play.js entries moved off shared lines, merge committed; run49 + land.sh 49 running
21:00 ROUND 7 in w19 (committed, not built/pictured): riding-ground.js, basins.py, Lilla Änggården; traces ride.py; review agent started
20:35 round 7 reviewed (4 findings: lawn over basins, sloping water, blue left, track in house: all fixed + test, pushed). LEFT: build + pictures of (4610,800) (4155,1535) (4662,-842) (-1168,3348) when run49 is done; before = w17 build.
20:35 Coordinator (T.B, #1422 20:14): woods round terraced rows (-4400,4450) thinner than photo 2025: verify, later round
  -> verified on photo: dense, mostly PINE wood x -4570..-4420 z 4250..4650 and x -4320..-4220 z 4420..4560; game has NO real trees there, only outskirts.js sowing (9 m spacing to 200 m beyond, then 13). Candidate: denser + pines there, or real trees strip (look at T02 #1726 first)
20:57 run49 all passed, conflict (t22.md, pitches.js BARE line: now moved to finder); run50 + land.sh 50 started
21:40 run50: only city-sense red (2885,4141; -557,1609), SAME on main 47c7c1e7: T22's; wait for repair, then merge + run51. Now: w19 pictures.
22:00 w19 merged INTO w17 (936f1c0af): ONE PR for 7 rounds, pr17.md/photos17.md updated, both reviews done. main red (city-sense) -> wait for T22 repair, then merge main, full run 51, land.sh 51 (edit open17 title ok)
22:15 w17 pushed; city-sense on it: only main's 2 faults; next: new round while waiting
22:25 ROUND 8 in S/w22 claude/t46-outer-woods (from w17): real evergreen/broad/open in the woods of outskirts.bin (bits 6-7), new pipeline/outer_woods.py; send_later 22:36 asks about main's repair
22:50 w22: review agent running; fixed 2 trees on paths at z 4480; recheck city-sense
23:20 w22 round 8 done, city-sense ok but main's 2; second review running; then merge w22 INTO w17 (pr17.md, photos17.md, open17 title updated; REVIEW22 placeholder!). main's repair = claude/t25-round35
22:55 w22 merged into w17 & pushed; waits only for main's city-sense
23:10 w17 has all 8 rounds + main cfaa0b543; run51 = full run going (expected: only city-sense fails, main's 2 faults)
00:10 merge 9161ec200 done; run52+land.sh 52 started; pr17.md has placeholder REVIEWM (review of merged outskirts.js)
00:40 merged 16c9cd2fb + review fixes; run52 + land.sh 52 running on fcad9d04c
02:30 dropped my by-houses trees (T02 #1830 did it); run53+land.sh 53; REVIEWM placeholder in pr17.md again
run53 + land.sh 53 on this
03:10 run53 all passed; run54 (short?)+land.sh 54 running on 0e58bcc08; pr17.md ready
03:30 land.sh solves car-parks.json itself now; land.sh 54 looping (run55+)
03:45 garden.js conflict (Odinsplatsen) solved; full run56 + land.sh 56 (8 tries)
04:40 NEXT ROUND (coordinator, #1422 01:15; verify): rocky hill x500..800 z-2900..-2720 wooded on photo, bare in game; dense beech/oak x3480..3700 z-2760..-2560 nearly empty lawn
05:30 ROUND 9 in S/w23 claude/t46-unmapped-woods (from w17 6f3100c2d): outer_woods.py finds woods no map has (heights+photo, 64 ha); left: build, park-data, pictures (3576,-2672)(3000,-3940), review, commit; hill (650,-2800) only partly (low scrub)
- NO heavy python/browser beside run-all: 26 Dec I got chrome OOM-killed in run57 with outer_woods.py
- #1893 merged 26 Dec 02:49. Round 9 (w23) = pr23.md, photos23.md, open23.py, land23.sh (run60); waits for review, then run-all

## Reported 26 Dec 03:09 (Team B via coordinator): wood round allotments E of Kortedala nearly without trees: x 4285..4400, z -4740..-4600, and between two roads at (4165,-4650). Photo: dense, broadleaved, pines in the east. Look at it in round 10.
Finding: ground map has WOOD (kind 1) there on main and in w23, canopy >=5 m 98 % / 72 %. So not data: planting in outskirts.js sowTrees. Standard spacing beyond 700 m from the edge = 21 m, `closest` only where beside() (byHomes / REAL). Also check isClear/inReal/kept lists for that place. Shoot it from the air + eye in round 10.

## Reported 26 Dec 03:40 (Team B, issue 1422; seen before #1893, look first)
- Cemetery x 2680..3230, z -4320..-3430 is open lawn; photo: fields of graves, hedges, avenues, paths.
- Golf course x -1550..-1200, z -5150..-4750: lawn with square-edged ponds; photo: bunkers, greens, paths, rounded ponds.
## 26 Dec: run60 red (city-sense, my onWalk round ends) -> fixed in walkingArea; run61 started, land23.sh 61 opens PR
run61 red: doors, main's fault, repaired in #1921 -> merged; run62 + land23.sh 62
- Reported 04:39: cemetery (-4710,2900) (western Hagen/Nya Varvet) no graves: graves.js sets rows along paths, roads.json has none there. Likely same cause as Kviberg's cemetery x 2680..3230, z -4320..-3430. Do both in one (round 10). T69's #1909 did "the cemetery" ground there: look first.
### Round 10 plan: Kviberg's cemetery + Nya Varvet's old cemetery
- Cause: src/yards/graves.js needs landuse ring (cemetery/grave_yard) + segments in roads (or cemetery-hedges, cemetery-quarters.json). Kviberg has NO ring in landuse; Nya Varvet (-4744,2861,-4666,2946) has ring, no paths.
- Photos with grid: kv.jpg (2650..3260,-4340..-3410 at 1.7 px/m; goes on S of -3410 and E of 3260), hg.jpg (7 px/m).
- Kviberg in photo: main field x 2890..3230 z -3700..-3420+, straight rows WSW-ENE every ~5-6 m with paths; avenue NW-SE (3040,-3730)-(3190,-3500); row of slim evergreens (2900,-3610)-(3030,-3710); chapel (3080,-3710) copper roof; islands of graves in N: long field (2890,-4270)..(3240,-3970); W islands (2700,-3700), round lawn (2820,-3920). NW (2700,-4100): works yard. Wood between them.
- Nya Varvet: stone wall round it, gravel path along W/S wall and one across (4730,2890)->(-4680,2915), many framed graves (kerbs), old trees, gate W (-4736,2888), chapel-like hut (-4697,2877).
- Look at city Baskarta for the paths/hedges first; outside the CLIP check how ground/paths are drawn (outskirts streets, far-yards, src/yards/far/<place>.js if #1910 lands).
- Reported 05:10: pitch (-2390,-2640) drawn as grass; photo: dark green artificial turf (look at photo; how turf is marked in pitches data).
## 26 Dec 05:35: round 9 (w23) waits WITHOUT a PR for main's city-sense repair ("garden thing inside another" 5>4, Kortedala allotments #1879; background watch bao1h1ftu). Then: merge main, run-all 64, land23.sh 64.
## Round 10 = GRAVES, worktree w24, branch claude/t46-graves (from w23's head; node_modules symlink to w17's). Lines in docs/found/t46.md: Västra quarter (-2775,2725), lamp in grave (-2956,2708); + Kviberg + Nya Varvet + pitch (-2390,-2640) + thin wood Kortedala.

## 26 Dec, ~06:3x UTC
Round 9: run64 going (background b06biy6zn -> land23.sh 64 opens the PR); then auto-merge check, subscribe, check-in.
Round 10 (w24): data, game side, test, credits, README done and committed; next: review agents, pictures before/after (shE before; v30/v31), then further rows (golf course, pitch, Kortedala woods) or merge main and test after round 9 is in.
CORRECTION: run64 did NOT pass (heading misread; stopped by container restart). Now run66 on merge with main, nothing beside it.
PR #1960 open (round 9), auto-merge on. Next: round 10 pictures, load time, merge, tests.
PR #1960 MERGED. Round 10 (w24): main merged, run68 going, then open24.py (pr24.md, photos24.md). Then round 11 (golf...)
- Reported 26 Dec 06:41 (coordinator, #1422; data, verify on photo first), Backa: (1) wood E of Sagogången x 620..800 z -3700..-3450 bare from the air (look on main after #1960); (2) tree row along walk z~-4150 x 550..780; (3) cemetery round the church and x 600..700 z -4100..-3990 (add to PLACES in far_cemeteries.py); (4) Backavallen artificial pitch corners (-14,-4327),(84,-4279),(53,-4215),(-45,-4264) not in pitches.json.
PR #1977 open (round 10), run68 passed 122. Round 11 starts: worktree w25, branch claude/t46-golf-backa
- Round 11 = PR A (w25: water, golf, woods beyond the edge): README, credits, test, review, run-all, PR. Round 12 = pitches missing beyond the edge (S/pit.py -> S/pit.json, 280 found) + Backa cemeteries (bk.jpg).
26 Dec ~08:20: w25 at 01ad8aefc pushed, second review running (agent a22d2c); then merge main, run69 full, PR (photos shA34->shE25). w26 pitches.js next.
26 Dec 08:00 UTC: review 2 done, seam fixed; run69 running on w25 1741eda58 (nothing beside it). Then final pictures (views v36.json), PR (template open24.py, pr24.md).
w26: far_pitches.py (165), pitches.js two passes, PLACES has Backa kyrkogård (not yet run). To do after run69: run far_cemeteries.py, build, types, look, walls of the churchyard, test, README, credits, docs/found line.
From coordinator (issue 1422): dense woods missing: between towers at (-4610,-520); wooded strip along river x 4680..4900, z -2900..-2830 (lawn with scattered small trees in game). Check on photo; later round.
Also (08:00): wooded hill N Backa round (300,-4650),(300,-4850): bare brown ground from the air, photo = closed wood. Mine, not T36. -> a round 'missing woods': these three places, look for the cause in the data (all woods beyond edge).
~09:20: main's edge-seam.js (T08) merged; own seam repair removed; next run70 full on w25
~09:35 run70 started on w25 after merge main 5e2aa34f0
run70 running on w25 (4fed3df97), started 09:03 UTC. NO python/browsers beside it (I caused an OOM kill of city-sense once; run-all repeats it).
w26 next: run pipeline/far_cemeteries.py (new: walls, fences, laid paths of Backa, asphalt), plot with fcv26.py + fw.py; gravel court (-4423,-3088) 14x27 into far_pitches.py; build, look, test; delete line in docs/found/t46.md. Facts: docs/reference/cemetery-walls.md
Reported by Team B's coordinator (verify on photo): pitch (-886,-2690) entry [-8871,26608]: should run N-S z -2742..-2636; north half meadow-coloured, goals on wrong sides -> w26
round 11 PR opened, see above
PR #2035 MERGED. w26 = round 12 now, merging main
26 Dec ~10:25: w26 9066147ff run71 running; review 2 rounds done; next pr26.md, open26.py, photos (shA40 vs shG/shF/B40 -> take final after run). Then round 13 missing woods.
w27 (branch claude/t46-lindholmstorget, off w26) = round 13: Lindholmstorget playground (row 53) first version written, unseen; + wood between towers (-4610,-520) by hand polygon in outer_woods. views v50.json; before pictures from w26 build after run71.
Reported 10:47 (coordinator, #1422): grave fields N, e.g. (3110,-3230) lawn vs rows on photo; hill (300,-4650) bare (is W in ground map since #2035: look); belt both sides of road (-1870,5030) open lawn. Weekly limit 90% at 10:33, 98% about 12:30: FINISH AND PUSH open work first.
(3110,-3230): 11 rows already in far-cemeteries.json on w26, agrees with photo; confirm by picture after run71. Remaining from coordinator: hill (300,-4650), belt (-1870,5030).
11:4x: run71 failed city-sense (2 pitch overlaps) -> padel net, blue turf, bare asphalt; coordinator's 3 points all fine on main now. run72 = full run on w26 head; then photos26.md, open26.py
PR #2071 open 11:57 (round 12), auto-merge on. Now round 13 w27.
12:15 #2071 merged. w27 = round 13: Lindholmstorget + tower wood, pictures shA50/shC50/shD50 good; review, then run73
run73 = full run of w27; then python3 open27.py (photos and text ready), subscribe
12:47 PAUSE at 95% until 29 Dec 13:00 CET (coordinator, from owner). Only: when run73 passes -> python3 open27.py + subscribe, no timer. If it fails: leave branch pushed. Nothing new. After reset: next items in summary list (rows 60,67,81,91,94,95,103,107; Seminarieparken; Backa hill rocks; allotment paths).
run73 passed, PR opened (see gh); paused until 29 Dec
29 Dec 17:43 RESET, go on (98%). MAP GROWS NO FURTHER. Lists: docs/reference/from-above/*.md section "T02, T46" (delete line in the PR that repairs it), #1422 comments since 26 Dec. Known places first.
ROUND 14: worktree w30, branch claude/t46-slottsskogen-above: Plikta (-1246,1945), gravel field (-1825,2930), court (-1713,3152), pitch (-1758,1954), dog park (-1752,2036), deer earth (-1662,2204), round place (-1893,2863), gravel pitch (-1205,2515), conifers (-800,2900), rock garden (-655,2745), row 107.
## 29 Dec 18:20: round 14 in run74 (w30, branch claude/t46-slottsskogen-above). When passed: fill REVIEW in pr28.md, `python3 open28.py`, subscribe, check-in.
Round 15 = woods missing outside the wood outlines (151 ha of canopy >=4 m bare outside, 208 ha inside; S/thin2.py + S/trees_dump.json measure it). Plan pipeline/closed_woods.py adds "woods" polygons.
- 18:45 w31: wood_edges.py + small_parks THICKETS written; wood_edges must still be RUN on data (needs memory: after run74), then small pictures, delete lines, zopf trees
- 18:31 w31 committed+pushed: small_parks (THICKETS, OPENED, CROSSED paths Svingeln cemetery), REED_BEDS (pond-shores), roughgrass strip. TODO after run74 passes -> open28.py; then in w31: run wood_edges.py twice (memory), zopf trees roads, build, types, pictures at: (-1720,1555),(510,3195),(690,3020),(335,3125),(-1262,1412),(-740,1230),(515,2945),(1335,-580),(1350,-800),(-1872,-515),(1482,2505),(1845,960),(-1812,1590); delete lines; review; run.
- Round 16 idea: heath as a ground kind (forestFloor in terrain.js too green): (-650,3750),(-480,4000); felled woods: photo chance<.3 inside wood outlines.
- 19:15 run74 passed all 150; main conflicted in roads -> merged (d133d7411), short run75 (109 tests) running -> open28.py must read run75.log
- Round 16 heath plan: woods map in terrain.js: red=255 with blue=90 inside heath outlines -> heather colour in forestFloor's place; suppress ferns via heathAt. Heaths: A (-690,3670)..(-540,3840), B (-580,3900)..(-420,4141); bogs (-420,3750), (-330,3960), valley (-280,3350..3600)
- heath code written+pushed in w31; run76 for w30 opens PR itself
- views for round 15/16: S/r15.json; before-pictures from w30 tree (ROOT=w30), after from w31

- 29 Dec 20:30: #2436 conflicted a 3rd time -> w30 merged (b116f511), short run77 -> tests77/run77.log; then line into PR, push. w31: heath to z 4320, bladeMaterial, ROUGH strip committed (5708fb6fb); next: merge main in w31 (pond-shores conflict with T08), Majorna wood (WOODS 'Majorna'), axle lake seam, delete lines middle.md, review, run, PR
- 20:50 w31 review round 1 done & fixed (both agents). TODO after run77: outer_woods.py, wood_edges.py twice (md5), zopf trees roads outskirts?, build, park-data, pictures S/r16.json + graveyard (-3150,-775), strip; 2nd review of the new diff; middle.md lines are already deleted (20). PR text facts: 39->~37 woods 5 ha; 72 m heath; review found grave_yard class + grove on strip + missing data
ROUND 15-17 together in w32 (claude/t46-pitches). run79 = full run, then python3 S/open32.py (pr32.md, photos32.md ready). PR 2436 merged.
## 29 Dec 22:15 round 18 (w33): edits written, small_parks+pitch_looks run. TODO after run79: gravel_tone, wood_edges, outer_woods, zopf (trees outskirts roads), build, pictures, delete list lines (west-east + outer-*), review, PR. Next idea: cemetery (-1700,6600) as PLACES entry in far_cemeteries.py; photo overlay tool S/ov2.py; playgrounds generator S/westplay.py

## 22:31 round 18 (w33) now also has
Västra Frölunda cemetery (4th place in far_cemeteries, layer rebuilt, framed-graves test ok), Guldringen park paths, 9 more places in west-play (westplay.py q1..q8,m,n), OPEN/GONE in pitch_looks, marks via S/unmark.py after gravel_tone.
STILL: outer_woods (needs >3.5 GB: only after run79), wood_edges, zopf, build, pictures, list lines, review (agent started 22:31).
Team B's items already solved by them: tennis -4959,6616; playground -4808,4690; pitches -90,-4170 / -60,-4390; Guldringen's courts.

## 23:15: run79 failed (far-trees: 1365 trees in new woods); repaired in outer_woods.py, main merged, run80 runs on w32 d96a59e68 (log run80.log), opens PR by open32.py. w33 = round 18, more: school-yards.js, fen, thickets.
- 23:15 park-tables.js done (orchard, Sannegården pergolas), pushed in w33
- review 2 of r18 handled except: run outer_woods (4 FAIL in park-data until then), delete list lines (finding 4). For Team B: house (2828,-104) is a green mat/play yard on the photo
- brook across Stora mattan built (src/features/stora-mattan-brook.js + yards/), pictures still to take
- birches: src/features/trees/few-birches.js (row 105, part of 91; tell in PR); docs slottsskogen-parts.md line 'about half are birches' to rewrite after pictures
- outer_woods.py: CLEARED, FELLED added (not run yet)
- 23:27 Kviberg cemetery (script edited, far_cemeteries.py STILL TO RUN on data), kviberg-cemetery-yards.js; Trädgårdsföreningen: garden_yard.py (rose beds, nursery yard, terrace), garden-cafe.json, rose-cafe.js: pictures to take at (580,75),(530,75),(593,165),(543,45); compare tool: S/map2.py out half x,z (photo | map)
- 23:30 Botaniska beds + cafe yard in small_parks.py (w33, pushed). To see in pictures: (-735,2945) (-662,2950)
- 23:39 review 2 findings fixed; far_cemeteries hole test now share of rim >0.75: check on Kviberg when run
- 23:50 run80 passed 159; merged main; short run81 -> open32.py
- 00:06 PR #2484 open (rounds 15-17), auto-merge on, check-in set
- 00:15 #2484 MERGED. w33: far_cemeteries, outer_woods, wood_edges run; next merge main (squash of w32!), build, pictures
ROUND 18 in w33 (claude/t46-west-east, pushed). FIRST: w34 claude/t46-whole-paths = repair of #2448's 16-bit colours; full run -> run34.log; then PR (pictures shots34/before,after), auto-merge, subscribe.
After run34: v18e0..2.json = 49 views of round 18's places (shoot in w33, then compare with photo and strike lines in west-east.md etc.)
PR #2510 (w34) open, auto-merge on. Next: pictures v18e0-2 into shots18e
R18: full run on da9aec1c4 -> run33.log; then python3 open33.py; subscribe; check-in
PR #2555 (R18) open, auto-merge on, check-in set. NEXT round 19: see 'keep' list; Tradgardsforeningen first
Round 19: w35, branch claude/t46-hills, from main edad4c845; #2555 merged
r19: PR text pr35.md, open35.py ready; review running; next: pics, merge main, run-all > run35.log
r19: 2nd review clean, full run -> run35.log; then: python3 open35.py, subscribe, send_later
r19: PR #2590 open 08:13, auto-merge on. Next round: list 7 in summary (Tradgardsforeningen details, west-east/outer leftovers)
r19 MERGED (#2590). r20: w36 claude/t46-garden-society
r20: committed+pushed, pictures shots36c good; next review agents, merge main, run-all > run36.log, open36.py
r20: 2nd review running on 651334078; then: fill SECOND in pr36.md, git merge origin/main, build, run-all --jobs=2 > run36.log, python3 open36.py (photos36.md ready). r21 = skate park (1275,535): photo pic/sk.jpg; try the city's height model for bowls (raw Höjdmodell), terraces SE edge (1264,560)-(1300,546), yard SW cut

## 30 Dec 09:12
r20: full run going (run36.log, task baohq1dm7) -> then open36.py. r21 (w37, claude/t46-skate-park) committed+pushed as WIP; next: build, types, pictures (view skate), ride test, tests, review, merge main after r20, full run, PR.
r22 (w38): code+data done, review round 1 fixed. TODO after run37: build, types, packed-layers, pictures (views v38.json, OUT shots38b) , round 2 of the review (SendMessage a92c541064ab674cd), then full run, PR.
r21 MERGED (#2629). r22: full run in w38 -> run38.log/out38; then python3 open38.py, subscribe, send_later
r23 idea (Trädgårdsföreningen south): second rose garden (600,172): low clipped hedges at its south rim in 2025: (581.5,182)-(583,186), (593,197)-(601,201)-(607,195), (613,190)-(620,182): compare with park-hedges.json/what place() drops because paths are drawn 4 m wide (that is why the small garden's hedge was missing: SAME CAUSE may hide surveyed hedges in all parks -> list the pieces place() drops city-wide). c600_172_32.jpg = photo+paths. Playground (458,310) ok-looking: red/green rubber ground, sand (472,308).
- r23: worktree w39, branch claude/t46-hedges-beside-paths (on top of r22 head): park-hedges.js beside(), fourth Avenyn hedge (340.8,538.7). TODO after r22's run: merge main, build, types, pictures (602,182) (665,240) (350,548) (-2050,1090) (-3345,1935), test in tests/, review, full run.
- r22: second short run on c0f3b27f9 as task bzel9mn3v; it runs open38.py itself at the end. Then subscribe + send_later.
- r23: test tests/park-hedges.mjs written, review agent running; next: pictures with views39.json, before from w38's dist, after from w39 (build it), PR text, full run.
- r22: third short run on b37214eb5, opens PR itself (open38.py). r23's review: clean.
- r22 MERGED (#2655). r23: photos39.md stored, pr39.md draft (drop the Avenyn line; numbers 3647 of 3874, before 3415ish); adding small left-overs before the full run
- r23 also: low woods lift() in trees.js (cf9eca059), second review running; then merge main, build, full run -> run39.log, open39.py (fill REVIEW in pr39.md first)
- r23: full run started on 259e44358 (run39.log), opens PR itself via open39.py; then subscribe + send_later. Middle list keeps ground line of (-640,2110).
- 30 Dec ~17:15: r23 first full run failed: city-sense door 7/6, already so on main. Repaired (hedge gap allotment-square.js, 2 doors in skar-doors.js), second full run -> run39.log, open39.py opens PR.
- 18:30 full run passed (187) on 22536ca44, main conflicted (T22 repaired doors itself), took theirs; short run -> run39.log
- 19:05 #2692 open, automerge, subscribed, check-in 19:55. Round 24 next
- 1920: w40 = r24 claude/t46-known-parks (Brunnsparken raised beds src/yards/brunnsparken.js; then Floras kulle; Haga basin). Wikimedia 429 twice: leave. Beds measured from 2021 photo
- 19:16 #2692 MERGED, trigger deleted. r24: writing code
- 20:5x r24 code committed+pushed on claude/t46-known-parks; review agent next; then sweep/small rows?, merge main, full run -> run40.log; pics s40b(before) s40a(after); tools sh40.sh (build+types+shots VIEWS), sp40.sh (reset data + small_parks + zopf)
- r24 review 1 done, 5 findings fixed+pushed. Looking at rows 178,194,173,185,254,266 (s41b, v41.json) to add to same PR
- r24 +rows 173(part),178(trees),194,254 committed+pushed; pics s41b(before) s41a(after) v41a.json; next: review 2, merge main, full run
R24: 4th review running on c995e8d96; then full run -> run40.log, open40.py
R24: 4th review clean. FULL RUN on c995e8d96 running (started ~21:03) -> run40.log; then python3 open40.py, send_later.
ROUND 25 plan (new worktree w41 from main AFTER #R24 merged), rows off photos (wf.md, n25*.jpg):
 210 Heden lamp masts feet: (651,421) (672.5,448.5) (694.2,476.5) (~716,505 check n25i) | (732,400.5) (754.5,430) (776,457), ~20 m high
 272 park below Oscar Fredriks (T46 ground, trees; playground T28 but do it): gravel path/yard x-1211..-1181,z1068..1080 ; blue court 8x8 (-1194..-1186,1079.5..1088); orange sand (-1201,1086)(-1193,1086)(-1186,1088.5)(-1186,1096)(-1201,1094); slide+terraces (-1217,1095)->(-1212,1104); lawn (-1227..-1211,1072..1085); trees nearly closed elsewhere (photo n25z5b)
 107 orchard: 8-9 single seats on the gravel round (-1857,2742), red tables at (-1850.5,2755) (-1859.5,2763); white benches (-1850.7,2747.5) (-1863,2752.5)
 183 Konserthuset thicket S of lane: closed wood along x 660..740, z 1180..1240
 188 Gathenhielmska: tall trees dense (-1985..-1925, 965..1010), no loops of path there
 185 pines group (-917,1905..1925), dark dense; close row along the paving's east side (-903,1890..1925)
 67 hedge at Skansberget's foot; 94 Fogelbergsparken.
R24: full run failed city-sense (bin in rim, boulders); fixed + merged main a2c1a04f5; city-sense alone -> cs40.log, then full run again -> run40.log, open40.py. .bin no longer in git (sp40m.sh adapted). T47 #2704 did Linnéplatsen, T28 #2722 Värmlandsgatan playground: check rows 185, 272 before R25.
R24: bin fixed for good; second full run started -> run40.log

## 30 Dec: round 24 = PR #2737, all 198 tests passed on f2bcab9b6, auto-merge on. Next: round 25 in w41 when merged.
PR #2737 MERGED. Round 25 in w41, branch claude/t46-graves-and-orchard: mapped-graves.js, graves_seen.py (row 297), then 107,210,183,188,272
R25: framed-graves repaired (facing()), next sp41.sh, gravel tone, build, pics, review
ROUND 26 plan (worktree to make: w42, branch claude/t46-jubileumsparken-more): rows 179 Jubileumsparken, 174 Klippan lawn, 176 museum forecourt garden, 266 Bältespännarparken trees, 265, 286/298 beds, 91 Katrinelund path
R25: pr41.md + ph41.md ready; reviewer running, city-sense -> cs41.log
R25: review clean, full run started -> run41.log; then open41.py (make from open40.py). R26 before pics s42a, views42.json, worktree w42
00:19 R26 committed+pushed 2ece2619f (not built yet). next: rows 53,60,91,199,220,228,265,273,286,298 looked at beside run41
00:23 R26 also: rows 273 slope,298 beds (silverkalla-beds.js),199 cathedral gravel,286 place, ponds (pond-shores.js TRODDEN). Next look 265,220,228,298b,186
00:25 R26 rows 220,265 added+pushed; views42.json (before s42a) and views42b.json (before still to take in w41 into s42b AFTER run41)
00:26 R26 all code pushed, pr42.md drafted. WAITING for run41 -> open41.py; then before-pics w41 views42b->s42b, build w42 etc
01:16 #2758 (R25) MERGED. R26: pics s42b(before)/s42c(after) running, review agent running
R26: review1 fixed, main merged, built; pics s42c running, review2 sent
R26: pics ok, sense test running (sense42.log); then build, full run42, open42.py; ROUND3 in pr42.md to fill
02:00 R26 merged main, 403fc4331, full run42 going. R27 in w43 branch claude/t46-minigolf: rows 319,320,307,308,309
02:10 R27 code pushed (golf, garden-play, kungshojd-play, roundabouts, strip); FELLED (-9.2,758)+regen, credits, pictures TODO after run42
02:04 R27 + rock BY_HAND (../byhand.py, pylib-r), Lundby nya g->d. Rows 67,210,211 are DONE already on main: say in PR to strike. Not built yet; pictures: add (-640,2110),(-1040,3690),(-285,1720),(-180,3110),(-1610,4030),(-3090,-100) from above; delete middle.md lines that are right
02:07 review 1 of R27 repaired+pushed (tests/mini-golf.mjs new). Agent ab01c062f0d5e428b for round 2 after pictures
review 2 repaired+pushed; next: pictures after run42
- 2026-12-31 03:51 round 26+27 joint, w43, pr43.md/open43.py ready; city-sense check then full run -> run43.log
## 31 Dec 04:25: round 28 in w44 (branch claude/t46-roda-sten, pushed): Röda Sten ground + Trädgårdsföreningen gate (row 334) + fountain (row 339). Written, node-checked, NOT built/looked at. views44.json ready. Row 53, 188 already done.
Waiting on bb0s94ucj (run43) -> open43.py. Then before pictures (w43 build), build w44, after.

## 31 Dec 05:30
- #2810 open (rounds 26+27), auto-merge OFF: T39's #2806 built the museum forecourt too; mine removed in w43 4519d062d; full run -> run43b.log (task bbgtyq3ty). When it passes: python3 update43.py (pushes, new text, auto-merge on).
- Round 28 = w44 branch claude/t46-roda-sten: + Avenyn hedges + gate cafe (row 341). Review running (a550f48b5e9950a90). To do: build, pictures views44+views45 (before: b44, b45), pr44.md placeholders, tests.

## 31 Dec 05:45
- #2810: main conflicted again; merged (9a34d6d84), full run -> run43c.log (bg bdvi88dyt); on pass: python3 update43.py. My BESIDE lines moved to the calm spot before ...GARDEN_GROUND.
- w44 has it merged (03d49f1b2, pushed), AVENYN_WALK import fixed. Review round 4 asked. Then build/types/pictures a46.
- review round 4 of r28: nothing. Round 29 plan: Floras kulle (row 211 floor+benches), Stora Katrinelund garden (91), park below Oscar Fredrik (272)
- Floras kulle DONE already (#2737; fountain T09). Round 29 = Stora Katrinelund (yard's round bed 1267.5,364 r6.5; ~14 young trees with bark rounds x1288-1302 z304-341; stone round 1270.5,394 r4; hill paths/stairs), park (-1195,1088): blue floor 8x8 at (-1190,1084), orange sand S of it, low walls at z 1098. Refs r29a-d.jpg. First pictures of the game (after run43c).

## 31 Dec 06:20
- #2810 merged main again; NEW src/yards/seen-parks.js gathers my places (PARKS_GROUND/KEPT/SHRUBS/parksPlay): add new places THERE only. Full run -> run43d.log; on pass python3 update43.py. If it says conflicts only in data: merge, sp43.sh, short run.
- w44 must merge w43's new head: put RODA_STEN/CAFE/AVENYN into seen-parks.js.

## 31 Dec 08:00
- #2810 MERGED. Round 28 (w44) merged main; full run -> run44.log; body pr44b.md (REVIEWLAST to fill), then python3 open44.py; subscribe + check-in.
- Then round 29 (Stora Katrinelund: ring path is asphalt grey -> brown gravel; pictures a46/k*.png)
- Round 29 code in w45 (based on w44 HEAD), branch claude/t46-stora-katrinelund pushed; next: after run44 finishes: build, types, park-data, pictures (ktop,k1-3 + a terrace view), review.
- views.json = Katrinelund k* + survey fo(94) kb(178) mh(81) li(60) wi(265) bt(266)
- PR #2844 open (round 28)

## 31 Dec 09:15
- Round 29 (w45): merge done, built, quick tests + pictures ok, pushed. Review agent running (agent adb04b41ec3750155). pr45.md = PR text (REVIEW, PHOTOS<-photos45.md, TESTLINE to fill). Then merge main, full run -> run45.log.
- Row 94 Fogelbergsparken ref: r94.jpg. Real: thin trees, brown leaf floor; trodden pale ground (-185..-125, 1192..1212) from the house to the path; small shed (-115,1253).
- Review round 1 repaired (70f6af330, pushed); round 2 asked. Then: fill REVIEWLAST in pr45b.md, merge main, full run -> run45.log, on pass python3 open45.py.
- 09:45 Round 30 in w46 (branch claude/t46-fogelbergsparken, on w45 HEAD): fogelberg-park.js etc. committed, NOT built/looked at (wait for run45). Then docs city-parks.md Game line, park-data.
- Next candidate places: Lindholmen's park (-2110,200) refs r31b.jpg left pair: asphalt square with trees N, oval green rubber playground (-2115,209) 10x11 m, red-brown shrub beds (-2116,198), (-2103,204), sand pit (-2116,219), white table spots; Heden masts row 210 r31a.jpg right pair: 7 masts approx (732,400),(752,428),(664,434?),(690,452),(698,478),(712,492).
