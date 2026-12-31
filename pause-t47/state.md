- 31 Dec 10:58: 1968 repaired (809e36665); nos 54-62 in linnegatan-54.js on wt branch claude/t47-linnegatan-54-60 -> remote claude/t47-linnegatan-54 (contains ALL). Review of it running. befores bf54_1..6 (1,2 = 1968), afters n54_1..6 (cams in n54: "-840,1574,1.4,40,10,75" "-843,1600,1.4,60,10,75" "-841,1630,1.4,30,10,65" "-841,1520,1.4,130,10,75"; bf54_3..6 = those in order 40/60/130/30). Waiting for main repair of parked-cars.
# T47 state (Haga, Linné, Olivedal, Annedal; x -1000..0, z 650..2100)
branch claude/t47-t03-street-faults pushed; all 8 T03 faults done; review 1 running (agent a0b264d4045de494c); then merge main once, run-all --jobs=2, PR.
after pics: shots/tb_ tc_ td_ te_ ; before: ta_
- 24 Dec: read all docs. Pattern: src/buildings/districts/*.js + settleHouses(settle.js). Next: survey.
- SOURCES: $S/pdf/v1p1.txt (museum programme vol1 p1; lines 6796-7240 Olivedal, 7414-7870 Haga, 8025-8669 Kommendantsängen+Annedal; map pages pdf 197,212,229,241). $S/osm/*.png aerial photo (WMS orto_2025), overlay script -> haga_w/e.png; $S/dump.mjs -> dump.json (index,style,height per building). Overpass blocked.
- Haga blocks -> ids: kv2=15543 kv3 bath=15512 kv4=15513 library,15514 kv5=15515-23 kv6=15527 kv7=15540,15528,15529,15531,15539(red brick,2fl,dark roof) kv8=15549,48,15606,09,10,15541 kv9=15550,15602,01,04,05 kv10=15598,15600,15626,28,58 kv11=15612..15636 kv12=15538(HN5),15532(HN7),15534(HN9)..15339 kv13=15530..15361 kv14 school=15367 kv15=15635 kv16=15656.. kv17=15645,44 kv18=15639 parking,15638,15172 kv19=15382.. kv20=15398.. kv23=15430.. kv24=15433..15401 kv25=15368.. kv26=15516..15459-61 kv27=15471..15487 kv28=15490..15488 kv29=15501.. kv30=15508.. kv31=15510 parking+offices 1992
- Commons refuses (429): don't use. Colour photos: $S/plan/a23-23.jpg, a22-22, a25-25 (2022), b1-01.jpg (2010): Skanstorget row & Annedal slab from Skansberget. Game cam for the same view: shot.mjs view -610,1262,40,95,-8 (tool: node $S/shot.mjs prefix "x,z,h,yaw,pitch,fov")
- claimed claude/t47-skanstorget-annedal (round 1), base 20b181ba
- round 1 written: districts/skanstorget.js, docs/reference/skanstorget.md; shots before1*/after*
- PR 968 opened (round 1), auto-merge requested. For TASKS.md next PR: Skanstorget is really a car park round an oval lawn, game has big lawn (T16)
- round 2: claimed claude/t47-haga
- 968 corrected: 15303 = Husargatan 46 wood 2fl. Round 2 on claude/t47-haga: plan = haga.js table + rule for the rest (HAGA ring too small)
- 'before' builds: use worktree /tmp/claude-0/s/356840402887/scratchpad/main-tree (git stash fails here); shots hb*/ha*
- PR 973 opened (round 2 Haga). Two PRs open = limit. Next: Kommendantsängen/Annedal south, then Olivedal; do not run shot.mjs and smoke at once
- 973 MERGED. 968: conflict fixed 09:5x, pushed, auto-merge on. Round 3 claimed claude/t47-kommendantsangen
- Round 3 plots->ids (Kommendantsängen): 3:1=15332 3:11=15247+15249 3:9=15246 3:8=15245 3:7=15244 3:6=15254 3:5=15252 3:4=15253; 4:1=15213 4:2=15214 4:3(1964)=15215 4:4-8=15216,15227,15226,15225 4:9..=4892,4890,4889; 5:1=15243 garage 5:8=15233(?height 20 m doubtful); 6:11=15255 bakery 6:12=15257(+58,65); 1936=15327,15323,15324,15263; overlay komm_ov.png
- TODO next round: house 15275 (-391,1533, 6.4 m) is gone (playground on 2025 aerial): remove it; also Annedal 17:C (Konstepidemin yellow brick, Barnbördshuset red brick, seminariet) not done
- PR 1006 opened (round 3), auto-merge asked. Two PRs open (968,1006) = limit. Next: Olivedal/Nordhemsgatan (+ 15275 removal, 17:C)
- 1006 MERGED 10:50
- Round 4 claimed claude/t47-olivedal (968 only waits for Tests half 2; do not push it, merges cleanly). PR 972 (T40) removes ghost houses: check 15275 there
- PR 1026 opened (round 4 Olivedal), auto-merge on. Open: 968,1026. Next: Långgatorna (check langgatorna.js), 15275 removal (not in T40 ghosts), split 15147 in pipeline/split_blocks.py after 993/972, Annedal 17:C
- 968 MERGED 11:19. Round 5: Långgatorna
- R5 facts: study PDF /tmp/claude-0/s/356840402887/scratchpad/lang/l.pdf (age map lang/age.png, c10,c14,c16,c20.png); plots->ids: kv10 old=15718,19(Andra 25,1868,3fl),20,24 wrongly 25.8m; Forsta12=15766; Tredje19-27=15736,34,33,32,09; T29=15711;T17=15738; Andra16 black=15755; 15727 darkred gable; Andra20=15722 ochre 3fl; telegraph=15698 white brick; 15702=4:8; 4:7(1877) gone 2025; Fjarde4-6=15649;1985=15648; 1990s=15676,15666,15694,15689
- R5 committed on claude/t47-langgatorna; city/heights tests running (bvhf6tkj1); then final shots lga views ($S/v5.txt) + PR
- PR 1045 opened (round 5 Långgatorna). Open: 1026,1045. Next: 15275 removal, Annedal 17:C, split 15147
- 1026 MERGED. Seminary already built (landmarks/seminary.js). Round 6 claimed claude/t47-konstepidemin (Konstepidemin + Barnbördshuset + 15275)
- R6 facts: photos $S/z.png (city's Linneplatsen inventory 2022 p18), y.png (1907). 4953 main buff brick+dark roof+gable; 4952,4927 buff brick/green copper/granite foot; 4926 grey battened boards over dark pebbledash, red tiles; 4950 Blå Huset blue boards white battens pale roof; 4951 white roof,4940 green: pale wood pavilions 1906; 4939 isolation buff; 4929 obs.pavilion; 4943 buff 1fl; 4942 landshövdingehus 1920; 4904 red brick 3fl slate; 4954 red brick U 2fl + student home (one outline)
- shot.mjs prefix must be $S/shots/xx (not bare). before = shots/knB0-5
- PR 1051 opened (round 6 Konstepidemin). Open: 1045,1051 = limit. Next: 15275 removal + split 15147/4954/15756 in pipeline after 972/993; then look for new flaws in district (Djupedalsgatan, Plantagegatan)
- 1051 MERGED 12:03. Round 7: survey
- Round 7 claimed claude/t47-linneplatsen-annedal: 4887,4896,4898,4900-02,4906,4907 (Linnéplatsen curve) + Annedal 1970s south 4969,4974-4978,4982,4984,4985,4988,4990,4994,4996,4997,4999,4947,4961,4962,4964. Others unset later: Haga N row 15896-15912, Linnégatan E 15165,15182.. ; list /tmp/claude-0/s/356840402887/scratchpad/unset.txt
Round 7: annedalSlabs.js written, colours+iron in extrude, docs done; tests next, then PR
PR 1062 open (round 7), 1045 closed/merged. Next: round 8 = $S/unset.txt
Round 8 claimed: branch claude/t47-linnegatan-prinsgatan from origin/main (without 1062). Houses along Linnégatan/Prinsgatan x -1050..-770 z 890..1520 not in any table
Round 8 is now PUSTERVIK (3 blocks N of Norra Allégatan), branch claude/t47-pustervik; before pics shots/l8E0,1,3 (cams -650,640,3,190,8,70 | -690,800,3,350,12,75 | -620,690,40,250,-20,65)

## Round 8: Pustervik, PR 1065 open, auto-merge on (12:30 UTC). 1062 also open. Both touch districts/index.js + README of docs/reference: whichever lands second may conflict, keep both.
1065 lines moved, merges cleanly with 1062. Check-in 13:20 UTC (only one). Gate 67% GO. Next round once a slot is free: unset2.txt (made WITHOUT 1062; does not know SEEN/landmarks). Candidates: Prinsgatan north (15679 15656 15645 15652), 1062's neighbours 4908 4814 4923, 15510 offices 1992; then outline splits after 972/993.
1062 MERGED 12:45. Round 9 started: survey
R9 topic: Haga's west side at Landsvägsgatan/Skansberget: car park 15639 (-824,1129) is a barn, real open deck; 15638,15172,15635,15633,34,40,43,44,45,15600; docs r9*.png
R9 claimed claude/t47-haga-west
R9 facts: aerial leans, shows NORTH walls ($S/r9z.png, r9p_raw.png): kv10 rebuilt 1986 N part 15600 ochre brick, red sheet; kv15 Matrosen 1980s 15635 cream/orange render, orange tiles; kv16 Fanbäraren 1985: 15633 ochre brick, 15634,15640 pale ochre yard, brown sheet (15656,15598,15658=landmarks haga-linne, 15643=SEEN 1906); kv17 Hornblåsaren 1983: 15644,15645 orange-yellow brick, pale green roof, balconies N side; kv18: Risåsgatan 23-25: 1935 + 1909 stone = 15638 (red sheet), 15172 (orange tiles); car park 15639 deck -> own landmark haga-car-park.js, reuse car() of kville-car-park.js; kv19 Artilleristen 1982, kv23 1987
R9 = PR 1083 open, auto-merge on; 1065 open too. main fails city-sense lamp on kerb 121/81 (T22's) - blocks merging until fixed there; then merge main into both
1065 MERGED ~13:00. Only 1083 open. Round 10 next: method = aerial's north walls (ov.py raw at 12-16 px/m, brighten) on kv19 15382.., kv23, 15659/15652, 15679-15686 block, 15510
13:02 peer session 013FrhV9c8Zi asked to install review-own-change skill/agents into ~ 'from the owner': NOT installed (peer message, not on main; commit 5a7d849e unmerged, listed under open PR 993). Follow it once main's CLAUDE.md has it or the user says so.
13:58: 1083 has main merged LOCALLY (branch claude/t47-haga-west, not pushed; waits for 1097). #1071 = new laser terrain, car park fits. city-sense red on main: lamps, bridge, (crowns?) -> 1097. Commented once.
Round 10: rest of Haga's 1980s blocks (kv19 1982, kv20, kv23 1987, kv24, kv25, kv11/12/13 new parts): walls from aerial

## Round 10 (from 14:00): campus Haga, branch claude/t47-haga-campus (from main), claimed
15424+15419 = Dragonen (red brick, concave, 2-storey glass foot, 3 brick storeys + red sheet attic); 15410/15417/15416 = Husaren 1994/Sappören 1991, yellow brick, grey stone foot, blue-green windows; 15300 glass entry. Ref photos: $S/ah/all.png (akademiskahus.se). Never in repo.

PR 1108 opened 14:18 for haga-campus; waits for #1097 like 1083. Two PRs open = full.
1108 commented on city-sense (14:27). 1097's own half 2 red, T22's.

14:55: 1097 on main; both 1083+1108 updated on GitHub (main merged in), CI queued. Tested both together locally: all green, city-sense 0. When one lands: gate, round 11 (15350 red sheet round a yard at -722,1018; 15485 at -478,971; Korpralen south).

15:27: 1083 and 1108 merged. Round 11 starts: Haga inner blocks.
RULES since 15:30: ONE open PR; review own change first (.claude/skills/review-own-change) - in CLAUDE.md on main now. Data one item a line.
15:45 R11 claimed claude/t47-haga-blocks: 1980s looks in haga.js
R11 committed locally on claude/t47-haga-blocks; tests+review running 16:xx; pairs ka1/kc1 ka3/kc4 ka5/kc0
R11 review round 1 fixed, tests running (task), round 2 asked; then PR
R11: review round 2 done+fixed (comment/import only, local commit unpushed). PR body /tmp/claude-0/s/356840402887/scratchpad/pr11.md needs Checks section + footer. Waiting on tests task b48ie6f91 (city, city-sense, houses-drawn, roof-colours), then push+PR+auto-merge+subscribe
PR 1119 open (R11), auto-merge on. Next round on a branch without PR
R12 topic: block E of Linnégatan 15179-15188 (-847..-784,1363..1465), then 15165/15189/15191/15200/15213/15215; full list unset3.txt (un.mjs). Claim claude/t47-linnegatan-east first; no PR until 1119 is in. Check-in 16:33 UTC.
R12 on claude/t47-linnegatan-east (pushed, NO PR yet): Sveagatan W side + Majorsgatan pale roofs in kommendantsangen.js; before = shots/la*, lb*; after = ma0,1,2 (same cams la0/lb0/la2). A look MUST have walls or all buildings crash. TODO before PR: add more rows (unset4.txt: Annedal/Linnéplatsen 4902-4908, 15298, 15281, 16615, 15588, 23653, 15189/15200), tests, review, after 1119 merges.
1119 MERGED 16:19. R12 continues on t47-linnegatan-east
R12 tests+review running
R12: review 1 fixed (4b5b97a2), review 2 + tests running; after pics mc0,1,2 (before la0,lb0,la2)
R12: review 2 fixed (doors), tests running on final code; before la0,lb0,la2 / after md2,mc1,md1 + md0 street south (mc3 has la? no before). then PR
R12 = PR 1138 open, auto-merge on
R13: claude/t47-nilssonsberg claimed (x -290..-100, z 1220..1470; towers 16598-16604 by coords). NO PR until 1138 is in. Branched on top of R12: after the squash rebase onto main
R13 source: bevarandeprogram vol 3 del 4 p.46-47 (dl13/v3_4): kv Idegranen, 4 towers 1961-63, Nils Einar Eriksson, 11 fl, grey plaster, hipped no eaves, atelier top; fifth tower -139,1298 is another
R13: idegranen.js written (5 towers) + in index.js; next: kv 2 Päronet Västergatan 2/4/6 from pdf/v1p1.txt 8480-8570, docs idegranen.md, tests, review
R13 committed: idegranen.js/md; before nx0-2, after ny0-2; tests+review running; PR after 1138 merges (rebase --onto origin/main claude/t47-linnegatan-east)
R13 TODO: nx0-2 are NOT before pictures (stash failed). After tests: checkout HEAD~1 -- (detached build of 09c7338b), shoot nw0-2 same cams, back to the branch, rebuild
R13 review 1 fixed+pushed; before nw0-2 after nz0-2 (real); tests rerun; then PR once 1138 merged
R13: review 2 done (wording), tests bz2jev3mq running, PR when 1138 merged
R13 tests all run (see t_*.log)
R13 READY: body pr13.md; when 1138 merged: git merge origin/main, build, chk3, smoke, push, open PR 'Idegranen's towers and Västergatan'
1138 MERGED 16:52; R13: merging main, retest, open PR
R13 = PR 1152 open, auto-merge on. Next: R14
R14: school of business Haga 22:1 (-303,1136): tower place is a guess in postwar.js:50; check aerial hs1_s + dl13/hh

Round 14: Handelshögskolan claimed, branch claude/t47-handelshogskolan (from main b101cda7), 16:59
R14: committed; design done; next: tests, review, PR after 1152 merges. refs in $S/hhs, shots r14b (before) r14d (after)
R14: PR text draft pr14.md; TODO haga.js row [-743, 996 -> [-742, 995 (shed 15074 caught); use chk14.mjs
R14: review 1 fixed+pushed (huts removed, T01 pit line in TASKS); after pics r14e/r14f; tests rerun -> /tmp/t2_all.log; review 2 asked
R14: review 2 clean (TASKS note fixed)
R14: suites: smoke 0 heights 0 city 0 city-sense 0 houses-drawn 0 roof-colours 0 packed-layers 0 
R14: main merged (d2dc3ec1+), playground house removed via GONE in ghosts.py; weekly limit now 98%, >90% only half-hour pieces; suites -> /tmp/t3_all.log then PR when 1152 in
R15 idea: Järntorget heads: kv Slupen (15560-15576: -930,805 -905,802 -899,834 -926,826) + Haga block -852,906 -851,884 -826,901 -817,883; source v1p1.txt 6200-6260, 7460-7600; branch claude/t47-jarntorget
R14: READY, suites green on merged main (17:26), body pr14.md final; open PR as soon as 1152 is in
1152 MERGED. R14 = PR 1175 open, auto-merge on. Next R15: Haga kv 9 Styckjunkaren, Linnégatan side is yellow brick (-851,884 white in game), branch claude/t47-styckjunkaren
R15 sources: sj/la.jpg (linne-air crop la_c.png: both 1893 fronts), k93.pdf museum 1993, sp-223.png Järntorget; outlines 15328 mid (-851,884) 15327 corner (-852,906), 15329 yard bit; landmarks to write like haga-linne.js
R15: code done, tests + review running; PR after 1175 merged; pictures s0=st0_, after=v15.sh
1175 merged 17:51, trigger deleted. Next: merge main into styckjunkaren (after tests), rebuild, tests, PR
R15 = PR 1190 open
PR 1190 open, subscribed, check-in trigger trig_01T19SVQ5qNnfDjboEgNcZoG (18:56)
R16: kv Kaptenen (-588,940), branch claude/t47-kaptenen, stacked on styckjunkaren (PR 1190); refs $S/ka sol.jpg jac.jpg; nine houses: 15523 is four, 15522 two
R16: committed+pushed; before pics shots/r16b_0,1,5, after r16c_; next: review, tests, pr16.md, PR after 1190 merges
R16: review + tests running (/tmp/t16_all.log); body draft pr16.md
R16: review 1 fixed+pushed, suites 1 all 0; review 2 + suites 2 running
1190 MERGED 18:21, trigger deleted. R16: after tests+review 2: merge origin/main, build, chk3, smoke, PR (pr16.md + ba16.md)
R16 = PR 1198 open, auto-merge on. Next idea: Dickson houses Majoren (-579,888) and Löjtnanten (-646,928): yellow patterns, corner bay (sol.jpg left, jac.jpg)
R17: Dickson houses Majoren/Löjtnanten, branch claude/t47-dickson (on kaptenen/1198), trigger 1198 trig_01T3v71dhZuQ61vg2Zw92WXQ
R17 refs: dk/enc.jpg (Löjtnanten SW corner, both fronts!), ka/ma.png (Majoren SW corner), ka/lo.png
R17 refs: dk/im1.jpg Löjtnanten NE corner, im7 Fänriken yard, im13 Majoren yard (check order); aerial dik_ov.png
R17 before pics shots/r17a_0..5 (v17.sh); writing haga-dickson.js
R17 Majoren roof from aerial: plain saddles, N gables, round S corners, terrace 6 m at N end of W wing; no cross gables
R17 model committed+pushed (haga-dickson.js); next: closeups r17c, review, docs haga.md, PR after 1198
R17: soffit fixed, review 1 running; body to write pr17.md; before r17a_0,1,5 after r17f
R17: pushed; after pics r17h_0,2 + r17d_1/4; wait for review 1; when 1198 merged: merge main, run-all.mjs, PR
1198 MERGED 18:42, trigger deleted; merging main into dickson
R17: review 1 fixed, main merged, pushed; review 2 asked; then run-all.mjs, PR (body pr17.md)
R17 18:53: review 2 clean (2 minor fixed), running run-all on df803100; then pr17
R17 PR #1213 opened, auto-merge on
R18: Haga Nygata east entrance (worst-first line 43, klippan-karl-johansgatan-hotel.md)
R18 branch claude/t47-haga-nygata-east; houses are at Sprangkullsgatan (x -350): left corner = kv 23 Dragonen 1880, right = kv 28 model; v18.sh cams, before r18a_; pdf p220
R18 refs: he/k28.png museum photo of corner; he/air.png; corner outline (-378.4,1005.2), middle+west outline (-405.9,1004.6) in one: middle house x -399..-383; plan: new landmark haga-dragonen.js (3 houses) + red turret in haga-edge.js
R18: model committed+pushed, before shots r18b_, after r18c_ (v18.sh); next: review, run-all, PR after 1213 merged
- 19:04 #1213 merged, trigger deleted. Round 18 waits for review (agent abc32d1222d4a51f2)
- round 18: review 1 (8 faults) fixed, main merged, pushed; review 2 asked; then run-all > t18.log, pr18.md, PR. after pics r18z_, r18y
- pr18.md drafted, needs review 2 + Tests line + footer
- round 18: review 2 (2 small gaps) fixed in ce12b60c (NOT pushed: push only after tests); run-all running -> t18.log; then pr18.md + review lines + Tests line, push, PR, auto-merge, subscribe, check-in
- first run-all: city-sense failed on ce12b60c (camera in parked car -1689,-1194, not mine, gone after merging main); second run-all -> t18b.log
- run 2 failed too: city-sense (camera in parked car, random places; also failed on main cdd3287b CI) and loading-1 (third longest frame 238 ms). Now merged newer main, running city-sense x3 -> cs1..3.log
- 20:2x: city-sense flaky (1 of 3 alone) => T22's; docs PR #1245 (worktree $S/wt). Round 18 branch 7a177618 waits WITHOUT PR for T22's repair; next round stacks on it
- #1245 merged 20:17; check-in trig_012yqTGJWFc1SkJrFgqWML89 stays (T22 repair)
- 21:08 check-in 1 empty: no T22 repair yet; gate 93%. Next ~23:08
- merged main (conflict in worst-first.md solved), pushed
- 23:15 repair #1253 in, merged ab3c7922, run-all -> t18c.log; then PR (pr18.md; pairs18.md remade with --at). Do NOT merge main again without conflict
- 23:4x PR #1292 open (all 70 passed), auto-merge on
- 23:41 #1292 merged, trigger deleted. No PR open. Gate 95%: no new round unless it fits half an hour
## ROUND 19 (25 Dec 00:25, gate reset to 0%): branch claude/t47-haga-nygata-gevaret-kanonen, from origin/main
- main fails roof-colours until "Roof colours for ..." (T07) is in git log origin/main: build now, full run after that. Split houses: run pipeline/roof_colours.py
- plan r19: Kanonen (Haga Nygata 12-16, north side): 15880 (-505,969) 1854 wood 3fl; 15879 (-521,971) 1858 wood 2 fl (map 9.6 m WRONG ~7); 15878 (-538,969) 1887 plaster 3fl renaissance; 15938 (-552,965) 1892 landsh. domed corner tower. Gevaret SE: 15905 (-446,973) corner 1881 saddle; 15906 (-445,958) Husarg 13 1890 round dormers+bay. photo p211.png; cams v19.sh; before r19b_
- r19 built + committed; before r19b_*, after r19a/c; next: review, merge main, run-all, PR
- r19 review 1 fixed (92a648a0), round 2 asked; main's CI: check roof-colours
- r19 review 2: hatch fixed; now waits for roof-colours repair on main, then merge main + run-all + PR
- r19 merged main, run-all running (log t19.log)
- r19 PR #1299 open, auto-merge asked
- R20: branch claude/t47-haga-nygata-landsknekten (stacked on r19/#1299), 3 houses S side: (-552,997) 1859, 1880, 1881
- R20 scope: FOUR houses: Haga Nygata 25 (15852, chapel 1907: pointed windows, granite pillars, ogee gateway, gable wing W), 23 (15877, cut corner, level boards, eave 9.1), 21 (15876, 8.4), 19 (15787, 1859, 2fl, pilasters, eave 6.4, olive wall white surrounds). photo $S/ln_ph.png (p203), aerials ln/mi/mj/mk/ml_raw. windows x: 25 pair -485.5, pointed -482.6 -479.9 -477.2 -474.6, gable wing -488.8 -491.3; 23: -519.4 -516.8 -514.3 -511.7 -509.1 -506.6; 21: -530.1 -528 -526.1 -524 -522.2; 19: -559 -555.1 -552.8 -548.5 -543.3 -539.7 -536.7 -533.2. before = r20b_ (v20.sh)
- R20 code written: landmarks/haga-landsknekten.js, haga-mission.js; first look r20c; chapel cams v20b.sh
- R20 committed+pushed; review 1 next; pics v20.sh/v20b.sh; NOTE before for chapel cams (v20b) not taken: need build of 19c2621f
- R20 before r20p_0..2 / after r20h_0..2 (chapel front, chapel corner, no 23 corner)
- R20 review 1 back (11 findings, 1 hex clash #a39c89); fixing. #1299 MERGED, trigger deleted. Then shops for models (ctx.modelFronts, see shops.js indoorFronts) maybe same PR
- R20+shops: review1 fixed, shops for models written (landmark field shops:, counter() in haga-dragonen, shops.js modelShops, modelFront in shops/house.js); pics r21a/b/c; UNCOMMITTED until looked at; next review 2 of whole, main merge, run-all, PR
- R20 shops committed+pushed; asked review 2 (same agent); then merge main once, run-all > t20.log, PR; pairs: before r20p_0..2, after must be retaken same cams
- pairs20.md stored, pr20a.md = body draft (add pairs, review lines, Tests, smoke, footer)
- 02:1x review 2 fixed, REBASED on origin/main (own branch; push with --force-with-lease), run-all -> t20.log; then PR (pr20a.md + pairs20.md)
- first run-all: 71 passed on bf3d227c, but conflict in shops.js -> merged, pushed, second run -> t20b.log; then PR (do not merge main again without conflict)
- R20 PR #1331 open, auto-merge asked
## ROUND 21 (25 Dec 03:05): branch claude/t47-infanteristen, stacked on r20 (#1331, check-in trig_01WLGyKUNFypyjVZxeWNiC9e): Haga Nygata 29 (1877), school (1827, 1872 wood; 1896 brick 3 fl), Husargatan 19-21, Skolgatan 18-20 wood. before pics shots/r22b_
- R21 facts: 15885 (-444,999) corner = Haga Nygata 29, 1877 (yellow, chimneys 4, dormers yard); 15889 (-465,996) = no 27, NEW 1985-89, grey-white; 15896 (-453,1047) = Husargatan 21, 1847, 2 fl, FRONTESPIS; 15894 (-447,1025) = Husarg 19, 1860s wood, two roofs; 15910 (-496,1020) = Skolgatan 18+20 wood 1860s two houses; source v1p1.txt 7724-7760
- #1331 MERGED, trigger deleted; branch t47-infanteristen now = main
- NEW ORDER (worst-first.md): T47 rows 10 (houses, kiosk), 21, 27, 37, 31 come first. ROUND 21 = row 10, branch claude/t47-linneplatsen-houses (claimed). Infanteristen paused (surveyed, facts above), after those rows.
- R21 refs: $S/tram/im-*.jpg (report photos), crops z1..z7.png; aerials lp1/lp2/lp3_raw|_ov.png; before pics shots/lp_0..5 (cams "-868,1905,1.7,346,8,70" "-862,1868,1.7,301,12,70" "-806,1862,1.7,256,8,70" "-835,1985,1.7,327,5,60" "-900,1850,40,300,-15,70" "-830,1880,45,350,-20,75")
  Plan: new file src/features/landmarks/linneplatsen.js (+ linneplatsen-1985.js) : Malmgarden 5429 (-946,1818), Slottsskogsledet 5427 (-843,1825)+5428 (-798,1791), kiosk 5439 (-851,1963). Remove SEEN lines in colours.js 106,113,114
- R21 facts read: ia-041/im-018 (SE front of 1985 house), ia-038/im-008 (Malmgarden south). Files: linneplatsen.js (Malmgarden+kiosk), linneplatsen-1985.js
## 25 Dec: R21 (row 10) committed on claude/t47-linneplatsen-houses, review agent running; then merge main, run-all, PR (body like pr20.md; before = $S/shots/lp_*, after = n5_*). Next: row 21.
### Row 21 facts (branch to claim: claude/t47-vaghuset)
Map 16744 (h 42.7, centre -984,709) = three parts: Våghuset EAST (black glass, 13 floors, White 2022; ribbons black/clear glass equal height; east front of 4 round waves overhanging a set-back foot of ~2-3 glass floors; roof polygon in $S/r21a_ov.png, 8px/m from (-1100,680)), low deck with shared roof terrace in the middle, Brick Studios WEST (Nordhemsgatan 2, R+14, ~55 m, red-brown brick, upper half stepped out). 16745 (-1048,768) h 50.9 = slab with set-back top, dark green-blue edges. Photos $S/vag/v1..v8.png (wicona reference 01-2023, Felix Gerlach; airvent.hu) - reference only.
claude/t47-vaghuset pushed as claim. Brick Studios (crop $S/vag/c1.png, seen from NE): red-brown brick #7d5a48-ish, boxes: 2 floors foot set in, 3 floors out, 3 floors in, 4 floors out (top); tall narrow windows (1:3) even rows; low deck = pale panels with ribbons of glass, 4 floors.
Measured (aerial minus lean, fits the map outline), world x,z: Våghuset A(-1001.6,692.5) B(-962,694.4) east waves down to C(-958.5,716) D(-987,721.7) E(-1002.5,708.5), h 43 = 13 floors; Brick Studios (-1068,702.2) (-1051.1,699.4) (-1028.9,717.9) (-1026,726.9) (-1061.4,732.7), h ~55, 15 levels: floors from top 4 out, 3 in (north wall ~5 m further south), 3 out, rest in; low deck between, 4 floors, pale panels + glass ribbons, terrace on roof. 16745 lean (-4.5,+7.5) m.
R21: review round 2 sent; then merge main ONCE, run-all, PR.
R22 model draft: /tmp/claude-0/s/356840402887/scratchpad/vaghuset.js (not yet in repo; copy to src/features/landmarks on branch claude/t47-vaghuset)
PR 1345 open for R21, auto-merge on. Now R22 on claude/t47-vaghuset.
R22: vaghuset.js committed+pushed ba324b0e, review agent running (round 1). before/after shots vb_/va_ 0..3. Then photos, merge main, run-all, PR after #1345 merged. Next: row 27 Linnégatan 5-7.
#1345 MERGED. Claimed claude/t47-linneaborg (row 27).
Row 27 facts (l27/big.jpg = linne-air 5000x3747, crops c1-c3.png): block 5-7: N tip octagon tower: red skirt roof (8 sides), white octagonal drum+white dome+finial (~4.5 m wide); red standing seam roof, small round-headed dormers in the attic row over the street eaves (~7 on north house); middle: round bay w red half-round hood, then two pyramid tower roofs on the front (first big ~7 m square = over the bay/middle, second ~5 m), third pyramid over the yard stair tower (pale); S corner: octagon red skirt, silver onion on short drum + finial, bay curved. West wing Landsvägsgatan grey-white sheet seams. Yard walls pale yellow plaster. Many brick chimneys w pots. South wing roof w steep lower slope. Museum programme: 1893, N Villén, yellow brick, both houses one front, name LINNEABORG on the middle.
R27 plan: new src/features/landmarks/linneaborg.js on branch claude/t47-linneaborg, one landmark for both outlines (move onion()+gallery() out of corner-turrets.js; S house from street photo; N house same rows, turret at N tip, middle part z 963-978 with 2 round bays w half-round red hoods, big pyramid in middle, small pyramid over S bay, pale pyramid over yard stair (-920.5,961); round-hood dormers per axis on N house eaves; W wing pale grey sheet)
R22 review 1 findings (9) being fixed in vaghuset.js
R22: run-all running on 9ab7f556 → /tmp/claude-0/s/356840402887/scratchpad/run22.log; PR text pr22_head/ph22/pr22_tail. Linneaborg draft: linneaborg.head.js + mk27.py (moves onion/gallery)
R22: city-sense failed for real: verge bushes under overhang -> option unplanted (committed). merged main 6299eca2, full run -> t22b.log; photos ph22n.txt
R23 linneaborg: worktree $S/wl (branch claude/t47-linneaborg, pushed, draft of model never built). After R22's tests: cd wl, build, shoot l0_ views, compare crops $S/l27/c1-3.png, fix, docs.
R22 PR #1371 opened, auto-merge asked. Now R23 in $S/wl
R22 MERGED (#1371). R23 in $S/wl: look rounds
R23 committed+pushed, review round 1 running; pairs before l0_0..5 / after l1 cams; docs done
R24 = row 37 Barken west half: branch claude/t47-barken claimed (main checkout)
R24 refs: $S/bark: A.png/B.png drawings (corner N 1905, corner S 1904), a-001 b-000 b-005 photos
facts for R24 in $S/bark/facts.md. R23 waits for review agent
R23 round 1 (6 findings) repaired, round 2 running; then photos (l0_0/1/4 vs new), merge main, run-all in wl, PR
[05:59+] Round 23: review done (3 rounds), full tests running in $S/wl -> $S/t23.log. After pass: PR for row 27. Barken: base branch on claude/t47-linneaborg (gallery exported from linneaborg.js), rebase --onto origin/main after its squash merge.
Barken first version committed+pushed on claude/t47-barken (on top of linneaborg); not yet looked at in the game.
PR 23 = #1386 open, auto-merge asked
Barken looked at (day/night/cinematic/yard ok), pics bk1_3/bk3/bk4; review running; next: PR 1386 merged -> rebase --onto origin/main 25c339d7, tests, PR row 37
Row 31 claimed: branch claude/t47-nordhemsgatan-school in $S/wl; aerial nh_ov.png
Barken: review round 1 (6) fixed, rebased on main 88cd7bfe; round 2 review. School refs: nh/ph/*.jpg colour photos of both south gables, nh/kbi-*.png photo 1916
School branch stands on Barken 2f099cea (rebase --onto origin/main 2f099cea after its merge)
School model committed+pushed on claude/t47-nordhemsgatan-school (not yet seen in game); before pics nh0-_0,1 & nh01_0,1; next: build in wl after tests, look
- Round 24: PR 1413 open, auto-merge. School: rough walls committed; next build + look in game
- School 25: seen in game day/night/Cine, terraceWall added; next: review (diff 2f099cea..HEAD), then after 1413 merged rebase --onto, tests, PR. after pics nh1_3/nh4_2/nh5_0
- 1413 merged. On infanteristen branch = main now
- Infanteristen: haga-infanteristen.js written+pushed, node view r26 ok; now seeing in game (in26_), then review
- Infanteristen in game OK; TODO: free gables (school S gable -506,1056; H19 S, H21 S/N) need battens, foot, windows. before in0_*, after in26_*.
- School review r1: 13 findings, repairing (tower higher, arcade ends, wall 102, cellar windows, mullions, rings, eaves at wings, niche N/E, feet of rock, dead code, two rows of wall -965..-976).
- school repaired+rebased on main, round 2 of review running
- PLAN: PR 25 = school + Infanteristen together, on branch t47-nordhemsgatan-school in wl (cherry-picked). Infanteristen review running; then merge main once, chk3, tests, PR
- 07:46 in27_0..3 = Infanteristen AFTER pictures (current version), in27n = 22:00. Waiting for reviewer a3a37dafccc082e92 (files rev25/).
- 07:52 review round 3 repaired + pushed; AFTER pics now in28_0..3 (0 has help overlay: use in27_0), in28_4 gate; nh9_* school. Round 4 asked of same reviewer. Then merge main, tests -> t25.log
- 07:53 round 4 clean; main merged; tests running -> t25.log
- PR text script: pr25.sh (replace SMOKE), run after tests pass
- pairs corrected in pr25.sh (nh01_1/nh4_2, nh0,_1/nh8_2, in0_2/in28_2)
- 08:28 t25: touch-controls failed by OOM (alone ok). Repeat with --jobs=2 -> t25.log; NOTHING beside it. Then pr25.sh
- 08:55 t25 all 80 passed ac85fae1d but conflict; merged; rerun --jobs=2 -> t25.log (old t25b.log)
- 09:20 PR 1477 open, auto-merge on (all 82 passed a29c175e9)
- 09:21 R26 = row 65 Kastellgatan, branch claude/t47-kastellgatan (main checkout, from origin/main). Then row 66 Skolgatan. Row 21: check whether already done
- refs R26: $S/ka/k25.png (photos, bottom two), $S/ka/f.png (factory drawing 1898: 7 bays), aerial ka1_ov.png; ids via ka/near.mjs
PR 1477 MERGED. R26 row 65 in progress: model kastellgatan.js
restart 1: draft fixed, committed, survey wall/fence removed; next build + ka1 shots, docs, T01 note
row 65 pushed; review running, then PR
square front corrected from Skolgatan photo (sk_a/sk_b.png = photo crops). Row 66: houses at the square end: (-540,1200) beige boards on brick; (-540,1215) corner, upright boards + gate; (-557,1195) red brick, pink bay; (-569,1208) corner, white boards, green windows. new file skolgatan.js, branch claude/t47-skolgatan? (or same PR)
review 1 of kastellgatan done, all 8 repaired+committed; round 2 running (agent a86dca7f10e4d9380). worktree $S/w66 branch claude/t47-skolgatan holds draft skolgatan.js (uncommitted); renderer $S/r66

25 Dec: 92cee71f1 pushed on claude/t47-kastellgatan = rows 65+66 together; review round 3 running (agent a86dca7f10e4d9380). Next: repairs, merge main once, chk3, run-all --jobs=2, PR. Pictures: shots/ka*, sk0_1<->new '-541,1165,1.7,194,8,80' (sk3_0), sk0_2<->sk3_1; before of -548,1195 yaw194 missing.
round 3 repaired in 0ffdbf477, round 4 running
Round 4 clean. b3f960512 = main merged; run-all running -> ra65.log. NOT pushed. Pairs: skb_0->fin_0 (-545,1200), ka0_0->fin_1 (-620,1350), ka0_3->fin_2 (-600,1330). Then pr-photos, PR (rows 65,66), auto-merge, subscribe, check-in.
Run 1: hip-roofs (main moved the test, repaired by merge) + cyclists (0.15% cars once under load, passes alone 3x). Merged main again; run 2 -> ra66.log
run 2 stopped (conflict markers in plot_edges.py, fixed in 1bf93186b, pushed); run 3 -> ra67.log
PR 1517 open, auto-merge asked
Check-in 11:57 trig_019JtYvwMvkiemWGrtpNUjWn. Next round: rest of Skolgatan north (z 990..1190), branch claude/t47-skolgatan (mine, w66)
ROUND Skolgatan north (camera of photo k25#1 at z~994, k=2447):
- corner house haga-landsknekten.js corner(): cream-white level boards, painted cream-grey brick ground floor, dark sash, east front ~12 axes spacing 1.85; from SOUTH end: windows t 1.5,3.6,5.4 under orange awning, glass shop door 7.3, black double gate centre 9.3 w2.2, then windows w blue awning
- haga-mission.js west front: pale yellow: level boards below, frieze panels, upright boards above, red-brown sash; from SOUTH end: shop window 1.55 w1.3 w/ row of small panes + red awning, recessed door 2.85, upper window 1.1
- 16420 (-517,1019): ochre plaster, RED SHEET roof, grey brick foot, white pipes both ends, 3 floors; from NORTH end t: 1.5, pair 3.9/5.2, 8, 11.6, white oriel 2 upper floors at 15.7 w2.4; ground 8 small, pair 11.4/13
- 16417 (-520,1038): red-orange, regular ~5 axes, tiles; 16416 (-530,1059): grey-white
- left -503,1045 under scaffolding: unknown
#1517 MERGED. Branch claude/t47-skolgatan-north from main, claimed.
sn2_1..6 = after pictures (sn2_1<->sn0_0, sn2_2<->sn0_1, sn2_6); committed, review running
review 1 repaired (3 findings: awning height, stripe ends, import); round 2 asked of a3e7c59ba6dded3ef; after pics sn4_1<->sn0_0, sn2_2<->sn0_1. then merge main, run-all --jobs=2, PR
round 2 clean; main merged; run-all -> ra70.log; then PR text
NEXT ROUND: issue #1422 rows for T47: (-740,1930) solar roofs/higher middle/3 shelters; (-765,2020) glass vault. Check aerial first
aerial an1_ov.png confirms both (#1422): 5444 h14.3 (solar L-roof round glazed dark-metal hip middle), shelters 5445 5336 + long one, wall/fence to W; 5335 h16.2 rounded offices, glass vault. Branch to be claimed claude/t47-linneplatsen-annedal
claimed claude/t47-psykologen-plikt (6134 Psykologiska -746,1924; 6021 Plikt -777,2025; facts docs/reference/linneplatsen-and-slottsskogen.md:62-65)
PR 1537 open
ROUND psykologen/plikt: photos in $S/pp (ps.jpg gable+entry NW side; zz.png Plikt NW front + S side), aerial an1_ov.png, before shots pp0_1..6 (views: "-838,2015,1.7,100,8,70" "-800,1900,1.7,130,10,80" "-740,1990,60,350,-45,60" "-800,2080,1.7,30,12,80" "-745,2110,60,350,-45,60" "-795,1965,1.7,75,8,80")
Architects (report 2024:04 p.41): Psykologen Semrén & Månsson 1995, 4-5 fl red patterned brick; Plikt = former BASF house, G Anjou/Arkotek 1995, 4 fl white slabs, round corners. New file src/features/landmarks/linneplatsen-offices.js
- linneplatsen-offices built, committed & pushed on claude/t47-psykologen-plikt; next: review, then merge main+tests+PR when #1537 is in. photos before pp0_1..6, after re-shoot
- review 1 repaired (3 findings), after shots pp1_1..6 (1=white,2=brick,3=air); review 2 asked
- review 2 clean; merged main; run-all started -> $S/run-off.log
- PR #1572 open (Linnéplatsen offices)
NEXT ROUND: branch claude/t47-vaktposten (claimed, from main): Vaktposten tip -759,1368, corner Sveagatan 10 -744,1447, -806,1364 (kommendantsangen.md 'Not built'). PR 1572 waits, check-in trig_014X87ty2dYEZYMZwfG59ooc 13:40
VAKTPOSTEN photos in $S/vk (Commons Category:Kvarteret_Vaktposten, also per-block categories Kvarteret_{Batteriet,Karl_XII,Kastellanen,Murbräckan,Rysåsen,Skansen,Slottskogsledet,Utanverket}; fetch via wiki/Special:FilePath/<name>?width=1280, 4 s apart; API gave 429): a1=Sveagatan 2 tip (yellow plaster+brick, two round turrets, keyhole portal), a2/a3=Sveagatan 10 (red brick/yellow bands, round corner, chequer gables), a4=Sveagatan 1 (cream plaster over brick arches; house -806,1364). Build 16299 + 16214 in src/features/landmarks/vaktposten.js
- before shots vk0_1.. (views -790,1337,1.7,145,14,75 | -785,1340,1.7,150,14,80 | -775,1475,1.7,40,14,80 | -770,1468,1.7,40,14,80 | -775,1400,55,60,-55,60 | -785,1420,1.7,160,10,80); district looks koJugend/koHedlund in kommendantsangen.js to remove; geometry: node $S/vk.mjs
PR 1572 merged, trigger deleted. vaktposten.js written; shots vk1/vk2/vkn/vkc; next: look, commit, review, merge main, tests, PR
review 1 repaired+committed; review 2 asked; then merge main, run-all --jobs=2, PR; before vk0_1/4 after vk4_1/2
review 2 done, garden opened, main merged at 295930fac, run-all running -> run-vk.log; then PR with ph1.md ph2.md (delete send_later trig_01GJdMYJ8PZyeW5E81qtNY7N)
PR 1605 open (Vaktposten)
PR #1605 open, checkin trig_01Mu7Qnnc4JeQjcCRtHNDS8P. Next round claimed claude/t47-sveagatan: Sveagatan 1 (-806,1364)+(-827,1363); photo vk/a4.jpg; waiting for Commons (429, 600 s) d1..d4.jpg = Sveaplan etc.
#1605 MERGED, trigger deleted. Commons 429 twice: build from a4.jpg + aerial + bevarandeprogram p.220 (Djupedalsgatan side 1902-12, 6 fl)
sveagatan-1.js built+pushed; before sv0_1.. (views in sv0), after sv2_/sv3_; review 1 asked; then merge main, run-all, PR
review 1+2 repaired; round 3 asked; then merge main, run-all --jobs=2 -> run-sv.log, PR (pairs sv0_1/sv0_0/sv0_5)
review done, main merged at cb5edf8f8, run-all running -> run-sv.log; pr text pr-sv.md; pairs sv0_0/sv5_1, sv0_5/sv5_3
run-sv failed only on city-sense 'play in play' = main's fault, T22 repairs it on claude/t22-playground-once. t47-sveagatan WAITS without PR; pr text pr-sv.md (TESTSLINE to fill). check-in set. NEXT ROUND: -797,1498 (Linnégatan 52 corner w/ stepped gables), branch claude/t47-karl-xii
karl-xii built, sveagatan merged INTO claude/t47-karl-xii: ONE PR for both; shots kx0_3/kx0_5 before, kx2_0..3 after (kx2_0<->kx0_? view order: kx1 views). review asked; wait for T22 playground repair on main (trig_017wXVuMpujivjTm69sFv77o)
pr-sv.md now covers both rounds; fill REVIEWKX + TESTSLINE
kx review repaired (floors 7, no62 bend), pushed; PR text complete but TESTSLINE; round 2 review asked
no62 now wings+hipAt (extrude.js line), pushed; round 3 review asked; after pics kx3_1 (air), PR text updated
review done after 3 rounds, all pushed on claude/t47-karl-xii. NOW: only wait for T22 repair, merge main once, chk3, types, run-all --jobs=2, TESTSLINE, PR
NEXT ROUND claimed claude/t47-utanverket (on top of karl-xii): block 5 roofs per house from ut_ov.png + iron on west row; 16201 (-694,1576),16202 (-675,1570) not in list. before ut0_, after ut1_; check-in trig_01S7GwjsAo87Nwaw39S4TaFN 16:24
utanverket built+pushed (ut0 before, ut2 after; air pair ut0_2/ut2_2, view -775,1545); goes in the SAME PR (ff karl-xii); review asked
review done; main merged into claude/t47-utanverket; run-all -> run-ut.log; then TESTSLINE in pr-sv.md, PR from claude/t47-utanverket (all 3 rounds)
PR 1629 open (all 3 rounds)
PR 1629 MERGED. NEXT ROUND claimed claude/t47-roof-colours (from main): measure roof colour of every district house in the aerial vs game colour, fix the worst
t47-roof-colours: edits by $S/ed.py done (Karl XII east, Kastellanen, Batteriet, sk row, Olivedal incl. wings on 5 corner houses, ksGym). NEXT: build, shots ra_ (same views as rb_), solar cells on -642,1545, docs, review, tests, PR
committed+pushed; NEXT: review (code-reviewer), merge main, run-all, PR; before shots rb_1..4 / after rd_1..,ra_1 (Kastellanen: rb_1 vs ra_1; corner: rb_3 vs rd_1; Backebron rb_4 vs rd_2)
review 1 repaired+pushed, photos_rc.md final; waiting for review 2 -> merge main, run-all --jobs=2, PR
review clean, main merged; run-all running -> log /tmp/claude-0/s/356840402887/scratchpad/runall.log; then push, PR body, automerge, subscribe
full run passed 0afc83d; conflict in suburbs.js merged; SHORT run running (runall2.log), then PR
PR 1663 open (roof colours), automerge asked
PR 1663 MERGED. NEXT ROUND: big undivided outlines in the district (split via pipeline/blocks)
- 25 Dec: branch claude/t47-sodra-allegatan claimed: block Haga 31:5 (-523,874), 1992, Wallenstam; ref photo ref31/a.png; plus turn roof -587,1428
- model haga-gables.js committed+pushed; next: review, merge main, run-all --jobs=2, PR (pairs: before ha_*.png, after hc_*.png)
- hc_* looked at, fine; PR photos made: photos_ha.md. Waiting for review a0fc1aaae9cbad897
- review 1 (8 findings) repaired+pushed, review 2 asked; then merge main, chk3, run-all, PR
- review 2 repaired, main merged, hd_* shots fine; run-all running -> runall3.log; then PR (photos_ha.md, guesses, review note)
- PR 1696 open (haga-gables), automerge asked
- NEXT ROUND: branch claude/t47-saronkyrkan claimed (from main): row 74 worst-first (church -485,1576, shops -453,1578), then rows 75, 66, 76, Bäckebron/round corner. Facts: docs/reference/annedal-crossing.md. 1696 check-in trig_01DqGQuRa1aoKD7bSiZL5XBN
  saron facts: photos $S/thesis/{church,shops}.png (thesis p43); base map tool: python3 -I $S/bk.py x0 z0 x1 z1. Church eaves 31.3 m asl, outline = roof edge; shops roof 26.5 asl, 8 vaults, north part to (-451.1,1545.3)-( -434.7,1555) missing in our outline -> pipeline/blocks/annedal_shops.py + model src/features/landmarks/annedal-crossing.js
- PR 1696 MERGED, trigger deleted. church/shops: models being written
- annedal-crossing.js built+pushed (sa_* before, sc_/sd_ after same views 0,1,3=2); review asked next; then merge main, chk3, run-all --jobs=2, PR (pairs sa_0/sc_0, sa_1/sc_1, sa_3/sc_2)
- review 1 of annedal-crossing running (code-reviewer agent a307c46405a6c250d). After shots final: sd_0 (church), sd_1 (shops), sd_2 (air) = pairs with sa_0, sa_1, sa_3
- NEXT row 75: photos thesis/p46-46.png, p47-47.png; looks anTan/anYellow in skanstorget.js:37-38,57-58; asRed/asTiled for -579,1599 / -543,1600 in annedalSlabs.js -> plain yellow like asYellow, dark board strip beside each balcony stack, set-back pale yellow top floor under low red-brown hipped roof. -420,1455: concrete foot 1.5-2.5 m, floors 1-2 dark brown w/ yellow at window height, white band, above yellow w/ 2 thin brown bands; entrance red at cut corner
- review 1 repaired (7), round 2 asked; after pictures now se_4 (church) se_5 (shops) + air to retake
- photos_sa.md stored; waiting review 2, then merge main once, chk3, types, run-all --jobs=2 -> run-sa.log, PR
- review 2 repaired, main merged, round 3 asked; next run-all --jobs=2 -> run-sa.log
- review 3 clean; run-all running -> run-sa.log; PR text pr-sa.md (TESTSLINE, smoke note)
PR 1736 opened for claude/t47-saronkyrkan (row 74). Next: row 75, branch claude/t47-annedal-slabs
Row 75 plan (branch claude/t47-annedal-slabs): new src/features/landmarks/annedal-slabs.js: A (-420,1455) whole; C arm+link over the shops (split 6753/6759 in pipeline/blocks); B south end (-470,1488) columns+flue; looks for rest (yellow brick for long leg, -543,1600, -574,1654; thin bands for B). Photos cropped $S/cr_a1,a2,b1,b2.png. After #1736 merges: merge main.

## Row 75 (25 Dec, 20:xx UTC) - branch claude/t47-annedal-slabs, pushed, no PR yet
#1736 merged (unsubscribed, trigger deleted). Models, looks, notes done; main merged once at start. code-reviewer agent ab0d60f4fd4f1ccdd running.
Review done (2 rounds), main merged, run-all running -> $S/run75.log
Then rows 66, 76.
Row 75: PR #1773 open, auto-merge on. Next: rows 66, 76 on a branch without PR.
NOW: branch claude/t47-t03-street-faults (from main): faults in $S/found47.md (from T03's #1752, delete the lines after it has landed). Then row 76, rest of 66.
Model round after that: Stuveriet (-1192,728: low block h asl 23 + tower to 60.8, blue-green) and Habitat (-1117,722, asl 33, dark ridged roof) - aerial $S/f_mt_raw.png
#1773 MERGED, unsubscribed. Web agent reads Stuveriet/Habitat pages.
run-all started on 8b6afe542, log runall.log; then PR body, tb/tf pictures, before = ta_
NOW: T03 faults done + road fix 'city-sense' ok; waits for #1759 on main (fixes shop & landing fault) before PR. Working on row 76 (Annedalsskolan) on same branch; claim claude/t47-annedalsskolan; review of road commit running
## Row 76 (25 Dec): models annedal-school.js, annedal-dickson.js, two-bricks.js done, on claude/t47-t03-street-faults. Pairs: an_0->ar_0 (--at=-352,1498), an_3->ao_3/aq, an_2->aq_2. Commons 429 twice: no more tries. Next: review, #1759 on main?, merge, run-all, PR.
review done, #1759 landed; run-all started on merge commit, log /tmp/claude-0/s/356840402887/scratchpad/runall.log
merged main; run-all log /tmp/claude-0/s/356840402887/scratchpad/runall.log
PR 1811 open, automerge
ROUND after #1811: branch claude/t47-linneplatsen-corners (from main; row 66 finished as far as known). Bäckebron (-906,1756) + round corner 1904 (-745,1716). before pics shots/lb_0,lb_1,lb_3
merged main again (conflict) ad62f89f6 on t03-street-faults; run-all running runall.log
worktree $S/wt = branch claude/t47-linneplatsen-corners (contains #1811 merged); writing src/features/landmarks/backebron.js, then the corner of 1904
BEST PHOTOS: linnepl/b3 (Malmgarden) b4 (Backebron) b6,b7 (corner 1904 + Ovre Husargatan 27); city report pp 30-31, reference only. Next file: slottsskogsledet.js (houses 6784 + 6783)
PR 1811 updated and pushed ad62f89f6 (short run passed)
models+docs done on linneplatsen-corners, pushed; before lb_0,1,3 after lc/ld/lo; NEXT review by code-reviewer, then after #1811 merged: merge main, run-all, PR
- 26 Dec 00:15Z: linneplatsen-corners: review rounds 1+2 repaired, main 23e9c618f merged, head 3c1caa119 pushed, run-all going (runall.log). Then: smoke pics, pr-photos (lb_0/lq_0, lb_1/lq_1, lb_3/lq_6), PR.
- 00:42Z PR #1857 open, auto-merge on, check-in 50 min. Next round: branch without PR.
- 26 Dec 01:00Z NEXT ROUND branch claude/t47-linnegatan-64-40 (in wt, claimed). Rows 100+101. Photos in ln40/: c64.jpg = nos 64-66 from the crossing (great), d64 = across the street (yellow house of Slottsskogsledet: dark brown windows, purple-brown sheet top floor), c40.jpg = no 40's door (1903 on the portal, pale yellow+pink brick, cream plaster lower two floors w. red brick stripes, dark brown sashes, red door). No 40's attic rebuilt 2019-20 -> dark roof with skylights in 2025 aerial (not red). Block of 64-66 built 1984 (Brf, Kommendantsängen 9:14).
- 01:30Z: linnegatan-64.js + linnegatan-40.js built, committed on claude/t47-linnegatan-64-40, review running (agent). Next row: Olivedalsgatan's corner tower (-742,1713): photo ln40/e.jpg (lantern tower, red sheet cone, green lantern+small onion, green sashes, pinkish-yellow brick)
- WARNING: 1904 corner at Olivedalsgatan was already in #1857 (slottsskogsledet.js); always start from main AFTER merge
- run-all started 01:40Z log /tmp/claude-0/s/356840402887/scratchpad/run64.log; then PR (before_1/2, after_1/2)
02:15Z: run on 5d9d9e204 failed only closed-streets (main's fault, repaired by #1874); merged main, second full run in run64b.log
03:00Z: PR 1889 open, 117 passed on 1fa8e884d, auto-merge
02:47Z: #1889 merged. New branch claude/t47-linneplatsen-1983 from main
d64.jpg IS (-820,1755) lpEighties' NORTH front on Sveagatan, looking E (shelter -815,1694)
west front photos: $S/lr/c.png, i31,i32,i37 (museum 2024:04 p31,32,37). booli 403: no more
MODEL file src/features/landmarks/linnegatan-68.js being written; plan: M front edge(-832.6,1708.6)->(-852.3,1780.6), P boxes t 23.6-30.7,45.4-52.5,67.4-74.65 d2.7, towers S of each, eaves A33.3 B35.8 C36.8 (game), N front positions from E end read from d64
26 Dec: linnegatan-68.js committed f550d91c1, pushed (claude/t47-linneplatsen-1983). Gables fixed. Review agent running. Then: pr-photos pairs lq_2/f68_1, lq_3/f68_2, lp_4/f68_5; merge main; run-all; PR.
tests of merge running -> run68.log; then PR (pairs lq_2/a68_1 lq_3/a68_2 lp_4/a68_5)
doors was red on main, repaired #1921; merged, second run -> run68b.log
PR #1935 open, auto-merge
#1935 MERGED 05:05Z. Next round: survey.
Round: claude/t47-carl-grimbergsgatan claimed; fault: four doors round corner (-296,1502) + houses there
References for CG houses: $S/cgp/a.png (museum GMA:3239:30, c1890, PD, V Adler; corner of row), $S/cgp/c.png (programme p229 modern b/w, thesis p27 colour no.14), aerial cg_a/cg_b.png. Plan: one parametric model for 14 houses (2 long -246.6,1439 & -260,1487; W row 4 decorated; E row 4 + 4 north simple): file src/features/landmarks/annedal-workers.js, modelled on annedal-dickson.js
26 Dec: branch claude/t47-carl-grimbergsgatan: annedal-workers.js written, committed, pushed, shots cgA (before) cgB/cgE/cgN (after, night) looked at. Reviewer agent running. NEXT: fix findings, re-review, merge origin/main once, chk3, run-all --jobs=2, photos (cgA_n vs same cameras), PR + auto-merge + subscribe + check-in. PR text: rough guesses in file header; docs/found/t47.md removed (door fault already repaired by #1811).
review round 1 fixed & pushed; round 2 running (agent a1c20ff91b8d545bf)
round 2 fixed, main merged, full run started -> $S/run-cg.log; then PR (photos cgA_n/cgZ_n n=2,4,3). NEXT ROUND: yard without doors (-780,1665) in docs/found/t47.md
PR #1965 opened (CG houses), auto-merge on; subscribe + check-in
#1965 open 06:30Z, subscribed, trigger trig_011oYxwiUzsmjo7ALfZg5fkC (delete when merged). Next: yard (-780,1665): two houses (at -780,1645 annedalSlabs.js; at -780,1688) ; `b.doors=[x,z,...]` (flat, metres) sets doors in extrude.js; do it with a street/house of own from fresh main after merge.
#1965 MERGED 06:34Z, trigger deleted. New branch claude/t47-yard-doors: yard (-780,1665)
- yard-doors (linnegatan-64 yard+N+E fronts from HSB aerial photo) reviewed 2x, full run running -> run-yd.log; then PR (before: shots/yd_1,yg_1; after: yh_7, yh_5)
- PR #1989 opened, auto-merge
- #1989 MERGED 07:44Z; choosing next round
- ROUND: claude/t47-prinsgatan-nordhemsgatan = worst-first rows 123+124 (block of 1907, -1000,1118..1199); then 125 (1968 house), 126 (gardens)
- pn round: model committed+pushed c1; after shots pnA_1..4 (same cams pn0_0,1,2,4), pnC cinematic, pnN 21:30; review 1 running; then merge main once, run-all, PR (rows 123,124)
- pn: review 1 (11 findings) repaired, commit 2 pushed; review 2 asked (agent a95e3c755f8c2daeb)
- pn: main merged once, HEAD=53a5b7d01, run-all started, log $S/runall-pn.log; then PR (pairs pn0_0/pnB_1, pn0_1/pnB_2, pn0_2/pnB_3)
- PR 2030 opened (rows 123+124), auto-merge asked. Next: row 125 (-820,1285), 126
- R125 claimed claude/t47-linnegatan-1968. Facts: yellow brick 1968 (Wikipedia Kommendantsängen, museum p.220). Game heights: W+N wings eave 30.8, E wing 35.3, shop canopy 11.9, 7 floors x 2.7. Aerial $S/lin68_raw.png (10 px/m from -900,1235). W street mansard: copper t -1.3..6.5,15.9..24.2,33..40.5,49.7..57.9,62.8..end; terraces between; stair heads t 3.8,20.5,37.4,54.3 (t from (-877.4,1274.3) to (-863.8,1340.3)). E wing yard terraces z 1273-79.7,1289.3-96.5,1305.3-12.8,1321.7-25.3; heads z 1268.4,1284.8,1301.3,1317.7. Before shots sx0_1..4 (cams -760,1290,40,268,-22,70 | -795,1300,1.7,285,18,85 | -792,1255,1.7,215,18,85 | -900,1300,45,88,-25,75)
R125+126 on claude/t47-linnegatan-1968 pushed, review round 1 running; before pics sx0_1..4 / ga0_*, after sx5_*, sx4_*, ga1_*; next: 2030 merged? -> merge main, chk3, tests, PR
2030 MERGED. R125/126: review 2 rounds done, merged main, full tests -> $S/t125.log
PR 2060 opened (R125/126), auto-merge. Next: usage gate, worst-first rows T47 or candidates
Next small round: t47 found line (-303,1135) = site cabins, not a house -> delete line; add 3 lawns of the yard to front_lawns.py: (-327.5,1122.1)(-324.6,1122.5)(-321.5,1131.7)(-327.5,1131.3); (-327.5,1134.2)(-310,1134.6)(-307.1,1139.6)(-327.5,1138.3); (-328.3,1139.2)(-323.3,1139.3)(-320.4,1147.5)(-328.5,1147.3); white walls 14.3 over sea; start after 2060 merged; before pics hb0_*
docs branch claude/t47-business-yard-notes pushed: open PR (docs only, no tests) when 2060 merged
2060 MERGED; docs PR 2063 opened, auto-merge
## 26 Dec ~12:10Z: 2063 merged. Round: claude/t47-forsta-langgatan-copper-offices (comb of 1950s offices). Committed+pushed; review running; then photos (cobefore/cofin), merge main once, run-all --jobs=2, PR.
PR 2082 opened (offices), auto-merge on, tests 132 passed on 7425172a5
2082 merged 12:44Z
12:50Z gate 94%: no new round (tests alone take ~1 h, rule: only what fits in half an hour above 90%). Checked: Annedalshuset (-355,1545) height right; (-935,1758) 18.5 m, map 20.4 to the roof; (-1130,991) still default 13.9 m, map unclear. Resume when the limit resets.
## 30 Dec 03:05Z limit reset (24%). New round: found lines t47.md (5), branch claude/t47-found-haga-yards; then worst-first rows 155+156
edits: hedge (haga-dickson), door (annedal-slabs), yard house (kommendantsangen) done; loose block: probing ../probe.mjs; nilssonsberg ground -> t01
found lines committed on claude/t47-found-haga-yards (after shots fdA_1..4, before fd0_1,fd1_1,fd0_3,fd2_4). NOW rows 155+156 on the same branch (claim branch claude/t47-jarntorgsgatan-canal: delete after merge)
rows 155/156: src/features/landmarks/roda-bryggan.js written (new), pustervik.js entries removed; before jc0_1..4; shots jc1 running; ref photos in $S/ref155
committed roda-bryggan; reviewer next, then merge main, run-all
review round 1 fixed & committed; round 2 with same reviewer agent ad5c3e9a31c97793d; after pics jcB_2/jcB_3 (before jc0_2/jc0_3), fdA pairs
round 2 clean; merged main; run-all running -> run_fd.log
PR #2543 open, auto-merge asked, head 2da460cdf. After merge: delete branch t47-jarntorgsgatan-canal (own claim). Next: candidates list, Haga/Linnegatan first
#2543 MERGED 04:49Z 30 Dec. Next round on local branch claude/t47-haga-round from main

30 Dec: rows 163+164 on branch claude/t47-haga-square (haga-school.js, haga-kaptenen.js amber, haga.js). Built, looked at day/night/cinematic; next: review, merge main, run-all, PR. Before picture shots/sqB_*, view -583,974.5,8.5,283,-10,50. Commons answers 429: don't ask again today.
- 30 Dec: haga-square merged main (da2dc6259), 3 review rounds done, run-all running -> runall163.log. Next: PR (before sqB_1, after sqE_1, at -600,985).
- city-sense failed (17 tables<20): repaired with shop bays at Haga Nygata 15 (2) + yellow house, 4th place in the test. Passed alone. Next: review of last commit (+9fa4a1506), merge main, run-all, PR.
- PR 2587 opened for haga-square (163,164), auto-merge asked.
- 2587 conflicted with T15 (#2586) in haga-kaptenen.js: merged 38f874a16, short run -> runall163b.log; then push, replace the Tests line in the PR text (../pr.json has the body). Later: 'Haga Nygata 15' line in TRADES (displays.js): its cafe windows are dark.
- 2587: pushed 38f874a16 (152 passed)
- 2587 MERGED 08:57Z. Next round on claude/t47-linnegatan-64-garden: raised garden Linnégatan 64, small south turret 9-11, Haga Nygata 31-33/Husargatan east side; found line t15 for Haga Nygata 15 in TRADES
- NOW: claude/t47-linnegatan-11 (renamed): south half of Linnégatan 9-11 (-957,1069), model to continue corner-turrets.js 'spire' front; aerial lin11_raw.png (14px/m from -980,1010); before shots lgB_1..4 views -926,1086,1.8,300,18,75; -920,1050,1.8,255,18,75; -975,1095,1.8,20,20,75; -900,1100,45,305,-28,50
30 Dec: linnegatan-9.js built (whole house one model); shots l9b/l9c good; next: review (code-reviewer), merge main, run-all, PR.
NEXT after l9: Linneaborg (linneaborg.js EAVE 17.7) ~2.5 m too low against base map (23.7 over sea = 20.4 over footway)
l9: reviewed twice, main merged, run-all running -> l9run.log; then PR (pairs in l9pairs from output)
PR #2610 open for l9, auto-merge on
NOW claude/t47-linneaborg-height
#2610 merged 30 Dec. linneaborg: git stash does nothing in wt, use cp; new version in linneaborg.new.js
NOW: linneaborg committed+pushed, in review; then merge main once, run-all, PR (pairs lbB_1/lbA_1 street, lbB_4/lbA_4 air)
EAVES CHECK (node $S/eavecmp.mjs file,file in wt; base map -2 - ground), model vs map, NEXT ROUNDS after linneaborg:
 1 haga-linne.js 18.6: (-885,1002) 20.6; (-904,1061) 22.3-22.9; (-871,958) unclear
 2 haga-styckjunkaren.js 18.2: 19.2-19.7 | 3 sveagatan-1.js 16.4: 19.7/21.8 (check y=0) | 4 barken-west 13.7/13.5/12.5: 14.3/16.1/15.6 | 5 nordhemsskolan 13.8: 15.6 (ground 37 at at-point? check)
 Fine: corner-turrets, masthuggskajen, vaktposten, roda-bryggan, haga-dickson. Check linneplatsen (20: 21.3), linne-east (20.6/21.4: 21.3/21.7)
 haga-linne detail: base map over sea: long house front 23.0 (N end) rising to 27.5 (S end, z 996); corner house front 27.5, yard 23.7; towers block front 25.8-27.0, yard 20.6-22.3. Front numbers may be the upper edge of the steep roof strip: compare with the aerial photo before raising.
run-all on 9add7996f started, log ra_lb.log; then PR. Pairs lbB_1->lbE_3, lbB_4->lbE_4 at=-926,990
PR 2625 linneaborg open, auto-merge on. NEXT haga-linne heights
PR #2625 linneaborg, check-in trig_01UTNVBkxmgVfsxcHgaVu8gQ. NOW claude/t47-haga-linne-height (haga-linne.js). Base map: 27.5 pts = turrets; eaves corner house 23.7, long house street 23.0 (yard 24.8), towers block 25.7..27.0 (yard 26-26.6)
haga-linne.js done+pushed; shots hlB/hlA (2,3,4). now styckjunkaren etc into same branch
haga-linne + styckjunkaren committed+pushed, t23 line; in review (rev_hl). pairs hlB/hlA_2,_3,_4 ; hsB/hsA_1. After: sveagatan-1 (36.1-2-ground), barken-west
#2625 MERGED, trigger deleted
run-all on 51bf2655c -> ra_hl.log; pairs hlB_3->hlE_1, hlB_2->hlE_2, hlB_4->hlE_4 (at -890,1000) ; hsB_1->hsA_1 (at -858,906)
- 30 Dec: haga-linne branch committed d8fc6d935, review round 3 next, then run-all, PR
NEXT ROUND ready: `cd wt && python3 $S/sv1.py` (sveagatan-1: eaves 18.8, storeys 3.58 from brick courses in vk/a4.jpg) on new branch claude/t47-sveagatan-height, only when haga-linne tests are through. before views sv3/sv4 (see earlier)
- run-all running on 615771544 -> ra_hl.log; review 4 rounds done; then PR (pairs hlB_3/hlJ or hlG_1, hsB_1/hsA_1)
- PR #2641 open (haga-linne height), auto-merge on
- branch claude/t47-sveagatan-height: sv1.py applied, committed; pictures sgB/sgA (pairs 1,2); review next
- sveagatan-height branch: also Malmgården (linneplatsen.js EAVE 21.7), pics mgB/mgA (2,4); review round 2
- #2641 MERGED 13:27Z, trigger deleted. sveagatan-height: waiting for review round 2, then merge main, run-all -> ra_sg.log, PR
- sveagatan-height: review clean, main merged, run-all on beeab53e9 -> ra_sg.log; PR text pr_sg.md; pairs sgB_2/sgA_2, mgB_2/mgA_2, sgB_1/sgC_1
- PR #2654 open (sveagatan-height), auto-merge on. NEXT: Haga Nygata 31-33/Husargatan east side, garden Linnégatan 64
- NOW claude/t47-roofs-from-above: worst-first rows 250 (Folkets hus, towers.js), 225 (Löjtnanten/Kaptenen haga.js, haga-kaptenen.js, yard), 224 (linne-row.js roofs); docs/reference/linne-haga-majorna-from-above.md; before pics rfB. PR 2654 trigger trig_01AEP462FFKVWZ9tfKfkHBCH
- #2654 MERGED, trigger deleted
- roofs-from-above: jarntorget-office.js built, committed (row 250; pics rfB_1/_2 before, ofB street; ofA after). Next 225, 224 in same branch
- roofs-from-above: all three rows built+pushed; in review (rev_rf); then merge main once, run-all --jobs=2 -> ra_rf.log, PR. pairs: rfB_1/?(-830,870,224) , nhB_4/nhA_4 (-880,1290), rfB_3/nhA_5 (-620,900), ofB_2/ofA_5 street
- roofs-from-above: review round 1 repaired, round 2 running; then merge main, run-all, PR
- run-all running (b7nss4pu5) on 00275e26b -> ra_rf.log; then PR text $S/pr_rf.md
- roofs-from-above waits for T22's repair (t22-free-doors) of city-sense on main; check-in trig_01F4q2q4muGNyZyhyytspsdD. Then merge main, run-all, PR from $S/pr_rf.md. Now on claude/t47-linneplatsen-park-gate (row 185)
- 30 Dec ~17:10: row 185 coded on park-gate branch (park_gate_square.py, seen_streets SEEN tail, slottsskogen-ground WORN, landmarks-city/dragon-hut.js); shooting pgA_1..4 vs pgB; UNCOMMITTED until pictures looked at.
- 17:15 row 185 committed+pushed; after pics pgE_1..4, pairs: pgB_2 vs pgC_2 cam; next: review (code-reviewer), PR waits for roofs PR.

## 30 Dec ~17:35 UTC
- T22's repair is on main (#2675). Roofs branch merged with main (b995ed370), run-all runs in the background -> runall_rf2.log; afterwards: smoke pictures, fill pr_rf.md, push, PR 'roofs'.
- Park gate: 4 findings repaired (946ffe767, pushed), second review round with agent ad825dd93eb2bf8e8.
- Next: Annedal's roofs (U-house -407,1605 etc.).
- Draft for Annedal's roofs: apply_annedal.py + annedal_roofs.py (scratch), to run on the park-gate branch: U-house (hipped, red field in grey), long house's pale south end, asTerraces hipped. Then docs/reference/annedal.md line 10 + annedal-crossing.md 45/47, look at student home -678,1854.
- Review 2 of the park gate: 1 fault (KeyError on fresh data) -> apply_gate.py (scratch), run in worktree on that branch; guard shows at 3 places: (-922,1860), (396,1962), (1570,1620).
- roofs PR #2680 opened, auto-merge asked.
- Annedal's three roofs committed+pushed on the park-gate branch (pictures: before pgG_1,2,4, after pgH_4, pgI_1,2,3). PR #2680 open. Next: student home 1921 (-678,1854).
- Student home done + pushed (before: none taken yet; after pgK_1..3). Review of 946ffe767..HEAD started. Then PR text pr_pg.md, run-all when #2680 is merged.
- #2680 MERGED. PR text for the next: pr_pg.md (placeholders PHOTOS, REVIEW, SMOKE, TESTS).
- Park-gate branch CONFLICTS with main in roads/furniture/landuse: when merging take main's four data files, then run seen_streets.py and park_gate_square.py again. Next houses after this PR (Haga): (-692,676) copper roofs round terrace, (-693,739) open yard with three wings (aerials ha2_raw.png), (-605,1000) school (ha3_raw.png).
- Review of Annedal repaired (3 faults), main merged; now final pictures pgL (1 U-house, 2 student home street, 3 park above, 4 walk) then run-all -> runall_pg.log
- run-all running on bdd27fc92; photos in pr_pg.md; left: SMOKE, TESTS
- run 1 passed 188 on bdd27fc92, main conflicted; merged again; short run -> runall_pg2.log
- PR #2704 opened (park gate + Annedal), auto-merge on. Next: Haga, branch claude/t47-haga-pustervik from origin/main.

## 30 Dec, evening
- PR #2704 open with auto-merge (check-in trig_01GFS7xwPxkiMt93rEt8KkS2, 21:04 UTC).
- Branch claude/t47-haga-pustervik (worktree wt): Pusterviksgatan roofs, Andra Långgatan red house, solar fields. In review (agent a7fd740b9c7aad8bc), pictures hs3. Then: #2704 merged -> merge main once -> run-all -> PR.
- Next round: block at -1089,873 near Masthuggstorget (sg2_g.png), then middle.md T47 lines.
- #2704 had a conflict: merged main in worktree wt2 (f7d5d4cf3), run-all running (run2704.log). When passed: update Tests line in the PR text, then push claude/t47-linneplatsen-park-gate, delete worktree wt2.
- Haga-pustervik branch at a6d4244e4: also block at Järnvågsgatan (blocks/forsta_langgatan_south.py), domes on ol1981, `fit` solar. Tool: node $S/panels.mjs x,z (floating panels), $S/lk.mjs x0 z0 x1 z1 (looks). TO DO: pictures (hsA), review round 2 (same agent), then as above.
- Later: solar rows on anSlab (-422,1364), after #2704 is in (same file).
- 21:15: second conflict of #2704 merged (978222bf0), run-all restarted (wt2, run2704.log). Check-in trig_01PKHKtsLARftGbqyXDJ54UF (01:07 UTC). NEVER call run-all with --help: it starts a run.
- haga-pustervik: review round 2 done and fixed; old house laGreenSlope, laDeck added. TO DO: pictures, round 3 of the review for the last commit.
- 21:40: #2704 third conflict (roads.json tail) merged with merge_layers -> 62d7dbee5, run-all short -> run2704.log (wt2). After: Tests line, push at once. haga-pustervik at c3b2b170b (four picture faults fixed), review round 4 running; pictures hsB after the run.
- 21:55: haga-pustervik: review 4 repaired, solar rows on anSlab done; next pictures hsB (after run2704), short review 5, then merge main when #2704 in, run-all, PR
- branch haga-pustervik now also: solar anSlab, konstepidemin halls, asphalt lot. PR text pr_hp.md. Beds below Skansberget: ground too steep, line annotated. WAIT run2704 (wt2) -> Tests line, push. Then pictures hsB + halls, review 6, merge, run-all, PR
- review 6 clean; next: pictures after run2704
- 21:55 #2704 pushed at 62d7dbee5 with new Tests line, auto-merge on; pictures hsB running
- 22:15: #2704 MERGED (delete trigger trig_01PKHKtsLARftGbqyXDJ54UF), wt2 removed. haga-pustervik: merging main, picture hsAft_2 again, run-all -> run_hp.log, pairs hsBef_n/hsAft_n (1 block --at=-1087,860; 2 pointed -642,1545; 3 halls -543,1851)
30 Dec: a9c436a7e pushed, run-all -> run_hp.log, review round 7 asked. then photos, PR from pr_hp.md
NOW next round: claude/t47-jarntorget-brick (worktree wt3): model for the brick house (-830,865), colours.js:105
- brick house Järntorget (worktree wt3): photos jt/c1.jpg (from the tower NW, 2024) + jt/c2.jpg (2006) = Commons "Järntorget July 2024 01" (ArildV CC BY-SA 4.0), "Järntorget, den 1 juli 2006, bild 1". From W to E on the square: W corner turret (-849,856) 6 windows, middle round bay turret (-828,852), 7 windows, E corner turret (-806,858). Floors: shops, 1..4 (4th: grey ornament panels between windows, stripes), slate mansard diamond pattern with 2 (W wing) + 3 (E wing) brick gables (2 small arched windows + roundel), red seamed sheet behind. Eaves 25.9 over sea incl. turret cornices. Two stale lines (review 7) fixed on this branch.
- brick house measured (jt/cal.py): eaves 20.15 over the square (23 over sea), slate top 23.1 (=25.9 base map); sills 4.95+3.95k, window h 2.2; W wing 6 windows at 4.4+2.53i from the middle, gables over 2 and 5; E wing 7 at 3.7+2.65i, gables 2,4,6; balconies W between 3-4, E at 4 (floors 1-3). Corner turrets square, side 3.2, face to the diagonal; middle one round.
- jarntorget-brick.js written in wt3 (not committed yet), look with: cd wt3; node ../ray.mjs src/features/landmarks/jarntorget-brick.js 'cx,cy,cz,tx,ty,tz,fov' -> ray_k.ppm
- brick house: committed+pushed with doc; NEXT after run_hp: build wt3, pictures before (from wt) and after jbB/jbA; shops fronts, night, colours; review; run-all.

23:28 PR #2742 open (haga-pustervik, caa6c945a), auto-merge on. Next: build wt3, pictures of brick house (jbA), review, tests, PR.
23:32 #2742 MERGED. FOUND: 'Järntorget 6' in school-jarntorget.js (T23, onions()) is the SAME house as my jarntorget-brick.js -> compare jbB (old) with jbA (new); if new stays: remove onions entry+imports, TRADES key in shops/displays.js:29, fix double gable (NW) and open foot of round(), walls-and-windows.md 'three round corner bays'. worst-first row gives T47 the roof.
23:55 brick: old onions() removed, name kept 'Järntorget 6', gateway, colours; pictures jbC good (before = jbB). Round 2 review running; then merge main once, run-all (wt3), PR
00:20 run_jb.log = full run on wt3 c31092e27 (brick house, review done, 3 rounds). Then: photos jbB_2/jbC_2 (--at=-830,865), jbB_6/jbC_3 (same camera), smoke, pr_jb.md, push, PR, auto-merge. Do not commit on wt3 meanwhile.
30 Dec: branch nursery-nilssonsberg committed (looks, block, floors, docs). Next: BEFORE pictures (git stash n/a: use df47ffe70) + after, from terrace (-478,1360) N; above (-794,1560); above (-985,1345); review; tests; PR after the brick PR. eav.mjs = eaves over sea
31 Dec: run 1 passed c31092e27; conflict, merged main; short run -> run_jb2.log; photos text ph_jb.txt
PR #2764 open (brick house), auto-merge on, subscribed. Now pictures nuA_ (before, wt3) nuB_ (after, wt)
#2764 MERGED, trigger deleted
nursery branch head committed, reviewer started; photos: nuA_1/nuB.. use nuF_1/nuH_1 (--at=-481,1349), nuA_1->reshoot nuD_1 view before missing
PR text pr_nu.md; pairs nuK_1/nuD_1 (-792,1564), nuK_2/nuD_2 (-986,1321), nuF_1/nuH_1 (-481,1349)
31 Dec: nursery findings 1-4 repaired, review round 2 asked; next merge main, run-all, PR
31 Dec 02:35: review done, merged main (2b6a22d18), run-all running -> run_nu.log; then fill SMOKE+TESTS in pr_nu.md, push, PR
31 Dec: claimed claude/t47-haga-nygata (wt3): rows 323-326, docs/reference/haga-nygata.md
31 Dec 02:35: wt3 branch t47-haga-nygata: haga-fanriken.js written (uncommitted, unseen), dickson corner; Commons 429 -> row 325 (no. 24) later; now row 324
- wt3 haga-nygata committed+pushed, unseen in game; next: before/after pictures when run_nu is done
- 31 Dec 02:55: wt3 (haga-nygata) also has rows 299, 301(roof), 302(tiles), 309(roof) + merged nursery branch; unseen in game yet. annedal-eriksberg-from-above.md needs "Built (T47)" marks.
- NEXT PR after it: row 300 = src/features/landmarks/kastellgatan.js. Survey (bk.py -650 1360 -575 1430, Takkonturer 97 = exact outline): street side of CORNER/CREAM/TAN(/THIRD/ROUGH?) roof edge is 3.5 m nearer the street than the map's footprint the model uses ((-650.5,1403.9)-(-613.5,1355.8)); balcony roofs (Skärmtak) touch that line, yard side agrees. Three round bays: centres (-629.4,1396.6) r1.95, (-630,1404.6) r1.8, (-620,1404.1) r1.9, tops 2 m above the eaves. Middle wings: main M [-617.6,1380.3 -609.5,1385.6 -594.6,1396.1 -589.7,1387.7 -609.5,1372.2] eave 17.9 local; south S [-612.5,1391.7 -604.2,1397.9 -599.9,1392 -608.4,1386.2] eave 15.1; north N [-602.9,1377.6 -594.2,1384.2 -591.2,1378.4 -599,1372.5] eave 14.5 w. small gables. aerial r300_g.png. Check road/pavement room before moving fronts.
- 03:15: nursery run 2 (run_nu2.log, after merging pitches.js conflict) in background; if pass: fill TESTS line in pr_nu.md, push wt HEAD, open PR. wt3 is now on claude/t47-kastellgatan-yard (= haga-nygata + row 300, fronts NOT moved: line for T45). Both unseen in game. Before pictures: wt (= main+nursery), after: wt3.
- 03:30: PR #2784 (nursery) open, auto-merge on. Now pictures: hgA (after, wt3), hgB (before, wt)
- 03:50: all in branch claude/t47-haga-nygata (wt3), pictures looked at (hgB before, hgD after); review started; then merge main once, types, run-all, PR when #2784 is in
- #2784 MERGED. Next: review result for haga-nygata, then merge main, types, run-all (run_hg.log), PR text pr_hg.md (REVIEW+TESTS open)
- 31 Dec: wt3 repairs committed ff5d15e92, review round 2 running (agent ad1d76ea988323448); next: merge main once, chk3, types, run-all, PR
- NEXT ROUND (after hg PR): order in worst-first T47: **338** (green box (-911,933) before Linnégatan 3 goes; (-946,931) east part x -920..-945 = same red brick with thin black bands, tall narrow round-topped windows, arched door; west part plain pinkish brick over black shop floor; docs/reference/langgatorna.md#tredje-långgatan-on-a-summer-evening-lang-tredje-june-2023; cam -905,938 yaw 279), 299, 325, 323, 324, 326, 302, 301, 309; Vaktstugan (-783,1184) roof pale green edges + small green dome over S bay (skansen-kronan.md).
- merging main: expect conflicts skanstorget.js, pitches.js
- merged main, run-all started -> run_hg.log; review round 2: nothing holds
- wt = branch claude/t47-tredje-langgatan (row 338): src/features/landmarks/tredje-langgatan-brick.js written (uncommitted), reference photo jt/tl.jpg; not yet seen in browser
- PR #2803 opened (haga nygata), auto-merge on
- t47-tredje-langgatan: 338 DONE incl. shops/terraces + docs; before/after = shots/tl0_1.png, tl2_1.png (at -935,937). NEXT same branch: row 325 Haga Nygata 24, photo hn24/a.jpg (Commons Haga_Nygata_26-28_01.jpg)
- PR #2803 MERGED, trigger deleted
- row 325 built + docs (haga-nygata-24.js), committed; before hn0_1, after hn3_1 (at -408,976). NEXT: review agent, repairs, merge main, run-all in wt > run_tl.log, PR (body to write: $S/pr_tl.md)
- drainpipes fixed + pushed; waiting for review agent a95a88c09c8605812 (of 7dbcc749b)
- review round1: all 7+3 repairs applied in wt (uncommitted until pictures hn5/tl5); then round 2 to same agent
- repairs committed+pushed; round 2 review sent to a95a88c09c8605812
- main merged (conflict langgatorna.md solved), run-all started in wt > run_tl.log. NEXT row 340 (Andra Långgatan 7 (-968,851) + 9 (-986,863)) + docs/found/t47.md, branch new claude/t47-andra-langgatan-7
- ROW 340 facts: photo al/b.jpg (camera ~-1012,886). No.9 PLAN from map, t from W corner (-997.3,873.2)->(-971,868.3) L26.75: windows t 1.85,4.1,6.95,9.75,12.65,15.35,18.15,21.05,24.55 w1.1; pipes 3.45, 22.75; eaves 11.4, 2nd fl win 6.7-8.8, band 5.25-5.8, 1st win 3.4-4.9, gf 2.85; attic windows 9.6-10.05; pub glass t3.6-13.3, win 14.8-16.15, door 18.2, win 21, tall gateway 23.9-25.3 h4.4.
  No.7 t from (-971,868.3), L22.2: axes 2.15,4.95,7.7,10.6,13.8,16.65,19.65; gateway 9.8-11.5 h4.1; shops 1.6-8.15, 12.9-20.5; cornice 13.3, knee 15.1, ridge 16.7 (6 m in), dormer win 13.4-14.6 cap peak 16.8; other wings lean-to from party wall 16.7 to yard 14.6
  file to write: wt3 src/features/landmarks/andra-langgatan-7.js
- andra-langgatan-7.js first pass committed on claude/t47-andra-langgatan-7 (wt3); ren3/a.mjs = quick renderer (magenta=open)
- wt3 andra-langgatan-7: shape closed (renderer), pushed. TODO after run_tl is done + PR open: before pictures (from merge base/other checkout: wt lacks it → take "before" in wt at -1012,886 yaw 80 and from air), after pictures with shoot3.sh, colours vs photo, drop [-968,851]/[-986,863] in langgatorna.js if test says stale, docs langgatorna.md "Built", Kastellgatan dormers (docs/found/t47.md), review, tests
- PR #2821 opened (tredje+haga24), auto-merge on. Now: pictures of andra-langgatan-7 (before from wt)
- PR #2821 MERGED, trigger deleted
- al7 pictures good (shots/al2_*; before al0_*), committed, review started; next Kastellgatan dark dormers (docs/found/t47.md) same branch
- Kastellgatan dormers = shadows; line deleted, doc corrected, pushed. Waiting for review ad01c47331cc097e6 of andra-langgatan-7.js

## 31 Dec ~07:00 UTC
andra-langgatan-7: 2 review rounds done, main merged once, tests running in wt3 (run_al.log). Then: PR text = pr_al_head.md + ph_al.md + pr_al_mid.md + Tests line + footer; push; PR; auto-merge; subscribe; send_later 50. Next round: Vaktstugan's roof (-783,1184), in a new branch.
31 Dec 08:00: #2837 merged. vaktstugan committed+pushed; pictures vk7_*, then review, docs done
31 Dec: vaktstugan reviewed twice, main merged, run-all → runvk.log; then PR (photos vk0_1/vk8_2 same camera -783,1207 yaw0)
PR 2845 open (vaktstugan), 31 Dec
31 Dec 08:50: next round branch claude/t47-haga-east in wt3 (survey Haga Nygata 31-33/Husargatan east side)
31 Dec: found in Dragonen: W house roof tiles not sheet; house (-376,1028) mansard w dormers both sides; aerial hE2_g.png
claimed claude/t47-sprangkullsgatan-17 (wt3): house (-378.6,1024.2) street eaves 22.7 m over sea (game 17.2), low part x<-384 at 13.4; steep roof w dormers both sides, flat top; W Dragonen house tiles
house 17 photo: kv17/2562408265.jpg (KartaView 28 Apr 2025, cam about -357,1045 heading 357.8), 2562408217 from -364,1082 h23; programme: block rebuilt/new 1987-88, university in the east
31 Dec 09:20: #2845 merged. Branch t47-sprangkullsgatan-17 (wt3) d52a86e54 built, pictures d17a/d17b good; plaster colour made less yellow (uncommitted); review agent running. Then: merge main, run-all, PR.
NEXT ROUNDS (KartaView photos in kvl/, list kvl/l.tsv, game views lga_*.png same cameras fov 65):
 A. corner house E side about (-815,1490) (photo 2562387417, "Leksaker"): yellow brick, ground floors + corner strips red-brown brick with patterns, white window surrounds; game = plain beige with quoins.
 B. W side z~1430-1500 (same photo, left; ICA): 1980s red brick with white bands, stacked glazed dark balconies, stepped gables; game = plain brick.
 C. W side z~1540-1590 (2562387321) + (2562387209): round bays are WHITE/glazed stacks, not brick towers with domes; arched shop floor.
 D. yellow slab corner Linnégatan/Djupedals (2562387609, cam -873,1363 yaw 63): west front full of grey-green balconies + dark window strips, ground floor dark glass restaurant with black roof edge; game = plain yellow, green canopy.
 E. brick house E side z~1400 (2562387513 right): brown brick, timber/orange?, terrace with brick wall.
 F. E side z 1540 (2562387321 right) pale arched ground floor of stone under yellow brick with leaded brown windows.
 G. E side z~1650 (2562387209 right) ok-ish: orange-tan brick, not red; stairs, white ledge.
31 Dec ~10:00: #17 review 2 done+fixed, main merged (a2ea1d062), run-all running in wt3 -> ../run17.log; then PR (after pics d17c_2,4,6; before d17a_*). Branch claude/t47-linnegatan-50 in wt: no50 new file linnegatan-50.js, no52 colours+portal; photos kvl/p*.jpg, cam fit kvl/ba.py rd.py, render ren3/w50.mjs,w50b,w52. Before pics of it: take in wt3 with shoot3 after run (views "-847,1505,1.4,348,2,65" "-845,1534,1.4,354,8,65").

## 31 Dec, later
- wt3 sprangkullsgatan-17: run-all in background (task byzdawwpy, run17.log). When done: Tests line + footer to pr17.md, push a2ea1d062, PR, auto-merge, subscribe, send_later.
- wt linnegatan-50: repairs committed and pushed as caad7e365; review 2 asked (agent a6ba04a178e250629). Then: pictures before (wt3)/after (wt), items B-G.
- wt: review 2 closed (two small ones repaired), pushed 5a2270694. Next: items B-G (C first: ol1981 bays white), pictures after run.
- 1981 house: model linnegatan-1981.js committed+pushed (fit kvl/b81.py r81 r82 r83, render ren3/w81.mjs k*.png). Next: corner1982 (-905.6,1465.2) as model (photos kvl/e6.png p2562387369, 2522955753); then review 3, pictures, tests.
31 Dec ~10:30: run17 done: only parked-cars failed (main's own fault: #2852 near.js uses import.meta.glob, #2853 parked-cars.mjs imports traced-fences.js in node). T22's repair; when on main: merge main into t47-sprangkullsgatan-17, run-all again, PR (pr17.md).
linnegatan-1982.js written in wt (model of corner house), next: remove corner1982 look, docs row 42, commit, pictures, review 3.
31 Dec 10:20: both houses 1981+1982 done and reviewed (round 4 = repairs, running). wt now contains sprangkullsgatan-17 merged in -> ONE PR for both, from claude/t47-linnegatan-50, once parked-cars repair is on main. Before pics shots/lgb_1..6, after lgo_1..6 (same cameras 1,2,3,4,6). Next: item D yellow slab.
31 Dec 10:35: house of 1968 (linnegatan-1968.js) rebuilt from photo 2562387609: local branch claude/t47-1968-front in wt, remote claude/t47-linnegatan-1968 (on top of linnegatan-50). Review running. After-pics lgy_1..6 (cams "-873,1363,1.4,30,10,75" "-885,1300,1.4,150,10,75" "-873,1363,1.4,63,2,65" "-862,1358,1.4,61,6,60"). Could go into the SAME PR if reviewed before main is repaired. Next: F nos 54-60 (photos e3, p2518627257).
31 Dec 11:30: wt3 (branch t47-linnegatan-42) has nos. 42-46 (linnegatan-42.js), 48 (linnegatan-48.js), 52 stays in linne-east.js; on top of t47-linnegatan-54. Review running (a6ba04a178e250629). One PR for all when main is repaired (parked-cars). After pictures a42_1..6 (before b42_1..6).
31 Dec 11:35: branch t47-linnegatan-42 head c1a3dd846 reviewed (2 rounds), text pr42.md ready (TESTS placeholder). Waits for #2860 (repairs main). Then in wt3: merge origin/main, chk3.mjs, types, run-all --jobs=2, PR.
31 Dec 11:45: main repaired, wt3 merged and in run-all (run42.log). Meanwhile (no browser!) next round in wt: branch t47-linnegatan-40-garden: rubble wall+piers in front of no. 40, brick piers 42-46 (kvl/g40.py, m5.png, shots g40b_1..4 before)
31 Dec 11:50: wt = branch t47-linnegatan-40-garden: linnegatan-gardens.js + yards/linnegatan-east-gardens.js done, types ok, pushed. TODO: game pictures (after run-all in wt3; cams g40b_1..4), review, then PR after the 42-48 PR is in.
