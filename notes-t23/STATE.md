# T23, paused 26 December 12:50 UTC at 94 % of the weekly limit. This branch is only a note: never open a PR from it.
- Code: branch `claude/t23-tradgardsforeningen-gatehouse` (725bc8e96). Built, reviewed, repaired, pictures looked at (13 cameras, day and night). Types: no faults. Rides 48/48 free, taken BEFORE the review's repairs: ride again.
- Not done: merge origin/main, `node tests/run-all.mjs`, the PR (text in pr91.md: fill in @CHECKS@, @LOAD@, @PHOTOS@ from photos91.md, @TESTS@).
- Load, one build at a time (solo.mjs; load-compare runs out of memory with two): base 146.8 and 159.9 s, new 153.8 and 145.2 s: no difference. Peak browser memory 7.6 to 7.8 GB for both. Draw calls the same within 4.
- Open question: is that load time and memory from `main` or from a slow machine? Yesterday's build was not measured. Two browsers at once were killed for lack of memory, so run-all with --jobs=2 may need --jobs=1.
- For docs/found/t120.md, in a text-only PR: Grindstugan (350,428): built in 1902 as the gatekeeper's cottage, with a small guard's hut; now a café. Source: the county's care programme for Trädgårdsföreningen, pages 86 and 87 (address in docs/reference/photos.md, [tradgard]). Architect not looked up.
- Next after this: worst-first.md; Norra Biskopsgårdens kyrka (-4215,-1345), check docs/team-b.md first.
