# T08 river landmarks round 2 - state
- branch claude/t08-river-r2 off origin/main (R1). File: src/features/landmarks-river.js
- plan: shot tool in scratchpad -> R1 fix 4 -> later: Lilla Bommen, Eriksberg crane, Stenpiren
- tools: shots.sh OUTDIR spec.json op ut vi fe (26 s; needs npm run build first); base/ = before shots; near.mjs, rings.mjs
- Findings: Viking slab = hole ring in water.json (contains ship centre) -> remove hole. No photo hosts reachable.
- Facts (WebSearch): Feske: yellow brick, 1874, canal entrance re-established 2024, listed. Opera: ~32 m high, east facade glass, ship-like, gull wings. Utkiken 86 m, 22 floors, slanted top, lookout. Viking: beam 13.9, 97 m on deck/106 w/o bowsprit/118 with, foremast 55.5 m above deck, partly demasted 2021. Eriksberg crane 80 m total, span 107.85, 1969. Stenpiren terminal: big glazed walls, extended roof, 2016.
- Rounds: R1 kit+glass+Viking+Feske; R2 opera+Utkiken; R3 extras (Lilla Bommen, Eriksberg crane, Stenpiren)
- Swap to building splice (like T09) + own colliders
- R1 = PR #29 open; main moved (terrain T01, usage gate #22, CI): merge+retest
- R1 merged main twice, tested, pushed; waiting CI on #29 then squash merge. R2 todo: opera, Utkiken, lit windows at night (env exposes?), R3: terrain hump at Lilla Bommen (e -20..160,n 560..730, DSM artefact; pipeline/build_terrain.py; wait for T01 #30)
- R1 MERGED (#29). R2 on branch claude/t08-river-r3 (opera+utkiken+night windows) being tested; then R3 extras
- R2 PR opened from claude/t08-river-r3
- R2 = PR #43 (subscribed). R3 plan: crane (bld 'Eriksbergs bockkran', legs at both ends of 108.9 m footprint), Stenpiren terminal (ring near -555,-115, h7.2), 'Eira' boat (-612,-202) drawn as 20 m building; sites.py draws site maps. R4: Lilla Bommen harbour. #30 terrain merged; hump still there
- R2 MERGED (#43). R3 on branch claude/t08-river-r4 (crane, Stenpiren, Eira)
- R3 PR opened from claude/t08-river-r4; R4 next: terrain hump at Lilla Bommen (pipeline) + harbour details
- R3=#63 (subscribed; merge when CI green). R4 branch claude/t08-lilla-bommen: cap DSM in pipeline/build_terrain.py (old Götaälvbron ramps, demolished 2021-22). venv $S/venv, run: venv/bin/python -I pipeline/build_terrain.py $S/raw $S/tdata (10 s, reproduces main exactly)
- R3 MERGED (#63)
- R4 terrain = PR #71 (subscribed). R5 branch claude/t08-harbour-sheds (on top of #71): sheds Hamnskjul 205/207 + tower door on plaza wall
- R5 also: opera canopy lamps/roof vents, build_boats.py keep-out + 5 boats removed. Pushed, PR to be opened after #71 merges + rebase + smoke
## After compaction 1
- #71 CI red only from tree in bike rack #105; cause = my #63 reshuffled tree rng. Fix is another agent's PR #83 (green, verified with my branches: 118/118). WAIT for #83 merge -> merge main into claude/t08-lilla-bommen, CI, merge #71 -> rebase R5 (claude/t08-harbour-sheds) -> PR.
- R5 rebased on main 7e3c08f locally: build, smoke, city, touch pass; docks passes with #83.
- tests must run ONE AT A TIME per checkout (vite preview lock). #83 merged; #71 updated 8a61cba, waiting CI. R5 rebased on it.
- R5 = PR #92 (open, subscribed, contains #71's commits). NEXT: #71 docks CI green -> squash merge #71; merge origin/main into claude/t08-harbour-sheds, retest, push, merge #92 when green. Rides/rain/phone look done: nothing found worth fixing. Then only recheck Stenpiren after PR #16, else END.
- CLAUDE.md rules: merge my own PRs as soon as tests + CI pass; keep doing rounds until usage-gate says STOP; make sensible choices without asking, note them in the PR; if an action is refused don't work around it.
- #71 MERGED. #92 retested on main 9a17765, pushed, waiting CI. Round 6 started (widen: other riverfront buildings)
- #92 MERGED. Round 6 on claude/t08-museum-ships: src/landmarks/ships.js replaces 17 museum ships + 9 houseboats that were drawn as houses (T08). specs ma.json mb.json
- R6 PR opened from claude/t08-museum-ships (all tests pass locally); merge when CI green. Next ideas: Klippan/Röda Sten, Amerikaskjulet, Clarion Post, Kuggen, Lindholmen; gangways/mooring lines for ships
- #114 MERGED. R7 on claude/t08-karlatornet: src/landmarks/lindholmen.js (Karlatornet, Kuggen); spec k.json. R8 ideas: Amerikaskjulet, Sjömagasinet, Röda Sten. NOTE shot spec cams are (east,north,h); towers+wire near Kuggen was just camera inside a building
- R7 = PR #124 (auto-merge on, subscribed). R8 next (gate GO 6%)
- #124 MERGED. R8 = PR #133 (klippan.js, auto-merge on). R9: look for what is left
- #133 MERGED. R9 = PR #153 (dome-bath-post.js, auto-merge on). R10: whole-area re-look
- #153 MERGED. R10 = branch claude/t08-round10: glass reflections + wear in glassMaterial (landmarks-river.js)
- R10 = PR #162 (auto-merge on). Next: PBR once env map on main; otherwise look for flaws, end if none
- R11 look (12 views, spec r11.json): nothing worth fixing. END unless #162 needs work or env map lands on main (then move glassMaterial to it)
- After compaction 2: env map landed (#158, sky-env.js). R11 = PBR for glassMaterial; peer session says water surface is unowned/mine (CLAUDE.md on main confirms only that T12 is finished)
- R11 WIP pushed on claude/t08-round11 (no PR yet: needs right before/after look, load + frame time, all tests). Baseline build = scratch cur/dist. sheets ab1..ab4.png from background job
- R11 look OK (day/20:30/22). crane roughness .68. verify.sh running (all.log load.log ft.log; p2, p2c shots) -> then PR once #162 merged
- #162 MERGED. After verify.sh: merge origin/main into claude/t08-round11, rebuild+smoke, open PR, auto-merge, subscribe
- R11: Standard = Lambert+sketch, Cinematic = PBR (PBR on Standard cost +17% load, +45% frame). verify.sh rerunning, then PR
- R11 = PR #180 (auto-merge on). Next idea: water surface PBR/realism (T12 finished; no owner) - only via gate + CLAUDE.md
- #180 CI red = same as main (later/quality/audio-ride); T22 #168 fixes. Commented. When #168 merged: merge main into claude/t08-round11, build+smoke, push
- #168 merged; main merged into #180 and pushed, waiting CI
- #180 MERGED. R12 = water surface (src/features/water.js), branch claude/t08-water; baseline = origin/main

## R12 water (branch claude/t08-water, pushed, merged main bfb225c)
water.js: distance-faded layers, ripple layer 2.3 m, 610 m wind patches, clay tint. Shots ok day/dusk/night/cinematic; rain NOT yet looked at.
verifyw.sh running in bg (all.log, load.log, ft.log). Next: Q='&rain' shots.sh w1r, PR (body like pr11.md), auto-merge, subscribe.
Next round idea: reflections of quay/ships (planar, Cinematic), dark contact edge at quay walls.
R12 PR #192 opened, auto-merge requested. Next: R13 reflections (planar, Cinematic), usage gate first.
R13 branch claude/t08-water-mirror (from #192 tip): src/core/water-mirror.js planar reflection, cinematic only; base shots w3c, new m1
R13 mirror works incl. occlusion query; pushed. cost.mjs = cinematic frame cost. Left: merge main after #192, run-all, load, shots n, PR.
R13 PR #225 opened, auto-merge on. After merge: look for new flaws (canals, opera quay), usage gate first.
R14 idea: ponds (y>0.6): calmer waves, soft dark shore, mirror at pond level. looked c1 (c.json): canals fine
R14 branch claude/t08-ponds (from #225 tip + main): water.js vertex colour = kind (still,pool), water-mirror.js picks nearest pond, new src/features/pond-shores.js; specs p.json, WAIT=30 env for shots, sheets p01.png p01b.png; baseline cur/dist = #225+main
R14 pushed; verify14.sh running -> v14.log; then PR (pr14.md)
R14: #225 merged; main merged into claude/t08-ponds, pushed; verify14.sh rerun -> v14b.log; then PR
R14: pond cost cinematic 932->1085 ms; merged newest main; run-all -> all.log; then PR
R14: reeds no shadow in Standard (+5% at pond); merged main again; run-all -> all.log then PR
R14 = PR #255 opened, auto-merge requested. Next: look round (gate first)
#255 MERGED. R15 look on claude/t08-round15 (gate printed); spec r15.json shots q1
R15: idea = rooms behind glass of my buildings (Cinematic) in surfaceMaterial of landmarks-river.js; spec g.json, before shots g0 (day) g0n (22:00). Run shots in background
R15 WIP pushed: ROOM shader in landmarks-river.js, not yet built/seen. next: build after g0 shots, shots g1/g1n, cost

R15: PR #273 open (rooms behind glass), auto-merge requested. Next: gate, then only if a real flaw.
R15 merged (#273). R16 look started, branch claude/t08-round16
R16: lrHall shader (Feskekôrka hall) committed WIP, unbuilt; q2 = dusk cinematic shots of r11.json (sheets q2-a/b/c.png) running on dist=main; after that build + shots of a3
R16: hall looks good (f2x.png); main merged, verify16.sh running -> then PR
R16: PR #294 open, auto-merge requested. R16 look (12 dusk views) found nothing else.
R16 #294 MERGED. R17 look on claude/t08-round17 (= main, no changes yet)
R17: riverside lamps (s.lamp in sculptor, sky-lamps.js low lanterns weaker), pushed; checks running -> all.log load.log cost17.log, then PR. Shots l1x l2x l3x
R17: PR #323 open, auto-merge requested.
R17 #323 merged 06:00 UTC; check-in deleted. Next: gate, claude/t08-round18 look round
R18 look on claude/t08-round18 (no changes yet): shots t18r (13:00 rain) t18m (07:30) cinematic, r11.json; param is t= not time=. Idea: saturated colours in my files (owner target 04:30)
R18 found: grass/flowers grow on canal because water looks green to terrain-grass's ortho camera -> fix in water.js (isOrthographic); sun glitter in rain; calmer colours in my landmark files
R18 look OK (r18A-C.png). running run-all -> all.log then PR
R18 = PR #341 open, auto-merge requested
R18 #341 MERGED, check-in deleted. R19 look on claude/t08-round19 (no changes yet): r19.json = above + close, sheets r19a/b
CLAUDE.md target now PHOTO-REAL (T26 shared photo material library; use reference photos, CC0 textures)
R19: Commons refuses (429) - use other sources. ref photos in scratch ref/ (ae12, ae15 = Feskekôrka real!). My Feskekôrka is WRONG: rebuild: pale standing-seam metal roof low down, 7 dormer gables per side w pointed windows, metal gable top w zigzag, buff brick, brown frames, no turrets. Branch claude/t08-round19
R19: rebuilt feskekorka() written (fk.js), testing shots k*.json
R19 Feskekôrka looks right (k1q.png), committed+pushed; running std/night/rain shots k2*, load+frame cost, run-all; then PR
Next rounds from ref photos: ref/vk1.jpg = Läppstiftet real top (sloping red shoulders at both ends, white tower with blue drum + white boxes in the middle, blue-white window bands, red bands denser low/top) + Viking (white hull, red waterline, pinkish-buff spars); ref/op1.jpg = opera entrance (grey plaster box, dark red canopy edge, salmon concrete portal frames, glass drum). R20 = Läppstiftet, R21 = opera. verify19.sh running (task b988oo2iu)
R19: optimised, costs ok (gable/canal level, cin +-8%). R20 draft = utk.js (from OSM plan osm.py + ref-lp.png). finishing R19 PR
main broken 07:18 (ROAD_WIDTH), fix = PR #365 (not mine); local uncommitted copy of the fix in sky-hung-lamps.js: git checkout it before commit. Open R19 PR after #365 lands
R20 branch claude/t08-round20 (from R19 tip), utk.js put in; sky-hung-lamps.js local fix NOT to be committed; pr19.md body ready, open R19 PR once #365 merged+main merged in
R19 PR #370 open, auto-merge. R20 pushed on claude/t08-round20 (office + tower), needs check+merge main after R19
R20: tower+office done, v20.sh (cost + run-all) running in bg; then PR once #370 merged (merge main). R21 = opera from ref/op1.jpg
R19 #370 MERGED, check-in deleted
R20 PR #383 open, auto-merge. Next R21 opera (gate first)
R20 = PR #383 open auto-merge, check-in trig_01AnwJxUoiGHyLEEHNm9aiZF. R21 opera on claude/t08-round21: osmop.py prints 15 OSM building:parts w heights (osm/op.xml); refs ref/op/harbour.png (north side), ref/op/d.png, ref/op1.jpg (entrance); before-shots o0q.png spec op.json
R20 #383 MERGED, check-in deleted. R21 opera rebuilt (opera.js), looks good o2q.png; next v21.sh cost+run-all, PR
R21: ride-feel-2 failure was fixed on main by #393; pale end fixed; join.json shots jn, run-all running; then PR
R21 PR #406 open, auto-merge
R22 branch claude/t08-round22 (off R21 tip): photo materials (ctx.materials) for landmarks-river
R22: materials in (PHOTOS, s.photo), committed+pushed. shots: MAT=1 WAIT=4 shots.sh ph1 ph.json; baseline ph0 from mainwt (=R21 tip built). a1-b2 look good; check b3 b4 c1 c2, then ph0, Standard, night, cost, run-all, PR (after #406 merges, rebase on main)
R21 #406 MERGED, check-in deleted; R22 rebased on main
R22: x22.sh shots running -> phs.png (Standard) phc.png (before/after); then v22.sh cost+run-all, PR
R22: pictures good; valley hole in Feskekorka fixed+committed but NOT built/looked at; v22.sh (cost, run-all) running in bg on the build before it. Then: build, shot d4, smoke+ride-feel, PR w/ phc pairs a1,d4,b...
R22: main merged (3ba6937), boards photoFixed; z22.sh running (shots ph3.png before/after, cost, run-all) then PR. Photo cost in software: fish 642->719, opera 260->332, shed 330->442 before boards fix (var.mjs)
R22: ?: on struct broke shader (fixed), main merged again, rerunning z22.sh; LOOK at ph3.png
R22 PR #453 open, auto-merge. Next R23: Barken Viking vs ref/vk1.jpg (branch from origin/main after merge)
R23 on claude/t08-round23 (contains R22 #453). When 453 merges: merge main, then PR. b23=before a23=after shots
453: docks-3 CI timeout, commented + re-run used once 11:12
R23: clean branch (1 commit), run-all -> all.log; then PR with pr23b.md. NEVER git add -A (smoke/ junk)
shots.sh: Q must be '&t=13&quality=cinematic' (raw query suffix)!
R23 PR #471 open
R23: merged main w/ low water (DROP) & pushed; run-all running. Then find dark dash at m5 px(550,451) in d23 (floating at old water level near hull)
R24 (branch claude/t08-round24, contains R23): rebuild Röda Sten from ref/rs/1-3.jpg: river side (north) 9 bays tall narrow windows (bays 5,6,7 from east short), black lower third, black canopy box bays 5-7, black annex at west end, thin overhang roof, small graffiti hut on roof; west gable: black tower middle, 2 tall pale windows; graffiti -> free-standing walls w. round hole (canvas texture); boulder bright glossy red on bedrock + rocks.
R23 #471 MERGED. R24 on claude/t08-round24 (rebased on main): stone/blocks/graffiti done, checking cinematic (r24c) + night (r24n), then run-all, cost, PR
R24 PR #494 open, auto-merge asked; run-all repeat -> all24.log. Next: R25 idea dome-bath-post stairs/trees
R25 = POSTHUSET (posthuset() in dome-bath-post.js), refs in ref/post/; branch claude/t08-round25
R25 refs: ref/post/web/*: en.jpg (front detail), _02 (front elevation 1925), _04/_05 (back+tower), _07/_08, section.jpg, section_(2).jpg (scales), ground_floor.jpg, piso_13.jpg (roof plan). ADDS tower + new low wings at the back. Writing src/landmarks/post-office.js
R24 merged. R25 post office: branch claude/t08-round25, code committed, testing (all25.log), then PR
R25: pushed, body in pr25.md (fill PHOTOS/TESTS), run-all b9g18il2m -> all25.log, then open PR + automerge + subscribe + send_later
PR 510 open, automerge
R26 survey: Karlatornet/Kuggen/Stenpiren/crane vs photos; shots s26, spec s26.json; check-in for 510 = trig_01KLbhgmXjeMogc58HJ5hT3P
R26 = KARLATORNET rebuild (karlatornet() in src/landmarks/lindholmen.js; -1635,294). Refs ref/ka/close.png, b1,b2,s5. Shape: 4 square blocks (each ~42% of side) split by recessed dark balcony slot (14%), each rotates +90deg ccw about OWN centre floors 38-58 stepwise per storey, clipped at slot planes; full-height pale ribs, narrow glass strips ~6 bays per block face; balconies in slot to ~floor 62; branch claude/t08-round26 from origin/main
R26: built+pushed; next cost26, load, before shots (mainwt), Cinematic look, run-all all26.log, PR
R26: photos stored (body needs links 20261223140508-28774, 20261223140511-28838 in pr-photos/claude-t08-round26); run-all all26.log final; DON'T build while it runs; then PR
mainwt/node_modules used to be a symlink to the checkout: npm ci there wiped it (14:18). Now a real dir. ALWAYS check 'built in' shows. R26 optimised version must be re-measured/looked at
R26 final pushed; run-all -> all26.log; fill LOAD in pr26.md; then PR
R27 = CRANES: sources in scratchpad/crane (inv.pdf = county inventory 2018 w/ data+photos p.28-52; hh.html owner May 2026: owns 10,11,24,42,47; 24 dismantled May 2026, 43/50/89 gone). Branch claude/t08-round27
cranes standing: 10(-801,146.8) 11(-861.4,-30) 42(-994.5,-37.5) 47(-1028,-123.8) from OSM = owner list minus 24; crane/pos.py, m1-m3.png
R26 PR #537 open, automerge. R27 module drafted crane/shipyard-cranes.js -> src/landmarks
R27 on claude/t08-round27: cranes look great (cr1a.png, spec cr.json); PIERS missing in map -> must build them (OSM ways 246569626, 246569682 in crane/) rideable
R27: piers restored via pipeline/yard_piers.py, good (cr2a.png). TODO: worn paint, night+cinematic look, docs/reference/shipyard-cranes.md, credits?, test (crane 24 out), Eriksberg colour, cost, run-all, photos, PR
R27: Eriksberg crane repainted red 2021: photo crane/gpi.png (GP) half new half old; new ~ sampled. R28 = rebuild Eriksberg crane legs: one broad slab leg tapering down + one A-frame pair, single deep beam (inv.pdf p.56-57, gpi.png)
R27: merged main, all looks+colliders+cost done; run-all running (all27.txt); then photos cb/ca c1,c4 + PR (pr27.md). #510 merged.
#510 #537 merged, check-in deleted. R27 needs merge of main (has R26) after the test run.
R27: all.log failures were main (deadlock, fixed by #543); merged, re-running all27b.txt; then load time (mainwt at 53d4f8c built) + PR pr27.md
R27 PR #560 open, auto-merge
R28 branch claude/t08-round28 (from main): rebuild Eriksberg crane from gpi.png / inv p56-57
R28: crane rebuilt+pushed (src/landmarks/eriksberg-crane.js); before shots eb/ after ea/ (e2,e3). TODO cost28, merge main after #560, doc fix, run-all, PR
R28: pr28.md ready, photos stored. When #560 merged: merge main, resolve (delete old crane()), update docs/reference/shipyard-cranes.md (built), npm ci/build/smoke/run-all, fill TESTS, open PR.
R28 merged with main after #560; run-all -> all28.txt, then open PR (pr28.md). R29 plan: worst-first row 2 rest (dark red sheds, yellow office behind the cranes, docs/reference/harbour.md); row 5 chimney of Rosenlund heat plant
R29 draft: src/landmarks/gotaverken.js (YARD_HOUSES) uncommitted on round28 checkout, NOT part of R28; needs wiring in models + own branch claude/t08-round29; refs crane/aerb.png yard.png. No build while run-all runs
R29 lives in worktree w29 (branch claude/t08-round29 from round28); spec yd.json, out ya/
R28 PR #576 open, auto-merge
R29: pushed, pr29.md ready; run-all in w29 -> all29.txt; open PR when #576 merged + main merged in. R30 idea: row 5 Rosenlund heat plant chimney (-695,478 z) pale blue 110 m; Eriksberg/yard night lamps
R28 merged. R29: main merged into w29, run-all running again -> all29.txt; then open PR
R30 (heat plant): refs in ros/ (th.pdf Chalmers thesis 2025, pm.pdf city memo). Tall chimney = outline 15902 drum r8.05 h18.5, cone 12.7 to shaft d5.7, first section 7.8 then 7.2 -> ~98 m; small one top ~67 on boiler roof 32. Frame origin (-729.4,-428) angle 56.7 u=NE along river wall, v=NW
R29 PR #587 open, auto-merge. R30 on claude/t08-round30 in main checkout: src/landmarks/heat-plant.js built, spec hp.json, out h30/
R30 committed+pushed; next: cost30 (mainwt vs checkout), run-all -> all30.txt, pr30.md, open after #587 merged
R30: run-all running -> all30.txt; pr30.md ready except TESTS; open after #587 merged + main merged in
R29 #587 MERGED. R30: tests running; then shots at t=13 (default time is 19:15!)
R31: src/landmarks/stenpiren.js drafted in w29 (branch claude/t08-round31); spec st.json out st/
R31 committed+pushed; mainwt built at origin/main; next: before shots st0/, cost, cinematic look, run-all, pr31.md. R30 merged main; run-all -> all30b.txt then OPEN PR (pr30.md fill TESTS)
R30 PR #607 open, automerge. R31: cost31+load+cinematic shots running (bn0p99q2g), then run-all
R31: merged main+R30 locally+pushed; run-all running (all31.txt) in w29; pr31.md ready except TESTS; open PR after #607 merged
R30 #607 MERGED, check-in deleted. When b3lsnq1j0 green: merge origin/main into w29 (take ours in landmarks-river), quick re-test, open R31 PR
R31 PR #618 open, automerge. Next: R32 survey
R32 = KLIPPAN: Carnegie porter brewery (Novotel), Sockerbruket etc near -3600,-1990 shown as glass offices; branch claude/t08-round32 in main checkout
R32 split: R32 = QUAY: src/landmarks/klippan-quay.js = hotel/brewery (138), tower (140), divers house (136), glass office (150), pale house (135). R33 = sugar works 127 + shed 129 + admin/kiln/barn 141 (plan in kli/o1.png overlay, d.png photo); R34 idea Sjömagasinet white tower+tent (kli/sjo.jpg). Hotel photo = kli/hot.jpg (h1,h2 crops) from goteborg.com guide. Commons still 429: stop trying.
R32 committed+pushed; next cost32, before shots kq0 (mainwt), cinematic look, smoke+run-all all32.txt, pr32.md
R31 #618 MERGED, check-in deleted

## 23 Dec, after compaction
- R32: merge of main committed (8534cf9) and pushed. Waiting for cost32/load32 (task b4s3w999n), then npm ci, build, Cinematic look, smoke, run-all, photos, PR.
- R33 draft: $S/sugar-works.js (never run yet). Needs from klippan-quay.js exported: bricks(s), pitched(s,[u0,u1,v0,v1],mid,eaves,ridge,{k,seam,wall,step,turn}), windowIn(wall,t,y,w,h,{k,frame,arch,sill}).
- load32/cost32 done, see files
- R33 in worktree $S/wt33, branch claude/t08-sugar-works (claimed, built, first version committed, NOT looked at). pr32.md drafted, needs Tests paragraph.
- shots for R33: sw.json w1..w8 (w1 street front = kli/d.png; w2 = aerial kli/o1.png), run with ROOT=$S/wt33 once run-all (b0xze0j4k) is done
- R32 = PR #643 open, auto-merge asked
- R33 looked at from 11 places, committed; before dist copy d33a, after d33b, cost33.txt/load33.txt running with night sw4n and cinematic sw4c; photos33.txt stored. Then wait for #643 merge, merge main, npm ci/build/smoke/run-all, PR.
- #643 merged; trigger deleted; merging main into wt33
- merged main + whole-window panes committed in wt33 (not yet built). After timing b094tztmw: npm ci/build/smoke/run-all in wt33 (node_modules is a symlink there: remove it first).
- cost33d.txt final cost; full checks for R33 running in wt33 (smoke33.txt, all33.txt), shots sw5
- R33 = PR #665 open, auto-merge asked. Next: usage gate, R34 (Sjömagasinet tower/tent, claim branch t08-sjomagasinet)
- R34 (wt34) sjomagasinet.js built+looked+committed; next cost34/load34, npm ci/smoke/run-all, PR after #665. R35 idea: steamboat pier (furniture pier lines (46,-5.9).. ) with vintage boats, nobody draws pier lines
- R35 = PIERS: 163 'pier' lines in furniture.json nobody draws; worktree wt35 branch claude/t08-piers-marinas claimed; new src/features/piers.js. R34 PR to open when all34.txt green (photos34.txt has pics)
- R34 = PR #683 open, auto-merge. R35 piers in wt35: committed first version, then boats at piers + tests/piers.mjs uncommitted; ridepier.mjs checks riding
- R35: main merged (jetties.js) 29c5e05, tests/piers ok, riding ok on 6 piers. Next: look rp-*.png, WAIT=6 k3, night, cinematic, before shots from mainwt, cost/load, full checks, PR (max two open)
- #683 MERGED, trigger deleted. R35: mirror boxes fixed + concrete toned, cost35 = klippan 225->260, lilla bommen 124->122, eriksberg 353->365 (draws +7, +9k tris); load35.txt running; next merge main (boats regenerate), doc note in water-and-quays.md, full checks, photos from pi0/pi3 k3,l2, PR
- R35: main merged, checks: smoke ok, run-all running -> all35.txt (DONE at end), photos35.txt; load 9.85->9.04 (noise), bridges 892->1001 ms; then PR from pr35.md
- R35 = PR #700 open, auto-merge asked
- R36 = SANNEGÅRDSHAMNEN (worst-first row 13): worktree wt36, branch claude/t08-sannegardshamnen claimed; needs #700's piers.js so merge claude after it lands. Facts: docs/reference/sannegardshamnen.md. Trigger #700 trig_01C9NUZfUYHS3tnLrL7wWWwt 22:22
- R36 plan: refs sanref/im-067.jpg (marina), im-000.jpg (bridge) from city's PDF "Genomförbarhetsstudie bad Sannegårdshamnen" (Commons 429 again: stop). New src/bridges/pontoons.js: map piers inside inner dock (e -2470..-2300,n -245..150) = FLOATING pontoons (not rideable), deck ~0.45 over water, gangway from quay, white Y booms + black floats, motor boats bow-in with covers; west quay timber walkway lower; bridge Sannegårdsbron: slim pale edge beam, dark flat posts + wires, slanted leg pairs. build_boats.py: keep others out of inner dock.
- R36 built (pontoons.js, footbridge.js, 3 boat models in boats.js), looks good by day (sn2/sn3), committed locally in wt36 (NOT pushed: contains #700). Next: tests/pontoons.mjs, adapt tests/piers.mjs, night+cinematic, ride over bridge, cost, doc sannegardshamnen.md + piers doc, PR after #700
- R36: docs+tests committed locally; cost36 bridge 258->227, west quay 139->146, east 200->189 (vs R35 build); load36.txt running; before pics sn1 a1,a5 / after sn2..; when #700 merged: merge main, full checks, push, PR
R35 #700: CI red only from city-sense tree/tree, red on main too, fix=#708 (T25). When 708 merged: merge main into wt35, build+smoke+city-sense, push. R36: run-all -> all36.txt
R36 body drafted pr36.md (fill @@TESTS@@); pairs stored
commented on #700 about city-sense (done, no second comment)
R36 run-all: 38 ok, only city-sense red (tree/tree -2341 -417, main's fault). wt35 merged main 3e571dda locally (f36cc8b7), testing city-sense
#700 pushed f36cc8b7 (main 3e571dda in, city-sense green). Next: when merged -> wt36 merge main, test, open PR
R36: merged with #700 head, build smoke city-sense piers sjom OK; pr36.md ready. WAIT for #700 merge then merge main, push, PR
#700 re-pushed with main dfdc2c3d; boats: run build_boats.py THEN gullberg_quay.py, ov.py checks overlaps
#700 re-pushed fbe0a277f519bc5f9cdd26f9a750a4c780af6d99aeb2d06f4a6803a28fe3ea7f (main 96ef7c9b); CI fail before was cinematic 360 s time limit (slow runner)
In wt35: fixing bollards on piers (pierAt) from #716 clash; wt36 merge with #700 in progress (boats.js resolved, not committed)
#700 pushed with bollard fix; wt36 merged with it, build smoke piers ok; next look at sn a1 a3 once, then wait for #700
wt36 merged & tested with #700 head; ready. Waiting for #700
#700 MERGED, trigger deleted. wt36: merging main 02d86284, then test, push, PR
R36 = PR #744 open, automerge
R37 idea: FRIHAMNEN warehouses drawn as palaces (lk/s-v7.png, v3); check claims
R37 claimed: wt37 branch claude/t08-frihamnen. Candidates (east,north): -225,798 32x88; -337,944 & -458,985 127 m long; -512,811 119x40; -372,1033 Frihamnskyrkan 26 m; -329,1100; Kvillepiren modules -780,860
R37 refs in fri/: fk1,8,9,11.jpg Frihamnskyrkan (Elding Oscarson 2023; architecturelab/archrecord; 40x40 m, glass base, wood band wavy top edge, white alu crown w. window strips + diagonal bars, cross on NW), el.jpg elevations, sp.jpg site plan; fk11 also shows white 5-floor warehouse with red balconies + yellow brick Magasin 113 + cream sheds red doors
R37 mapping (e,n): Magasin E white 5 floors = -337,944 (28x127); Magasin 113 yellow brick 3 floors = -458,985 (25x127); Magasin D cream gables dark red doors = -329,1100 (65x78); church -372,1033; Bananpiren -225,798 unknown (guess shed)
R37 measured: church 39.5 m wide, 28.5 m to roof, glass base ~2.6 m, wood above; crown depth from top (NW elevation, left to right m:depth) 0:17.3 4:18.2 8:18.9 10:19.3 14:19.9 18:20 24:19.5 28:19.1 32:18.6 36:18.2; bars pitch 2.1 m, slope down-right 1.41, 0.3 wide standing out; joints 5/9/12.9 m under top; strips 0.9-1.2 wide right of each bar top, upper third grey-brown panel, rest dark glass. Magasin E 3 floors ~15 m (a), SE side: ground extension with terrace+railing, doors dark red with balconies; NW side ground floor yellow brick set back. Leave out logos.
R37: Magasin 113 W side 12.8 m high, 3 window rows; balconies upper row 3 (at 22,47,76% from left(N)...), lower row 4 (10,32,68,94%), staggered; light sheet doors; garage doors at 40,59,84%. Magasin D: SE side 65 m = 3 gables of 21.7 m, eaves 3.9, ridge 6.5, black roof, cream #e3d9b0, dark red doors, white doors. -225,798 = KAJSKJUL 105 (one big hall 2500 m2, events) + 2 temporary pavilions (-314,663; -265,706)
R37: src/landmarks/frihamnen.js written, before-shots fr0/ (fr.json f1-f8, before dist bef37). next build+look fr1
R37: built, looked (fr2 day, fr3n night with LAMPS=1), test+doc written (uncommitted->commit). next: cost/load, cinematic, npm ci/smoke/run-all, PR
R37: detailsFirst added, cost37c neutral, load neutral; now cinematic look, merge main, npm ci/smoke/run-all
R37: run-all -> all37.txt; pairs fr0/fr5 f1 f2 f7; then PR (pr37.md)
R38 idea: KVILLEPIREN module homes (-780,860; about 36 rings, h 4-20); refs in kvi/: fastighetstidningen.se/?p=80084 & 52295, alvstranden.se/kvillepiren-vaxer-pa-hojden, tempohousing. Not claimed yet
R38: great refs kvi/w/*.jpg (0 red block from water,1 yellow/brown 6 fl,2 honey 6 fl,6 two-storey wood shed roof,11 cream w. stairs), sheet q1.png; per block pages waterfrontcabins.se/kvarter/{amerika,caribbean,danske-boliger,frederikshavn,kopenhamn,newcastle,ostindia,skagen}
R38: k/{8,9 turquoise Caribbean K1; 13,16,17 Danske Boliger K5 dark railings 2fl; 28 K6/K7 honey 6fl aerial; 36 Newcastle K3 white 3fl; 45,46 Ostindia K4 red tip; 52,53 Skagen}.jpg
R38 CLAIMED: worktree $S/wt38 branch claude/t08-kvillepiren (pushed, empty). all37 tests running (task byegw98f4). contact sheet kvi/q3.png
R37 = PR #777 open, auto-merge
R38 built in wt38 (kvillepiren.js, bars.js, tests/kvillepiren.mjs); cost needs detailsFirst from R37 -> merge main after #777; then cost38.mjs, load37b, doc docs/reference/kvillepiren.md, before/after shots c5,c3,a6 (before=bef37), PR
#777 merged
R38: all38.txt running; pr38.md draft needs @@TESTS@@; Cinematic d1 looked at
R39 CLAIMED: Feskekörka canal (worst-first row 20 in PR #782, branch doc rosenlund-canal.md): floating restaurant barge -529,712..-567,702 38x9 white parasols; mooring posts; 4 small boats; Feskekörka brick walls+finials+lanterns. worktree wt39 branch claude/t08-rosenlund-canal
R38 = PR #803 open, automerge
R39 built+pushed (terrace, posts, boats, test); photos ph39.txt; run-all -> all39.txt; then PR. cost: quay 761->769, across 790->973 noise(hiding parts no change), far 550->559; load 11.07->10.60; tris +170-210k from guests
#803 MERGED, trigger deleted. pr39.md drafted; all39 running
R40 CLAIMED: Eriksberg halls (worst-first row 2; halls 13714, 14000, villa 14004): wt40 branch claude/t08-eriksberg-halls
- R39 PR #829 open, auto-merge on. R40 model written in wt40 (src/landmarks/eriksberg-halls.js), next: yards in yard-cafes.js after #829 merges
- #829 merged. R40: all committed; run-all -> all40.txt, then PR (photos in ph40.txt)
- R41 claimed: sauna 19471 + painted hall 19374, wt41, branch claude/t08-sauna-painted-hall
R40: PR #847 opened, auto-merge; city-sense red on main, fixed by #837
R41: built+pushed in wt41, shots f41(after) g41(before) c41 running; then cost41/load41 -> cost41.txt, smoke, run-all -> all41.txt; PR text pr41.md
R40 PR #847: CI red from main's city-sense; merged main with #837, city-sense green locally, already updated on GitHub (72d3c309), same tree
R40 #847 MERGED. R41: PR #862 opened, auto-merge
R41 PR #862 open (auto-merge, check-in 06:23). R42 claimed: claude/t08-jubileumsbadet in wt42: Frihamnen's harbour pool after sa/p8.jpg
R42 PLAN (wt42, no code yet; before pictures b42/, spec sj.json; photo sa/p8.jpg / p8s.png looks north from the south):
- Game: ring pool filled with concrete, blue "pools" where the photo has river water (only the small NW basin "Allmänna badet" is turquoise), white cottage red roof = house 19472 (-586,1019) where the photo has a grandstand stair in grey sheet; dark brown decks, piles and green posts.
- Photo: floating pale-wood pontoons low on the water; ring = white concrete float with wooden deck + raised walkway (~3 m) on pale green steel posts with railing and pennants; stair down to the plaza; two white truss bridges from the shore; dolphin of concrete with a tall lamp mast.
- Code: src/bridges/piers.js planPiers (y = quay + 0.2, skip via inDock like pontoons.js), roads br/lv1 ring -5620,10260.. radius 9.3 m drawn by features/bridges.js as deck; water.js swimming_pool kinds; pond-shores.js pool rims. heightAt has one height per x,z: decide whether you ride the raised ring or the lower one.
- Also: row 2 (Eriksberg halls) is still in worst-first.md though #847 is merged: remove it in this PR.
R41 #862 MERGED, trigger deleted. wt42 on main a921656d; building R42
R42: model built (src/bridges/harbour-pool.js plan+floors, src/landmarks/harbour-pool.js), pictures c42/, spec sk.json; polishing, then bathers?, test, docs, cost/load, PR
R42: committed+merged main (~#875), cost/load ok, docs written; next npm ci, build, run-all->all42.txt, smoke, pr-photos (b42/s-air c42/s-air + plaza), PR. Do NOT strike worst-first row 2 (owner of the list strikes), mention in PR
R42: PR #894 opened, auto-merge; body pr42.md
R43: claimed claude/t08-maritiman-quay (wt43, node_modules -> wt42): museum ships' floating decks, setts quay. check-in trig_01FYPsvaw6f8eNN1qBGzZdKe for #894
R43 refs: mm/top.png (museum's own aerial, straight down, up=quay side/SE), mm/a1.jpg (quay), mm/sheet0/1.png + mm/im. Ada I / Ada II on the map ARE the two dark flat floating decks (43x8 m; red hut + white awning on one, whale+tent on other), not barges. Herkules green, funnel blue/yellow; Hugin + Kalmarsund olive/brown camo; ESAB IV black w brown wheelhouse; Sölve green deck; Dan Broström green deck white sides
R43 plan: new src/bridges/museum-decks.js (floors: Ada I = NE deck w red hut, Ada II = SW deck, ferry deck; gangways from map roads 17420-17426,17430,31495-31497; loop quay-deckA-ferry-deckB-quay ridable) + src/landmarks/museum-ships.js (destroyer per photo: single mast w radar, 2 funnels slim, J19, radome, missiles fwd; Hugin/Kalmarsund camo P151/13; ESAB IV black+brown; Sölve pale grey low; ferry green deck white house; Herkules green; Flodsprutan green). Base on branch jubileumsbadet code once #894 merged. Quay setts/benches/crane = R44.
R42 #894 MERGED
R43: wrote ship-parts.js, museum-ships.js, museum-decks.js, own-floors.js, edited ships/afloat/landmarks-river/bridges; now looking (sm2.json, sm3.json -> c44; before b44)
R43 load error fixed+committed; pictures c44/q.png q2.png
R43: café tables via yard-cafes.js done (guests ok). merged main a42af9c9. next: deck photo planks?, test museum-decks.mjs, night/cine, cost, docs, PR
R43 test museum-decks passes, committed
R43 deck lamps done; next cost42/load42 vs wtb@a42af9c9, docs, run-all, PR (pairs b44/s-near c44, b44/s-mus c44, cafe2)
R43 docs done; run-all running -> /tmp/claude-0/s/878002465951/scratchpad/ra43.txt; then PR
R44 plan (branch claude/t08-packhuskajen-setts, from main after #R43 merged): core/street-stone.js squareRed(): quay ring + plaza by middle -> STONE_RED.torg-like; benches of 2 beams; old crane by long shed (ref mm/top.png); check T16 has nothing.
R43 PR #947 open, auto-merge
R43=PR947 open. R44: setts committed+darkened in wt44; now timber benches (furniture.js placeBenches) along quay; before pics q44b
R44: benches done+committed; crane 89 gone 2021 -> skip. Next: merge main after #947, test for quayBench in tests/museum-decks.mjs, docs, cost, run-all, PR (pairs q44b/q44a eye; b1 before needed)
R43 MERGED. R44 merged main, test+docs done; run-all -> ra44.txt; then PR
R44 merge fixed; run-all -> ra44.txt running
R44 PR #984 opened, auto-merge asked
R45: claimed claude/t08-moat-boat-kungsportsbron (wt45, node_modules -> wt44): restaurant boat, house 16251, moat below Kungsportsbron (worst-first row 4)
R45 refs: mb/im/full.jpg, z1-3.png; before pics mb0 (mbo.json). Plan: src/landmarks/moat-boat.js (boat in SHIPS list 'Floating Saigon', shed at S end quayside, ramp to stern deck, floating stage + 2 open tour boats at the bridge, mast w flags), ketch in the moat is wrong, park side bank instead of wall if easy
R45: moat-boat.js written, looks right (mb1); now close-ups, then test, docs, PR. before pics mb0/s-{bridge,park,up,end}
R45 committed+pushed; docs+test done; next run-all -> ra45.txt (after merge main), cost, PR (pairs mb0/s-photo mb1/s-photo; mb0/s-end mb1/s-end)
PR984 CI green

R46 (24 Dec 10:45): park side of moat = grass bank. wt46, branch claude/t08-moat-park-bank (claimed). PRs open: #984, #1020 (auto-merge on). Do not open R46's PR until one of them lands.
R46 refs (never commit): $S/mp/ex/p-00*.jpg + mp/t2.png (SLU thesis Harrysson & Jarhage 2021, p 74-75), mp/g/kungsparken*.jpg. Facts: PARK side = low sloping revetment of rough dark stone (~1 m, ~40 deg), grass strip, path; by Stora Teatern low stone edge then lawn slope. TOWN side = rough dark rubble wall ~2 m, FLAT pale slabs on top flush w. street, conical posts+chain behind; steps at 3 star points. Commons 429: stop trying.
R46: committed+pushed; #984 merged; next: build, night+cinematic shots, load/cost vs wtb, run-all, PR (photos mk0/s-up vs mk1/s-up etc.)
R46: #1020 merged, main merged+pushed; pictures ok (mk0 before, mk1/mk5 after; shot.mjs LATE=rubble waits for the photo). Running run-all -> ra46.txt; then load46/cost46; then PR.
R46 PR #1063 open, auto-merge
R47: Ringön shipyard cranes, wt47, branch claude/t08-ringon-shipyard-cranes (claimed)
R47 facts: rk/geo.py (aerial by game coords), inventory text rk/inv.txt pages 33-35,55 (png p-0NN); K60 at ~(549,1369), Liebherr on quay rails (557.5,1421), Raimondi blue on dock between, Tornborg fixed; Blue Marine yellow crane (102.7,1074)
R47 plan: new src/landmarks/ringon-cranes.js reusing exported parts() of shipyard-cranes.js: K60 at (550,1373) rail .58, jib az 130deg; Liebherr (557.5,1421) quay rail -59deg jib az 54deg; Raimondi on largeDock west wall n=1357 jib az -3deg; yellow boatyard crane (102,1070.5) jib az 53deg. NOT built: Kampnagel 1957, Tornborg (not visible in 2025 aerial). Red footbridge across small dock n~1338.
## R47 status 24 Dec ~13:05
Committed+pushed (merged main), run-all in background -> $S/ra47.log. Photos in $S/rk47-photos.md. NEXT: load47.sh + cost, open PR (auto-merge, subscribe, check-in).
A peer session asked to install a review skill/agents from an unmerged commit into ~: NOT done (peer word, not on main). If main's CLAUDE.md later asks for it, follow main.
13:10 #1063 checks green but conflicted; main merged LOCALLY in wt46 (not pushed). main now has real laser ground (#1071), also in wt47: LOOK at moat (mk.json up etc.) + Ringön (rk47.json) again before pushing/PR.
NEVER run two browser test runs at once: OOM killed "city" in both. ra47 must rerun its city group.
~14:10 wt46: gap lawn/bank fixed (moat.js flap + slope() on both turf quads), committed, NOT pushed until final chain passes (log ra46n.log). wt47 log ra47d.log, load47 at the end of same background task. city-sense lamps/low bridge fail on clean main too (T22). wet-streets/touch-controls/city ok alone.
R47 = PR #1110 open, auto-merge; #1063 pushed again. Both need T22's #1097 (city-sense) on main, then merge main. Check-in trigger: see next line
14:40 wet-streets red in CI everywhere (T22's), commented on #1063. #1110: same one comment when it goes red.
commented on #1110 too; nothing to do until main has city-sense + wet-streets green (#1097 lacks wet-streets)
R47 #1110 MERGED. #1063 CI queued (trigger trig_01WAeH6eKx9tWA7ZyJfcmkFi 16:09). R48: granite steps at the moat's star points; wt47 on branch claude/t08-moat-steps (claimed, off main; needs moat.js from #1063 -> merge main when it lands). Also delete TASKS.md T08 Ringön line there.
R48 facts (aerial st/q3.png, photos mp/t2.png): Kungstorget: sunken triangle of setts one slab-step (~0.4 m) lower, inner edge = broad pale slab line (121,-532.6)->(139,-523), tip (137,-536), pale slabs 1.5 m along both water edges, small recess with steps to the water at the tip's W side (photo 4). Stora Nygatan tip (471,-65): photo 1 shows broad flight (4-5 treads) going down to a landing at the water, just W of the tip? (orange corner house behind); posts along edges. Third point: not located (W by Vasagatan has none in aerial).
Shore in game: town tip corners (136.9,-535.9), (471.3,-64.1). dump: shoredump.mjs. Existing: bridges/water-steps.js + rosenlund STEPS (steps outside the edge), called in bridges.js ~1161.
R48 PLAN (start when #1063 is on main; merge main into claude/t08-moat-steps in wt47): new src/bridges/moat-steps.js with pure data+fns: SQUARE polygon + floor 0.4 below street; add its ring to lowRings() (core/low-water.js; check who uses it: terrain worker, terrain-drape, drape, water surface must NOT fill it), floor via own-floors.js floorAt/inPool, sides = pale slab steps, setts floor, slabs along water, recess with treads; shore edges there: drawTownWall lower top (g-0.4), no chain on the square. Tip at Stora Nygatan: flight 4-5 treads outside/inside wall just W of the tip (photo 1). Test tests/moat-steps.mjs. Ride onto it must work (0.4 m kerb = step: allow ride down one side? look at how pool steps do it). Before pics: cams near (125,-522) & (450,-95). Remove TASKS.md Ringön T08 line in this PR.

## 25 Dec, R48 changed: row 6 of worst-first first (three-master at Pier 4)
- wt47, branch claude/t08-three-master (pushed). src/landmarks/three-master.js + tests/three-master.mjs + credits/t08.html. Before pictures gb/before, after gb/a1. Quick previews: `./pre.sh OUT spec keys` (20 s, only landmarks-river).
- Review agents running (rule 3a); then night shot, load/cost, merge main, run-all, paste line, push, PR, auto-merge, subscribe.
- Then: row 36 (ferry terminal), 7, 22, then claude/t08-moat-steps (claimed, nothing built).
- Noticed: Pir 4/5 have a raised plank path on the concrete pier in the game; aerial shows plain concrete (bridges.js PIER profile): candidate for a later round.
R49 25 Dec: ferry terminal = src/buildings/districts/masthuggskajen.js + 1 word in canopies.js (b.edge), wtf, committed+pushed; cams ft/ft.json; still: build, before(main=origin/main build)/after shots, review, run-all, PR. Ship: runall.txt running for 53e222f1
Ship: merged main again ba509ce9, short run -> gb/runall2.txt; body gb/body.md (replace TESTLINE), then push+PR+automerge+subscribe
Ship PR #1365
#1365 MERGED. Now ferry terminal pictures ft/before ft/a1 (bg)
R49 05:50: wtf committed+pushed (merged main): window cap in facade-shader, credits, docs/found/t28 line. a2 shots -> ft/a2.log/ft/a2; reviewer running. Then rebuild? run-all, PR (photos ft/before s-air vs ft/a2 s-air; quay cam changed so retake before? use ft/a1 cam)
R49 05:40: run-all on c37b1811 -> ft/runall.txt; body ft/body.md (TESTLINE). then push, PR, automerge, subscribe. Next: Lindholmen dock rows 7+22
R49b: ferry run biosayx7j (2f02fbfc). Dock: plank-shore.js + hook + test + docs written in wt47 (uncommitted), dist built, wtb=before; spec ld/spec.json; shots next
ferry PR #1384
#1384 MERGED
dock: a1 pics looked at; fixed basin class canal (water.json+pipeline), no boats/planters, warmer planks, concrete field. next: shots a2 (after 'before' run b777yxkpa ends), find grey box by pick
review round 1 done, fixes committed; a2 shots (air ride steps end)
dock tests -> ld/runall.txt, body ld/body.md (TESTLINE), then push+PR+automerge+subscribe
R50: moat steps Kungstorget in wtf (branch claude/t08-moat-steps) committed; dist built, wtb=before (origin/main); shots ms/spec.json photo park air into ms/before ms/a1 AFTER dock tests (task bx0l12hyf, ld/runall.txt) end
dock PR #1428
#1428 dock MERGED
round: wtf branch t08-moat-steps merged main, full tests -> ms/tests.log; then PR (photos lines in transcript)
PR 1478 open (moat corner), auto-merge on, subscribed, check-in in 50 min. Next: choose from later ideas
NEXT ROUND: wt47 branch claude/t08-slipway (worst-first row 50). sl/ has aerial (a2025: e=-1980+px*.1,n=-365-py*.1), before pics. field ring e,n: (-1916,-388.5),(-1903.5,-387.5),(-1903.2,-379.5),(-1897.2,-379.5),(-1893.2,-419.5),(-1914,-421); 14 piles, 3 riprap stretches
slipway built, committed; 'sunk' collider needs #1478 merged into branch; then review, tests, PR
slipway: review 1 fixed, pictures sl/a4 fine, ride-feel ok; next: re-review, then run-all -> PR (before pics sl/before photo,shore,air)
NEXT in parallel: wt51 branch claude/t08-dock-booms (row 51 booms at old dry dock), aerial sl/dock_a.jpg = centre e-2125 n-410 half 70; pr-photo snippets sl/p1.txt p2.txt; run-all log sl/runall.log
wt51: booms module+test written, uncommitted->committing; needs build + pics with sl/spec2.json (before pics from main build too)
slipway run-all 2 started 10:40 -> sl/runall2.log (first run: only hip-roofs red, repaired on main by #1493)
slipway PR 1519 opened
#1519 slipway MERGED 11:15. wt51 booms: pics sl/b1 (after) sl/b0 (before photo, close) running
wt51 pics sl/b2 good; review running; then merge main, run-all, PR (before sl/b0 photo, close)
wt51 review done x2; run-all started -> sl/runall3.log; then PR (q1 q2 txt)
- 11:50: booms PR body draft sl/booms_body.md (@TESTS@ = line from sl/runall3.log). Packhuskajen edge: wt43b, branch claude/t08-packhuskajen-edge, committed+pushed; TODO after run-all: build, shots sl/pk.json a-d before(main build)/after, review, tests, PR.
- booms PR #1554 open, auto-merge asked
- booms #1554 MERGED 12:23
- pk edge: rim removed + kerb end caps committed; NEXT: when shot task bt653g7r6 done (before pics sl/pk0 a,c from wt51) build wt43b, shots a c e f into sl/pk2
- merged main properly, ropes fixed; shots sl/pk2 a c e f running from wt43b; reviewer running
- review: test+simplify applied (flush-edge.js). Water mirror still has +0.35 there (water-banks.js) -> mention in PR. NEXT: look at sl/pk2 (built BEFORE flush-edge.js refactor; same geometry), then rebuild+1 shot, merge main, run-all
- pk photos stored sl/qk1,qk2.txt; main merged; shot sl/pk3 e then run-all log sl/runall4.log (one bg task); then PR
- NEXT PR: row 49 quays on pillars: wt49, branch claude/t08-lindholmen-pillar-quays, new src/bridges/pillar-quays.js; photos l3p/c2.png c3.png, aerials sl/l3.jpg l3w.jpg
- wt49: module+test done, committed. TODO: after runall4 (packhus PR) -> build wt49, before/after shots (from south shore -2000,-800 8m up; near, west quay), rope height for boat at -2050,498 (boats.js QUAY line; after packhus merged), docs+credits, look for black posts w/ chain 1.7 m inside edge every 3.8 m (aerial), jetty at -2165,-490..528, review, tests, PR.
- packhus PR #1589 open
- packhus #1589 MERGED
- wt49 round 2: posts, colours, docs, credits done; shots sl/q49b running (a-d), before a from wt43b in sl/q49_1; then review, tests, PR
- wt49 review 1: 4 findings fixed (floor strip, kerb ends, slit, posts on cycle path); NEXT when shots b6ij147rp done: rebuild, shots, then review 2 short, run-all, PR
- PR photos sl/ql1,ql2.txt; waiting for review 2, then merge main, run-all sl/runall5.log, PR
- review 2 clean; main merged; run-all sl/runall5.log started 14:24
- types.mjs new check (needs own npm ci). run-all restarted -> sl/runall5.log; PR body sl/q49_body.md (@TESTS@)
- NEXT ROUND: wt50, branch claude/t08-crane10-hammar-yard (claimed below). Photo c10/v1.jpg (goteborg.com, May 2026, copyright: reference only), aerial c10/a25.jpg (centre e-835 n200, 0.15 m/px, 2025).
  Crane 10: house pale faded blue, rear corners chamfered, sloping underside, rear panel darker blue (badge = real logo: plain oval only), jib bleached orange lighter than legs, diagonal stair in a leg, stout legs. kind 'hensen' shared with 11.
  Hugo Hammars kaj: real = asphalt car park with white bays (4 double rows, lamps), wire fence along N and E, gravel yard with 6 brown strips towards the water, concrete edge strips. Game = setts, containers, sand. First: before pictures (after run-all), find who draws ground there.
- 25 Dec: quays: run-all 96/97; city-sense red ALSO ON MAIN e3cde5295 (3 play and play, from T73 area). Waiting for T22's repair, then merge main, run-all, PR (body sl/q49_body.md). wt49 pushed, no PR.
- wt50 plan: pipeline/asphalt_yards.py YARDS (car park + middle yard) + GRAVEL (outer yard), pipeline/traced_bays.py ROWS (run bays.py), then painted container wall e-838..-813 n176..170 (photo c10/v1.jpg taken from about -835,195), fence lines, crane 10. px->e=-835+(px-600)*.15, n=200+(600-py)*.15. Before pics c10/b0.
- wt50: review round 1 done, 6 fixes committed; pics c10/q4.png running. Then: PR body c10/body.md, short re-review, wait for city-sense on main (T22), run-all once for each branch.
- T22 fixed main (#1619). wt49 merged main, run-all -> sl/runall6.log (then PR with sl/q49_body.md). wt50: body c10/body.md (@P1@ c10/p1.txt, @P2@, @R2@, @TESTS@), re-review running; run-all after the quays.
- wt50 re-review done, fixed, pushed; one closeup picture of stair (cam h) before run-all
- PR 1640 quays open, auto-merge
- PR 1640 MERGED, check-in deleted. wt50: main merged locally (unpushed), pics c10/b5 running, then run-all -> sl/runall7.log
- wt50 pics ok, main merged (72e2df79c), run-all -> sl/runall7.log; then PR with c10/body.md (@P1@ @P2@ @TESTS@)
- PR 1660 crane 10 open, auto-merge
wt52 = Frihamnen shore, started; refs in fh/ (a25.jpg aerial centre -620,1080 half 170)
#1660 merged, check-in deleted. wt52 plan: src/bridges/frihamnen-shore.js (stone edges, bank edges, stone fields, heaps north of deck, wild grass ring, thicket rings, willow list)
wt52 committed & pushed first version; shots fh/a3 running, then rebuild + shots a4 (deck, meadow), review, run-all, PR
- 25 Dec 18:25: wt52 review round 1 repaired + pushed (build error drawDeck clash fixed). Shots fh/a4 running (deck heap south path water air). Then: look, review round 2 (small), merge main, npm ci (remove symlink), build, run-all, PR.
- 18:50 fixed lawn gap + weeds on deck; shots fh/a5 (heap south) running; then merge main, npm ci, run-all, PR
- 19:1x merged main, run-all running: runall52.log; before/after pictures: fh/b vs fh/a4 (air, water), fh/a5 heap,south
- 20:1x run-all: city-sense (mine, slope pieces overlap: fixed) + cyclists 61 s at lights (529,-638) failed; merged main again; running both alone -> c52.log; then run-all, body in fh/body.md
- 20:4x both pass alone, main merged; run-all 2 -> runall52b.log
- 21:5x all 108 passed on 4c412258f; README conflict merged; short run runall52c.log; then push+PR
- 21:4x short run: only city-sense 'landing off the deck' at 2885,4141 (Mölndal, main's). Merging newest main and checking
- 22:0x city-sense also fails on newest main? checking in mainwt (2885,4141 landing; -557,1609 shop name). If yes: branch stays without PR until T22 repairs
- 22:1x result main alone in bslbznneu output
- 22:15 CONFIRMED main fails city-sense same way; branch waits without PR; check-in in 50 min. Next work: choose from worst-first T08
- NEW round: Eriksberg's slipway (row 88), wt53, branch claude/t08-eriksberg-slipway (pushed, empty; node_modules symlink -> mainwt). Aerial es25.jpg centre (-3316,-1010) half 110 px 1400: slope px550-775,py370-770; pier px765-862 py345-815 with 10 dark blocks; grass pocket + boulders px820-1000 py350-520; rust-red strip px553-595 py430-685
- es/es.json = cameras (top side water air pocket); before pictures in es/b. Detail aerials es/slope.jpg (c -3318,-988 half 38 px1900), es/pier.jpg (c -3292,-985 half 40 px1600). NEXT: heights (does ground slope?), design src/bridges/eriksberg-slipway.js
- Design: slope = another ring in lowRings (low-water.js) like HOLE of moat-steps + holeAt in bridges.js:~95 gives rideable height; river outline already has pier (-3301..-3289, -983..-1030) and slope mouth (-3333..-3302.6,-1017..-1023)
- ERIKSBERG FACTS (city laser model, es/h.py prints a table; aerials es/slope.jpg 2025, es/o2023/2021/2019.jpg = -3306,-990 half 34 px1000, long shadows; no street photo found): slope ground by north: -954 2.5, -962 2.2, -966 2.0, -970 1.8, -974 1.55, -982 1.2, -990 1.05, -998 0.95, -1006 0.8, -1010 .55, -1014 .35, -1018 0, water ~-0.3. Street W 2.9 (wall ~1.9 m). Pier = deck on pillars over the same slope (model shows 0.95 under it), pocket E: grass 2.0 at -962 -> 1.0 at -977, boulders to water.
  Outline [e,n]: NW -3339.6,-963.2; SW -3334.4,-1014; NE -3309.6,-958.6; SE -3305.6,-1011.6. Two raised concrete beams (rails): W -3327.1,-959.6 -> -3321.1,-1021.6; E -3321,-959 -> -3314.9,-1020.8, 1.4 m wide widening to 2.2; between them lower trough; short side walls beside beams. Red strip (-3339.4..-3336,-967.2)->(-3335..-3332.4,-1007.8). Low cross walls at n ~-1012.5 (W part) and -1011 (E part). Ten pale concrete blocks on pier (dark = shadow) ~1.4 m, from (-3303.6,-961) to (-3298.7,-1010), 5.45 m apart. Lamp masts along both sides (4+4). Pier lamp/lifebuoy at end.
- DESIGN (22:1x): game ground here 0, water -1.55. floor y = (real-2.5)*0.56, blended to the ground at the top (n -961/-959, S of path 43). New src/bridges/eriksberg-slipway.js: RING added to lowRings; holeAt gives floor; river edges at its mouth e.side='slip' (nothing drawn); W wall + rail; pier side = slab edge + dark recess; 2 raised beams, short walls, 2 cross walls (posts colliders), red strip 0.3 high; 10 thin upright panels 1.4 wide on pier (shadow only visible in 4 years => thin; base first (-3303.3,-962.4) last (-3298.3,-1011.6)); pier paved slab; recreation_ground polygon -> asphalt/concrete; pocket E: stones side for edges x -3294..-3271.5 z 972..984 (own boulder group!), boulders() differs in wt52 branch -> conflict later.
- 22:3x WROTE wt53: src/bridges/eriksberg-slipway.js, edits slipway.js low-water.js bridges.js, pipeline/eriksberg_ground.py + landuse. Not built/seen yet (wait for es/b shots, 5 keys). TODO: test tests/eriksberg-slipway.mjs, docs/reference/eriksberg-slipway.md, credits line, review, pictures es/a1.
- REPORTED by coordinator session (info, to verify): stream (-890,-3150)..(-850,-2700) x,z shows as separate blurred blue patches on the lawn, seen from (-800,-2780) 40 m up looking north. Check whose area (T17 water?) in TASKS.md first; candidate after Eriksberg.
- 21:25 wt53: test + docs + credits committed; es/a1 shots running (brid43h1n); then look, fix, review, merge main, npm ci, run-all, PR
- 21:55 wt53: roads.js paves landuse 'asphalt' uncut over the hole -> polygon deleted instead (pipeline/eriksberg_ground.py). Shots es/a2 running.
- 22:0x main 2cdd64c2a: city-sense still red only for shop name -557,1609 (T22's) -> wt52 waits, check-in ~23:00. wt53: pier on pillars, edge closed, shots es/a3 (air top pier ride water); then review agent, merge main, npm ci, run-all
- 22:15 wt53: review round 1 repairs done in code (pavement, rail radius, shore, stubs, tests); test eriksberg-slipway-city.mjs to be run after shots es/a3 end + rebuild
- 22:20 ride test + shots es/a4 running (pier end closed); then small 2nd review, merge main, npm ci, run-all
- 22:36 COORDINATOR hints (unverified, look after Eriksberg): (1) river W of Nya Varvet x -6000..-5000 z 2050..2750: water breaks into sloping strips, ragged ground walls; view (-5150,3000) 40 m yaw 330, (-5290,2600) 60 m yaw 330. (2) harbour basin (1700,-2900) striped brown/black low from S: (1900,-2560) 60 m yaw 0. (3) harbour N of z 2500 by Nya Varvet: plain boxes beside real hall (-4571,2535). Check TASKS.md whose.
- 22:55 wt53: es/body.md drafted (@PHOTOS@); test+shots es/a5 running; then photos script (before es/b, after a4/a5: air, top, ride has no before), merge main, npm ci (rm symlink), run-all -> runall53.log
- 23:0x main repaired city-sense (#1759); wt52 merged main locally; NEXT: when bnm9dc877 done (ride test wt53 + city-sense main) -> run-all wt52 -> runall52d.log, push, PR (fh/body.md+ph1+ph2+Tests). wt53 after that.
- 23:1x run-all wt52 -> runall52d.log RUNNING (no other browser!); wt53 second review running, all pushed
wt53: review 2 fixed (wallTopAt); after runall52d: npm ci, build, eriksberg-slipway-city test, look at es shot of wall, short review 3, then merge+run-all+PR
Frihamnen PR #1799 opened, auto-merge
#1799 MERGED. wt53: merging main, adding floor heights for wheels (slope/pier/Lindholmen/Frihamnen deck sank)
wt53: main merged incl. #1799, floors fixed + city test ok, pushed; shots es/a6 + review 3 running; then photos, run-all, PR
review 3 fixed+pushed; shots es/a6 rerunning (load slow, timeout raised). Then city test again, photos, run-all, PR
wt53: PHOTOS stored, body.md ready; run-all started -> runall53.log
HINT (coordinator, unverified): piers/breakwaters missing off Nya Varvet x,z (-4800,2300)-(-4590,2220), (-4310,2190)-(-4200,2260), (-4500,2420)-(-4400,2340); oil harbour (-4170,1830)-(-4110,1790); check in orto_2025 next round
NEXT ROUND: wt54 branch claude/t08-nya-varvet-piers (claimed): breakwater+piers off Nya Varvet from orto_2025; node_modules symlink
wt54: piers built (harbour-mouth.js), tests+docs+credits committed; needs shots before(mainwt)/after with nv/spec.json, wheel height check, review, run-all
HINT 2 (coordinator, unverified): basin+quay (-4560,1800) grassy rim should be concrete/timber; granite wall (-4250,1650); jetties with pipes (-4003,1640); blue pipe bridge (-4640,1840)-(-4620,1950) x,z
Eriksberg PR #1854 opened, auto-merge
#1854 MERGED
wt54: main merged, npm ci done, review running; then photos (nv/b vs nv/a air, oil), run-all, PR
wt54: run-all started -> runall54.log; body nv/body.md ready
ROUND AFTER wt54 = "far shores" (not claimed yet; branch e.g. claude/t08-far-quays): shore.beyond edges are always drawn as grass bank because in drawQuays `stone = walled(e) && i < near`. Give stretches a kind from orto_2025 (overlays nv/o1e.png centre e-4500 n-2290, nv/o2e.png centre e-4400 n-1760, 0.5077 m/px, half 330; edges via nv/edges.mjs).
 o1 px: QUAY 75-398 (town quay), 865-900 (east quay, both sides); low wall+booms 650-890; STONES 415-650, 912-1240. West part x<60: wall/boards behind quay of boards.
 o2 px: QUAY concrete 195-445, slab deck 690-860 (y~780-830), basin 1165-1250 all three sides; STONES 500-690, 890-1050, 1075-1250; ROCK west of 195.
 Missing still: jetty with blue pipe bridge o2 px (230,830)-(170,1015), bridge (100,690)-(200,900); jetties in basin; T61 (Team B) owns houses/yards there, shore+piers mine.
[26 Dec] wt54 merged main (1af2b96b7), run-all in background -> runall54b.log (closed-streets was main's fault, repaired by #1874). If passes: push wt54, PR with nv/body.md + Tests line.
wt55 = branch claude/t08-far-quays (claimed on remote at main), LOCAL based on wt54 HEAD; after 54 is squash-merged: git rebase --onto origin/main <54head>.
[review agent running on rev55.diff; spec nv/spec55.json]
wt55: code + docs + tests committed locally (far-shores.js, JETTIES in harbour-mouth.js). NEXT: after run-all 54 done -> build wt55, shots (before = mainwt/wt54), review, body.md
wt55: review 1's six findings fixed+committed. NEXT after run54: build, shots nv/spec55.json, second short review of fixes
PR 1891 = wt54, auto-merge on
PR 1891 MERGED; wt55 rebased on origin/main (3 commits). shots running -> s55/
wt55 rock ok now (cover material). final shots -> s55d (after), s55v (before from wt54). then review 2, npm ci (node_modules is symlink!), merge main, run-all, PR
wt55: review 2 fixed, main merged, npm ci done. NEXT: landing shot (spec55e), then run-all -> runall55.log
PR body for wt55 = nv/body55.md (replace the word LANDING after looking at s55e/s-landing.png; add Tests line)
HINTS 3 (coordinator, unverified, check photo + owner T17?): Tuve pale blue slivers of water on lawns (-3095,-3553) (-3230,-3560) (-2970,-3570); river north of z -3500, x 1900..2250 light blue patterned sheet, photo dark water
wt55: landing ok, run-all started -> runall55.log
Hints 3 checked: photo has no water at Tuve and NO water polygon there in water.bin (so slivers are something else: need a picture); northern river = polygon 306 "beyond" (shader/sky mirror). After run-all55: shots nv/spec56.json (tuve tuve2 north stream basin west) on wt55 dist = next round "water" hints.
run-all55 1st: only doors failed = main's fault, repaired on main; merged main again; shots s55f (basin blue + tuve north), then run-all again -> runall55b.log
shots s55f fine; run-all 2 -> runall55b.log. Both water hints reproduced (h3/f.png)
ROUND 56 = seam (branch claude/t08-edge-seam, worktree wt56, node_modules symlink): city's grid ends x -5008..4784, z -3568..5168; outskirts ring (48 m cells, src/features/outskirts.js ringGeometry/surfaceHeight/groundDrawn) misses it by up to 4.5 m => slivers at Tuve; in the river ring h=0 (-0.1 drawn, water 0.05), some vertices 1-4 m => light blue "river" north, ragged river W of Nya Varvet. h3/seam.mjs measures. PLAN: ring border vertices = inner heights + skirt; ring cells touching river cut to 8 m, lowered under water.
wt56: code+test committed (src/core/edge-seam.js). NEXT after run-all55b: PR55, build wt56, shots nv/spec56.json; before = s55f + shots of wt55
PR 1936 = wt55, auto-merge on
PR 1936 MERGED. shots for wt56 running (s56v before, s56 after)
HINT: Rådasjön pale sheet (5500,4650) = lakes are only coloured ground; coordinator says T36's outskirts/lakes.js covers it
s56 seen: tuve+north GOOD; west: water+banks W of x -5008 take clamped edge heights (water raised, see-through) -> repair in drape + bridges.js drawQuays
wt56: levelShores/shoreGround added, main merged; shots s56b west north save moln west2; before of save/moln/west2 from wt55 -> s56v
wt56 merged main (T25's #1937 = look of river in city, complementary). shots s56b restarting
wt56: review 1 fixed (landAround in edge-seam.js, STEEP). NEXT: final shots, load time, short review 2, run-all, PR
wt56: pits (foldApron) fixed; shots s56d; then review2, run-all
wt56: review 2 repaired and committed; next: look at s56d, rebuild, final pictures, load time, npm ci, merge main, run-all
wt56 at 38bd2d6e7: rendering s56e (final), then load compare -> load56.log; then npm ci, merge main, run-all
PR body draft: body56.md (fill @@..@@)
wt56 at 1923a37d2 merged main; run-all running -> runall56.log; then PR (body56.md, photos)
run-all failed city-sense: house (-5017,4314) 0.1 m above ground. main got #1975 (T25, same job): merging, KEEP theirs (bridges.js, terrain-drape, farBanks, blue), mine only landAround/ringTriangles ground+wall/foldApron
wt56: merged #1975, committed; running city-sense + s56g pictures; then review round 4, fix body56.md (credit T25, review 4, Säveån leftover gone), run-all
review 4 clean, nits taken, committed+pushed. WAIT for b8jwnwphh (city-sense + s56g pictures), then body56.md rewrite (T25 #1975 kept), before-pictures from main (build a main worktree or say vs before #1975), merge main, run-all
Hint (coordinator 07:12, unverified, coords data north or world?): pale blue sheets: river (4900,-2900)=Säveån (cured), lake (-4850,-2300), pond (-2870,-3590), Rådasjön -> after wt56 check if T36 has lakes (git ls-remote | grep lake; outskirts/lakes); if nobody, next round = all lakes beyond grid
extended houses over the edge deep=3 (features/buildings.js, uncommitted); checking pale patch (2857,5207), before pictures from wtmain -> s56m
city-sense ok; run-all #2 -> runall56b.log; photos: s56m vs s56g (west2, moln)
run-all #2 running; body: python3 body56.py '<Tests line>'; then push, PR, auto-merge, subscribe, check-in
PR #2016 open (wt56)
PR 2016 waiting. wt57 branch claude/t08-far-lakes (based on wt56 tested head): lakes beyond grid
- wt57 far-lakes: pipeline/far_lakes.py (raw = $S/lakeraw), src/features/far-lakes.js, committed+pushed as claim; shots s57; next: check pics, before pics from wtmain (needs same main?), review, run-all, PR

## 26 Dec 10:00 — far lakes round CHANGED
T46 merged #2035 with the same lakes (far-parks.json, outskirts-water). wt57 merged main (uncommitted merge!), my data/script dropped. What stays: src/features/far-shores.js (reeds, wet earth near eye), ctx.water.far for the mirror, pond-shores split, city.mjs reeds check. Shots: lk/seq2.sh -> s57n, s57nc (spec nv/spec57b.json). "Before" = wtmain (built at origin/main).
11:00: far_parks.py levels all touched squares (run via ../fp), LIFT .05 for lakes inside city grid, mirror accepts steep, tests in far-parks.mjs. Commit made in wt57. Running lk/seq4.sh (city.mjs -> lk/city.log; shots s57p/s57pc/s57mm/s57mc). Then: 2nd review, load-compare, merge main, npm ci, run-all, PR.
11:03: review 2 done & fixed (GRAZED, lakes trimmed, lift by place); wt57 merged main + committed (not pushed). Running: level_streets.py on ../fp/data -> new terrain-fine.bin (compare w/ public/data, only near (-1088,4208) should change; copy in, pack w/ zopfli), lk/seq4.sh shots. Then load-compare, own npm ci, merge main, run-all, PR (body: T46 #2035 overlap; before/after low-d cinematic, joint, climb).
26 Dec 11:20: terrain-fine.bin: level_streets output REJECTED (8 m artefact hump by Axlemossen); keep main's file, tests pass. Joint line gone (seen). Next: seq4 pics, merge main, npm ci own, build, load-compare, run-all, PR.
26 Dec 12:00: review 3 found+fixed 3 (Delsjön bites, pits, test). HEAD 9e1b2a166 merged main, own npm ci, built. Pics ok: s57mc/s-low-d+s57q/cin-low-d (Cinematic), s57mm/s-climb+s57q/s-climb, s57mm/s-dshore+s57q/s-dshore. Load compare (long timeout copy) -> lk/load.log. Then: fetch main, merge if moved, run-all, push, pr-photos, PR.
12:30 load compare: no difference in built (5 vs 5 alternating: main 37.7, new 37.1 s); total too noisy. run-all -> runall57.log
12:48 coordinator: pause at 95% until 29 Dec 13:00 CET; run-all b5kcxejg6 may finish -> PR+auto-merge if passed; start nothing new
13:30 PR 2092 open, conflict outskirts.bin; PAUSED till 29 Dec 13:00 CET. Then: merge main, main's outskirts.bin -> fp/data, far_parks.py, pack, tests, run-all, update line+remove conflict note
29 Dec 18:20: resumed. wt57 merged main (b6d3d72b9), far_parks re-run, run-all -> runall58.log; then push + update PR2092 text (remove conflict note, new line), auto-merge is on. Next round (branch from main): river past edge (6388,-3095); Mölndalsån (3030,5830); Välen bay x-6580..-6350 z4300..5250; quay (1417,-2340). No growth of map. c1422.txt = team B hints
## 29 Dec 18:50
#2092 pushed at 4c12df86d (150 passed), auto-merge on; check-in trig_01M4Qxb37qRKZc81Nbi3R7fu (delete when merged).
wt58 = claude/t08-water-edges, committed + pushed, npm ci + built. Pictures: run59.sh -> e59wt58 (after), e59wt57 (before, same main). Next: look, review, merge main after #2092, run-all, PR.
#2092 MERGED 18:52, check-in deleted, main merged into wt58 (dist is older build)
dam at river end fixed + tests in beyond-edge.mjs committed; wt58/dist is OLDER: rebuild after run59 ends, reshoot river
Review round 1 of wt58 done + fixed + pushed (sea flag n "beyond, sea"; far-shores boxes from stretches; tests). For Team B in PR: asphalt YARDS[0] in src/yards/far/fiskeback.js hangs over new water at x -6499..-6470, z 6661..6681 (143 m2): corners [-6492,6740],[-6474.5,6705],[-6472,6686],[-6486,6664],[-6502,6675],[-6517,6680] -> [-6486,6740],[-6470.5,6705.5],[-6473,6687],[-6464.5,6671.5],[-6484,6655.5],[-6513,6679.5].
Next: look at e60 (river,baylow,stones), rebuild, reshoot fisk, short 2nd review, run-all, PR.
19:39 run-all wt58 -> runall59.log; pr58.md written, replace TESTSLINE, push, open PR 'The river ends with the ground, two bays of the sea, and the quay at Marieholm (T08)', auto-merge, subscribe
## wt59 houseboats (row 118): code, test, docs committed+pushed. Left: types, npm ci, build, shots (before = main dist), review, run-all, PR.
PR #2446 water-edges opened, auto-merge
PR #2446 MERGED 20:39 UTC; check-in deleted
wt59: review done (2 rounds, all fixed). Shots running into sh59b/old/n; then merge main, run-all, PR (body pr59.md)
wt59: map's own marina piers (piers.js) now skipped in basin; shots into sh59c
wt59: shots ok, pr59.md ready (TESTSLINE), run-all → runall60.log
PR #2465 houseboats opened, auto-merge
PR #2465 MERGED 22:49 UTC; check-in deleted
wt60 claude/t08-moat-wall (not pushed): moat wall row 101 is already built; comparing landing at Kungsportsbron (172,-402) and point at Stora Nygatan (471,-64): aer60/, sh60/
wt60: tour boats 17 m built (moat-boat.js), next: shots sh60b vs sh60 (before, views a, c), museum aerial compare sh60m

## 29 Dec 23:59: wt60 run-all running on 48de1385f (run60.log). When passed: paste Tests line into pr60.md (@@TESTS@@), push, open PR, auto-merge, subscribe, check-in 50 min.
PR #2490 open, auto-merge on, 30 Dec
#2490 MERGED 30 Dec 00:48. Next round 61: compare r61/q.png (aerial: Sannegård S/N, Stenpiren, Lilla Bommen) with r61/gq.png (game, rendering)
R61 = P-ARKEN, floating car park at (-20,703) ~130x35 by Läppstiftet (missing in game) + big tour boats on Lilla Bommen's east quay (-40,565). worktree wt61 branch claude/t08-floating-car-park
P-ARKEN LEFT Jan 2026 (sv.wikipedia P-Arken, uddevallabloggen 2026/01, SR): do NOT build; note in docs. R61 = big boats on Lilla Bommen E quay + Sannegard breakwater/beach
R61 refs r61/lb25.jpg (0.1 m/px, e=-150+px/10,n=610-py/10), r61/side.png; new file src/landmarks/passenger-boats.js

r61: review done twice (nothing holds), pictures ok r61/e (b r k Standard 13:00), r61/f (r Cinematic 19:15). run-all running -> run61.log; then photos (before r61/b), PR.

r61: 1st run passed but main conflicted in boats.js; merged, run-all again -> run61.log. PR body ready: body61.md (append Tests line + attribution). Sannegård breakwater/boats DONE by another session (#2509).

r62 (wt62, branch claude/t08-gullbergskajen-hotel-ship): hotel ship ASTORIA RETURNED to Gullbergskajen 21 Mar 2022 (SVT 2022-03-21); in 2023+2025 aerials, not 2021. 100.4x11.7 m barge built 1991 (local news). Game: afloat.js LEFT has 'Astoria' (T36 #690 wrong now), gullberg_quay.py's boats stand in its place. ship2025.jpg px->E=270+px*.1286,N=1100-py*.1286: stern (314.4,973.3) bow (399.6,1025.4).
Also build there (aerial r62/shore25.jpg, E=60+px*.3375, N=1350-py*.3375): timber breakwaters (px 568,870->720,712->985,543) and (1200,413->1513,208), pale green pontoons, guide jetties by Hisingsbron (95,1465->452,1217; 30,1388->147,1297), 4 dolphins (199,1247)(257,1200)(315,1153)(372,1105), 5 concrete piers, floating jetty with arms (230,665). Refs in r62/web (GP, SVT 2017, ST, goteborg.com). No logos/names on hull.
r61: PR #2525 open, auto-merge on, check-in in 50 min. r62: shots r62/a (spec r62/s1.json) running, then before-pictures from wt61 dist r62/b
r61: #2525 conflicted in docs only, merged main, SHORT run-all running (run61.log); then replace Tests line in PR body (b61.md), push. Shots of wt62 to redo after build (r62/s1.json); first picture a looked right.
r61 DONE: #2525 merged 03:52 UTC. No timers. Look once at main's run next round start.

## 30 Dec 04:15
r62 (wt62): green/timber/hoods fixed, pushed; shots running (r62/f,fc,b, log r62/shots.log), review agent running. Then merge main, run-all, PR.
r63 (wt63, branch claude/t08-hisingsbron-breakwaters): src/bridges/by-hisingsbron.js + tests/by-hisingsbron.mjs + docs written, pushed; NOT built, no pictures. Next: build, pictures, review, tests, PR.
04:40 r62: review done+fixed, full run started -> run62.log; photos md in r62/ph.md (paste in PR). Pictures all looked at (r62/f,fc,g,b). r63 review agent running; still needs build+pictures after the run.
05:00 r63: review 1 done + fixed (towers moved: LIFT_AT in great.js). Spec r63/s.json keys a,t,w,p,b,d; before = wt62's dist after its run (rebuilt main-like). Next: build wt63 after run62 ends, pictures, second small review, tests, PR.
05:28 PR #2550 (hotel ship) open, auto-merge on, check-in 06:16. r63 built (merged main); pictures running: r63/f (after), r63/b (before, wt62 dist), r63/fc cinematic a.
05:40 #2550 conflicted in docs README; merged locally (NOT pushed), short run -> run62b.log; then new Tests line in PR body, push. r63 pictures: a done (good), rest t w p b d + fc w + b(a t w) to redo after.
05:49 #2550 MERGED, check-in deleted. r63 pictures running -> r63/shots.log
06:25 r63 merged main, ribs on breakwater, second review next
r63: review 2 done, fixes committed; run-all -> run63.log (started 06:29)
r64 idea: working ships/houseboats at Ringön quays (body of PR63 ready r63/body.md with @@TESTS@@); aerials r64/{all,a,b,c,d}.jpg (all: 1400px=660m, centre E700 N1400)
r64: Gullbergskajen's ~42 lived-in ships, branch claude/t08-gullbergskajen-ships, wt64. Frame: A=(497,1070) E,N; u=(533,309)/616.09 along the quay, v = left of it (river); strips r64/strip{w,0,1}.png. File src/landmarks/gullberg-ships.js. r65: Ringön side (see r64/all.jpg).
r64 code committed (node test ok); needs: README row, credits, delete middle.md lines (640,-1125),(880,-1300 part), build+shots after run63, review
PR63=#2577 opened
r64: worn paint committed; second pics s/e/t running, then review, before-pics from wt62 (a,d), run-all
#2577 MERGED (r63 done). r64: review running; tone range narrower; before pics r64/b a,d
r64: review 1 fixed; final pics a,d -> f; then review 2 (diff2), run-all run64.log, PR
r64 body ready r64/body.md (@@REVIEW@@ @@TESTS@@); review 2 running
r64 run-all started -> run64.log 08:23
r64: PR #2601 open 30 Dec, all 171 passed, auto-merge requested
r65: worktree $S/wt65, branch claude/t08-ringon-ships (from main before #2601; merge main when it is in). Aerial tiles r65/{A..H}.jpg = centre/halfside: A 450 1306 50; B 530 1322 45; C 622 1348 35; D 672 1428 40; E 572 1447 40; F 810 1505 50; G 832 1610 60; G2 815 1665 45; H 950 1580 32 (1500 px)
extra tiles I 585 1416 40; J 880 1550 40; K 808 1682 32
r65 measured: r65/v.py -> v.json (48 vessels: name,e,n,angle(bow),L,W); wt65/zz.mjs checks them against game's water (delete before commit). Fit is good, only 0.5-1 m pushes. Plan: move row()/shape/worn/deck builders out of gullberg-ships.js into src/landmarks/old-ships.js (after #2601 merges), new src/landmarks/ringon-ships.js with pontoon/hopper/tug/crane barge/training ship; remove boats 111,112,116,581-590 from boats.data.json; motor yachts as boats.data berths.
r65: wt65 temporarily reset onto the r64 branch, work UNCOMMITTED; once #2601 is in main: git stash -u; git reset --hard origin/main; git stash pop.
r64: #2601 MERGED. r65 rebased on main; src/landmarks/{old-ships,ringon-ships}.js drafted; next: moorings from quay polylines, test, wire in landmarks-river.js, boats.data edits, shots.
r65: spec r65/s.json, after r65/f, before (ROOT wt64) r65/b; test tests/old-ships.mjs passes, types ok, built
r65: docs/credits done; next: review agent with r65/diff.txt, squash wip commits before push, shots e,f,b after + before e,b; Cinematic h
round 65: review-1 fixes committed+pushed; next: review 2, photos, body.md, merge main, run-all
round 65: run-all started on 449909527 11:29, log run65.log; body r65/body.md placeholders SEEN PHOTOS REVIEW TESTS
review 3 clean; only TESTS left in body
round 65: PR #2634 opened, automerge
ROUND 66 (chosen): central water faults: weir (1360,-60), boats above it (1430,-200), green stripes (1690,-1265),(1729,-1035), boardwalk (1705,-1410), Liseberg pond (1318,1170); worktree wt66 to be made from main after #2634 merges
#2634 merged; wt66 branch claude/t08-stampen-weir made; check-in deleted
R66 facts: place = Dämmet (weir Mölndalsån/Gullbergsån; with Slussen at Drottningtorget keeps the level; sources: Gbg stadsmuseum record, wikiwand Mölndalsån, city doc: Gullbergsån culverted at E6/E20 Olskroksmotet + Partihandelsgatan). footbridge "Dämmebron" real deck ~20.5x9 m with 2 openings 7x1.5; corners e,n (1355.25,72.5)(1356.5,82)(1376.5,77.5)(1375,68.5). water.json[212]= fish_pass line, [233..237]= culverted lines drawn as green stripes; COVERED list in pipeline/build_city.py:328.
Crest e,n: (1264,41.5)(1280,44.75)(1300,48.25)(1307.5,49.25)(1315,48.25)(1330,47)(1337.5,47)(1342.5,48.25)(1347,51.5)(1349.75,57)(1351,59.4) dam->(1367.7,53.5); piers at e,n (1351.5,61)(1355,59.75)(1358,58.5)(1361.5,57.25)(1364.75,56)
PLAN: split polygon 219 along crest (water.js), upstream +0.6 m (terrain-drape lower()), fade 95..260 m; model src/landmarks/dammet.js; remove boats upstream; drop culverted lines
Round 66 (17:xx UTC): code done & pushed (cutSmall, headOf, mirror widened); review round 2 running; photos in r66/ph.md; next: merge main, run-all > run66.log, PR.
17:xx run-all started on d3c65bfe8 (run66.log); body r66/body.md with TESTLINE placeholder; then PR + auto-merge + subscribe + 50-min check-in. After: usage-gate, round 67.
17:38 run 1 failed only on city-sense 'thing in front of a door' (main's fault, repaired by #2675; one of the seven, 218,-1435, was by my Ringon pallets of round 65). Merged main -> 3ce9e84ae, run 2 -> run66b.log. Then body TESTLINE, PR, auto-merge, subscribe, check-in; then usage-gate, round 67.
18:39 PR #2687 opened (all 187 passed on 3ce9e84ae), auto-merge asked. Next: subscribe, check-in, usage-gate, round 67.
R67: row 246 canal dam by Residenset, wt67 branch claude/t08-canal-dam (from main)
R67 refs in r67/ph: v_dam.jpg (21 Sep, from air), v_aq.jpg, v_kdvl_..30921/30929 (trough ends), v_june. Facts (Trafikverket Sept article): trough 20 long x 8 wide x 5 high, 2.5 under water, timber roof on steel beams, on N side; S side box refilled, RD piles till new year; digging from spring 2027. Reuse station-pits.js helpers (faces, lattice), machines.js. Plan: fit camera of dam.jpg -> positions.
R67 measured (r67/cam.py fits dam.jpg to ~2 m). Frame: O=(x -415.4,z 78.3)=N quay at road bridge; u along canal dir (cos16,sin16) in x,z; v across to S = (-sin16,cos16). Canal v 0..33.4, bridge parapet u 0. Trough u 8..28 v 4..12 (deck top +1.4 over quay, walls .5 thick); working bridge u 31.5..42.5 v -1..31 deck +.5; S pit sheet piles corners uv (6,14.4)(29,17)(28.7,28)(6,28), yellow struts at SW corner, yellow girder (26,15.6)-(11.5,15.7); S fill v 28..33 u 6..43; N fill v -1..4 u 5..31, heap (20,-2); pile heads row (8.5,2)-(8.4,-9); crane at (36,17.5) blue/yellow; green hoarding W (0,-1)-(1,-17); plank hoarding E (43.7,0)-(35.5,-25)-(30,-56); red booms u 0..6. Boats: loop in boats.data.json must go through v=8 (pipeline build_boats.py too), `under` += working bridge.
PR 2687 merged; trigger deleted. r67: canal-dam.js written, listed in landmarks-river.js; next: boats loop detour, build, shots
r67 committed+pushed; next: review agent, merge main, run-all, PR (pics r67/bf before, r67/n2 after, w p; cinematic c/s-w)
r67: run-all #1 on 2141b30fb -> r67/run1.log (started 20:25); body r67/body.md (add Tests line + attribution), then push+PR+automerge+subscribe+check-in
r68: Eira row 262, wt68 branch claude/t08-eira pushed, src/landmarks/eira.js written, not built/seen; quay beside (sand/gravel pinkish) to look at; wait for run-all of wt67 before build
r67 PR #2715 open, automerge
PR 2715 merged, trigger deleted. r68: tests/eira.mjs written; ship overlaps quay by some dm: move
Round 68 Eira: wt68, commit under test 296c3d14d, run log r68/run.log, photos r68/photos.md. When passed: paste line in PR, push, open PR, auto-merge, subscribe, check-in 50 min.
Round 69 Lejontrappan (row 212, stairs+quay+lions, T09 has no branch): wt69, claude/t08-lejontrappan. Next, after the run: MESHOPT install outside the repo, bake statues, pack.py --squeeze, build, before pictures from wt68/dist, after pictures, check steps path drawn at (58..54.5,65), railing, bins, water overlap; docs/credits; review; run-all.
## R69 (31 Dec 01:25 UTC): #2738 merged. wt69 head 2073d660d all built, seen (Std+Cin), review round 1 fixed, round 2 running. Photos in r69/ph1.txt ph2.txt. NEXT: run-all in wt69, PR.
R69: run-all started 01:32 in wt69 (log r69/runall.log), commit 7b301c724; PR body in r69/body.md (insert Tests line). Gate GO 67%. NEXT round 70: row 184 marina Lilla Bommen (docs/reference/busy-places-from-above.md).
[01:35 31 Dec] R69 run-all still running (task b5fy601m6, log r69/runall.log) -> then PR from r69/body.md. R70 marina: all code+test+credits+docs committed & pushed (wt70); positions verified against photo; still: build, types, shots (r70/spec.json; keys top east west street pier houses; before from wt69), review, main merge, run-all, PR.
R69 PR #2769 open, auto-merge asked
[02:50] R70: built, shots a/ (after) b/ (before east, street); review agent + cinematic shot running. Then body, main merge, run-all.
R70 run-all started 03:07, log r70/runall.log, body r70/body.md (insert Tests line, add attribution). #2769 merged.
[03:30] R71 ferry at Majnabbe (row 293): wt71, branch claude/t08-majnabbe-ferry, work folder r71 (spec.json: top quay river bow stern bridge). Coded+test ok+pushed; NOT built or seen (run-all of r70 blocks). Next: r70 PR when done, then build/look wt71. After: rows 285/296 (reuse fleet), 332 sightseeing boats, 219 steps/posts.
R70 second (short) run after merging main (boats.js conflict), log r70/runall2.log; mkpr.py makes pr.json (copy log to runall.log)
R72 plan (row 332 moving sightseeing boats): boats.js tourBoat() -> new file; hull white, black rim, yellow stripe, 14 rows of 2x3 blue seats, grey stern deck, helm, raft drum as in moat-boat.js tourBoat; 30-60 people from src/ferries/passengers.js style figures (rounded), not k.person boxes; keep lamps/tints, low enough for bridges; single white tint.
R70 PR #2805 open, auto-merge

## 31 Dec 07:00 UTC
- r71 ferry (wt71): run-all running on 570644373 (log r71/runall.log), then PR via mkpr.py r71 claude/t08-majnabbe-ferry, automerge, subscribe, check-in.
- r72 tour boats (wt72, claude/t08-tour-boats): built, test ok, review agent running; then pictures (r72/spec.json quay/above, before from wt71/dist), pr-photos, body, run-all, PR.
- r73 Lindholmen yachts (wt73, claude/t08-lindholmen-yachts): model, booms, lib/marina.mjs test done; WAITS for ferry merge to add LINDHOLMEN_YACHTS to landmarks-river.js models and !inYachtHarbour( to boats.js berth. Then build, pictures (row 285: -1390,-200 from 149 up; quay), review, run-all.
- r74 Klippan marina (row 296): photo r74/a2025.jpg read off into r74/gen.py; not built.

## r74 Klippan marina (row 296), 06:45 31 Dec
wt74, branch claude/t08-klippan-marina (pushed), based on the wt73 branch (needs its exported ropes + tests/lib/marina.mjs). Code, test, docs, credits done: 23 boats, wider grey jetties (piers.js).
Left: after ferry and wt73 merge -> merge main, KLIPPAN_MARINA into models of landmarks-river.js, && !inOldBoats(x, z) into berth in boats.js; types, build, pictures, review, pr-photos, run-all, PR.
Idea: the stage with a screen wall beside it, (-3482,1739)-(-3460,1756) photo coordinates (+2.3 z in game).
r71: PR #2832 opened, auto-merge on
r71 merged #2832 07:29. r72 pictures b/ ok, before = wt71/dist into r72/v
r72: cut before bridges removed (pics c/), committed; left: review of cut.diff, before cutC + Cinematic, body, merge main, run-all, PR
r72: course bent through arches (review found piers), pics d/ ok, committed+pushed; left: before ku, 2nd review, body, merge main, run-all, PR
r72: run-all started 08:xx on merge 6f8a0fab8, log r72/runall.log, body ready; then push, mkpr, PR. Meanwhile wt73 hook-in (no build)
r73 (wt73) hooked in, review agent running, not built; r74 (wt74) hooked in on top of wt73, pushed, not built/reviewed
r74 reviewed once+fixed. wt74 contains wt73 fully: consider ONE PR for both (r73+r74) from wt74 to save a test run. r72 run in progress
r75: Stenpiren row 219 (wt75, claude/t08-stenpiren-steps): posts, poles, pillar, mast, banded dock edge coded+pushed, unbuilt/unseen; steps (0.7 m level) not done: needs terrain, note in PR
