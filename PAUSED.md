# T02 (trees), paused 31 December 2026, 10:32 UTC

**Delete this file before any PR.** This branch is commit cb5d262adb8e7dd98b6d32f21ee2a4c6a3b9d34ba4f631b206157e399965c3d2 plus this file.

## Done
Rounds 2 to 61 are merged (the last: #2854). Round 62 is finished, reviewed and pushed as commit cb5d262adb8e7dd98b6d32f21ee2a4c6a3b9d34ba4f631b206157e399965c3d2 on
`claude/t02-scandinavium-pines-kungstorget-kungsportsbron-rapids` (it has main of 10:20 UTC in it). Its full test run was going when this was written.

## Next
1. Is there a PR for that branch? If it is open or merged, there is nothing to do for round 62.
   If not, the test run did not pass or was cut off: merge main, run `node tests/run-all.mjs`, put its line in place of "Tests: all pending"
   in the text below, push, open the PR, switch auto-merge on.
2. `docs/found/t02.md` has one line: sunk stems show from above.
3. Leads: blurry dark crowns of trees near by in Slottsskogen (-1300,1960 facing yaw 220); Eriksberg's thicket in separate round bushes;
   shrubs in front of the belts in Trädgårdsföreningen; rows 180, 188, 178, 81 of worst-first.md; issue #1422 for T02; a really weeping crown.

## Text of the PR for round 62
Title: Trees by Kungstorget, Scandinavium, Kungsportsbron, the Palm House and Liseberg's rapids after the photo of 2025 (T02)

**The trees at five well-known places now stand where the city's aerial photo of 2025 shows them, about as high as their shadows say** (rows 181, 331, 339, 355 and 241 of `worst-first.md`).

- **Kungstorget** (row 181): two curved rows of 20 trees, about 11 m high, whose crowns touch or nearly do, with the gaps where one walks in. Before: 30 small ones standing apart, four of them out on the open square. Left of the row: the low wall (T46) and the setts (T16).
- **Scandinavium** (row 355): eight round pines about 9 m high in place of narrow dark cones.
- **Kungsportsbron** (row 331): a large tree of about 15 m with leaves nearly to the ground, and a broad bush by the bridge. It is a closed crown, not a weeping one: there is no such model.
- **The Palm House** (row 339): the two largest crowns behind the fountain are about 17 m high. The row says 20; their shadows say 13 to 17.
- **The rapids in Liseberg** (row 241): the 38 evergreens there are broad pines, not slim cones, and the leafy trees among them are no longer drawn as white birches. Pines whose real place is in the game's channel stand on the bank or are left out.


**Before | After** Kungstorget, Standard, 19:15
![Before and after: Kungstorget, Standard, 19:15](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t02-round-62/20261231101945-19725.jpg#at=95,570)

**Before | After** Scandinavium, Standard, 19:15
![Before and after: Scandinavium, Standard, 19:15](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t02-round-62/20261231101948-19789.jpg#at=1228,765)

**Before | After** Liseberg's rapids, Standard, 19:15
![Before and after: Liseberg's rapids, Standard, 19:15](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t02-round-62/20261231101951-19854.jpg#at=1660,1420)

**Looked at:** eight cameras in Standard, from above and from the ground, at all five places; no page errors. Cinematic was not looked at.

**Cost:** frame time without a graphics card, before and after in ms, one run each: Kungstorget 1135/1187 and 1576/1219, Scandinavium 1047/1046, Kungsportsbron 1353/1371, the Palm House 1099/1077, the rapids 1245/1275. Load time in the same runs 205 and 202 s. No new download.

**Review of my own change** by a separate agent found three faults, all repaired: 11 pines at the rapids never got planted, because their places lie too near the channel; five old trees on Kungstorget had been left beside the new ones; the tree by Kungsportsbron hung over the cycle path, and stands 2.4 m nearer to the water now, where its crown is in the photo.

**Found on the way** (written down in `docs/found/t02.md` for a later round): from high up, the part of a stem that is sunk into the ground is drawn as well.

Tests: all pending

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV7exv17KMqosEax9Dn
