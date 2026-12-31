# T39 state
Branch base t39-work. Round 0: survey.
SOURCES (pdf/ in scratchpad): museum book v1_del_2 pp 32-93 (Majorna, Kungsladugard, Sandarna; maps p51,79,80,89) ; v3_del_5 = modern houses.
CAUSE 1: build_city guesses apartments=5 floors -> ~250 landshovdingehus/3-4 floor slabs in district drawn 16-17 m. Real: Kungsladugard N of Stathallaregatan = 3 fl landsh., red TILE gabled, boards w cover strips, ground brick/plaster/boards;
 Broströmska kv46 red brick 3 fl slate; Lundgren kv66 yellow brick 3; Kungsladugardsskolan yellow brick; Sandarna = 40 slabs 4 fl pale smooth plaster red tile no decor (1938-49);
 Svaleboplatsen 20 slabs 3 fl yellow plaster/brick red tile corrugated balconies same colour (1948); Kungsladugardsgatan 13 rows of wood 2 fl red tile; Skytteskogsgatan 2 fl sheet clad;
 Kv Kolumbus (Kaptensgatan 16-28/Kommendorsg 15-27) lying boards, ground plaster rough below smooth above w brick bands; Saggatan 15-24 sheet mansard, ground brick/plaster; Standaret 1922 tile mansard, copper turret; Vagnborgen; Hangmattan (Ankaret, Hoppet, Sagangen) = 1980s new.
 postwar Enhorningen Kaptensgatan 5 fl yellow brick; Posthuset 5 fl yellow brick steep tile.
map.py draws outlines (labels w 8th arg)
R1 PR 918 kungsladugard open, automerge. shots.mjs/pair.py/mid.py/map.py tools. R2: sandarna list
R2 branch t39-sandarna -> claude/t39-sandarna: src/buildings/districts/sandarna.js committed; smoke ok; city+sense running, then PR (photos b3/a3 sandair, svaleair, orust).
R3 plan (after 918 merges, extend majorna.js): Majorna S of Amiralitetsgatan 3 fl landsh, red tile: idx 13893 13891 13866 13894 13900 13896-13899 272 271 273 13901 278 13907 15011 15010 282 253 284 250 245 246 248 242 281 247 345 343 363 369 394 15006 15004 14999 15001 14991. Kärret (13902.. 277) renewed 1970-90: unknown, leave.
 Older sheet mansard: Eskulapius 13888, Jordklotet 13914 (tagged 10), Kolumbus 14990 lying boards, St Göran 14981-14985..; Hängmattan 13945 13915 13923 13925 = 1980s; Kronan brewery.
shots.mjs: some headings glitch (grey/blue wedges) = script artefact, choose another heading.
R2 PR 923 automerge on
R3 branch t39-karl-johanstorget (claude/t39-karl-johanstorget) committed locally, smoke ok; city+sense running; open PR once 918 or 923 merged. photos b5/a6 kjtair sagg, b5/a6 godair. TODO in majorna.js: #a6716f -> #8c5a50
R3 city+sense PASS -> ready for PR. R4 branch t39-stigberget (claude/t39-stigberget claimed): 13:B museum map p185 of v1_del_1.pdf. Bäckegatan landsh. 3fl; Bethel 15057/15054; pump station 15060,15062; Fjällskolan 15072; Repslagargården 14938; Storebackegatan block 14936; Bangatan 14909/14954-6/14941.
R3 PR 932 open automerge (worktree scratchpad/wt3). 918 merged. R4 stigberget committed locally, city/sense running; photos b6/a7 (back, bang, slabs)
R5 = Graberget: source /tmp/claude-0/s/429443551983/scratchpad/grab/a.pdf (heritage study 2011), ar.txt; p13 on. 233 = concrete cistern above ground 1940 (drawn as flats). R4 photos stored ph4.txt, tests pass; PR when slot
R5 classes read from a.pdf p26 map: see notes in graberget.js when written; claim claude/t39-graberget
R5 file written in wt3 branch t39-graberget, dist-a8
923 merged. R4 PR 937 automerge.
R5 committed+pushed t39-graberget (wt3), smoke/city/sense running -> *5.log/done; PR when slot (932, 937 open)
R6 branch t39-kungsladugards-egnahem: Sundshagsgatan 12 villas, rows, HSB Skytteskogsgatan -> egnahem.js; before=dist-a8 b10
R6 committed+pushed; tests running *6.log; photos b11/a11 villa villas hsb row (recheck row/hsb a11 are from first build). 932 merged main; 937 conflict fixed+pushed
R6 build/smoke/city/sense PASS, photo lines ph6.txt; READY for PR after graberget (slot). check-in trig 09:15
932 conflict (landala) fixed 08:46; wt3 graberget has main merged locally (not pushed, needs build+smoke)
937 merged. R5 PR 963 open automerge. next: egnahem PR when 932 or 963 merges
932 merged. R6 PR 977 open automerge (with 963). Next R7: Majorna leftovers (see facts), hills Gröna gatan
R7 started: hills/Majorna leftovers, 977 subscribed
R7 = claude/t39-chapmans-torg (Chapmans torg, Majviken, Dalheimers; modern.txt l.101-265); m-chap.png
R7 committed+pushed claude/t39-chapmans-torg, all tests pass, photo lines ph7.txt, body7.md; PR when 963/977 merges. TOOLS: meas.py/ov.py/cut.py use city base map roofs (city/). R8 = compare base-map roofs with buildings: missing/extra houses in district (miss.py)
R8 plan (branch claude/t39-low-houses): from lines.txt/miss.txt: ~30 low houses drawn 10-17 m (guess) -> real height; gone in OSM+base map: 13913,207,64,33,103,1449; heights list in transcript/lines.txt
R8 = claude/t39-masthuggstorget (claimed): split 15093 into Masthuggsterrassen's slabs+terrace+shops with base map roofs; look: pale corrugated aluminium, yellow-brown window frames, 6 floors, all ~20 V slabs (book p290-295, mtall.png). merged.txt = other merged outlines to split next (13834,13835,13910,721,15123,15147..). before pics b17

## 09:55
963 merged. PR 996 (Chapmans torg) open, main merged in, auto-merge on. 977 open, half 2 of the tests running.
Round 8 Masthuggsterrassen DONE and pushed (6d08d381 on claude/t39-masthuggstorget, contains Chapmans torg). PR text body8.md: open as soon as 977 or 996 merges,
title "Masthuggsterrassen: slabs on a terrace with shops instead of one red block (T39)", auto-merge, subscribe. If main changed buildings.json: take main's
public/data, run split_blocks.py again. Next: round 9, merged.txt outlines (13834/13835 first).

## 10:35
977 merged. 996 (Chapmans torg): conflict with main solved, pushed bddbc545, tests pass. ORDER: 996 -> then PR for claude/t39-masthuggstorget (body8.md; main merged in, contains 996) ->
then PR for claude/t39-fiskhamnen (body9.md, contains masthuggstorget; title "Fish harbour: the cannery, the cold store and Fiskets hus as they are (T39)").
On a conflict in public/data: take main's public/data, run split_blocks.py again (venv python). PR 993 will change the data format (one item a line, bin made by the build).
Tool: cutg.py = general cutter (S out.png 'x0,y0' 'x,z,area,h,label'...). Survey pdf9/udd.txt also has Klippan (T23). Next outlines: 13955 fine; 721, 15147, 13910, 15123.

## 10:55
996 merged with main again (951 changed the data), pushed. Next: when 996 has merged, bring main into t39-masthuggstorget (take main's public/data, rerun split_blocks.py; credits keep both; look at roofs: 951 sets b.rs, a look with hipped/gabled may now be drawn flat), test, open PR; then the same for t39-fiskhamnen.

## 11:40
996: auto-merge is switched OFF by GitHub/tooling whenever a PR gets a conflict: after solving one, switch it on again. Conflicts solved (credits, catalog.js), pushed 8fd939a1, auto-merge on. Rest as under 10:55.

## 12:40
NEW TOOL: `$S/venv/bin/python -I $S/orto.py out.jpg x0 z0 x1 z1 [px]` = city aerial photo 2025 (CC0) + game outlines (index, h, rs). Use for roof colours/shapes.
996 merged with main again, pushed 6595603b, auto-merge on. DECISION: rounds 8+9 go in ONE PR from claude/t39-fiskhamnen (local branch t39-fiskhamnen has main+996 merged, + slopeParking, roof colours). Body = body8+body9. `rsall.mjs` lists looks that disagree with b.rs.

## 13:05 UTC: 996 merged. PR 1081 open (rounds 8+9+10), auto-merge on, subscribed, check-in in 50 min. main red: lamp on the kerb 121>81 (T22's). Next: worst-first row 19 (Karl Johansgatan corners 13929/13926, 13930), branch claude/t39-karl-johan-corners

## 13:20 UTC: 1081 updated for real ground (#1071): masthugget heights reset (lvl.mjs+lvl.py in scratchpad compare game roofs with the base map; offset 1.9 m). main itself red in city-sense on 3 counts (lamp 121, tree crown 29, low bridge 1). Local branch t39-blocks-in-parts pushes with HEAD:claude/t39-blocks-in-parts.

## 13:30 UTC: TWO PRs open (max): 1081 and 1091 (Karl Johansgatan 22 + Hängmattan, branch claude/t39-karl-johan-corners, body11.md), both auto-merge on + subscribed, both held by main's red city-sense (lamp 121, crown 29, bridge 1: T22's). Check-in 13:49 covers both. Conflict 1081/1091 possible only in districts/index.js: keep both.
Next (after one lands): right corner 13930 (exists as cut piece after 1081: oktantenTiles -2229,1039; two wooden balconies in cut corner), red blocks S:t Goran/Kommendorsgatan 16-20 (-2170,1190), row 17 house 124 at Klippan, Oceanen 14906, 792 Mariagatan.

## 13:50 UTC: CI red on both, commented once on each (city-sense = main's; wet-streets = 120 s limit on slow CI, also on 7 other branches). No second comment. When main is green: merge main into both, auto-merge on again if off.

## 13:50 UTC: auto-merge on 1081 is OFF on purpose: PR 993 (new data format: one item a line, packed copies made by the build) holds all data PRs until it is in; its body says it switches them on again right after. Do NOT switch on before 993 merges. After 993: merge main, take main's public/data, rerun split_blocks.py (format/packing may have changed: read 993), test, push, auto-merge on if still off. 1080 fixes the lamp count (T45); crown + low bridge still open. 1091 has no data change, auto-merge stays on.

## 14:45 UTC: 1097 (T22) repairs main: lamps, crowns, bridge, wet-streets. Order expected: 1097 -> 993 -> 1081 (new data format, places in pipeline/blocks/<place>.py, merge_layers.py). 993 also brings rule: ONE open PR each + review-own-change skill; follow once it is on main.
## 15:05 UTC
993 merged. 1081: main merged locally (cuts now in pipeline/blocks/majorna.py), tests run in background (t1081.log), two review agents on r1081.diff + r1091.diff. Not pushed yet. Then auto-merge on again. 1091: wait for CI. New rule: one open PR; review-own-change before every PR; line in PR body on what review found.
15:25 1081 review fixes committed locally, tests t1081b.log + review of fix.diff running; then push, automerge
15:35 1081 pushed 2347f81f automerge on. New local branch t39-kommendorsgatan (1081+1091+main) for corner 13930, no PR until both are in
15:50 branch claude/t39-kommendorsgatan pushed (no PR): number 13 done, towers simplification, doc street names, row 19 deleted. Not tested beyond build+pictures; review + full tests + before/after (before = DIST of main) when 1081+1091 are in, then PR. Missing: red-brown double door in the corner. Next on same branch: Oceanen 14906, 792 Mariagatan, red blocks Kommendörsgatan 16-20, 13932, 13928. NB Kommendörsgatan crosses at -2178,1034; Kaptensgatan at -2290,1040.
1091 merged 15:16. merged main into t39-kommendorsgatan
16:0x 1081 pushed again incl. number 13 (branch t39-kommendorsgatan is folded in). 1091 merged. Next round new branch: red blocks S:t Göran Kommendörsgatan 16-20 / Djurgårdsgatan 19-27 (house 15035ff at ~-2160,1190)
Round 3: S:t Göran = house 15029 (-2091,1146), 15026; NOT 15035 (Kolumbus, done). cut into Djurgårdsgatan row 1889 / Kommendörsgatan row 1915
## 15:50 S:t Göran committed+pushed (claim), pictures g3m/g3 djA djB kap. NEXT Oceanen 14906 / 792 Mariagatan on same branch, then review+tests+PR when 1081 is in
## 16:05 branch t39-kommendorsgatan 8a40b11b pushed: S:t Göran, Mariagatan 798, Oceanen, Klippan flats 127. All tests pass, review round 1 fixed, round 2 running. Photos ph12.md. PR (body12.md) when 1081 is in (merge main first).
## 16:15 Såggatan done on the same branch (133dca0d), review round 3 running; body12.md complete. When 1081 merges: merge origin/main, merge_layers if conflict, build+tests, open PR, automerge, subscribe.
## 16:25 Everything folded into 1081 (branch t39-blocks-in-parts), body13.md. Next: kv Pluto (Oljekvarnsgatan 13), Standaret, Paternostergatan; new branch from this head.

## 16:26 UTC: branch claude/t39-pluto: roof colours (overrides removed; add_roofs.py S/roofs-before.json write = reads missing colours), Pluto cut+looks. Before pics h0, after h1 (rc/s2, s3). NEXT Standaret, then tests+review+PR when 1081 is in.
## 16:38 1081 pushed with main + roof colours + Pluto (body14.md), automerge on. t39-pluto is folded in. NEXT Standaret: new branch from this head.
## 1081 pushed again (main merged, look bruksgatan renamed bruksRow, holes format of main in majorna.py). t39-standaret: fronton.js committed 03ad8ee4, review fixes next
## Standaret review round 1 fixed, pushed; round 2 + tests running. PR when 1081 is in
## body15.md (REVIEW placeholder) + ph15.md ready for Standaret PR
## Standaret done + pushed (raised middle over gateway -2317.2). body15.md final. Open PR when 1081 merges (merge main first). NEXT Kabyssen
## Kabyssen done on same branch (aerial+museum p.282/294). Review round 3 + tests running; then body15 add Kabyssen + photo (m2/air vs m3/air). TODO later: Vagnborgen has a saeteritak (stepped roof) per museum p.295
## body15.md complete (Standaret+Vagnborgen+Kabyssen), review round 3 clean. Waiting only for 1081 to merge -> merge main, test, PR from claude/t39-standaret
## 17:35 1081 pushed 17b77066 (main merged, own 'wide' option dropped for main's 'span'), automerge on. t39-standaret merged with it + tested + pushed. When 1081 is merged: merge main, quick tests, open PR with body15.md, automerge, subscribe. Gate now stops at 98 (CLAUDE.md says 95: keep to 95)
## 18:30 Standaret branch + main merged, to be pushed INTO 1081 (claude/t39-blocks-in-parts) after node tests/run-all.mjs; paste its last line in the PR text BEFORE push (new rule 3). body = body14 + Standaret part
## 18:50 merged again (T44 floors), run-all on HEAD; then TESTLINE into body16.md -> PATCH 1081 body, push HEAD:claude/t39-blocks-in-parts, automerge
## 19:15 land.sh = run-all on HEAD, then patch body16 + push to 1081 automatically
## 19:27 1081 pushed 127755a9 incl. Standaret/Vagnborgen/Kabyssen, line in body, automerge on
## 19:00 1081 MERGED. New branch t39-roof-colours: re-read 104 roofs with #1196's reader
## 19:40 roof_colours.py running (tl/roofs.log). Same branch: kv Klareborg (house 268, -2326,1589) cut into its ~20 houses + looks; party walls read off kl/air2.jpg (11.2 px/m from -2390,1505)
## 20:10 Klareborg done+pushed on claude/t39-roof-colours; only 9 colours changed on re-read (roof_colours.py over whole city whitens Mölndal: use mine_roofs.py). Review running, then run-all + PR. Before k0, after k1
## 20:15 body17.md + ph17.md ready (REVIEW, SMOKE, TESTLINE to fill), run-all on f87b5c95 -> tl/all.log. NEXT round: 291 (-2211.6,1596.7) red sheet mansard + many dormers towards street, gables; 13869 (-2256,1523) four cross gables on both wings + two on N; 292 (-2182,1578) five houses; picture kl/n1.jpg
## review of f87b5c95 clean
## 19:36 PR 1230 open, automerge on
## branch claude/t39-hamneskarsgatan (from f87b5c95): the round with 291/13869/292
## 20:15 1230 merged. claude/t39-hamneskarsgatan: 13869/291/292 cut (17 houses), fronton tiles, hipAt; committed+main merged; next review+run-all (tl/all2.log)+PR; before n0 after n1 (air, klare)
## 19:52 run-all on 92d4550e (tl/all2.log), review running, body18.md ready (REVIEW, SMOKE, TESTLINE); branch claude/t39-hamneskarsgatan
## review round 1 fixed (gables per house, gabled rows, link piece 14 of Klareborg); run-all -> tl/all2.log, review round 2 running; body18.md updated
## round 2 review fixed; run-all again -> tl/all2.log, then PR with body18.md
## round 3 clean; waiting for tl/all2.log on 213d6970
## 20:35 run-all on 213d6970: 63/64, only city-sense 'camera in a parked car' (known random fault on main, docs/found/t22.md, T22's). RULE: no PR until T22's repair is on main -> merge main, run-all, body18.md -> PR. Meanwhile next round on same branch
## 20:50 round 2 on the branch: cutting blocks 304 (-2237,1684) and 250 (-2201,1762) with $S/slott.py; next: 245 (-2252,1794)
## 21:05 pushed f12c87e7: three slope blocks (30 houses). Next: review of 5709ea4d..HEAD, then main+run-all when T22's repair is on main
## 21:25 pushed dff1de0c (main f000aad6 merged; dormers on both houses at the opening; pictures fine). Waiting for T22's repair of city-sense camera check. Then: merge main, short review of the last fix, run-all, body18.md (add 3 slope blocks, photos ps0/ps1), PR
## 21:55 repair #1253 on main; merging, then run-all
## 22:00 review 2 clean, run-all on 939c3a8d -> tl/all3.log; body20.md ready but SMOKE, TESTLINE; then push, PR
## 22:20 939c3a8d all 65 passed but main conflicted; merged as 3aca1ac7, run-all again -> all4.log
## 22:45 PR 1274 open, auto-merge
## 22:45 #1274 merged. Notes PR 1275. Ending: 95%.
## 23:32 main green and deployed at 471a5092 incl. #1274; #1275 merged. Done.
## 25 Dec 00:25 limit reset (gate 0%). Branch claude/t39-saggatan-blocks (local t39-blocks): cutting the 15 blocks of docs/found/t39.md. Run-all only once T07's 'Roof colours for ...' is on main
25 Dec: round cut committed+pushed; roofs diffs checked ok
before/after pictures p22b/p22a a1,a2 good for PR; docs/found updated; review agent running
review 1 fixed+pushed (rx, heights). NOW: cutting last TILE blocks (-2575,1470),(-2521,1459),(-2160,1664),(-2097,1317),(-1980,1356),(-2018,1288),(-1948,1403) on same branch; aerials rest/*.jpg; then review 2, wait T07 roof colours on main
round 2 committed+pushed (72 houses, joined, sheetBy); pictures p27 after, p24b before; review 2 started; then wait T07
NEXT ROUND: branch claude/t39-kungsladugard-roofs (claimed, stacked on t39-blocks): cut the closed blocks of Kungsladugard (majorna.js BLOCKS) by roof seams, ku/*.jpg aerials; one wall colour per block
kb/N.jpg + kb/frames.json from kblocks.py (one aerial per block of majorna.js BLOCKS index N); cuts read so far in kb/cuts.json (pixel in N.jpg; outline drawn with lean 2.75 m)
36 needs a closer look (zoom)
review 2 in: 4 fixes to make (frontons on party walls, RED points, heights 10.3, GABLE). kb/cuts.json has 'offset' = roof minus outline px; still to read: 36+12 zoom, 0-11, 25-34
review 2 fixes committed; ds2 rebuilt; checking pictures p28; then small review 3
25 Dec: round B done on local branch t39-kungs (on t39-blocks): 44 blocks -> 375 houses, commit made, pictures p29 (after) p29b (before) a,o1,o2; review 3 running. Plan: ONE PR with rounds A+B from t39-kungs pushed as claude/t39-kungsladugard-roofs, once T07's roof-colours repair is on main.
Round C (Masthugget): mblocks.py -> mb/<n>.jpg, mb/frames.json; seams saved mb/cuts.json (blocks 1-4,6-8,10-12). Not: 0 (1980s, jogs), 5, 9, 13, 15 one house; 14 (-1036,1559) separate round. Houses step down the slope: heights per piece from its own ground/measure.
roof-colours passes once origin/main merged (95.8%): no need to wait for T07.
Round C: cut6.py (dry ok, overlays right; block 7's west cut slanted: use yard point (270,736)); mh.py measures eaves per piece from city's map (rawcity/), result mb/measured.json: use as h with "e":1. Branch claimed claude/t39-masthugget-blocks. Looks now: stigbergSlabs for 2,9,10; others no look.
WAITING: review 3 of t39-kungs (don't switch branches meanwhile). Then: fixes, merge origin/main, tests, one PR for A+B from claude/t39-kungsladugard-roofs.
25 Dec (after compaction): review-3 fixes done: cut5.py/gatefix.py keep 1255 gateways open, insetFree mitre, kungsladugardShed, block 40 seam. Next: pictures p30, commit, short review, merge main, run-all, PR (A+B)
Round C ready: cut7.py go (heights mb/measured.json used), ov6 overlays right; next apply on branch t39-masthugget from origin/main after A+B
25 Dec: rounds A+B+C in ONE PR from worktree $S/wtc branch t39-masthugget (pushed claude/t39-masthugget-blocks). Review 5 of round C running. Then: fix, merge origin/main once, run-all in wtc, PR body30.md + round C text, photos p30/p31 vs p31b
25 Dec: hip-roofs test solved (joinedRoofs stat, floor 2150 on the sum). Then: review 6, run-all on t39-masthugget, PR
PR text now body33.md
tests running on 621fcdc4, log /home/user/gothenburg-3d ra.log
PR 1323 open (A+B+C), automerge
ROUND D: local branch t39-majorna-rest, claimed claude/t39-majorna-allmanna-vagen; aerials md/<n>.jpg by dblocks.py; next read seams -> md/cuts.json, cut like cut7.py
PR 1323 MERGED. Round D on t39-majorna-rest from new main; cut8.py + md/cuts.json (88 houses, blocks 0,1,2,4,9,11,12,13), mh8.py heights; next: apply go, looks in new file, roof colours, picture, review, run-all. Block 13: Repslagareg 1881 low saddle; 1904 broken sheet roof+corner tower+gable; orange=Storebackeg 14 1942 plaster 3 fl; south row 1980s. Block 1=jordklotet 4=eskulapius 0=kolumbus: steep streets, eaves step 4-8 m
## Round D 25 Dec: looks in majorna-slopes.js, insetPastBays; committed+pushed claude/t39-majorna-allmanna-vagen; review 7 running (scratch rev7); then merge main, run-all, PR. pictures p34g0 (before) p34g1 (after): g1,g5,b13; p33b/b9 before vs p34/b9.
merged main, run-all started, log /tmp/claude-0/s/429443551983/scratchpad/run34.log; body to write body34.md
run 1 failed only cyclists (random, not mine); merged main again, run2 log run35.log
run3 = run36.log
PR 1364 open, auto-merge
#1364 merged. Round E on t39-round-e
ROUND E: rows 35 (Bangatan slabs), 16 (Stigbergstorget houses+kiosks), 29 (Plaskis) in one PR; claimed claude/t39-stigbergstorget-bangatan; before pictures from dse in q1/
Round E 25 dec: written stigbergstorget.js (looks), landmarks/kaparen.js, ghosts+school cut applied; build dsf = after; shots -> r1/
committed; next: review agent, merge main, run-all, photos (q3 before / r3 after: kapf, s16a, bang), PR
review 1 fixed 4362db05; round 2 of review running; then merge main once, run-all, PR (photos: kapf q3/r4, s16a q3/r4, bang q3/r4)
aa3728ca: merged main, run-all started, log runall-e.log
Another session asks: no PR/push touching extrude.js until #1366 is on main or 07:00 UTC. Honour it; check 1366 before pushing round E.
3fae0d6e: merged main incl #1366, run-all started, log runall-e2.log; PR text body35-top/end.md; cyclists failed once on aa3728ca (flaky, noted t49)
round E: PR 1402 open, auto-merge on
Round F: row 55 Majvallen, branch t39-majvallen -> claude/t39-majvallen (from origin/main; #1402 separate). send_later trig_016mGFyuU7hca78ybWabAd7R
#1402 MERGED. Round F work uncommitted on t39-majvallen; then rebase onto origin/main (drop 3fae0d6e9 history)
round F first commit pushed; next: pictures f2, docs, review
round F: 2 reviewers running on t39-majvallen; f3 pictures; then merge main, run-all

07:24 coordinator (issue #1400, Hagen) -> NEXT ROUND G after Majvallen: (-4055,3077) two offices dark grey roofs, only south wing of western red, asphalt round; (-3985,3022) gabled, orange tiles to the south (now flat grey); (-4185,3180) allotments ~100x50 m, rail tracks to the motorway missing (x -4150..-4000, z 3100..3200). No reply; PR is the report. Verify on the air photo first.
Round F: simplifications ready in $S/simp/majvallen.js (simp.py), not yet geometry-compared; waiting for reviewer a923b42b72f8b4a39.
Hagen survey (air photo $S/g/off.jpg, allot.jpg; no branch "hagen" on origin at 07:25): issue is by the owner's account, three places confirmed.
 - west office (-4063,3073): dark felt/grey roof, red sheet only on SE wing (-4054,3082). East office (-4042,3064): nearly black flat top, orange tiles on the slope at the SW front. Asphalt x -4080..-4030, z 3055..3095, wall/hedge along the path. Neighbour (-4015,3047) dark grey, flat/low.
 - (-3983,3022) steep gable, orange tiles S, dark N, flat grey annex E (-3970,3022), asphalt to the N. Also no yellow outline in buildings.json for (-4070,3015),(-4042,3030),(-4018,3015),(-4035,3010): look in which layer they are.
 - allotments: corners about (-4178,3131),(-4148,3166),(-4235,3216),(-4250,3180). Tracks = tram line, two tracks, S of the path: (-4235,3222)->(-4120,3165)->(-4055,3110)->(-3955,3030); check why missing in tram data (T10?).
07:40 round F: 9 findings fixed (b5aaab30a, pushed). Second reviewer running; f4 pictures (f4s.jpg) being made from dsi. Then: merge main once, run-all alone, photos pairs f0/f4, PR.
07:50 round F: second review done (1 finding, doc fixed), f4 pictures fine, merged main = 0d2a675ef, run-all running -> runF.log. NO commits on this branch until pushed. Pairs f0/f4 west hall pav.
08:20 round F PR 1443 opened, auto-merge on; next: Hagen
08:35 Hagen (branch t39-hagen, pushed as claude/t39-hagen from 3e782b504): plan = (A) new strip "hagen" in pipeline/beyond_edge.py: (-4180,-3034,-3973+,-2785) real houses north of z 3034 (now boxes of outskirts.js); (B) looks file src/buildings/districts/hagen.js: Långedragsvägen 20,22,24 etc., roofs; asphalt YARDS; (C) allotments landuse "allotments" polygon + beds; (D) tram tracks end at x -3973 on purpose (beyond_edge_streets.py doc) -> line in docs/found/t10.md, not built.
OSM extract $S/raw-hagen/map.osm (api.openstreetmap.org works, overpass does not). Tags: L24 (-4061,3076) 2 fl + roof; L22 (-4041,3062) bakery 2 fl; L20 (-4017,3048) 2+1; L18 (-3981,3027) 1 fl + 2 roof fl gambrel; L21 (-4015,3016) 2+1; L23 (-4042,3032) 2+1; (-4033,3014) retail; L32 half-hipped 2+1; L29 gambrel 1+2; (-4120,3111) gambrel 2+1; L31 gabled 2+1.
Before pictures g0 (dsj), cameras: off=-4085,3052,120 offs=-4030,3085,300 house=-4000,3045,35 allot=-4170,3122,215 air=-4090,3130,20,70,-40 airn=-4040,3080,350,90,-45 airs=-4150,3090,200,70,-40
08:55 Hagen: commit 1 = 73 real houses (beyond_edge.py hagen strip). Roof words read from tiles g/t0..2.jpg (tiles.py ids): 0 W|2 ''|3 U@0:4|4 U@0:6|5 P|6 W|7 D@0:5.5|8 D@-1:3.5|9 D@-1.5:4|10 U@0.5:5 (h 38)|11 V[-2.7:6.1] L@-1.5:3.8 R@0.5:4.5|12 Hip|13 V[-2.7:6] L@-1.3:3.8 R@0:4.5|14 ''|15 UD@0:5|16 D@-0.5:5|17 W|18 D@0.5:5|19 W|20 D@0.7:5.5|21 ''|22 UD@0:5|23 U@-1.5:5 D@0:5|24 u@-2.5:4 u@2:4 D@2.5:5|25 V R@0:3.5 L@0:3.5|26 u@-1:3|27 V[-6.2:3] R@1:5|28 UD@0:5|29 ''|30 W|31 D@1:4.5|32 UD@-0.5:4|33 D@-0.5:3.5|34 u@-1.5:3.5 D@0.5:5|35 UD@-0.8:6|36 ''|37 u@0:4.5|38 D@1:5|39 flat (h 30)|40 W|41 gambrel|42 UD@0:4.5|43 u@-0.5:5.5|46 W|47 Hip|48 ''|50 W|52 '' |55 W|56 two ochre turrets on N side, orange D gables. T70's grimmered-edge.js has the rest S of 3034.
09:0x #1443 merged; check-in deleted. Hagen branch pushed (claude/t39-hagen).
10:0x written hagen.js, blocks/hagen.py (24 cut), index. Next: asphalt YARDS (own areas only), allotments landuse (-4167,3133)(-4149,3167)(-4236,3217)(-4255,3182), t10.md, docs/reference/hagen.md, pictures
10:2x adding real streets of Hagen (beyond_edge_streets.py, driver $S/hst.py, only hagen strip), REAL in outskirts.js
10:5x main merged into t39-hagen (uncommitted until pictures ok); streets/asphalt/allotments data in; build dsH; pics g1
11:1x g1 pictures good; muting red wing; writing docs; then review, tests
11:4x review round 1 of Hagen ($S/hagen.diff)
12:0x NEXT ROUND H: Sanna (-3630,2955),(-3640,2975) building site (issue #1422) -> pipeline/building_sites.py
round G: review 1 fixed, pictures g1,h0/h1 done; review 2 (a45efae3ac088e712) running; then merge main, run-all, PR
round G: merged main 011e847f2, run-all running -> runG.log; PR text bodyG.md; do not touch the tree
round G: map-labels failed (limit) -> path names in labels.js; merged main aa0444d84; review 3 running; then run-all -> runG2.log, bodyG.md + ph.txt, PR
run-all 2 running on aa0444d84 -> runG2.log; body ready but @TESTS@
merged main again, short run -> runG3.log
round G waits: hip-roofs red on main (2157<2167, T22's). When green: checkout t39-hagen, merge main (car-parks conflict), run-all, body bodyG.md @TESTS@, PR. Meanwhile round H on branch t39-small (from main)
round H committed on t39-small (decks, cheeks, oceanen, shed); pics i0/i1; to be merged INTO t39-hagen, one PR; review 4 running
rounds G+H merged with main on t39-hagen; run-all -> runG4.log
bodyG.md ready for both rounds; waiting for runG4.log
25 Dec: runG6 city-sense red (allotments twice, T70 has them) -> mine removed, minimap change dropped. runG7 on a81c7e588. When green + no conflict: open.sh, subscribe, send_later 50 min.
PR 1535 open, auto-merge on, check-in set
#1535 MERGED 11:52. Round I on local t39-round-i
Round I: rows 68+69 Graberget, branch claude/t39-graberget (local t39-graberget)
ROUND I facts: graberget.js forces floor-formula heights over measured (b.e) on ~28 houses (also sandarna.js, stigberget.js, egnahem.js GUESSED): drop them. Gallery: 3 tall slabs galleries EAST (tower at middle, white/yellow), west=pale sheet window bands + yellow loggias near S end + brick strip; U-house (-2671,1603) f=6, galleries on yard side of E wing (tower in outline), roof PALE MINT sheet ridged; Kabelgatan row beige boards; sailmaker yellow; captain cream+frontispiece; (-2763,1592) red brick(a); split (-2539,1978) N arm 1 floor. Study pdf gra/g.pdf p27-29, air gra/air1.jpg air2.jpg. before pics graB/
round I built 25 Dec: committed on t39-graberget; after pics graA; next: review, merge main, run-all, PR
12:27 round I: review 2 repaired, pictures ok (graN), merging main + run-all -> /tmp/claude-0/s/429443551983/scratchpad/ra.log; then PR from claude/t39-graberget
bodyI.md written (needs @SMOKE@ @TESTS@)
PR 1573 open, auto-merge
row 71 claimed: claude/t39-klippan-flats (local t39-klippan-flats, from main)
klip/: report pics im/, a1..a6 crops, air.jpg air2.jpg; before pics klipB (yard flats office tall air lane + q*). Plan: office boards+glass bay, flats 8 brick+blue sheet, tall #3 (-3482,1939) orange brick+atrium glass roof, quarter S of lane
KLIPPAN facts (plan docs 2026 p2/a.pdf p9+12, p11/a.pdf i-005; crops klip/b1..b4):
 office(-3440,1922): orange-brown boards, SE gable blind + 1 glazed bay high, NE yard side: high dark wide windows upstairs, big door; low sheet roof, 4 dark boxes on ridge
 flats(-3415,1885): dark red-brown brick, 3 floors, steep blue-grey sheet, SW: long tube-rail balconies on 2 floors, dormer band, glazed corner strip; SE gable: 1 window top + 3 tiny; NE: 4 pale boxes
 big(-3482,1939): orange render + white middle field on E, grey ground floor, 7 floors; N strip taller (~10 floors, 31 m); dark flat roof, glass ridge roof atrium; dark grey balconies E, 2 stacks white S
 quarter: (-3442,1955)(-3463,1975)(-3492,1990)(-3509,2020) grey-brown brick, 3 floors, pale sheet, blind-ish gables w few windows, grey balconies yard side; cubes (-3439,1983)(-3459,1999)(-3482,2013) white render flat white roof; row (-3450,2008) black boards; shed (-3424,1962) black, white flat roof
t39-klippan-flats sits on 3278e4cc9 (t39-graberget): after 1573 merges: git rebase --onto origin/main 3278e4cc9
PR 1573 MERGED. Rebasing t39-klippan-flats on main; adding sober:1 + BY_HAND door lawn flats
gables clean (smooth:1), pushed; review started 13:20; shed probe p2.js -> probe.out; next: ext check, main merge, run-all, PR (pairs klipB/klipC)
simp.py = simplifications to apply once reviewer done; compare with rev/klip.mjs k1 (HEAD before) k2; note for T28: red bin shed (-3392,1905)
13:30 review 1 repaired, merged main; next: 2nd review of last commit, run-all (ra.log), PR with bodyJ.md; pairs klipB vs klipD yard/air/qair
13:45 review 2 repaired; run-all running -> raJ.log; then bodyJ, pr-photos klipB vs klipD(air,qair)/klipE(yard)
sheds fixed (estates.js NO_ESTATE); run-all -> raJ.log; pairs: klipB/yard-klipE/yard, klipB/air-klipF/air, klipB/qair-klipF(D)/qair
14:xx merged main ff57e3567; run-all -> raJ.log; then photos (klipB vs klipF yard/air/qair), bodyJ.md, PR from claude/t39-klippan-flats
heights test repaired (terrace 62); run-all 2 -> raJ.log; photos: klipB vs klipF yard/air, klipG qair
PR 1616 open (Klippan), auto-merge
ROUND K: Majberget/Grona gatan red brick etc, local t39-majberget from main
claimed claude/t39-majberget. PLAN K: Majviken faluröd (postwar.js redBands), KJ-gatan long slab (-2765,1415) red brick+white bays S, slab (-2678,1336) orange brick, Gröna gatan wings (-2898,1620)(-2928,1653)(-2950,1678) flat roof brick copper edge, Majberget points (yellow walls, red hipped, 2 grey roofs w white balconies E), Paternoster (-2132,2053) brown brick, flat copper roof, stair towers W. crops k/z1..z4
K FACTS: branch sits on klippan-flats. Majviken1=(-2769,1330) 2=(-2821,1375) dark red plaster #7d2f27 white window bands copper edge glazed grey balcony bays, closed gables; Majviken3=(-2694,1290) orig red-brown brick, 9 floors, white bands (postwar.js had heights swapped; measured 24 m ok). photo k/mph.jpg. New file districts/majberget.js
PR 1616 MERGED, check-in deleted. K built in majberget.js/chapmans.js/gallery-fronts.js(only,props)/postwar.js; views k/views.sh; before kB, after k1. next: stash; git checkout -B t39-majberget origin/main; pop; npm ci if typescript missing
K committed+pushed, pics kB (before) k1 (after) good; reviewing (k.diff); then more pics k2, run-all, PR
k: review1 repairs committed; next review2, merge, run-all, PR
k: review2 done+fixed, merged main; run-all log /tmp/claude-0/s/429443551983/scratchpad/run-k.log; before pics kB, after k4 (torg,m3b,slab) k3 (air..)
k: run-all failed only city-sense play and play (main too, T22 branch t22-playground-once). Pushed, no PR. When repair on main: merge, run-all, bodyK.py line. NOW round L: Enhörningen, Posthuset, KJ88, Elverket on branch claude/t39-forties
l: committed on t39-forties (on top of majberget), after pics l2 (enhS, post); next: before pics dsK0->lB, review agent, merge main when play fix lands, run-all, one PR for K+L
l: review done+fixed, pushed to both branches (t39-majberget = PR branch, holds K+L). WAIT for T22 play-and-play repair on main; then merge main, run-all, python3 bodyK.py '<Tests line>' -> bodyK.md, push, PR, auto-merge, subscribe, check-in
l: 16:14 merged main with #1619; run-all -> /tmp/claude-0/s/429443551983/scratchpad/run-l.log
l: run-all passed on 9c8407507; conflict in found/t39.md merged; short run -> run-l2.log
NEW RULE: house histories learned -> one line each into docs/found/t120.md in the next PR (name, point, year, for whom, architect, page address looked up)
l: PR 1647 opened 16:46, auto-merge; next: round M from docs/found/t39.md on new branch without PR
M: branch t39-enhorningen-block (on top of forties, PR 1647): younger houses round Enhorningen; t120 lines
M: built+committed (amiralitetsgatan.js), pics before mB2 after m3 (street, top, yard); next: review agent, more houses, then PR after 1647 merged
K+L merged as 1647. M now on t39-amiralitetsgatan (from fresh main)
M: review1 repaired+pushed; m4 pics + city-sense (cs.log) running; then short 2nd review, merge main, run-all, PR
M: stairs fixed, pics m4/m5 good; 2nd review running; then merge, run-all, PR
M: 2nd review done, merged main; run-all -> /tmp/claude-0/s/429443551983/scratchpad/run-m.log
M: run-all on 649670ea5 -> run-m.log; then ph-m.txt (mB2 vs m4 street/top), smoke-m.txt, bodyM.py '<line>', push, PR
M: PR 1679 opened, auto-merge; next: round N from docs/found/t39.md on branch without PR
N: branch t39-harasgatan (on top of 1679), survey Haråsgatan n/hag.jpg
N: brfankaret.se (photos in n/web): HSB brf Ankaret 1959-60, 'Nernst Hanson' (1895-1984), yellow brick, blue balconies, white behind. Split west block at (-2165.8,1462.2)-(-2155.3,1459.8): N eaves 41.8, S slab 44.5, B 43.4. Stacks W wall slab [.01,.14][.27,.41][.55,.69][.85,.985]; N part W wall [.12,.21][.39,.575][.8,.985]; N wing S wall [.08,.21][.41,.55][.74,.88]; B west-facing long wall [.08,.27][.45,.52][.58,.76][.85,.92]; B gable W [.01,.2][.74,.98]; B wing S wall [.46,.72]
N: built+committed (harasgatan.js); before nB after n3 (dji far s1 yard); review running; next more houses or wait for 1679 merge
N: repairs committed 2eb0a52e7+pushed, 2nd review running (a2dbf11fb1839fe13), then merge main, run-all -> run-n.log, bodyN.py needs rev-n.txt smoke-n.txt
N: review 2 clean, main merged, run-all started -> run-n.log
N: run-all 1 found solar-panels red (my slab floor not in a FLOORS list): repaired, rerun
N: full run passed on c063c26ea; merged main d847e2247 (t120 = main + my line), short run -> run-n3.log; then push+PR with bodyN.py
N: PR 1729 opened
ROUND O: branch t39-frontons (fronton tint), claimed. PR 1729 (N) open, check-in trig_01Gm6bpLF5QiuHW2WJ2cCbTT
O: fronton.js repaired+pushed (pics oB vs o1: std, vagn). Add more to the round, then review, run-all, PR when 1729 is in
1729 MERGED 19:19, check-in deleted
O: +kj13 corner door (b.doors in majorna-parts), kj17 seed plaster; before pics oC (build o1)
O: committed kj13/kj17/overDoors, review running; pics oB/o3 std (at -2317,1463), oC/o3 kj13 (at -2215.6,1044.4)
O: review 1 fixed+pushed, review 2 asked of a82deb6321757d326; ph-o.txt ready
O: review 2 clean, main merged, run-all -> run-o.log
O: PR 1756 opened
1756 MERGED 20:05, check-in deleted. ROUND P: survey of unlooked houses
ROUND P = Stigbergsliden rows 77,78,79 (worst-first), branch claude/t39-stigbergsliden claimed; pB before pics
P: writing features/landmarks/sjomanshuset.js (heading 163.74, origin gate -1741.25,882.7, sea 9.5), then office house look+dress, neighbours' looks
P: sjomanshuset.js written; office = features/landmarks/stigbergshuset.js (heading 0, locals=world-origin). Eaves 26.5 game, sills 21.5 -3.55 each, windows 1.45x2.3 pitch ~2.4; piers W seg 0,15.5,25.7; E seg 5.2,14.65,29.3,39.1,43.6; windows 6|4|2|4|6(gate mid)|4|2; copper skirt 1.5 in 1.4 up. 20290 low: eaves 9.0 game (h 44 forced)
P: SOURCES found: museum report 2017:01 (p/r17/r.pdf, ext. pp 25-31, url samlingar.goteborgsstadsmuseum.se/carlotta/web/image/blob/1229214/...), sverigehuset.se/projekt/stigbergsliden-2 (photo p/sh/1d3a..jpg new house: pale yellow relief brick, slate foot, black windows, gold bays; done Sept 2023, ABAKO, 8 floors). Survey footprint new house (-1763,890.2)(-1786.9,882.7)(-1788,870)(-1781,870.2)(-1757.9,877.4) eaves 35.3-36 sea
P: sjomanshuset corrected, stigbergsliden12.js built, pushed. Pictures in p3 (shots running)
P: committed; pictures p5 = after, pB = before (same cams). Review + city-sense running
P: review round 1 gave 9 true faults, fixing; then find why garden conifer by shed vanished (pB/p3 has it, p6 not)
P: repairs committed+pushed, review round 2 running; next: merge main, run-all, pr-photos (pB vs p10: s77, air), PR
P: run-all running on e06e0e160, log runP.log; then photos+PR (nothing pushed since 547e14737)
P: run-all on e06e0e160 failed only city-sense at 2885,4141 and -557,1609, SAME on main 9ad0d94ec (checked): T22's. Branch pushed, no PR; check-in in 50 min. ph-p.txt has photos. Meanwhile adding Henriksberg + Kjellmansgatan to same branch
P2: kjellmansgatan.js built+pushed; reviewer running; then photos pB vs p14 (s77, air), wait for main city-sense
review of kjellmansgatan: 11 faults repaired, round 2 running; ph-p.txt renewed with p15
round 2 repaired; city-sense on branch (cs-b.log) then main (cs-m.log) running
21:57 branch city-sense = same two FAILs as main 2cdd64c2a; waiting for T22; then merge main once, run-all, body from bodyO.py, PR
22:15 main still broken; next round Q: T03's list for t39 (branch t39-next, on top)
ROUND Q idea: doors at footway ends (ends.py, ends2.py: 445 of 571 ends without door within 3 m); need option in extrude.js: walls without mapped door keep their own; pipeline/path_doors.py -> entrances-paths.js
## 23:00 round Q committed+pushed (path doors, fish-halls.js); review 2 running; photos: sod1 q0->q5, hall1/hall2 q0->q5; --at=-1775,1785 and -2420,1000. Waiting main's city-sense repair (T22)
bodyP.py written; needs review-p.txt smoke-p.txt
## review 2 fixed + pushed; #1499 T07 touched extrude.js: merge carefully; round 3 review after merge
## merged main (0d28.. + #1499,#1797,#1799), city-sense PASSES; round 3 review running; then run-all on HEAD -> tl/all-p.log, fill review-p/smoke-p, PR
## run-all started on this commit -> tl/all-p.log
PR #1847 open (stigbergsliden, doors, halls), auto-merge on; next: worktree/branch from main for next round
PR #1847 merged. Round Q on branch t39-gates (remote claude/t39-karl-johans-gates): gates in gallery-fronts, ON_WALL .15, passage, door Seglaregatan; review agent running; before ga0 after ga1
Q: photos ph-r.txt stored; mässan looked at, ok
Q: gallery fix committed, 2nd review asked; then merge main, run-all, PR (photos ph-r.txt)
Q3 (01:30): waiting T22 deck repair on main (check-in 02:13). New survey: unlooked.mjs lists houses w/o look; comparing groups A = 134 594 393 395 197 199 402 578 616 18098 18288 388 (t/)
Q3 plan (t/r134.png, r594.png, r98.png, r288.png = aerial+survey, made by rz.py): cut 134 = Slottsskogsgatan 20-34 (7 houses 17 m, eaves 25.0 asl) + 38-42 + Arlegatan 2-12 wing; 594/393/395 white new quarter; 18098 = Kustgatan 2 + corner; 18288 moved 3.4 m east, four houses; #392 (-2600,1845) = grass mound (reservoir 1901, OSM 'Grabergets gamla vattentorn'), remove. Two research agents on facts running.

02:05 t39-gates: review done, merged main e1693f121 -> e88d0a562, run-all in tl/all-r.log; body.md ready (add smoke + Tests line + footer), then push, PR, auto-merge, subscribe.
PR 1883 open, auto-merge
02:40 PR 1883 merged; new round Mors Backe (Brf Godhem, KUB 2004) on t39-mors-backe, facts: base grey-blue ribbed concrete, yellow window frames, milky glass balconies, dark base, white set-back top
- 03:45 review round 1 repaired (34ac3930f), round 2 running; photos.md stored; next: merge main, run-all, PR
- merged main, full run-all in background -> runall.log
- 04:10 run-all: only doors red (233/230), same on main (#1917, T22 repairs). Branch 2d415360f pushed WITHOUT PR; wait for repair, then merge main (t120.md conflict: main's file + my 2 lines), run-all, PR (pr-head.md, photos.md). Meanwhile next round on same branch
2026-12-26 04:45: round 2 committed 1cd36bcd3, main merged 2e67aea1e (doors repaired on main, passes). Review round of 1cd36bcd3 with afe1f33. Then: full run-all, PR.
05:15: repairs of round 2 committed ed2e17666; waiting for afe1f33 check; then full run-all, then PR with body-base.md + review + smoke + Tests line
05:25: merged main d91500cdb, full run-all running -> runall.log. Then push, PR (body-base.md)
05:55: run-all d91500cdb: only city-sense failed, main's fault, repair is PR #1946. Pushed. When merged: merge main, full run, PR.
06:35 #1946 merged; main merged into t39-mors-backe, full run next; round 3 in worktree /tmp/claude-0/s/429443551983/scratchpad/r3 (branch t39-majnabbe)
07:10 full run going (task boacbctvk, runall.log) on 65ba80d8b; round 3 committed in wt/r3, to render: DIST=abs dist; cams M1
PR 1971 opened (rounds 1+2) on 60ed35640; next: render round 3 in wt/r3
PR 1971 MERGED. Round 3 on claude/t39-majnabbe (wt/r3), in review; then city-sense, photos (before M1, after N5), run-all, PR
07:20 round 3 reviewed, full run started in wt/r3; body.md ready (SMOKE, TESTS to fill)
08:25 first full run hit 60 min limit (memory kill); main merged, rerun with --jobs=2, limit 2 h
NEXT ROUND (4) facts: allotments' common house #(-2217.8,2394): survey roof 21.9-22.0 over sea, ground 18.5-19, flat dark grey sheet with seams, 2 vents; OSM toilets; no photo found. Its neighbour (-2207,2384) is really a climbing frame/roof in the play yard about (-2208,2389).
 Block Styrmansgatan 13-19/Lotsgatan 4-12 (-2358.7,1194.4): survey edges 17.6-21.9, court ground 5-7; aerial n2.png: low saddle roof pale sheet, lower grey lean-to strip to the street and yard, walls orange-red brick seen, balconies white on the yard side; steps at party walls. No photo/year found (1980s-90s says a listing site only).
R3: full run passed c3fee1bd3 (124); merged main -> d3f697d1b, short run running (runall.log). Then TESTS in body.md, push, PR.
R3: short passed d3f697d1b, roads conflict again -> merged eb5645fee, short run running. remerge.sh repeats the merge when only roads conflict.
R3 PR 2028 open, auto-merge
R4 facts: blocks Hoppet (-2358,1194, Lotsgatan 2-12/Styrmansgatan 9-23), Sagangen (-2285,1153), Ankaret (-2435,1226, Lotsgatan 1-5), Bostadsbolaget 1988/1990/1992; photos in ph4/ (p5 Karl Johansgatan looking east: Ankaret near, Hoppet w blue corner towers; p1 Lotsgatan red brick; p2 tan-red brick white balconies, p3 Sagangen yard beige galleries). sources minasidor.bostadsbolaget.se/city/majorna/
 Section of these blocks (survey, poly1.py): each wing's S/W side is high (balconies, gentle pale roof), its N/E side one storey lower with a steep grey sheet strip. Hoppet KJ wing yard eave 22.0 / street ~18.8, ground 5.6; W wing street 22.2 yard 18.8; S wing 19.3 / ~17, ground 8.4. Sagangen 19 / 17. Ankaret KJ street 20.1 yard 22.6; W wing street 22.7. FH ~2.75. Plan: split into wings (pipeline/blocks/hangmattan.py), look gabled + falls + higher; yard yellow brick, street red.
PR 2028 merged. R4 work uncommitted in wt/r3 branch t39-styrmansgatan on latest main (hangmattan-west.js)
R4 committed WIP on t39-styrmansgatan; pictures st4a before, st4b after via shot4.sh
round 4: review fixes committed; next: second look, merge main, run-all, PR
round 4: PR 2056 open, auto-merge on
round 5: branch t39-allotments local -> claude/t39-hasthagen; allotment hall + hangmattan look; review, run-all, PR
round 5: PR 2068 open; gate 92%
round 5: PR 2068 merged 11:58 UTC 26 Dec. Gate 92%: a round with its 33 min test run does not fit in half an hour -> pause. Next: worst-first rows / docs/found/t39.md
== 29 Dec: limit reset, branch t39-round6 from b6d3d72b9; map grows no further
Tue Dec 29 18:12:59 UTC 2026 round6: Sydney+Brick Studios committed on t39-round6, review running, then merge main, run-all, PR
round6 reviewed twice; run-all running -> runall.log; photos in ph6.md; next: PR body6.md
NEXT ROUND 7: Carl Johans kyrka (src/features/landmarks/west.js carlJohan; T23's file, from-above west-east.md:237 is mine): aerial cj.png: main roof, cross arm and tower pale green copper (#9fd0b8 sun), the two round ends dark grey (eaves 27.9), main eaves 29, tower top 39.9 over sea; tower over the SOUTH arm's front, not the crossing
## Round 7 (r4, local t39-carl-johan -> claude/t39-carl-johan), 29 Dec evening
Committed: carlJohan rewritten (west.js), matteus-chapel.js (new), parking-west.js +3 decks, kungssten_shops.py split, missing_houses +2, docs. NOT yet built or looked at. go4.sh/lk4.mjs = tools for r4. "Before" pictures: from r3's dist.
2026-12-29T19:48 #2431 MERGED; finishing round 7 in r4 (repairs)
Tue Dec 29 20:31:01 UTC 2026 round8 committed+pushed; next: review, merge main, run-all, PR
Tue Dec 29 20:43:04 UTC 2026 review 1: 7 faults fixed; review 2 asked (a123f901260fe2728); bodyR.md + ph9.md (chapel pair to retake from r10)
Tue Dec 29 20:48:05 UTC 2026 full run-all on 92539963e -> runall.log; then PR from bodyR.md + ph9.md
Tue Dec 29 21:33:38 UTC 2026 full run passed on 92539963e; merged main again, short run going; then PR
Tue Dec 29 21:58:03 UTC 2026 short run on ff64084ae: only city-sense fails (4040,-1767 square-bollard and table, not mine); merged main again; checking
Tue Dec 29 22:21:00 UTC 2026 r4 pushed 4375bf1b9; r4 city-sense fails only at (4040,-1767); checking main in wt/m (sense-m.log)
Tue Dec 29 22:28:25 UTC 2026 cause of city-sense: shop dealing shifted, cafe on Kaggeledstorget; fix in elbow-room.js; verify sense-r4.log, commit, full run, PR
Tue Dec 29 22:38:53 UTC 2026 fix committed, main merged, full run on 5d66b1ee8
Tue Dec 29 23:21:24 UTC 2026 PR 2474 open, auto-merge
Tue Dec 29 23:23:38 UTC 2026 round9 start: Masthuggstorget; aerial 10px/m, x0=-1450 z0=865. PR 2474 waits CI
Sculpture = Masterna, Erling Torkelsen 1971 (sv.wikipedia Masthuggstorget); 7 ribbed timber masts ~10 m, refs in ref-masterna/ (never into repo). plate centre (-1406.4,915.3) r 8.2, inner cobbles r 4. mast tops from n_mh2 (50px/m from -1418,898) minus lean ~3.5 m
Layout from n_mh3.png (30 px/m, origin -1428,900): plate c(645,465) R242, inner 113; W bed, E bed, S bed; hedges W/E/S arcs; lawns W/E; benches red
branch t39-masts in r4 -> claude/t39-masthuggstorget-masts (r4 was t39-carl-johan for PR 2474)
Tue Dec 29 23:41:32 UTC 2026 round9: square built+committed; next middle.md 12 left (solar/roofs/yards), pics mh2, nr_*.png
Tue Dec 29 23:45:12 UTC 2026 PR 2474 MERGED, trigger deleted, unsubscribed. One free PR slot
Wed Dec 30 00:05:35 UTC 2026 round 9: + masthugget-roofs/play committed; next review, main merge, run-all, PR. before pics rf0, after rf2, mh0
Wed Dec 30 00:12:51 UTC 2026 review findings 1-4 fixed, now looking (rf3) then second review
Wed Dec 30 00:23:24 UTC 2026 merged main, full run-all started -> runall.log; then photos, PR
- r9: city-sense repaired (benches), full run 2 started on 2dc971c77
- r10: worktree wt/r5 branch t39-schools (remote claude/t39-school-yards), stacked on t39-masts: school-yards.js, majorna-roofs.js written, NOT yet built/looked at
- r9: PR #2504 opened, auto-merge on
- #2504 MERGED, unsubscribed
- r10: full run started on 6057e218f, body10.md ready but for REVIEW/SMOKE/Tests

r6: /tmp/claude-0/s/429443551983/scratchpad/wt/r6 branch t39-works on top of r5's 6057e218f: Sandarna works (3 halls to 22 houses), not yet built or looked at. cutworks.py makes pipeline/blocks/sandarna_works.py

Round 10 (r5, 6057e218f): full run passed all but clue-hunt (luck, fails on main too; T22's). Docs PR 2523 tells T22. WAIT for the repair on main, then merge main, full run, PR. body10.md still needs REVIEW and SMOKE.

Round 10+11 in ONE PR from r6 (branch t39-works, pushed to claude/t39-school-yards). #2523 merged. Waiting for T22's repair of clue-hunt; then merge main, full run on r6, PR. PR text must add the works + 8 roofs (row 109).
- repairs committed ca81c7536, merged main -> 884c69d48 in wt/r6; full run started, log runall.log; then fill body10.md, push to claude/t39-school-yards, PR
- round 12: rows 151-153 Fixfabriken, branch claude/t39-fixfabriken, worktree wt/r7 (stacked on r6), go7.sh, hs7.py

04:25 r7: spanjoletten + fixfabriken (Sannaparken, W+S block, wire works, chimney, Bruksgatan gable painting) written, split run, committed WIP; NOT built/looked at yet. Waiting for bbr6o09c8 in r6.
04:50 rerun after merging main (clue-hunt repair #2535): log runall2.log, HEAD f6636b3d3
r7 committed (merged t39-works@f6636b3d3). NEXT: when bbcepuyd9 ends -> PR for r6, then bash go7.sh pictures of r7.

r7 (06:18, 30 Dec): + brick foot, brick garden walls (plot-look BRICK), chimney collider, office without shop, parish hall + terrace house (-2638,1332), Kungsladugardsgatan rows home by home (rows 108-111 of worst-first). NOT YET LOOKED AT. After run bqjqsy7c4: PR for r6, then: bash go7.sh g1 <shots>
- 06:50 PR 2567 rounds 10+11 open (t39-school-yards), auto-merge asked
- r7 looked at (r12n/pairs.jpg), docs done, review running
- PR 2567 merged; next PR = r7 (body12.md, @@REVIEW@@ @@SMOKE@@)
- r7: merged main, review 1 repaired, seen in r13/sheet.jpg; re-review, then run-all -> runall5.log
- run-all restarted on fb7f0eee2 -> runall5.log
- 07:50 run-all on r7 472330113 -> runall5.log. Next round r8 (branch t39-roofs-west, stacked on r7): roofs from west-east.md: halls -2520,975; solar -2315,905; -2580,1060; -2905,1520; -3474,1900; -3497,2394; -2658,2932; -2555,3385; church -2347,2918; -2465,2565. Also delete the line "(-2260, 2850) terraces" (done in r7). New rule: wear is the exception
07:30 r8 committed: majorna-measured.js, cuts, brostrom dormers. NOT yet built or looked at (types' 4 faults = layers the build makes; build first). Corner houses Kusten (-2917.9,1547.6),(-2903.9,1531),(-2896,1514.4) still to do. Waiting for buwwzog38 (runall5.log).
08:26 rounds 12-14 combined in r8 (branch t39-roofs-west; r7 merged into it + origin/main). body14.md has @@SMOKE@@ @@ROUNDS@@ @@THIRD@@. solar-panels FLOORS lists fixed. Waiting for the review agent a69d78 (round 14), then merge main, commit, run-all -> runall6.log, push to claude/t39-fixfabriken, PR.
08:4x runall6.log running on r8 24ead966f. Passed -> fill @@SMOKE@@ in body14.md, push HEAD to claude/t39-fixfabriken, PR, automerge, subscribe, one check-in.
09:14 PR #2598 opened (r8), auto-merge
09:20 PR #2598 watching. New round on r8 branch t39-yards-west: preschool yards + freight/asphalt yards (from-above).
09:50 #2598 MERGED. r8 = t39-yards-west (nurseries), not claimed yet.
round15 committed, freight quay added, in review; branch claude/t39-yards-west
full tests runall16.log on dce287c2f; then body16.md+photos16.md -> PR
PR 2618 opened
#2618 merged; round 17 on t39-west-2
round17 built+committed (ed277eb76), branch claude/t39-ferry-lanes; next review, merge main, run-all, PR; after pics r17a* before r17b
R17: tests running (runall17.log) on d1c4d3b9b in wt/r8; body17.tpl + ph17.md ready; then push claude/t39-ferry-lanes, PR, auto-merge, subscribe, check-in
R17: city test point changed; tests rerun in runall18.log on 7e7f79256
R17: PR #2643 opened
Round 18: #2643 merged. claude/t39-west-roofs pushed; reviewer a6977e8 running on it; next: fixes, npm run build, run-all --jobs=2, PR. Pairs: r18b/church,rodasten -> r18g; r18e/yard,drive -> r18g. shots.mjs outDir = bare name under S. Changed since pics: FIELD reverted (strip stays on the list, needs retaining wall).
Round 18: tests running (runall18.log, commit 2db946ba9); body pr18a.md + photos18.md; then push, PR, automerge, subscribe, send_later.
PR #2661 open
round19: committed+merged main 15:25, reviewing, building r19e; next full tests, PR
round19: full run -> runall19.log; then pr19.md + photos (r19b/r19e) + push + PR
round19: runall19b.log is the full run on the final commit; then PR (pr19.md+ph19.md+line)
round19: PR 2674 open
round20: branch claude/t39-sandarna-yards (stacked on #2674, r8): rock cut, wall (-2205,975), care terrace, materials yard; delete stale Stigbergsliden balcony words in found/t39.md
round20: repairs b42ede41e; re-review; then runall20.log, body pr20.md + ph20.md, push, PR, automerge, subscribe, send_later
round20: re-review clean; only waiting for runall20.log
round20: runall20a.log passed on b42ede41e; merged main d394808c5; short run -> runall20.log, then PR
round20: PR 2693 open
round21: r8 branch t39-chapmans-roofs -> claude/t39-chapmans-henriksberg (rows 253, 270), stacked on #2693
round21: committed + merged main; reviewing (rev21); pics r21b before, r21d after (chap,chapobl,henobl,hen in r21c)
Wed Dec 30 19:46:19 UTC 2026 round21: repairs 3613e0e65, merged fe42344ae, full run -> runall21.log
round21: review closed, pr21.md has Review line; after full run: body = pr21+ph21+tests line+footer, push, PR
round21: PR 2703 open, auto-merge
round22: r8 branch t39-sannaplan -> claude/t39-sannaplan-school (rows 228,229,273,193), stacked on #2703 (fe42344ae)
round22: before pics b22, aerials a22 (san, deck, pitch, sch)
round22: r22/notch.py + who.mjs = survey's notches in eaves (dormers, cross gables) by house. Sannaplan 14 yard dormers exact there (add +0.7,+1.3). use `b.perched` [x,z,windows,colour] (read-off.js). Candidates for gables: kaptenRow(-2230,1215), backegatan(-1550,1447), (-1497,1388), sagangenFront(-2325,1142), vattugatan(-1497,1309), kronan(-2400,1131), (-2509,2735), (-2277,2936), (-3463,1842), Sjömansgatan 2 houses (half-hipped ends 5 m at +3.3, east gable 11 m clipped)
round22: majorna-gables.js written+registered, pitch moved, sannaplan block pale; building, pics c22
round22: v34 dropped (landmark); sjomans look gablesGreen; pics d22
round22: school yard palestone + dust; pics e22
round22: committed; final pics f22; before for sjoobl/schobl needed from old dist (b22 has sanobl,pitch,deck)
round22: review repairs committed (gables 'h', pitch .85, 4-corner outline); recheck by reviewer, then merge main, full tests, PR
round22: runall22.log running on merged head
round22: PR #2724 opened, auto-merge
round23: branch t39-kaptensgatan (stacked on #2724), kaptenRow/kronan/sagangenFront/Vattugatan gables
round23: Kronan (-2391,1133) = red brick + pale plaster (photo: pdf/v1_del_2.pdf p58 -> r22/kzoom.png; aerial 2017/2023 r22/years.jpg); plan: features/landmarks/kronan.js; then Kaptensgatan (perched/box 6.8 wide yard dormers at notch.json, fire walls, amiralitetsgatan.js)
#2724 MERGED, trigger deleted
Kronan street front measured off kzoom.png (t from west corner, m; heights over pavement): bays 0-8.8 | 8.8-24.7 | 24.7-40.7 gabled | mirror to 65.4. String 4.9 and 10.4, eaves 14, gable apex +4.2. Axes W bay 2.1/4.5/6.7 arches r.8 top 3.5; 1st fl 5.1-6.3; 2nd arched 7.6-9.1; top 10.5-11.7 (4 slim at 2.5,3.8,5,6.3); main 10.9,14.9,18.9,22.9 (pairs on top), slits 7.9,12.9,16.9,20.8; middle single 27.7, group 5 @30.4-35, single 37.7; gateway 2 arches 31.2,34.2 top 4.2.
FOUND: hall (-2435,1158) outline has stray last corner (-2359.5,1127.1); TWO MISSING BLOCKS on the halls W of Kronan: eaves 21.9 real, rects (-2458.7,1124.2)(-2474.3,1132.7)(-2450,1176.6)(-2434.5,1168) and (-2495.4,1145.2)(-2510.2,1153.4)(-2486.3,1196.4)(-2471.6,1188.2) (+.7,+1.3)
KJ27 = E block (white sheet + blue window bands, grey stone ground floor; photo ref/fixk/ns/IMG_6484-1170x785.jpg from nextspot.se/property/kontor-i-majorna-med-stor-terrass, rebuilt totally 1990; page alexanderssons.se gated). KJ29 = W block: Konfektionsfabriken AB Lyon, 4-storey clothing factory of 1930s for dir. N. Garellick, kv Vadersagen (byggnadsbolaget.com/fastigheter/karl-johansgatan, gated; text only from search snippet). Aerial fronts b23/fy.jpg
PLAN: pipeline/blocks/kronan.py splits hallPale (-2435,1158) -> tall 27 [(-2474.7,1134.5),(-2459.3,1126),(-2434.9,1168.9),(-2450.3,1177.4)] h~168dm + W strip + E hall; hallGreen (-2493,1172) -> tall 29 [(-2511,1154.5),(-2496.3,1146.4),(-2472.3,1189.7),(-2487.2,1197.9)] + W strip. 27 = landmark karl-johansgatan-27.js from photo; 29 = look (pale yellow, dark windows, hipped pale green sheet).
Landmark heading is in DEGREES (kronan 29.04)
built kronan.js, karl-johansgatan-27.js, blocks/karl_johansgatan_27.py, look karlJohan29 -> pictures a23 good; polishing
round23: after review repairs; before pics b23c, after a23f/a23e; left: recheck by reviewer, kj29 look (plain back), merge main, run-all, PR on claude/t39-kaptensgatan
run-all on 7f3e1afe7 -> runall23.log; PR text pr23.md (fill PHOTOS from b23c vs a23g/a23f, TESTS)
round23 PR 2736 open
round24: branch t39-kaptensgatan-roofs (local, stacked on PR 2736): kaptensgatan pieces built, pics a24 -> a24b
PR 2736 MERGED. round24: branch t39-kaptensgatan-row -> claimed claude/t39-kaptensgatan-row; review running (rev24); after pics a24c, before b23 kapy/kap; then merge main, run-all, PR
NEXT round25: rows 294 (-3312,2291) + 295 (-3336,2007); doc docs/reference/majorna-west-from-above.md; claim claude/t39-bruksgatan
claimed claude/t39-bruksgatan; aerials r25b.jpg r25l.jpg, survey r25_b.txt r25_l.txt; block's eaves by corner N36.4 E30.4 S36.7 W27.7; yard ring 27.7/36.2/30; long house eaves 22.0/21.7/20.8 5+2 half-round stair towers
round24: repairs committed, pics a24e, photos24.md, pr24.md needs RECHECK PHOTOS TESTS; reviewer re-checking; then merge main, run-all -> runall24.log
round24: recheck clean, main merged, run-all -> runall24.log running
row 294 block = Brf Linnefabriken (Magnolia Bostad 2024), Bruksgatan 54; brochure ref/linnefab/b.pdf; steps read: N36.4 NWmid~33.4 SW27.7 NEmid33.4 E30.4 SEmid33.5 S36.7; wings 12.4 deep; worktree r7 branch t39-bruksgatan
round25 FACTS: Linneförrådet (Magnolia, own architects Camilla Levin; Guldkällegatan) = NORTH block (-3270,2235), pale grey-beige brick 5 fl + dark brown brick tall parts, black-brown sheet roof, rounded dark brown balconies; brochure ref/linnefab/lf.pdf (views.jpg). Linnefabriken = SOUTH block (-3260,2335): red-brown brick 6-7 fl (latult..jpg). Orange middle block = other developer, no photo. All three to be done in r7.
NEVER run shots beside run-all: OOM (00:0x)
round25 block A (orange) pieces: outer corners W(-3349.5,2292.7) N(-3313.7,2252.6) E(-3273.7,2288.6) S(-3309.5,2328.6), wings 12.4 deep; cuts along each side at 17.5/35.4 from W on NW (brown 0-17.5 h27.7 | 33.4 | N 36.4), NE 18/36 from N (N36.4|33.4|E30.4), SE 18/36 from E (30.4|33.5|S36.7), SW wing all brown from tower (12.4) to W. ground 11.5 real. lean = (-.07,-.26) m per m of height
N block (Linneförrådet) W(-3305.6,2238.3) N(-3270.9,2199.6) NE(-3254.4,2214.5) E(-3233.6,2253.6) S(-3268,2272.1); yard W(-3287.6,2237.4)N(-3269.9,2217.6)NE(-3264.4,2222.5)E(-3250.6,2248.4)S(-3266.1,2256.7); depth 12.6; pale 26.7: SW wing + NW s0-17.7 + SE from S 0-21.2; mid NW 17.7-36.1 ~30 dark; rest 32.8 dark; box (-3283,2202.8)(-3277.9,2207.5)(-3272.9,2201.8)(-3278,2197.3) top 31.3 pale; ground 10.9. slope .42 (front drawing). floors 5/6/7
S block (Linnefabriken) W(-3300.6,2336.7)N(-3279.3,2313)NE(-3260.6,2300.2)E(-3222.4,2334.6)(-3239.7,2354)(-3243,2351)(-3257.5,2367.2)(-3261,2364)(-3265.2,2368.7); yard W(-3282.6,2335.8)(-3270.8,2322.6)(-3261.7,2316.4)E(-3240.3,2335.6)(-3249.1,2345.3)(-3252.4,2342.3)S(-3262.6,2353.7); 28.1: NW 0-16.5 + SW 0-36.4; 33.6: NW16.5..NE side 16.6; 31.1: to SE s18.7; 33: to notch; T1 35.6 ; T2 33.2; ground 12.3; red-brown brick
round25: r7 commit with linnefabriken.js + blocks; checks in node next; row 295 long house still to do
31 Dec: round25 r7 has 3 commits (blocks, long house row 295, yards linnefabriken-yards.js + glass house in sandarna-yards.js), types+house-doors ok, massing looked at with $S/ren7/go.sh (no browser). Docs + t120 line done. BEFORE dist kept in $S/dist-r7-before. Next: when runall24 ends -> PR24; then before pics from dist-r7-before, build r7, after pics, review, PR25 after 24 merged.
PR24 = #2754 opened, auto-merge
PR24 #2754 MERGED 31 Dec. r25: dropping own Linneforradet yard (T28 has it in brantings-courts.js), beds via bedRows+seen-courts
r25: reviewed, repaired, main merged, runall25.log running in r7; pr25.md ready except TESTS. Next round: row 298 brewery hotel roof (-3539,1878)
r26: branch t39-brewery-roof in r8 (claimed claude/t39-brewery-roof), klippan-quay.js breweryRoof; before dist dist-r8-before
r26: roof coded+committed locally, offline drawing roof26/all.png good; to do: game pictures, docs, review, tests
r26 also has row 228 (school: paleSlope, playrim strip, fence+frame via traced-fences) and note on 103 (no flagpole in photos). Pushed to claude/t39-brewery-roof, NO PR. Next: after runall25 ends -> publish r25; then build r8, pictures (hotel -3525,1870 ; school -2700,2480) before from dist-r8-before, review, PR after r25 merged.
r25 PR 2766 open, auto-merge on
r26 reviewed next; pictures before b26, after p26
PR 2766 MERGED, check-in deleted. r26: pr26.md drafted (REVIEW, TESTS placeholders), photos stored; review agent running. After it: move the SW wing hip slope point (-2722.5,2537) -> (-2718.8,2539.5), check picture schs, retake that pair, merge main, run-all, PR. r7 free.
r26 repaired+merged main; full tests -> runall26.log; then PR with pr26.md (only TESTS left)
r26 PR 2776 open, auto-merge on
r27: row 176 museum forecourt, branch claude/t39-museum-forecourt claimed, worktree r7, aerial r27a.jpg; before pics b27
R27: code done on t39-museum-forecourt in r7; #2776 merged, checkin deleted; review started
R27: review fixes in, main merged, full run -> runall27.log
R28: r8 branch t39-kungsladugard-doors -> claude/t39-mariagatan-cafe: cafe tables written, unbuilt, no pictures yet. Next: roofs of block (-1948,1403) red sheet flat top (r29q.jpg). Church, chapel, villa (-2210,2621) already right; corner of mariagatan has no cut (survey) -> fix doc line in worst-first/sveahuset
R27+R28 together in r7 (branch t39-museum-forecourt): full run -> runall28.log; PR text pr27.head.md, photos ph27a/b.txt
R29: r8 branch t39-red-roofs from main: middle wing (-1950,1405) gabled, points added; unbuilt. Compare p28/roofs.png
R27+28: PR #2806 open, auto-merge on
R29: middle wing done+committed (yardWing, yardWingEnd). Next (-2073,1843), (-2018,1288), (-2212,1597). PR 2806 check-in trig_01ECMRQMP5u2hEqnLwyUNG7r
PR 2806 merged. R29 next: rows 336 (-1960,864), 337 (-3669,2027)
claimed claude/t39-stigbergstorget-cinema (row 336); r8 branch t39-red-roofs carries roofs + this
fyren: report p23 drawing p30 photo: entrance centre u=39.8 m from W corner = (-1947,891), 7.4 m wide; shops from u 17.7
R29: row 336 committed; review rev29 next, then photos, merge main, run-all
R29: full run runall40.log on 303c12a2f, then PR body p29pr.md
R30 (row 337) in wt/r7 branch t39-klippan-bays (claimed remote claude/t39-klippan-bays): code committed, NOT YET BUILT/LOOKED AT. Shots: p30 k1=-3637,2036,322 k2=-3650,2012,215 k3 air=-3640,2020 up 35. Survey: portals u(from N) 6.3-11.1, 22.4-28, 39.4-44.2; eaves real 15.8, ridge ~22 (2023 aerial r30z.jpg)
R29: PR text parts p29pr-top.md + p29pr-ph.md + p29pr-end.md; insert test line; push r8 t39-red-roofs -> claude/t39-stigbergstorget-cinema
R29: full run ok on 303c12a2f, conflict merged, short run -> runall41.log
R29: PR 2824 open, auto-merge
R29: PR 2824 MERGED, check-in deleted. R30: code committed & looked at (p30), review rev30 running; before pics from dist-r7-before into p30before
R30: second commit (stigbergsliden, pitch 0.6; bays by floors) reviewed by rev31 next; then merge main, runall42, PR. Photos: p30before/k1,k5 vs p32/k1,k5; p31a/c vs p32/c
R30: rev31 clean; runall42 started; PR text p31pr-top.md + p31pr-ph.md
R30: PR 2839 open, auto-merge on
R31: branch t39-railings-on-walls in r8 (claimed): railings of plot-edges follow the wall under them, src/yards/surveyed-edges.js; before = dist-r8-before, q1
R30: PR 2839 MERGED, check-in deleted. R31: src/yards/on-wall.js written, 107 of 2526 railings move; looks good at Kabyssgatan and (-2446,1683); to do: more pictures, unit test, docs/found lines, review
R31: committed; rev32 running; next in same PR: long house (-1850,922) from dl-stig photos
R31: rule narrowed (6 railings), committed; reviewer a9e8… rechecks; then main merge, runall43, PR (photos: q1/b vs q5/b, q2a/d vs q5/d, q4a/c vs q4/c)
R31: review clean, main merged, full run -> runall43.log; r7 branch t39-round32 built (no code)
R32: Broströmska stiftelsen (-2450,2568), branch claude/t39-brostrom claimed, wt r7. Photos dl-br/1-4.jpg, museum pdf p77/p81 (r32/c.png). Measures from S corner s: sections 17 m at 11.7..130.9, doors at centre 20.3 37.3g 54.3 71.3P 88.3 105.3g 122.3; split W wing eaves 31.2, front 28.7 real
- r32: Broström committed on t39-brostrom in wt/r7, waits for pictures (go9.sh)
- R31 is PR #2850, auto-merge asked 09:05
- #2850 merged 31 Dec ~09:30, check-in deleted
- r32 review agent running; photo pairs from r32/before + r32/a5 (middle, air, door17); then merge main, run-all runall44.log
- r32: e683f3561 merged main, full run bn97jetes -> runall44.log. Then PR: r32top.md + r32ph.md + review line (2 rounds, 7 findings true+fixed) + Tests line + footer; push to claude/t39-brostrom. Next round: Kungsladugårdsskolan (pale ground floor, pool entrance, stumps (-2714,2507))
