# T43 state
- osm raw: $S/osm/*.osm, fetch.py. overpass down, commons API 429 (24 Dec) -> retry later
- npm ci + build done
- KEY SOURCE: Göteborg baskarta SHP (CC0, 3D, 708MB) https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip -> $S/geo/bk/bk.zip (TAK, FASAD, BYGGNADSLINJE; EPSG:3007, RH2000)
- museum texts: $S/mus/l1.txt (vol1 del2: Tolered,Kyrkbyn,Rambergsstaden,Lindholmen) l3.txt (vol3 del7 Lundby). Brämaregården 37 is in vol 1 del 3
- osm.py/match.py -> osm.json, match.json (game house i <-> osm tags, addresses)
- measured: dist.pkl (tak.py), sweref.py to_game, geo/dtm.tif 2.5m EPSG:3007; TAK codes xxxx11=eave outline 3D z, 13=facade, 21/30 bits
- FINDING: measured eaves vs game (meas.py): guessed houses median 2.6 m too high, villas ~3. PLAN round 1: pipeline/measured_heights.py sets h + g:2 (=measured to the eaves) for Hisingen, change 'b.g' overrides to g===1. eave base = same formula as extrude 'base' but on DTM
- 07:47 UTC: T44 = heights/storeys/roof shapes from open data CITY-WIDE; T40 claimed claude/t40-measured-heights. => I do NOT build the heights pipeline. I set type/material/roof/ground floor per street in src/buildings/districts/, with measured h (sure) only for houses I set by hand.
- My district: north of the river, x > -2600 (T48 west of that). Usage limit 95%.
- ORTHOPHOTO CC0 2025: geo/ortho.py x0 y0 x1 y1 px out layer(orto_2025) (y north). Goes in credits.html
- 07:55 round 1 = roof colours from orthophoto on branch claude/t43-roof-colours (pipeline/roof_colours.py), tests running -> /tmp/claude-0/s/287195070217/scratchpad/tests.log. Round 2 = Bramaregarden walls/types/heights
- PHOTOS: kulturarvsdata.se/ksamsok/api (Göteborgs stadsmuseum photos, block names, 2017); index in ph/idx.json via ph/ks.py. Wikimedia = 429, leave it
- Museum photos: ph/get.py out.jpg <n..> (numbers = good.json, 1-based). Seen: Vågmästareplatsen towers yellow-brown brick, dark hipped sheet roofs, glazed balcony stacks in green-grey; Övre Hallegatan yellow brick white fascia mono-pitch; Wieselgrensplatsen slabs pale yellow plaster, bay windows w. red panels, green slab copper gable; Fåraherden concrete 4 storeys flat dark edge; Lindholmen Verkmästaregatan; dock house 179 red brick.
- PR1 = #926
- 08:05 round 2 on claude/t43-bramaregarden (stacked on roof-colours until merged): src/buildings/districts/bramaregarden.js. Facts: mus/l1.txt line 7095-7600 (Bramaregarden chapter)
- 08:15 round 2 committed, tests -> /tmp/claude-0/s/287195070217/scratchpad/tests2.log; photos pairs b/e1-d1, b/e3-d3. Next: Wieselgrensplatsen, Övre Hallegatan
- 08:25 round 3 branch claude/t43-wieselgren (stacked): split 9568/9520/9582 in split_blocks.py + wieselgren.js
- 08:50 round 3 committed on t43-wieselgren (on top of bramaregarden + eaves fix). photos g1/h1, g3/h2. Next: tests, PRs after #926
- 09:20 #926 closed (superseded by T07's #934). Rounds 2+3 -> ONE branch claude/t43-wieselgren-new from main, without roof colours; push as claude/t43-wieselgren. T44 #933 brings measured heights (hand-set win)
- 09:35 combined commit on claude/t43-wieselgren-new; photo pairs b/O*,b/N* (1..6); base worktree $S/base; zopfli in $S/venv (use it to pack bins!); running tests3.log
- 09:50 PR 948 open (rounds 2+3), auto-merge. Next: round 4
- 09:55 round 4 branch claude/t43-lindholmen claimed (local on top of 948): dock houses 14829/14834, 19378, 14832, Slottsberget, Verkmästaregatan
- 10:15 sources: $S/pdf/a.pdf (Lindholmen kulturmiljö; cov.jpg = slanted air photo from north), b.pdf, c.pdf (Götaverken inventory pp 43-110, for round 5)
- 08:45 round 4 PR #960 opened (campus, pier, skatberget.js), auto-merge on. #948 merged with main, waiting CI. Next: round 5 Götaverken from c.pdf p43-110. NOTE: 'felt' has no effect with settlePostwar; flats use deck
- Two PRs open (#948, #960) = the cap. Subscribed to both. Round 5 when one lands: Götaverken corrections from c.pdf (Citadellet 7 floors pale yellow plaster, 2 top floors sheet, verdigris roof; Tornen 2x7 floors yellow-beige, tent roofs, glass between; Gothiahuset 4 floors light yellow, hipped sheet roof, round stair tower; Pannverkstaden 1906+1973 now murals; Härderiet red sheet long sides, brick ends; transformer station closed red-brown brick, very low hipped roof). Then Ringön, Backaplan, Rambergsstaden, Lundby. pt.py prints rows, chk2.mjs checks tables.
- 08:55 #948 merged. Round 5 = branch claude/t43-pier-hotel: worst-first row 13 The Pier (19378), Lighthouse 19381, Geely 19383/4, Tornen 14799 two towers, Citadellet 14789 set-back floors, M2 14801/2 raised nave, 141:an 14812, Smedjan 14821
- PR 975 round 5 (claude/t43-pier-hotel) open, auto-merge asked; body pr5.md. Conflict with #960 expected in lindholmen.js/index/docs: keep both
- 09:12 round 6 = claude/t43-rambergsstaden claimed (Rambergsstaden + Bjurslätts Torg, Tolered x>-2600); 960+975 open
- 09:35 round 6 facts: $S/r6 (D,D2,D3,F.jpg ortho; book.jpg = p348-353). Split: Bjurslätt first -> districts/bjurslatt.js. Fyrklöversgatan 1959 slabs: 4 floors, grey (OSM), dark low sheet roof, white balconies; new houses N of them coloured N fronts (23-25 ochre, 19-21 brick red, 15-17 red, 11-13 dark red); square yellow brick+stone arcade; tower green copper hipped; Malmöhuset yellow brick steep roof dormers; 12-14 yellow plaster gabled; Transatlantic houses outside map (map ends y 2533). Garages+villas: roof colours come with #934. Then Rambergsstaden: Åbogårdsgatan, Volvo, gymnasium
- 09:22 #960 merged. bjurslatt.js committed on claude/t43-rambergsstaden (tests ok; pairs b/k1-4↔a/k1-3, b/m1↔a/m1). NOW: merge main into 975 (lindholmen.js conflict), then main into this
- 09:28 975 merged with main, pushed. Next: bjurslatt PR (split_blocks+buildings.json will conflict with 975: keep both blocks, take main data, rerun split)
- 09:35 PR 986 = Bjurslätt (branch claude/t43-rambergsstaden). Two open = cap. When 975 merges: merge main into it, keep both cut blocks, main's data, rerun split. Next round: Rambergsstaden proper (new branch)
- 09:30 round 7 = claude/t43-abogardsgatan claimed from main (Rambergsstaden proper); 975+986 queued in CI
- 09:55 round 7 facts: Åbogårdsgatan is T48's (x -2890). Fåraherden: photo ph/im/r3.jpg (grey pebble concrete, 4 fl, links red boards 3 m; two 9-fl). Lundbyskolan 2024 (9795): photos ld/m.jpg: SW half glass+brick piers+black, NE half dark wood blind with light slits, cut in 2. Towers Virvelvindsg pale blue-grey, 5 w. brown balconies N. VLH 9871/2 red brick. New file rambergsstaden.js. shoot.mjs: pitch max ~25
10:00 r7 committed on abogardsgatan (smoke ok; need city/sense/heights after merge main; open PR when <2 open). 975 re-merged+tested+pushed. 986 dirty: merge main AFTER 975 lands, use fix.sh + t.sh.
10:05 r7 DONE+tested+pushed; body in pr7.md; open PR when 975 lands (title 'Rambergsstaden and Lundby in concrete, plaster and glass (T43)'). Next: r8 Ringön survey
ringön: report rpt/r.pdf (Dicksson & Knutson Udd 2020/21 inventory); overlays rgNo.jpg with indices; ghosts are #972's except 18920,18944,19036,19038,19041,19744,19747
sister report rpt/l.pdf (Lindholmen/Lundby), use www.dickssonudd.se host
RINGÖN map (report->index): Bessemerg3=20173; Kalkbruksg7=19742; Kolgruveg14=dark part of 19712; Kolgruveg10=19723; Ringög31=20201 blue sheet+silver top; Tackjärnsg1=east end 18995; Manufakturg8=18984 red brick L green doors(+18985 magazine); Järnmalmsg6=18951; Järnmalmsg12=19733 (sawtooth); J10=thin east strip of 18950; Lergodsg4=MISSING house (730,1730), also missing (828,1722); Stålverksg4a=18945 4b=18941; Järnmalmsg5=18948 blue; Gotenius=18956 green etc 18959; Gjutjärnsg: 10=19019 pale boards, 3c yellow brick, 3g red sheet, 3f=19030, 12=19052 yellow brick, 3b=19044. Docks 18914,18961 are floating docks not houses.
10:25: 975+986 dirty again; WAIT for #993 (data format) to land, then merge once in new format (pipeline/blocks/<place>.py)
11:05 #986 CLOSED, folded with r7 into #975 (tested, pushed). r8 Ringön = PR 1019 (no data files). Resolver: res.py + checkout origin/main data + split_blocks twice. Next: round 9 Backaplan
11:20 r9 = claude/t43-backaplan claimed. Sources: bpl/A.jpg (slanted from S, DP2 plan p28), bpl/B.jpg (from NE, programme 2019 p17), bpo.jpg (ortho with indices). Shopping halls 19511,19512,19590,19591,19595,19702 = off-white plaster, dark flat roofs, 19702 sawtooth W part; 19514 = old bolt factory Herkulesgatan 1 (memorial site of 1998 fire: keep sober). 9263 = playground, ghost house. Kvillebäcken blocks are T36.
## Round 9 Backaplan: branch claude/t43-backaplan pushed, tests pass, NO PR yet (two open). When #975 or #1019 merges: merge main (conflicts TASKS.md, credits.html, index.js: keep both), t.sh, push, open PR with $S/pr9.md, auto_merge, subscribe.
## 10:52: #975 auto-merge was switched OFF by the #993 session on purpose (until #993 is on main). LEAVE OFF until then. When #993 lands: re-read CLAUDE.md, in claude/t43-pier-hotel `git merge origin/main` + `python3 -I pipeline/merge_layers.py`, move my cut blocks to pipeline/blocks/<place>.py ("new": 1), t.sh + tests/packed-layers.mjs, push, auto-merge on. New rule then: ONE open PR; next rounds stay on a branch. #1019 has no data, auto-merge on.
## 11:35: #1019 merged. Backaplan PR #1044 open, auto-merge on. #975 waits for #993. Two open: next rounds on a branch.
## 11:50 round 10 = claude/t43-kvillebacken-vast claimed (x -1800..-1200, y 1500..2400, west of the brook). #975 local merge commit on branch claude/t43-pier-hotel NOT pushed (text conflicts solved): when #993 lands merge main again there. Coverage tool: S=$S python3 cov.py
## 12:00 r10: langangen.js committed on claude/t43-kvillebacken-vast (no PR). Before pics r10/g1..4 (views -1200,-1500,110,60,25;-1500,-1400,120,0,25;-1200,-2000,110,70,25;-1500,-1700,110,350,25), after n1 (=g2 view). mk10.py makes the rows. TODO after #993: cut closed blocks 9347,9350,9353,9356,9315,(9318) into sections by roof seams in r10/z*.jpg, dormers; sources v0/v3.jpg. Ghosts 8740,8758,8759,9263 go with #972.
## 12:10 #1044 merged with main (roofs layer #934: b.rc from the photo wins over deck; clear it in settle() where slanted photos say otherwise), pushed
- 12:3x: round 10 fixed + pushed (names langangen*, Hisinge Hus rc cleared), tests pass. Next: PR when slot free
## 12:20 r10 pushed; PR body todo $S/pr10.md, photos r10/photos.md ready; open when a slot is free
r11 = claude/t43-lundbypark (Lundbypark 9781/9783/9811/9829, hotel 9861-3/9868-70/9886 + links 9867/88/89, towers 9543,44,46,47,48,62,65, rink 9810, bath 9804, slabs 1940s). r12 = Fyrklöversgatan (idx in r11/A.jpg).
Sources: divisare 511665 (web/m.jpg, n.jpg): 9829 = sand concrete NW corner (5 rows +ground, round discs, sand balconies) then black, then pale; 9811 = dark brick basket-weave in pale grey concrete frames, black balconies; six floors + attic, dark seamed roof. Museum GSMArkiv 170012:318 hotel = grey pebble concrete, flat, dark thin edge, white frames, 4 fl (1972). Fyrklöversgatan 1959-60 Ekholm & White: pale panels, window bands; now rebuilt. Ortho shows N walls: towers light grey with rust-red middle on 9562 65 46 47 48; all grey 9543 44. 10943 yellow+grey, 8795/8786/8784 rust+grey, 8783 orange. Sven-Agne Larssons vag 7 houses cream, roof half blue-grey half white. Radhus Gamla Björlandav 1962: yellow plaster black sheet low gable, 2 fl.
## 12:35 r11 committed+pushed, tests pass; PR texts pr10.md + pr11.md ready. Next: r12 branch claude/t43-fyrkloversgatan on top of r11
## 13:00: #1044 merged. r10 = PR #1075 (auto-merge on, subscribed). r11 merged with main (b8fb3290), tests running. r12 fyrklover committed on claude/t43-fyrkloversgatan (on top of r11), worktree $S/w12; cuts pipeline/blocks/fyrklover.py NOT RUN: after #993 merge main, `python3 -I pipeline/split_blocks.py`, build, t.sh, packed-layers. Trial with #993 passed heights+city-sense+packed-layers. before r11/g4..6.png, after shots: r12/ (views in g: "-2100,-1960,70,0,25;-1900,-2250,70,250,20;-2000,-1950,60,180,20"; "-2240,-2350,45,140,16"). lines12.py = eaves of the base map per part (excellent for cuts); gr.py = ground.
13:05: r13 = src/buildings/districts/propellern.js on claude/t43-lundbystrand (18da7bd07041a4c11e8a647f8ac6bfbfa2c0bd69ac730d99bc388e286bbccabc), to be cherry-picked onto lundbypark. Yard round Pannverkstaden is hand built in src/landmarks/painted-hall.js, gotaverken.js: leave. #1075 merged main again (cf22f0ee), tests running. before r13s/b4,b5,b6 after a1,a2,a3
13:15: propellern is in lundbypark branch now (ebfe0166); t.sh runs there; pr11.md has text+photos, replace @@CHECK@@. main fails city-sense 'lamp on the kerb 121 (81)': T22's. #1075 pushed 317aa0bc.
13:25: lundbypark pushed, tested (only lamps red as main). Open its PR with pr11.md when a slot is free. pr12.md drafted, before r12/bb1. Slots: 1075, 975.

## 14:1x UTC
- #1075: CI red on main's lamps (fix = #1097, open) + wet-streets flake (T22). Commented once. Local merge c892d5a1 on claude/t43-kvillebacken-vast solves index.js conflict, NOT pushed. When #1097 on main: merge main again, build + heights + city-sense, push.
- lundbypark merged with main in worktree $S/lp (c6ae98b5, not pushed, node_modules symlink untracked). Main checkout is on claude/t43-kvillebacken-vast.
- #993 still open. #975 waits for it.
- 14:0x: both pushed (stop hook asked). #1075 CI will be red until #1097 is on main; then merge main + push again.

## 16:xx
- #975 = now ALL of r5,6,7,11,12,13 in branch claude/t43-lundbypark (worktree lp); push it as claude/t43-pier-hotel. Doubles removed. Later: langangenPale (-1627,1720) builds a flat roof: drop roof (flat.mjs + hooks.mjs find these). Run rows2.mjs before EVERY round: never redo houses.
- 15:35 #975 pushed (all rounds), auto-merge ON, body b975f.md. Then only #1075 left; whichever merges second conflicts in credits.html (keep both lines). After both: NEW work = list in task 4 (Ringön cuts etc.) + langangenPale roof. No PR until both in.
- 16:12 #975 pushed again (merge after #1075 + langangenYard + wieselgren doubles), auto-merge on. Next: Ringon round on a branch without PR.
## 17:xx  r14 RINGÖN = claude/t43-ringon-roofs (pushed, NO PR; on top of pier-hotel). Text pr14.md (add photos: r14/a/{2,3}.png after, r14/b/{2,3}.png before; add Checked). Open its PR when #975 is merged: first merge main, split_blocks, t.sh.
- Tools: r14/faces.py (all roof parts of the base map with height above ground, any area: change X and tiles; ring.pkl covers x -1000..2500, dtmE.tif), r14/cut.py (compare with map: too low/missing/ghost), r14/gen.py (writes pipeline/blocks file). Reuse for BACKAPLAN next (saw-tooth halls, barrel vaults), then Lundby.
- "Two teams" on main: I am Team A, area unchanged; faults in Team B's part go in the PR under "For Team B".
- #975: merged with main 17:0x (5ce2e7de), waiting for CI.
- 16:5x #975 merged with main again (credits line taken from main), pushed.
## 17:xx r15 BACKAPLAN roofs = claude/t43-backaplan-roofs (claimed, on top of ringon-roofs 7913828a, tested). r14 merged + tested at 7913828a. #975 = 0041eb73 tested, mergeable.

## 24 Dec 17:40 UTC
- #975 head f6cb5ea5, auto-merge on, CI running (Load time green).
- claude/t43-backaplan-roofs (main checkout) = Ringön + Backaplan on top of pier-hotel, all four tests + packed-layers ok, reviewed twice (2nd: nothing). Contains t43-ringon-roofs.
- When #975 is in: merge main (meta count = houses after split_blocks), check look names unique, t.sh, packed-layers, PR body = pr15.md (photos in photos15.md already in it), auto-merge, subscribe.
- Next round after that: Lundby from rpt/l.pdf; claim branch first.

## 18:50 UTC
- New rule 3: run `node tests/run-all.mjs` on the commit, paste its "Tests: all ... passed on <commit>" line in the PR body, THEN push/open.
- lp: 9e816321 = #975 merged with main (not pushed yet), full run logs in t-all-lp.log. When it passes: put the line into #975's body, push, auto-merge.
- backaplan branch has 9e816321 merged; T40's #1187 entries on my spots taken out of missing_houses.json. Quick tests still to run.
- credits now credits/t43.html; found flaws for others docs/found/t##.md

## 21:20 UTC: landing #975
- $S/land.sh <dir> <branch> <pr> <body>: full run, then push + body + auto-merge if all passed and no conflict. b975.new = body with @@TESTS@@.
- After any `git merge`: look at git status for UU BEFORE committing.
- Keep meta.json main's. Index lines beside lindholmen. New: camera-in-car draws (T25, docs/found/t25.md).
- After 975 is in: backaplan branch: merge main, meta main's, land.sh with pr15.md (make @@CHECKED@@ -> text + @@TESTS@@), then POST pulls.
- 24 Dec late: lp merged with main (8549a3f2), land.sh run for #975 started
- TODO in backaplan-roofs after merging main: suburbs.js LOOKS doc: `fresh`: windows of after 2000, and no chimneys.
- lp: took main's landing (#1253); land.sh rerun for #975 at 6228ad2b
- lp at 6c1137dd (main 6e00c682); run with --jobs=2 (memory ran out with 3); usage 93%: above 90 start only half-hour work
- 22:04 #975 PUSHED at 6c1137dd, 65 passed, automerge on, check-in 22:55. Next: merge it into backaplan-roofs
- #975 MERGED. backaplan-roofs next: shopPavilion->backPavilion, merge main, full run, new PR
- backaplan-roofs full run at 2f0c2ced; then create PR from $S/body.out
- PR #1276 opened for Ringön+Backaplan, automerge
- #1276 MERGED 22:45. Next: Lundby small houses/care homes with rpt/l.pdf; first check main's CI, usage gate
- 25 Dec: hotel written (src/features/landmarks/lindholmen-hotel.js) on t43-lundby-houses, before pics r20/v1,v2.png (views -1421,-14,3,295,2;-1575,-25,3,50,-12), docs done; next: review, full run, PR
- hotel: full run on fd51ee4e via run-all (t-all.log); body pr16.md (@@REVIEW2@@, @@TESTS@@); then PR
- next round (worktree lp, claude/t43-gotaverken-offices, from main): hand-built Gothia, Tornen, Citadellet from pdf/c.pdf pages 77-81, 94-104
25 Dec 00:56: hotel full run (task beumdewmh) goes on; city-sense lost to memory, is repeated alone by the runner. lp: gotaverken-offices.js cleaned, rows/looks removed, builds; NEXT: look at it (after the run), docs gotaverken-halls.md rows 12-14.
25 Dec: roof-colours failed on old main, repaired by #1297; merged main (518cc81b), second full run started
PR #1305 hotel opened 01:36, auto-merge on; next: look at lp offices
offices: looked at, committed in lp; now review, then full run after #1305 merged. before/after r23/v{1,2,3} n{1,2,3}
#1305 MERGED. Next after offices (row 32): row 22 glass house at dock (-1533,89)
ROW 22 FINDING: photo r24/k1.jpg (Lindholmen_Klara-Hammerth_2504-5_43): the stepped glass blocks are NAVET (15230, [-1587,-21 'navet']), its 4 pointed bays to the dock, NOT 15235 (-1533,89). Sculpture stands near x -1529, z 2 (aerial). Branch claude/t43-dock-glass claimed (= main). aerial r24/o2l.jpg
NAVET facts (base map RH2000, ground ~2): bays all level 26.0-26.2 => steps in photo are perspective, row 22 wrong; base-map lines in r24/nav.pkl + picture r24/nav.png; courtyard, sawtooth glass street (30.0 ridge, 26.4), north low part 9.7, low parts 7-8 on SE side, plaza eave 25.6 with canopy 10.7. Two bays of 15235: 27.0 and 22.5.
WAITING: reviewer on lp (offices). After it: fix findings + Gothia duller ochre, thinner window surrounds (row 32), strike row 32 from worst-first.md (+ by-session list), re-shoot, full run, PR. Then Navet by hand on t43-dock-glass (no photo of its plaza side found yet).
offices reviewed twice, full run started on bff87d4a (lp, pr17.md); then open PR
Navet: worktree mw, branch t43-dock-glass ON TOP of offices (bff87d4a); shared boards.js moved out of gotaverken-offices.js; local frame origin -1532.8,55.8 heading 113.5 (r24/loc.py)
Navet written+committed in mw; docs row 22 done; NEXT: look at it, dockGlass 2nd bay 22.5, review
offices PR #1317 opened, automerge
Navet looked at (/tmp/claude-0/s/287195070217/scratchpad/r24/m*.png), dockTerrace split done, committed; NOW reviewer; before pics from base with same views; then PR after #1317 merged (merge main: take mine in gotaverken-offices.js)
pr18.md = Navet body, fill @@PHOTOS/LOAD/REVIEW/TESTS
#1317 MERGED 02:20. Next: reviewer's result on Navet -> fix -> merge main -> full run -> PR
NEXT ROUND FOUND: Radio-och TV-huset (-1100,617) h87 and Semcon (-1070,678) h186 are drawn as OLD plaster houses: both modern dark; photos r25/p1c.jpg (aerial), aerial r25/tv.jpg
Navet reviewed; full run started on mw (pr18.md); then PR. Next: TV house+Semcon branch claude/t43-radio-tv in lp on top of mw
TV house+office: src/features/landmarks/lundbyhamnen.js written in lp (branch claude/t43-radio-tv on top of dock-glass); photos r25/svt_s.jpg, sem.jpg, p1c.jpg; look when run ends. before pics from base
Navet: conflict in worst-first only; merged main, short run started
Navet PR #1334 opened
Navet PR #1334 open. lp: colours done, reviewer started; before/after r25/v,n 1-3
pr19.md = Lundbyhamnen body
#1334 MERGED, check-in deleted. Survey next: big c:null houses that get old plaster
R26 candidates: new housing (-900,1270) grey-roofed towers in game old ochre/brick; block (-1160,1040) modern grey roofs drawn old white stone; tall green box in yard ~(-1120,960..1100). aerials r26/a1,a2.jpg; Kvillepiren is others', done
R26: (-1175,1040) = Qvillestaden, Herkulesgatan 19 (Bornstein Lyckefors 2018); (-900,1270) = Porslinsfabriken / Brf Stengodset, Gröna Annas gata, 2009-12
Qvillestaden photos r26/w/a1..17.jpg,m2.jpg (street: near-black corrugated zinc in 3 dark tones: grey-brown, black, wine; brick ground floor; 5 floors above, rounded balconies, dormers; yard in pine). lp review in: 7 points being fixed
lp merged main; full run -> PR with pr19.md
Qvillestaden branch claude/t43-qvillestaden in mw
QVILLESTADEN measures (t = metres along facade; storey 2.9, brick ground 3.0, eaves 16.4): 
SE S(-1168.8,1003.3)->E(-1140.3,1041.9) 48m: light grey-brown to 24, then black; balconies 3.2,11.2,16.2,21.6|26.6,31.4,36.2,44.9; windows 7.7,40.2; street dormers 11.4,17.7,30.1,36.4; yard boxes 9.7,17.2,31.8,38.5
NE E->(-1162.4,1061.5) 29.5m: black to 10.7 then red-brown; W3.3 B7.9|W12.7 B16.8 W21.5 B25.7; dormers 6.3,14.4,22.5; yard 12.7,21,27; garage door 21.5 w3.3
SW S->(-1216.9,1048.6) 66m: grey gable 0-9.6 (F2.4 W7.2), red-brown to 39.4, black; F(french, no balcony)13.6,21.1,27.8,34.5|41.3,48.6,56,63.3 W17.3,24.5,31.1,37.9|44.6,52.3,59.6; dormers 16.6,21.4,29.9,35,43.7,48.6; yard boxes w8: 18.7,32.9,47; gate 41.3 w3. Yard: pine galleries, 2 stair towers (h180,h215). Photos r26/w/s4,s15,ax,sw.jpg
qvillestaden.js written in mw (first draft), next: model check + look (after full run ends)
Porslinsfabriken: Semren & Mansson 2009-12, 17/10/6/4 floors, r26/p
Porslinsfabriken photo r26/p/pb.jpg (bjurfors, Gröna Annas g 9): white plaster, window groups with ORANGE panels/frames, near-black balconies (part glazed), low 4-floor house same, 10-floor house; game: old ochre/brick. NEXT ROUND after Qvillestaden.
lp run: cyclists FAILED (0.47/0.65% max .2) -> compare with main
Qvillestaden merged INTO lp (claude/t43-radio-tv): one PR; look+review it, then full run
Qvillestaden looked at, in review by same agent; then full run lp w pr19.md (review para to extend)
Qville review fixed, recheck by agent, then merge main+land.sh
recheck clean; full run no2 started on lp
Next: Porslinsfabriken branch claude/t43-porslinsfabriken in mw (on top of radio-tv)
porslinsfabriken.js looks written in mw (uncommitted->commit), photos r26/k (b07,b09,a01 southern; b04 tower). dressing.js got `between`. NEXT: when run over: shots before (base) / after, tune. Sources: nyvymaklare listing photos, hemnet Brf Fältspaten Kvillegatan 1-13 (Peab, 2011, 4 houses 6-7 floors), Drejaren 27-37 (2013)
lp merged main (9b0bf1f8), short run going, then create PR
PR 1356 open (radio-tv), auto-merge
NEXT round: Göteborgs moské (-1364,817) claimed claude/t43-goteborgs-moske; hand-built landmark; review of porslin running (agent)
Moské facts: min. 26 m at (-1339.2,834.2) side 3.1; hall square local, eaves 9 m, drum oct 19.7 across +1.7, dome r7.5; N house walls x -1363.6/-1335.6 y 841..865 h7.3 grey slabs, glass roof strips; photo r26/q/n2.jpg, aerials mz.jpg mm.jpg q/g.jpg; GP review 2011 (two boxes, cut glazed corners, wooden slats, gilt crescent)
Moské built (goteborgs-moske.js on porslinsfabriken branch), in review; then PR pr20.md after 1356 merged. pics before r26/mv, after r26/mn mq
05:4x lp merged main (t49.md conflict), short run -> land.sh PR 1356
pr20.md written (@@REVIEW@@ to fill)
mosque review fixed+pushed (recheck by same agent af9c6cb75f2a7e541 pending); lp merged main again (t49 = main's), land run 3
1356 pushed 253c0d68 05:24; mw ready: after 1356 merge -> merge main, land.sh mw claude/t43-porslinsfabriken '' pr20.md, create PR
1356 MERGED. mw merged main, full run -> then create PR porslin+moske from body.out
lp = claude/t43-lundby-schools (next round): schools/nurseries/arena/care home W Lundby with default LAMELLA; list r27/nl.txt
05:40 NEXT ROUND = Rambergsvallen (stadium, -2140,1304) + Lundbybadet (-2291,1333): photos r27/w/p9.jpg (inside), p10.jpg (from air), aerial r27/n1,n2.jpg. stadium: concrete, grey roofs, 4 lamp masts. After: Fjärdingsgatan nursery, care home, schools (r27/n*.jpg)
05:40 stadium+baths WRITTEN in lp: src/features/landmarks/{rambergsvallen,lundbybadet}.js; heights from base map; view with st.sh <prefix> '<views>' '<name>' after the run ends
05:42 lp committed+pushed DRAFT (never seen in game yet): landmarks/rambergsvallen.js, lundbybadet.js, districts/lundby-schools.js. After run of mw: PR of mw first; then before-pics from $S/base?/main, st.sh for after; pool lane lines/terrace check; photos.md rows (after merge of mw); review; run; PR.
05:52 mw: people-feet flaky (crowd full), noted t22.md, 2nd full run started
06:20 per T43 coordinator msg: Brunnsbo + Slätta Damm (outlines districts.js) = Team B: start NOTHING there
- 25 Dec: merged main into claude/t43-porslinsfabriken (eb5aae36, t22.md conflict solved), short run started; on pass: open PR with body.out, auto-merge, subscribe, check-in 50 min
- eb5aae36 passed but dressing.js conflicted; merged main again 55579ec3, run restarted 06:36
- 55579ec3 passed, t22.md conflicted again; took main's file, note is in pr20.md; new run on 8108e506 06:47
- PR 1399 opened 06:55
- #1399 MERGED. lp merged main. Now: solar cells on sockenHome/clinic, then photos.md rows, reviewer, run, PR (pr21.md)
- lp: review running (rev21); after: fix, pr-photos (before r28/pb1-3, after a1,a4(rink),v1), pr21.md, run, PR
- review 1 fixed & pushed; review 2 of the fixes running; then photos into pr21.md (ph3.txt), merge main, run
- review 2 fixed; merged main; full run of lp started 07:35, body pr21.md -> then PR 'Rambergsvallen, Lundbybadet, Rambergsrinken and twelve schools...'
- coordinator pointer (issue #1422): roof (-1300,-2480) Tuve half white half blue: next round, check
  -> verified in 2025 aerial (r28/tv.png): hall idx (-1276,2483) h41 gabled, ridge E-W ~18deg, N half blue, S half white, brown lean-to at E end; workshop (-1251,2449) light green-grey sheet + brown W part; long shed (-1241,2420) dark blue-grey. NEXT ROUND on new branch t43-tuve-yard; check outline owner in districts.js
- PR 1438 opened (stadium etc.) 08:04
- #1438 MERGED. Tuve round on claude/t43-tuve-yard in mw (r29/)
- Tuve plan: pipeline/tuve_edge.py adds 4 halls+2 shelters to buildings.json beyond edge; landmarks/tuve-market.js (market frame heading -2.22, red hall -3.24); looks tuve.js; pitch real: centre (-940.9,2576.4) half 50.5x30 angle 85.9 turf. No photo of walls found: guess
- Tuve facts: orto_2023 shows market walls ORANGE (south), portal, white roof letters BYGGMARKNAD+TRÄDGÅRDSMARKNAD; red hall cream walls + round turret SW. Survey level - 2.0 = game height.
- Tuve committed+pushed; next: review agent, pr text pr22.md, land.sh

25 Dec: Tuve round: review 2 done, full run started by land.sh -> then open PR with body.out
PR #1469 MERGED. Now: branch claude/t43-lundby-fire-station in lp (fire station landmark + looks + yard), no PR yet
fire station committed; pr23.md ready; next: re-review, then land.sh lp
full run for fire station started (land.sh lp)
fire station: full run 82/83, hip-roofs fails on MAIN too (T74's 8159870d), T22 repairs. Branch pushed WITHOUT PR; wait for main, then merge+rerun land.sh lp ... pr23.md. Next round on same branch.
R31 (25 Dec 10:05): Karlastaden + hall (-1488,404) on branch lundby-fire-station
10:32 Karlastaden committed+pushed, review running, main's hip-roofs green again -> then merge main, land.sh, PR (pr23.md updated)
10:37 hotel repaired bae0dc37, re-review running; then merge main + land.sh
10:40 main merged, full run of lp started (land.sh, pr23.md); then open PR from body.out
11:0x round 31 = claude/t43-platverkstaden, worktree w31 (from lp HEAD): Plåtverkstaden of Götaverken (houses 6: [-1131,169],[-1043,202],[-1078,203],[-1079,176],[-1016,227],[-1004,235]) by hand. Sources pdf31/c.pdf (Chalmers thesis Y. Chen, p22,23,31,39,40 elevations+photos; NOT images 20,21,23 = Google), b.pdf p28
10:46 plate-works.js written (16.5k tris), letter C to add, NOT YET LOOKED AT (waiting for the test run of lp); then docs gotaverken-halls.md + photos.md, before pics from base
11:03 PR #1515 opened (station+hotel), auto-merge on. next: look at w31 plate-works
11:12 plate-works not shown in the full game: src/landmarks/gotaverken.js (T08, YARD_HOUSES in landmarks-river) takes the place first; remove its machineHall etc. there. Old state pics r31/a1..a3 = BEFORE
11:3x plate-works looked at, committed; review running; pics before r31/before1.png (view -960,-120,14,285,3) after to be shot same cam
pr24.md written (@@REVIEW@@, @@TESTS@@ open)
#1515 MERGED. Next: review of w31 -> fix -> merge origin/main -> land.sh w31 claude/t43-platverkstaden '' pr24.md
w31: plate works final commit d31891cc, full run started; then open PR from body.out
lp = claude/t43-hjalmar-brantingsgatan (claimed): 6 houses S of Hjalmar Brantingsgatan: -1242,1429 courtyard hipped; -1169,1438 parking deck; -1127,1446 red tile; -1073,1450 U; -1023,1384 dark cluster; -964,1442 shop complex; aerial r32/s.jpg
r32 sources: pdf32/p17-004.jpg (city drone photo, PM Hjalmar Brantingstraket 251127 p17) shows S sides of police house/deck/red range/U house; p28 = Wieselgrensplatsen. -964,1442 = former Goteborgs Bult- & Nagelfabrik, Herkulesgatan 1; -1023,1384 = Herkulesgatan 3 (old brick, pub)
LATER ROUNDS refs: pdf32/q4-000.jpg = Volvo works Gropegardsgatan (red brick, grey roofs) from the air N; p28-000.jpg = Wieselgrensplatsen; q8 = Lundby from N (bus depot etc)
lp: cuts+looks (hjalmar-brantingsgatan.js) committed DRAFT, not looked at; after the run of w31: npm run build in lp, shoot before (base/main) + after; photos.md row vagmastareplatsen
11:57 PR #1539 opened (plate works), auto-merge on. NEXT: lp pictures
12:06 #1539 MERGED, unsubscribed. lp: tall windows ok; now docs row, review, merge main, land.sh (pr25.md)
12:2x lp review running (code-reviewer), pairs r32: b1/c1(reshoot after white->#bfc2be) b2/d1 b3/d2. NEXT ROUND 34 = M2 fronts + Harderiet, source pdf33/a.pdf p88-93,107-109 (city's kulturmiljoutredning Lundbyvassen), worktree w31 to reuse
12:12 lp repaired+merged main (ac9ce116), pr25.md ready, re-review running -> then land.sh lp claude/t43-hjalmar-brantingsgatan '' pr25.md. w31 = claude/t43-m2-engine-works (claimed), M2 local frame origin [-1390.65,-323.9] heading 46.89 (x NE, z SE), halves ±61.1/±37, nave z -12..14.5; heights from D88.jpg
12:2x lp full run started (land.sh -> body.out), then open PR. w31 engine-works.js written, first look good, tweaks: brick browner, stair glass, window x48; Härderiet todo; docs gotaverken-halls + row 44
12:3x w31: + Härderiet + Transformatorstationen written, NOT LOOKED AT. When lp run done: open PR from body.out (ready, automerge, subscribe, check-in 50 min), then build+shoot w31 (views -1300,-300 / M2 four sides / -1275,-262 Härderiet / -1235,-165 & -1190,-160 transformer), before-pics from base. Later: Pannverkstaden vs pdf33 p61-66
12:38 PR #1564 opened, automerge. next: look at w31
PR #1564 subscribed, check-in trig_011FeX3AUr4GNscL8obTNPp7
12:55 w31 looked at & committed, photos34.txt stored, review running -> repairs, merge main, pr26.md, land.sh w31 claude/t43-m2-engine-works '' (open only after #1564 merged)
#1564 MERGED, check-in deleted
13:0x surveying Pannverkstaden (pdf33 p61-74) while review of w31 runs
13:2x w31 review repaired; then merge main, build, land.sh pr26.md, then PR. Pannverkstaden next: photos r35/a,b.png; NOTE Google Earth pic on p62 not to be used
13:3x full run of w31 started (7869826e)
Pannverkstaden: writing src/features/landmarks/boiler-works.js in lp (branch claude/t43-boiler-works, claimed), removes src/landmarks/painted-hall.js + entry in landmarks-river; test tests/sauna-painted-hall.mjs to move. HOXXOH Garden.Painting 2800 m2 = N hall long side + NE end (own pattern only)
Boiler works facts: frame ORIGIN [-1117,-243] TURN 30.34; N hall x -48.1..134.6 z -47.05..-13.3 eaves 13.3; S halls x -44..134.4 z -13.2..26.7 h 8.4 (west part only to z 7); foundry x -91.2..-44 z -9.6..9.76 h 7.3; 1906 z -47.4..-9.6 eaves 8.8, gable profile; vestibule x -9.5..-0.3 z 7..21.9 h 5.7. Colour order on N side: from west Y O W V B T Y(13) O W V B T Y(20) T B V W O Y(36). 36 fields, end 7 fields. photos r35/im, r35/web (goteborg.com)
boiler-works.js draft committed+pushed in lp; test ported; NOT LOOKED AT. After w31's run: npm run build in lp, shoot
docs for boiler works done. Captain Kris mural 2026 on another hall W along quay: unplaced (T08?)
Coordinator hint (#1422): 2 long houses just outside Slätta Damm (-1970,-2718),(-1945,-2760): brown-pink tiles in two steps; take in next PR (branch t43-boiler-works), check outlines first
Issue #1422 rows for T43 (all z=-north): Tuve (-1300,-2480) roof half white half blue; (-1276,-2483) white arched hall; Gamla Björlandavägen wooden houses 1948 (-2474,-2322)..(-2599,-2389) red dormers both slopes; long houses (-1970,-2718),(-1945,-2760) two steps, brown-pink tiles.
Done already on main: Björlandavägen dormers (bjurWood). Open: Tuve hall (-1276,-2483) half white S/half blue N gabled + reddish lean-to E; two long houses (strip slattadamm in beyond_edge.py ends at y 2712)
Tuve hall also already done (tuve.js). Only long houses left: new strip 'scholander' in beyond_edge.py
USER asked (25 Dec 13:03) for a dedicated session: 'About this building' history card = T120, session_013FrhV8WNkhj5PEk15ht7RN created 13:04, start REFUSED (session limit); prompt kept. Retry with one message (send_later 30 min set). Don't create another. raw35 fetch in background -> raw35.log; then split_blocks (2 houses cut at the step), roofs, looks in slatta-damm-north.js
Long houses committed 45d3f201 in lp (strip scholandersgatan, looks northLane*), NOT looked at in game yet (views near -1960,-2700 & above); goes in same PR as boiler works
PR #1588 opened (M2), automerge set
13:40 boiler works looked at in game, good; before pics r35/b1..3, after q1,n2->retake; next: review, pr27.md, merge main, land.sh
T120 start asked by message 13:33 (delivered, was still PENDING 13:36). Next retry ~1 h later; after the third refusal tell the user.
pr27.md written (@@REVIEW@@ open, after re-check), then merge main + land.sh lp claude/t43-boiler-works
PR #1588 MERGED
- 13:58: re-check done, main merged, land.sh running on lp; T120 try 3 at 14:37 (trig_011SqHvVMkdyvGJMjaL57ELe)
- 14:00: npm ci in lp done (main has new lock); full run restarted (task bdfpl2kbx). NEXT ROUND (survey begun, r36/): Lindholmsallen by Karlatornet: slate-grey L blocks (-1757,160)+(-1755,190), Zenseact (-1575,154; bowed roof, solar, terraces), Capella (-1600,301), shed (-1630,329), petrol/food shop (-1488,404: grey roof, long hip to NE), (-1542,185). Photos: r36/p2/i-000.png = air photo from north over all of Lindholmen (city design programme Regnbagsgatan p4): shoot same camera in game and compare; r36/b = ortho. No street photos found yet.
- 14:18: full run passed on f2bbe2bb (14:16); conflict solved, short run going
- 14:33: short run failed: city-sense 'thing inside another' 3 play&play (-2515,-2548; -2691,-2666; -1692,-2585), fails on main 5bc8a50e too (T73 #1604/T48) -> T22 repairs; then merge main once, full/short run again, open PR
- 14:40 T120 RUNS (trigger deleted, done). Next round: Geely complex + Lindholmsallen from r36/p2/c-001.png
- 14:55 next round = UNI3 hand-built (src/features/landmarks/uni3.js), branch claude/t43-uni3 from boiler-works head; refs r36/ph (uni3bygeely.com), r36/uni.txt survey, r36/u1,u2 ortho 1400px (-1320,420,-1160,560 / -1250,310,-1040,470)
- 15:20 uni3.js written in worktree $S/u3 (branch claude/t43-uni3, on top of boiler works), looks being checked
- 14:55 T22 repairs city-sense on branch t22-playground-once; when on main: merge main into u3 (contains boiler works too), ONE PR for both rounds from claude/t43-uni3 or boiler branch; uni3 looked at, doing docs+review
- 15:05 uni3 committed locally, reviewer running (agent), then push; pictures r36/h2 vs a_2, h3 vs a_3, h1 vs a_1
- pr27.md now covers boiler works + uni3; @@REVIEW3@@ open; title: 'The boiler works of Götaverken, Uni3 in its five colours, and two long houses (T43)'; land from u3, branch claude/t43-uni3
- 15:00 uni3 review repaired, pushed claude/t43-uni3 (no PR; contains boiler works). Waits only for T22's city-sense repair on main (check 15:16)
- 15:17 main still red; next check 16:12. Next round: Backaplan (r37/)
- 15:20 Backaplan is right already. Next round = worst-first rows 49-54 wooden Lindholmen (docs/reference/lindholmen-dock-slipway.md, lindholmen-wooden-streets.md); before shots r37/w*, y*
- 15:26 claimed claude/t43-lindholmen-river-side (checked out in u3! head = t43-uni3 1ae3a502; for landing uni3: git checkout claude/t43-uni3 first). Rows 49,50 shed,51 sheds, then 52-54. before pics r37/w*,y*
- 16:20 river side built (quay-houses, slipway-houses, dock-sheds) pushed; next rows 52-54 (wooden streets) on same branch

## 25 Dec 16:05 (after compaction)
- T22's repair (#1619) is on main. land.sh for t43-uni3 runs in $S/u3 (bg task be5x8j604). River side now lives in worktree $S/w12 (branch claude/t43-lindholmen-river-side, pushed): casements, porches, slottsberget, sheds, lindholmen-fences.js (fences, porch, Aftonstjärnan), docs. NOT yet photographed: wait until tests end.
- PR text draft $S/pr28.md. Checker for w12: $S/w12rev (LM=..., G=ground height).
16:16: river-side review's ten findings repaired and pushed; next: pictures after Uni3's run, 2nd review, PR
16:23: 2nd review of river side done (1 true finding: door hidden by base; + floating step, yard gap): all repaired, pushed. For pr28 @@REVIEW@@: round 1 ten faults (colliders of porches/stairs/yards, buried windows, sheds on slope, fence in a house...), round 2 one (door behind the wall's base) + 2 small, all repaired. LEFT: pictures once be5x8j604 ends, photos, merge main, full tests, PR after Uni3's is merged.
16:4x: Uni3 PR #1631 opened, auto-merge on
16:42: #1631 MERGED. river side merged with main in w12, pr28.md ready; waits for 3rd review, then land.sh w12 claude/t43-lindholmen-river-side '' pr28.md
16:50: full run of w12 started (land.sh); then open PR 'Old Lindholmen: ...'
16:41: w12 got its own node_modules (npm ci: typescript changed on main); full run restarted
17:05: river side PR #1656 opened, auto-merge on. NEXT: rows 45-47, ochre house (-1973,353), houses west of dock, Plejadgatan
17:5x: #1656 MERGED. Round 'navet-frihamnen-sheds' in u3 built+pushed: park houses, car park, tunnel door+net, lindholmen-odd (brick homes W of dock, Plejadgatan, ochre house), docs. Before pics: r40 n1 n2 n3 q1 q3 w1; NEXT: review agent, pr29.md, photos, merge main, land.sh u3
pr29.md written with photos; needs @@REVIEW@@ filled after reviewer
review 1 done, 8 faults fixed+pushed; review 2 running (agent a436567ed00a62252)
Hugo Hammars kaj already done by T08. Next: Gothia OCHRE '#b98d5e' too orange (gotaverken-offices.js:13)
review 2 clean; merged main 941b137a8; land.sh u3 running (log land29.log); then open PR with body.out
PR 1692 open 18:16, auto-merge
NB r30/nl.txt is x east, y NORTH (z=-y)
#1692 MERGED 18:2x. New round: branch claude/t43-wieselgren-decks in u3: open decks (-1743,1568 N) h2.8 and (-2470,651 N) two parts; look in parking-west.js
hc/: node c.mjs; PYTHONPATH=py python3 rel.py '[]' x = list of houses with wrong height (real ground dtm.tif). Todo from it: (-1030,855) 10.4, (-1100,617) 15.2 Kanalhuset?, (-1141,354), (-1157,46) 17, (-1440,126) dockRed 22, (-1976,336) propCold, (-2298,-105)/(-2312,-79) eastRed 16, (-2299,207) fanWhite 18, (-896,1346) 6.7, (-2303,2188) 6.6, (-1979,-118) woodSchool 10.5, (-1868,-334) 5.7, (-458,985) 15, (-576,2379), (-1775,-325) 18.7, (-1736,-247) 23.7
- 25 Dec: round t43-wieselgren-decks: Kanalhuset, dome, plate works were ALREADY hand-built (use hc/rel2.py, filters landmarks). Built: decks (hill, Wieselgren, Lindholmen), tower, Äran, dock red, quay shed, Ringön hall, heights. Committed; next: review agent, PR text pr30.md, land.sh.
- 25 Dec: wieselgren-decks reviewed twice, tests running via land.sh (pr30.md), then open PR
- PR #1735 open, auto-merge on
- Round 'claude/t43-towers-and-steps' (u3): NOT Volvo BC/PLB (T23 claimed t23-lundby-ball-works 17:50; facts -> docs/found/t23.md), porslinTower too low -> docs/found/t36.md. Mine: (-2018,681N) stepped flats 13.5 m, (-2313,515N) long grey ridge roof w solar, Lighthouse (-1141,354N) L with terraces h52?, Zenseact, (-2372,458). shoot.mjs yaw: 0=south? (-60 looked SW), 180=north
- #1735 MERGED ~19:40. shoot.mjs: yaw compass (0=N,180=S), pitch POSITIVE=down
- refs: r43/h/p02,p17 (Gamla Rambergsv 28: black stepped house 2020), r43/q/tt.png (Tillgängligheten 1-3), survey numbers in transcript; add golden bridge Uni3 (-1111.9,350.5)->(-1092,361.5) y north, 47.5 down to 37.5
R31: branch t43-towers-and-steps, committed; review running; body pr31.md; pics r43/bf*, r44/af*. boltFlat checked = right. nordkulan claim branch cannot be deleted from here (empty).
R31: reviewed, merged main, land.sh running -> t-all.log, body.out; then open PR
R31: full run 1 failed cyclists (chance; main 1/6). Second run started; then open PR
R31: PR #1788 open, auto-merge on, all 107 passed on f67772cdf
R32: #1788 merged. Branch claude/t43-kvilleskolan (u3): school + 49 houses + yard lawns done, in review; cut.py/gen.py/rows.js/tail.js in r45. before B*.png after A*.png
R32b: heights/wings/factory/school fixed (2a48ccb60), second review running, then pr-photos, merge main, land.sh
R32b: second review fixed, main merged (499453aab), land.sh running; then open PR title 'Brämaregården: Kvilleskolan built by hand, the blocks round Kvilletorget house by house', automerge, subscribe, send_later 50
R32c: full run on 499453aab failed only city-sense (main's faults, repaired by #1759); main merged again, land.sh second run
R32d: all 109 passed on 62cc6e0cf; landuse conflict merged, short run via land.sh
PR #1826 open, automerge
#1826 merged. Now claude/t43-plejadgatan-block in mw (house cut in 4, casements, dormers)
Plejadgatan committed 41f23fdd9, review running; next: PR (body $S/body), maybe Slottsberget stone wall
Plejadgatan: body ready, tests started 26 Dec
tests on c9f13943d running (land.sh). Next round claimed: u3 branch claude/t43-bramaregarden-lots (houses by lot colour in Brämaregården)
npm ci needed in worktrees after main's package change (mw done; u3 still a symlink). Test run bpide5dhv on c9f13943d started 00:03 UTC 26 Dec; when passed: open PR title "Plejadgatan: the wooden house above the stair, three storeys up the hill (T43)", body $S/body.out, automerge, subscribe, check-in 50 min.
Next round in u3 (claude/t43-bramaregarden-lots): air photo $S/r46/w.png = x -1340..-1200, y north 950..1090, 10 px/m; block 13024? no: V-shaped block x -1300..-1240 (13043,45,46,47,48,50) roofs by lot: red sheet W, wine-red sheet S corner, brown/orange tiles E; diamond block 13052 to be cut by lot
PR #1848 open, automerge (00:29 UTC)
PR #1848 subscribed, check-in trig_016cXFXsH7kKTsqBAU7gRpup 01:19. Round lots: seams read off r46/{d1,d2,d3,a,v}o.png; building cut2.py/gen2.py in r46
- #1848 MERGED 26 dec; now rows via r46/gen2.py + r46/rows.js in u3
- u3 committed first version of lots; next: review agent, merge main, land.sh, PR (before pics r46/g1-3, after: h cams, k1-3)
- body in S/body.md, waiting for review agent (fill @@REVIEW@@)
- review 1 repaired (ends option), review 2 running on last commit
- review 2 clean; land.sh running in u3, then open PR with body.out
- land.sh: closed-streets red ON MAIN (parking decks, repair = T22 branch t22-deck-cars). Wait until on main, then merge main + land.sh. Meanwhile round 2 on same branch: remaining lundbyCourt houses in bramaregarden.js
- round 2: cut3.py/gen3.py done, 26 houses in edges.py + rows; next pictures, docs, review
- body.md rewritten for both rounds, @@R3@@ open; review 3 running
- review 3 clean, body.md ready; only wait for main's repair
- 26 dec 02:09: main merged with repair, land.sh running in u3 -> open PR with body.out
- NEXT ROUND (issue 1422, 01:47): tuve_edge.py: long slabs (-4400,-3120),(-4390,-3060),(-4310,-3080): solar cells cover the whole W slope; photo: a few small fields on slate-grey roofs. Slabs (-4190,-2330)..(-4230,-2130): roofs nearly white, real sand-yellow. Verify in ortho first.
- conflict extrude.js import solved, land.sh short run
PR #1914 open (Brämaregården). Now: claude/t43-tuve-slab-roofs in mw
#1914 MERGED. Slab roofs committed on claude/t43-tuve-slab-roofs (mw); next Slottsberget wall in the same PR
Slottsberget wall+shed committed; next: review, pairs (before tb1,tb2,sb1), tests, PR
tests running on claude/t43-tuve-slab-roofs, body2.md
PR #1952 open (slabs+wall)
- 06:1x claimed claude/t43-ringon-quay-park in u3: rows 118,117,119,120,104 (ringon-park.md, backaplan.md)
- r60: ground=shader terrain.js paving() Ringön no slabs; new landmark ringon-quay-park.js (deck u=(.849,-.528) along water edge (492,-1540.9)-(534.5,-1567.3), siding, seats, boulders), paths via BESIDE; cut 27152 for green house 22x7; boat club hall 26322 gable+two-tone+painting; note yaw/pitch: positive pitch = down
- first version built (r60c pics ok). To do: quay coping over deck, boulders, pavements on Järnmalmsgatan; then street wall painting view, found, docs, review
- pack roads.bin with PYTHONPATH=/tmp/claude-0/s/287195070217/scratchpad/zop (zopfli) after merge
- 26 Dec 07:1x: review 1 repaired (commit above), review 2 running; then merge main, regenerate roads (planned_tracks, seen_streets with zop), land.sh, PR
- merged 580eb6bb1, land.sh running with body.in; then open PR
- merged main again, short land.sh running
- merge 4c240d9f1; third land.sh running
- PR #2042 open, auto-merge on, check-in 50 min. Next round rows 136-138 (Götaverken M1, Citadellet, Gothia)
M1 round: branch claude/t43-gotaverken-m1 in g1, model written+pushed, in review; pairs: before m1d/b1,b3,c3 after shoot d/e
M1: reviews 2 done, ABC fixed; TODO after u3 tests: build, pictures (final a1,a3,...), merge main, run tests, PR when 2042 is in
M1 body.in = m1body.in ready; needs merge main, land.sh g1 (full run), then open PR after 2042
u3: worst-first is now main's version (T29 strikes); land running 11:28. g1 merged main 11:26
2042 pushed 11:40, M1 full tests started 11:41 (land.sh g1, no PR nr)
11:53 u3 remerged 3362c692a, short run running; M1 run stopped, restart after
12:50 26 Dec PAUSE until reset 29 Dec 13:00 CET (coordinator says: owner, stop at 95%; 94% used). Nothing running, no check-in timer.
- #2042 open, CONFLICTS (roads.json/.bin). Its merge with main is 3362c692a, pushed as claude/t43-ringon-quay-park-merged, NOT tested: short run
  failed at load (smoke + shared city page: not finished after 540 s, at 87-88%; the 'city' test then loaded in 150 s, so probably a slow machine, not proven).
  Next: merge newest main in $S/u3 (remerge.sh), full run (last full pass is too old for a short one), push to claude/t43-ringon-quay-park; then delete the -merged branch.
- M1: claude/t43-gotaverken-m1 at 7db8534f8 pushed, reviewed, full run still to do, body $S/m1body.in; PR after #2042.
