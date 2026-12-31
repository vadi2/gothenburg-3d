# T14 (traffic), paused 31 December until the weekly reset on 5 January

## Ready but for the full test run: branch `claude/t14-narrowing` (84dc7f723), no PR yet
- Where two one-way streets become one at a small angle (21 places), cars fall in behind each other (`zipOf`, `zipBehind` in `src/features/traffic.js`).
  On Dag Hammarskjöldsleden (-1407, 3177), in five minutes of game time: 36 pairs that drove through each other, now 0.
- Where a street gets narrower, cars move over before the kerb does (`KERB` in `src/traffic/walls.js`): over by more than 0.2 m on 27 lanes (at most 1.07 m), now on 4 (at most 0.30 m).
- `tests/queues.mjs`: two new checks, both fail on `main` (261aa8219) and pass on the branch. All of `queues` passed on the last code, before `main` was merged in; `types` passed after it.
- Reviewed. Found: cars braked hard where the merging begins (44 to 49 times, against 22 to 32 without the change). Now they drop back gently (29 to 35, in the reviewer's simulation).
  Left: a car at a zebra on one arm may hold up those on the other a little early.
- The full test run was stopped for the pause: no result, no "Tests:" line.

**Next:** merge `main` once, `node tests/run-all.mjs`, put its line in the PR, push, open the PR with auto-merge. The pictures for it, taken and looked at:

**Before | After** Dag Hammarskjöldsleden, Cinematic, 13:00
![Before and after: Dag Hammarskjöldsleden, Cinematic, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t14-narrowing/20261231113137-31209.jpg#at=-1400,3165)
**Before | After** Thorild Wulffsgatan, Cinematic, 13:00
![Before and after: Thorild Wulffsgatan, Cinematic, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t14-narrowing/20261231113140-31274.jpg#at=-985,3200)

## After that
The open lines in `docs/found/t14.md`: Partihandelsgatan, the lights at Kämpegatan, corners at Gundla Mosse, Dukatsgatan into Högsboleden (its street has two directions, so the new rule does not
reach it), Mariebergs kyrkogård. Also seen: two lanes become one within 4 m on Högsboleden (-2010, 3385), one pair 0.76 m deep. Later: a bus of 18 m with a joint.

## Delete before a PR
This branch is `claude/t14-narrowing` plus this file and `paused-t14/` (own measuring scripts; paths in them point to the old scratchpad, `S`). Open the PR from `claude/t14-narrowing`, not from here.
