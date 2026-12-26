T06, where things stand, 26 December, 12:50 UTC. This branch is only a safe place for notes and tools: never merge it.

**claude/t06-less-memory** (main merged at 635024599; types and quick tests pass; run-all NOT run; no PR). Text for the PR: pr-mem.md. Numbers in it are measured.
OPEN, must be settled before the PR: more frames over 100 ms in the test rides (tour.mjs, Standard, 40 s a leg), those without garbage collection:
main 9, 8 (rounds 3, 4); branch 14, 21, 31 (rounds 3, 4, 5). All: main 17 15 21 23, branch 26 31 24 31 45. So it is most likely true, not noise.
Packing while riding: 440 to 550 ms in all, over 3,500 meshes; the largest 7.6 ms (playground 16,887 corners, shops-standing 84,764). The copies of trees grow 13 times
(trees-above and trees-far to 32,768). To try first: pack only while the city loads (what is laid near the rider is small); begin the copies of trees larger; then rides again, main and branch in turn, at least 3 each.
Build for measuring: npx vite build --outDir ../builds/<name> --emptyOutDir --minify false. The scripts expect builds/ beside them.
Photos for the PR: lime-me0.png, lime-me3.png (node scripts/pr-photos.mjs ... "Avenyn, Standard, 13:00" --at=545,800).

**After that:** Cinematic's textures (2.1 GB), letting arrays go after the upload (raycasts read normals), a really lighter version behind ?light.
**claude/t06-long-frames**: paused, pushed: merge main, rides, pictures (graves at 2400,1500), second review, run-all, PR.
**Opt-in reports to Sentry**: not begun; waits for the owner's own yes in T06's session.
