LATEST8: #1231 MERGED 21:02. No open PR.
LATEST7: #1231 head 46b867a3: cyclists test failed (T49 riders.js fault, commented), ONE re-run of run 51660689481 used. If it fails on same: say blocked by T49 #1232.
LATEST6: #1231 re-run passed but stayed blocked (old failed check); merged main + pushed for new CI. Gate 91%: only small things now.
LATEST5: #1231 CI loading failed 110043>110000 (not ours, commented, ONE re-run used on run 51653753797). wt has origin/main merged locally (356aa4da) unpushed, builds + loading passes.
LATEST4: close-up model further for large trees TRIED, no visible gain, +14% in woods: dropped, claim branch deleted. Real cure = sharper card pictures (atlas) for upright trees, costs download. Gate was 89%.
LATEST3: PR #1231 open, auto-merge on, subscribed. Next: search open PRs/branches FIRST (T02,T46,T35), then blurry cards of large trees ~22 m (CLOSE by tree size), more crown shapes.
LATEST2: heights DROPPED (T46 #1147 did it). Branch now = 3 small repairs in trees.js; body r24/body2.md; tests2.out running, then open PR + auto-merge + subscribe.
LATEST: #1177 merged. Heights round on claude/t36-tree-heights: committed, main merged, tests + review running; then PR.
# T36 state (24 Dec, ~17:30 UTC)
- #1093 merged. Tree job in worktree wt, branch claude/t36-trees-from-afar (pushed first version; review fixes uncommitted until tests pass).
- Review 1 (agent) done: 5 faults fixed (vanishing at 260 m, meet() lone trees/pines/clipped, mirror, far mesh memory). Left: tests (r24/tests.sh -> r24/t-*.log), check far disposal, load-compare wbase/dist vs wt/dist, second short review of fixes, PR with photos b2 vs n-final (r24/), subscribe, auto-merge.
- Frame (trees alone, software): old 48/90/255/67/122 ms, new 82/140/272/66/125 (air/mid/slotts/street/wood); triangles 47k/115k/385k -> 4.7k/8.6k/32k.
- Later: woods close up more, birch lighter; shape variety; limit now 98%.
- At end remove worktrees wm wb wbase wt.
- PR #1177 (trees from afar) open, auto-merge on, subscribed. Next round on a new branch from main: woods denser, birches darker; no PR until #1177 is in.
LATEST9 (25 Dec 00:25): limit reset, gate 0%. New tree round in wt on branch claude/t36-trees-round3 from main 0a62beef+. main fails roof-colours (T07 repairs; wait for 'Roof colours for ...' in git log origin/main before full test run/PR).
LATEST10: round3 = 2 new crown shapes (FULL, OVAL) + olive leaves, committed+pushed (no PR yet). Left: frame times r24/frame3.mjs, cinematic look, tests (r24/tests.sh), self review, PR with photos r25 before=e0 (dist r25/dist-before).

## LATEST11 (25 Dec, after compaction)
- wt pushed: review fixes + low woods closer (found/t36.md line fixed, file removed). Tests running (r24/tests.sh), second review running.
- Frame ms trees-only main->branch: allen0 202->~240, slott0 371->352, tradg0 231->~290, tradg1 180->184, wood 228->~255, wood2 290->~285, under a low full crown (0,700) 184->~610. Tried without gain: near-leaf discard, tighter culling, one spray of two (15%).
- Trees 222,987 -> 240,533. Before pictures: r25/dist-main; after wt/dist. Next: PR (photos tolt, slott/skansen), auto-merge, subscribe, one check-in.
- second review done & fixed (comments, stand-in greens); textures total 6.4 MiB; after tests: rebuild, smoke once more, PR
- PR 1332 opened, auto-merge requested
- 25 Dec 10:30: merged main; run-all running (rule 3: paste its Tests line in PR body, then push). NEXT issues #1421 (outskirts boxes/trees near rider), #1422 (Kvillebäcken winter gardens + planted courts)
- also: Backaplan tower on bigHall (-734,-1750) ring reversed? (districts/backaplan.js), check & fix next round
- run-all 1: cyclists failed once (70 s at lights (529,-638), limit 60; alone 2x pass on branch and main 15-53 s) -> note it in docs/found/t22.md next round. run-all 2 on a8d31832 running; then put line in PR, push
- PLAN #1421 (branch claude/t36-near-the-edge in wbase, empty so far; rebase on main after #1332 lands): in outskirts.js sowTrees, trees inside REAL rectangles (+ ~60 m) are not pushed to cells but to ctx.outerTrees [x,z,wide,tall,spruce,luck,angle] before outskirtsComing=false; trees.js (already waits for outskirtsComing) appends them as {x,z,sp,s=tall/TOP,wide,tint,a,...} before trimByWalls. Then hedges (flat strips, kind HEDGE) near rider: see how T28 draws real hedges and reuse. Before pictures: (-3589,4190)@238, (-4068,3905)@300, (-4060,3885)@260, (3974,-1385)@30, stub (-4092,4022).
- run-all 2: all 85 passed; body updated, a8d31832 pushed
- 25 Dec 11:55: #1421 CODED in wbase (uncommitted): outskirts.js outerTrees/outerWalls/plantHedges/near-hedges strips, trees.js outer(). First pictures good (r25/e-sheet.jpg). NEAR_WOOD density + more spots being shot (r25/shots2.log, e2-sheet, ec-sheet). Backaplan tower: NO fault any more (orient() sorts corners). t22 cyclists line added. #1422 rest: Kvillebäcken (-2090,-2285) winter gardens+courts, (-1945,-2258) open parking deck, (-1640,-2205) solar cells.
- 25 Dec 12:05: #1332 CI red = loading-1 + language, both red on main too (commented once). main repaired loading-1 (#1530). Merged main into wt (4c2b94800, NOT pushed), run-all in r25/runall3.log -> put its line in PR body FIRST, verify, then push.
- wbase: #1421 committed + main merged (conflicts solved). LEFT: rebuild, one short look, frame ms at edge (frame4.mjs hides everything: write simple whole-scene timer), review, then PR AFTER #1332 lands (needs run-all). n1 "missing trees" was only my camera tool (rider lands elsewhere): use y>20 for such spots.
- 12:3x: #1332 pushed 4c2b94800 with line. wbase: review fixes coded (src/yards/outer-clear.js), uncommitted; check with shotq.mjs then frame5.mjs
## 25 Dec 12:40 UTC: #1421 on wbase, branch claude/t36-near-the-edge
Bug fixed, reviewed twice (2 small faults fixed), main merged (85ed69df or so). Frame ms main->new: edge1 259->264, edge2 245->276, wood 280->287, mid 258->254, air 467->469. NEXT: smoke + pictures r25/ee, run-all, photos, PR (Fixes #1421), then #1422.
#1422 findings (r28/air/*.jpg, r28/air.py out x north half): "winter gardens" = north WALLS seen by the leaning photo, NOT a fault (say in PR). Real: deck -1952,2257 (look kvilleredCars in fyrklover.js; cars via CARS in parking-west.js/works-roofs.js, roof-cars.js wants b.c==='parking'), solar on careHome (-1662,2209, langangen.js), solar on slab (-2126,2243) west part south side, pergolas+beds in the courts south of the slabs.
12:40: run-all on wbase running (r25/runall4.log, task ba51lwqpr). Body parts r25/edge-head.md + Tests line + r25/ph-edge.md + r25/edge-tail.md. #1422 coded in wm, branch claude/t36-tolered-decks (built, no pictures yet: no browser until run-all is done).
- 25 Dec 13:35: merged main (3dd605a22), pictures ok (r25/ebm before, r25/ef after): 28,256 trees, 4,380 hedge lengths 13.3 km. Running run-all in wbase -> r25/runall3.log; then photos (d, up, decks), body, push, PR. wmain = temp worktree of main, remove at the end.
- body: python3 mkbody.py (in scratchpad) writes r25/body.md with the Tests line; then git push, gh api pulls, auto-merge, subscribe.
- 25 Dec 14:40: wbase merged main thrice (T46 #1596 has real trees in REAL; mine now 8,907 trees outside REAL + 4,379 hedge lengths 13.3 km; ctx.besideHedges moves mapped trees out of hedges). run-all passed on 588059adb but conflict -> redo. BLOCKED: main fails city-sense "thing inside another" 3 (play and play at -2515,-2548; -2691,-2666; -1692,-2585; T73 #1604) -> wait for repair on main (T22/T73), then merge, types.mjs, run-all, body (mkbody.py; update numbers), push, PR. wbase has its own node_modules now.
- photo pairs: r25/ebn/{d,w2} before, r25/eg/{d,w2} after; decks r25/ebm + r25/eg.
- 25 Dec 15:35 local: merged main again (5bc8a50e9), still red there. Cinematic checked OK (r25/eh-sheet.jpg), photo pairs stored (r25/ph-edge2.md), mkbody.py updated (reads runall4.log). Check-in set in 30 min.
- 25 Dec 23:40: wbase merged with main (hedges only), run-all running -> r29/runall.log; then `python3 mkbody.py` -> r25/body.md, push, PR, auto-merge, subscribe. Pics r29/{m,n,c}. Next branch: docs/found/t36.md two lines.
- 26 Dec 00:12: hedge PR: wbase f99e0a0b2, run-all → r29/runall2.log (task bvax0mek5); then mkbody.py must read runall2.log. wmain (claude/t36-tower-kilsgatan) has Kilsgatan+snuff factory+review fixes; NEXT: node rev31/s3.mjs & snuff.mjs (holes?), build, pictures (r31), city-sense. Keep memory low during run-all!
- 26 Dec: run-all third time → r29/runall3.log (outskirts.js conflicts keep coming; #1844, #1689 also touch it)

Sat Dec 26 01:38:18 UTC 2026 wbase merged main ad4c70b84 (4eeac3cf1), Cinematic checked ok. Waiting for T22's repair (branch t22-deck-cars) with a background watcher; then merge main, run-all > r29/runall4.log. Meanwhile: slim linden round on new branch claude/t36-slim-linden in wmain.
Sat Dec 26 01:57:46 UTC 2026 runall4 on wbase 48b99d2cd running -> r29/runall4.log. Tree round: branch claude/t36-slim-linden in wmain (far woods as pictures), committed; todo: tests/beyond-edge.mjs needs items (+ test of draw()), review, delete linden line in docs/found/t36.md, pictures r31/w=before r31/v=after
Sat Dec 26 01:59:00 UTC 2026 PR text ready: python3 mkbody.py -> r25/body.md (reads r29/runall4.log). When passed: body has line -> push wbase (claude/t36-near-the-edge), open PR 'Hedges beyond the edge, Kvillebäcken, the snuff factory by Pagoden and Kilsgatan (T36)', auto-merge, subscribe, check-in. Then tree round (wmain, 2 commits, beyond-edge test ok): shots Cinematic + street spruce + frame time, photos w vs v, merge main, run-all, PR.
Sat Dec 26 02:20:54 UTC 2026 runall5 short run on merge
Sat Dec 26 02:29:02 UTC 2026 PR #1882 opened
Sat Dec 26 02:56:59 UTC 2026 #1882 had conflicts; merged woods round + main into wbase; run r29/runall6.log; then: mkbody -> PATCH body of 1882 first (verify line), then push
Sat Dec 26 03:01:00 UTC 2026 run-all restarted -> r29/runall6.log
03:27 run-all passed 118 on 3d2ffaaab; main conflicts in outskirts.js -> merging a80630912+, short run next
03:35 merged as 7e6687cea, run-all -> r29/runall7.log (mkbody reads it)
03:40 Coordinator (data, to verify): pond Svarte mosse, Norra Biskopsgården (x -5008..-4500, z -2538..-1500): blurred edge, blobs of ground in it, from the air. Issue 1422 comment 03:21 UTC. Next round candidate after #1882; T45 does streets/lawns in that strip.
04:02 run-all on 7e6687cea (merge, LOCAL ONLY): only doors failed (233 > 230 buried corners), SAME on plain main => T22's fix. Rule 3: wait until repaired on main, then merge main, run-all again, line in PR, push. Waiter runs doors on main in wmain. Meanwhile: pond Svarte mosse on own branch.
~05:00 pond round (branch claude/t36-svarte-mosse in wbase, on 7e6687cea): pipeline/beyond_lakes.py -> far-lakes.json, src/features/outskirts/lakes.js, outskirts.js (GROUND water colour, inWater), beyond-edge test. Pictures r33/a before, r33/b,c after. Seen: path floats at (-880,4200) by Axlemossen (not mine; check on main).
04:50 t36-near-the-edge = five rounds (lakes incl.) merged with main; run-all -> r29/runall8.log; then mkbody.py, PATCH body+title, push
05:30 run-all on 69022a51c: only city-sense garden thing 5>4, red on main too (#1938, T22). Merge main, wait for green, run-all -> runall9
05:50 fixed tileMaker call after #1937 (trees never came). Next: main green on city-sense -> merge -> run-all -> r29/runall9.log
05:55 floating path at (-880,4200): not there any more after merge, struck. Repair for main = PR #1946; waiter b1s4dv9lk wakes me.
06:2x run-all on wbase HEAD 2bf34c418 -> r29/runall9.log (task). Fixed hedge through Brunnsbo sandpit. Then mkbody, PATCH body+title, push.
07:05 path at (-880,4200) by Axlemossen DOES float (camera s1:-880,2,4200:-960,0,4250), same on main: next round. My 05:55 note was wrong. Checking: no trees near that camera in ride mode.
07:15 NEXT ROUND (both also on main): ride camera s1 by Axlemossen shows no trees near though ctx.trees.list has 109 within 60 m (aerial 'path' camera shows them); path floats there.
run-all -> r29/runall10.log
07:30 run-all on wbase HEAD 079b184b1 -> r29/runall10.log (task bs1vzl53k). Check-in 08:21.
Missing trees by Axlemossen: probably my camera script: in ride mode bike.js moves the camera inside ctx._update, so trees.js select() culls for the bike's view, not for my camera. Test after the run: shotl with mode 'fly'+still also below 20 m. If trees show then: no fault. Path floating: same test.
08:35 stopped run-all (memory full, main in conflict), merging again; next log r29/runall11.log
08:40 Axlemossen trees/path: artefact of shotl in ride mode; shotl.mjs now always uses fly+still. Struck. run-all -> r29/runall11.log
09:12 all 124 passed on 7bf7b0cb9 but main conflicts in code again -> SPLIT per CLAUDE.md: #1882 = houses only (Kvillebäcken, snuff factory, Kilsgatan, porcelain tower); new local+remote branch claude/t36-beyond-edge = everything (hedges, woods, lakes) -> 2nd PR when #1882 is in.
09:18 split committed + main merged = 7580d7e19 in wbase (backup claude/t36-houses-next); run-all -> r29/runall12.log; then mkbody2.py -> r25/body2.md, PATCH title+body of 1882, verify, push
09:50 runall12 passed, #1882 pushed at 7580d7e19. Next: beyond-edge branch
09:55 #1882 MERGED (bb8a71a5f). Now claude/t36-beyond-edge in wbase: merge main -> PR 2
09:56 beyond-edge merged with main; T46's #2035 made the same lakes -> MINE DROPPED. PR2 = hedges (#1421) + woods only. Pics r38/
10:04 run-all -> r29/runall13.log on fb45ce3a8 (detached); then pr-photos r38/m/delsjon vs r38/delsjon -> r38/ph.md, mkbody3.py -> r25/body3.md, OPEN PR from claude/t36-beyond-edge, auto-merge, subscribe
10:33 PR #2054 opened (hedges+woods)
10:44 #2054 conflicted with #2047, merged as 2b378ac5c (backup -next); run-all -> r29/runall14.log; mkbody3.py must read 14; PATCH body then push claude/t36-beyond-edge
11:24 #2054 MERGED. Nothing open, nothing unpushed. 91%: stop. Next when limit resets: birch/linden colour far vs near at 19:15 (docs/found/t36.md), then Cinematic pines, Kvillebäcken ground floors
29 17:44 limit reset. Branch claude/t36-old-woods (wbase): old city's woods vanish >1600 m (#2331 no 2), then no 4 (thin outside), Nordstan roofs no 14, docs/found/t36.md

## 29 Dec, after compaction
- r40/a pictures seen: good. Tests beyond-edge, far-streets, far-trees got the location line, pass. Shots ramb/mid/low/street running into r40/a/log2 and r40/m/log2.
- NEXT ROUND = Nordstan roofs (#2331 point 14). Aerial: nst/air.jpg (x 10..270, z -270..-10, 5 px/m; nst.py fetches more, `python3 nst.py x0 x1 z0 z1 px out layer`). Model: src/features/landmarks/nordstan.js; new file nordstan-roofs.js. Femman = white pitched ring round a court with wings, east strip with green rim + solar; hotel = dark slate U with 2 courts; marble = blue-grey with 2 courts; cast = dark, court, solar fields; the square's roof = beige deck with glass strips + planting; canal houses = green copper with courts; chemist = red tiles.
- Then docs/reference/from-above/middle.md "T36" (44 lines), docs/found/t36.md.
- wbase claude/t36-old-woods: committed be9700528 + uncommitted: trees-above noTile, CLOSED widths. Final pictures r40/b (Standard), r40/c (Cinematic); before = r40/m. Then commit, merge main, push, run-all > r29/runall15.log, PR.
- wb claude/t36-nordstan-roofs: roofs done + pushed (nst/*.tpl.js, gen.py, rast.mjs = picture of the model without browser). To do: game pictures before/after (from above, from street at (64,-226)), run-all, PR after the tree PR is merged. Names #2331 point 14.
- Tree PR text: photos in r40/ph.md, log r29/runall15.log (started on f18b6f1c9, 19:08 UTC).
- Round after Nordstan: blocks (-402,-1955) and (-324,-2011): buildings 29354 and 29353 have no court; aerial nst/kv.jpg (x -470.., z -2080.., 5 px/m); rings `r` in buildings.json take holes; see pipeline/outlines.py for how outlines are changed. Then the other 42 lines of T36 in from-above/middle.md.
30 Dec-ish: run-all 15 passed on f18b6f1c9 but main conflicted (#2435); merged as cb25f857a, run-all 16 running -> r29/runall16.log; then look at 2 pictures from its dist (Slottsskogen high, street low), then PR
wb: courts of (-402,-1955),(-324,-2011) committed on claude/t36-nordstan-roofs (pipeline/blocks/kvillebacken_courts.py, new-town.js looks motorwayCourt/Wedge); pictures to do
tree PR = #2452
21:29 #2452 MERGED. Nordstan+courts pictures running: r41/m, r41/b (task bwquy8zwb); then review, merge main, run-all, PR
23:xx review findings fixed in wb (holes, solar, skirt), main merged; pictures r41/e (std), r41/ee evening, r41/ec cinematic via r40/ns3.sh; then photos, run-all r29/runall17.log, PR
photos stored r41/ph.md; run-all -> r29/runall17.log on 0adb38de5; then PR (names #2331 points 13 first two, 14, blind wall)
body: python3 mkbody5.py -> r41/body.md
run 17 passed, conflict in landuse; short run -> runall18.log, mkbody5 reads it
run 18 passed, conflict in landuse again (appended at end); short run -> runall19.log, mkbody5 reads it
run 19 passed e715f4e77; PR #2481 open, auto-merge
round C: tower wbase claude/t36-kvillebacken-tower, r42/a after, r42/b before; then boats by Hisingsbron
boats: wt claude/t36-boats-hisingsbron (71 boats, 2 hall looks) committed; pictures to do
23:57 #2481 MERGED
wt merged main after #2481
tower+boats merged into ONE branch claude/t36-kvillebacken-tower (wbase); pictures r42/c std, r42/d before boats, r42/e cinematic; then review, main, run-all -> r29/runall20.log
00:50 terrain-yards waits for boats (r42/g ok), pushed; photos r42/ph.md; waiting for reader (r42/review), then main, run-all runall20
01:05 reader's 6 findings fixed+pushed; pictures r42/h; then merge main, run-all runall20
01:20 merged main 171f840ad pushed; run-all -> r29/runall20.log; then body r42/body.md, PR
PR #2501 open, auto-merge set
01:50 next round candidates: creek row colours (row 102, new-town.js), then Ringön yards (T43 has ringon.js/ringon-works.js merged)
02:00 creek row: branch claude/t36-creek-row (wbase, from 171f840ad): new src/features/landmarks/kvillebacken-creek.js (4 towers 29307 29283 29288 29260), helpers -> plaster-house.js; aerial r43/n.png s.png
02:20 creek committed+pushed; pictures r43/a (after), r43/b before from r42/dist
01:46Z #2501 MERGED, check-in deleted
creek pictures 2 ok (r43/a = final Standard, r43/b before); now r43/e evening, r43/c cinematic; then photos, merge main, run-all runall21, PR
creek: merged main, run-all -> r29/runall21.log, then mkbody7.py -> r43/body.md, PR from claude/t36-creek-row
NEXT round (wt, claude/t36-ringon-yards from main): concrete works (350,-1810), stone yard (150,-1300)+white hall (143,-1312), goods yard (980,-1690). Depot (710,-1555) is already done by T43 -> delete that line. Aerial r44/*.jpg
Concrete works facts (photo r44/w.png): body axis 22deg; north hall low (z -1839..-1827), white tower x356-366 z -1826..-1816 h~25, south low hall (359..372,-1817..-1805), silo r1.6 h16 at (352,-1822); transfer frame (337,-1848) h~11; conveyors (362,-1857,h3)->(337,-1848,h11)->(357,-1826,h24); hopper = house 29550. Lorries [x,z,cab dir]: (333.8,-1836.5,E) (334.4,-1814,S) (354.5,-1850,W) (368,-1850,S) (370.8,-1852,S) (374,-1852.5,S) (370,-1828,E) (371,-1823.5,E) (367.6,-1792,N) (371.8,-1790.6,N) (383.7,-1795.5,N) (386.4,-1800,N). machines.js mixer(): add drum colour. Stone yard: white hall corners (130.2,-1321),(143,-1327.7),(158,-1302),(145.3,-1294) replaces 28734; heaps between walls, turn ~28deg.
PR creek row #2524 opened 30 Dec; round E in wt (written, unbuilt)
#2524 MERGED 30 Dec 03:23. No open PR. wbase/dist = 'before' for round E
round E: committed+merged main 7229ebbbe, run-all -> r44/runall.log; r44/mkbody.py -> r44/body.md; PR from claude/t36-ringon-yards
PR #2553 opened for round E
#2553 MERGED 05:35, check-in deleted. Round F: Platinan, branch claude/t36-platinan in wbase (pushed), before-dist r45/before-dist, before pics r45/b (south west air east), aerial r45/a2023,a2025 (170..320,-775..-615, 8px/m), photo r45/ref/13153714.jpg. Also delete line (143,-1312) in middle.md
Platinan facts (local frame of hisingsbron.js, origin 251.5,-685.9 heading 34.2): y(k)=6.9+(k-1)*3.75. W slab x -32.5..-17 z -51.4..38 top 14; solar strip x -29.3..-17 z -34.5..34.5 top 15; bar x -21..7.3 z -10.5..10.7 top 16; E block x 4..17 (19.5 at z16.5..26.5) z -36.8..37.5 k11..13; terrace level 11 to x 25.2, z -49.8..45.2; outer strip top 9 to x 32.45 z -51.4..49.8, S part from x -13.2; yards x -17..4, z -32.5..-10.5 and 10.7..33. Boxes SW: A k3-5 x -32.5..-13.2 z..40.7; D k5-7 x -22.3..-13.2 z..49.6; E k7-9 x -32.5..-22.3 z..42; C k9-11 x from -21.6 z..45.2. Dark back wall z 33. r45/rect.py = straightened plans, cam.py = camera of corner photo. New file landmarks/platinan.js
30 Dec 07:20: F Platinan: run-all in wbase running (r45/runall.log, task b34nkk2kl); then PR. G: branch claude/t36-west-of-eggers in wt, committed WIP; next: build there, browser pictures (before = r45/f or main build), then its PR after F merged.
30 Dec 09:35: #2589 MERGED. G: run-all in wt -> r46/runall.log, then r46/mkbody.py -> r46/body.md, PR from claude/t36-west-of-eggers. H: Ringön roofs (195,-1688),(200,-1480),(235,-1730),(725,-1645) + delete T40 lines (205,-95),(230,-60) if done; aerials r47/
H data: r47/bk/ = city base map byggnad_l; r47/bk.py x0 x1 z0 z1 out.pkl -> roof outlines with heights above sea (ground on Ringön ~2.7); r47/ov.py overlays; block 28825 -> cut in pipeline/blocks/ringon.py into ~9 halls, ridges by `works` (src/buildings/roof-works.js); 29610 pyramid glass+solar; 29612 two halls. Branch claude/t36-ringon-halls in wbase
- 09:40 round H committed + pushed (claude/t36-ringon-halls), roofs.json rows written with r47/rc.py. Not built/pictured yet.
- PR round G: #2612 opened, auto-merge
- #2612 (round G) MERGED 10:42, check-in deleted. Round H pictures: r47/f (after), r47/b (before).
- 12:xx round H: pictures done, final merge done; cinematic + run-all running (r47/runall.log, r47/c). Then PR (body: r47/ph.md).
- run 1 failed grey-roofs (my ringGreen), fixed 747d74->7a7d74, merged main (conflict in middle.md resolved), run 2: r47/runall2.log; block photo retaken -> ph1.md
- run 2 all 180 passed on ef7af3008; merged main again, short run 3: r47/runall3.log; then PR (body via r47/mkbody.py)
- PR round H: #2651, auto-merge
- #2651 opened 14:13, check-in trig_01MnCJjk57JWiJesNrN4t6FW. Round I: Kvillebäcken (west-east.md, 5 lines), branch claude/t36-kvillebacken-school in wt, aerials r48/

## 30 Dec ~15:00 UTC
- #2651 merged, its trigger deleted.
- Round I built in wt (branch claude/t36-kvillebacken-school), main merged, pushed. Pictures: r48/before, r48/a4 (Standard), r48/cine (Cinematic), run in background. Then: look, pr-photos, merge main, run-all, PR text (r48/body), PR, auto-merge, subscribe.
- 15:40 UTC: pictures fine, pairs in r48/ph.md, main merged (fc8302cd8), full run started -> r48/runall1.log. Then PR (body as r47/mkbody.py), verify line, auto-merge, subscribe, send_later 50 min.
  ms a frame before/after: school 572/693, theatre 723/982, dormers 893/987, yard 1045/1058; triangles within 1-5 %; ready 250 -> 281 s (one run each, machine shared).
- 18:xx run 1 failed city-sense (preschool fence through my pit): fixed with preschoolOutline(), main 122a33f70 merged, pushed 532585397. Background: speed compare r48/m-{wmain,wt}-{1,2,3}.log, then run-all -> r48/runall2.log. Then PR (nursery picture r48/a5).
- 19:45 run 2 stopped by the 2 h limit (measurements in the same command; never chain them); speed: ready median main 313 s, mine 331 (means 321/329, ranges overlap), ms school 619/582/632 vs 627/622/609, theatre 825/874/862 vs 918/864/872. main merged again; run 3 -> r48/runall3.log
- 21:xx run 3 all 192 passed on 3cbba0186; main conflicted (trees now line per tree, no .bin in git), merged; short run 4 -> r48/runall4.log; then python3 r48/mkbody.py (from scratchpad) -> r48/body.md, PR
- PR round I: #2719 opened, auto-merge
- #2719 (round I) MERGED 21:36, check-in deleted. Round J: choose from middle.md T36
- Round J (22:00 30 Dec): branch claude/t36-kvillebacken-playgrounds in wt (claimed, no work yet). Targets middle.md: (-1019,-1770) two playgrounds by the creek [house 29458 = shed; landuse 4045, 4046], (-1553,-1832)+oval track, (-1302,-1872) copper roof Hisinge Hus [b13642], (-1939,-1865) car park, (-1417,-1890) perhaps done by T46 (park-ground.js). Aerials r49/a*.jpg 8 px/m; before r49/b, before-dist.
- r49/gen.py writes src/yards/kvillebacken-play.js + landmarks/kvillebacken-play.js (creek playgrounds); next: build, pictures, copper roof, car park, Fjärdingsparken play
- 22:0x round J second version pushed; r49/cs running; then pictures a2
- 22:48 round J: pictures ok (r49/a3, c3), pr-photos stored in r49/ph.md, main merged + pushed, full run r49/runall1.log. After it: r49/mkbody.py (to write) -> PR, auto-merge, subscribe, send_later 50.
- run 1 passed, conflict in play.js merged, short run r49/runall2.log
- PR #2760 open, auto-merge asked
- 01:20 round K: branch claude/t36-ringon-quays (lines 335,-1420; 330,-1545; 35,-1370; 185,-1210; 520,-1360), scratch r50/
- #2760 MERGED 01:22, check-in deleted. Round K pushed 083802865 (first version); r50/chk.mjs = overlaps; before pictures r50/b
- 02:0x: basin (src/bridges/ringon-basin.js) + dock yard + tests/ringon-basin.mjs pushed b922be0e3; pictures r50/run.sh -> r50/a, r50/b2. Then look, docs (ringon-works.md, middle.md lines (335,-1420),(330,-1545),(35,-1370),(185,-1210),(520,-1360), count 19->14 or what it is), city-sense, review, pr-photos, main merge, run-all, PR
- 02:0x fixes pushed; pictures r50/run2.sh -> a2 (standard), c (cinematic); then city-sense, pr-photos (b/lowq? b/lows, b/lowh, b2/lowb vs a2), merge, run-all, PR
- 02:2x main merged, full run r50/runall1.log; then python3 r50/mkbody.py (verify line) -> PR, auto-merge, subscribe, send_later 50
- PR round K #2783 open, auto-merge asked
- Round L: branch claude/t36-goods-yard from origin/main in wt (claimed), scratch r51/: goods trains (150,-1920), steel yards (690,-2015),(715,-2030),(710,-1745). PR #2783 check-in trig_01JUKXejoFnwTJBKYcAFRhS3
- 03:35 round L: goods trains + steel yards built, pushed; tests/goods-yard.mjs ok; docs goods-yard.md, middle.md 4 lines gone. Pictures r51/shots.sh: b=before, a2=second. Then: look, cinematic, city-sense, review, pr-photos, PR after #2783 merged
- 04:14 round L: main merged again, full run r51/runall1.log; then r51/mkbody.py -> PR
- 04:2x round M: branch claude/t36-lifting-machines in wm (claimed from main), scratch r52/ aerials lift(9px/m from -860,-2520) cont(10 px/m from -1010,-2370) tram(7px/m from -345,-1790) grass(10px/m from -220,-1530)
- 04:21 round M: wm has src/yards/crane-yard.js, features/crane-yard.js, tests/crane-yard.mjs, tests/lib/things.mjs, data (ghost house, loop road). After #L merged: merge main in; add GROUND to pitches (surfaces craneyard, containeryard, containersand), WORKS to terrain-yards + parked TRACED, GOODS, VANS; goods-yard.mjs to use lib/things; then tram depot ground, grass field, lawns -> DRY in seen_ground.py; docs crane-yard.md
- 04:3x round M: docs, fences (park-fences.json via rough_ground.py), goods-yard.mjs refactor done+pushed; after run-all of L: before pictures (wmain), build wm, pictures, city-sense, review
- pictures of round M: bash r52/shots.sh wt b (before = round L's dist), then build wm, bash r52/shots.sh wm a
- 05:2x PR round L #2811 open, auto-merge asked. Now pictures of round M
- #2811 MERGED 05:22, check-in deleted
- 06:xx round M: main merged, straw duller, ragged edges; building + pictures r52/a2
- round M: r52/mkbody.py ready (fill SEEN, READY); tests+cinematic running -> r52/c, a3; then pr-photos r52/ph.md, merge main, run-all r52/runall1.log
- 06:2x round M: main merged f34b2d553, full run r52/runall1.log -> python3 r52/mkbody.py -> PR
- 07:4x round M: run 1 passed 211, landuse conflict merged; run 2 -> r52/runall2.log (mkbody reads runall1: change to runall2)
- 09:0x round M run 2 passed 212 but conflict (landuse, parked.js); merged; run 3 -> r52/runall3.log. If it conflicts in CODE again: split the PR
- 10:2x SPLIT round M: (1) claude/t36-waste-ground in wt = ground+fences+straw, run r53/runall1.log, r53/mkbody.py -> PR; (2) crane yard/containers/depot stays in wm (lifting-machines): after (1) merges, merge main; route GOODS/WORKS/VANS via yards/steel-yards.js so the shared lists stay untouched; docs crane-yard.md without waste ground part; body r52/mkbody.py to trim
- part 2 = branch claude/t36-crane-yard in wm (on top of waste-ground), pushed; ph.md: drop third pair; run -> r52/runall4.log, mkbody r52
