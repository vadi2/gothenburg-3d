# T27 (C++ film renderer): state on 24 December 2026, 08:25 UTC
Unfinished work, kept on branch `t27-state` only; not meant for `main`.

What the user asked for: Avenyn was blurry and flickered, on the film page and in the 72-second video. They are waiting for the new video.

## Done
- #910 (merged): the live picture on the page is steadier and sharper. NOT yet published: the Renderer run on `main` (51539068182) failed because the city's export waited only 90 s.
- #939 (branch `t27-film-steady`, open, auto-merge on): export waits 240 s with the clock at 19:15; tree lights in films remember how much of them shows and are drawn at .8 pixel. Build, smoke, `gbg-test` and shaders passed locally.

## Running on GitHub without this session
- Film run 51543410571, branch `film/steady-avenyn`, 8 rays a pixel, 15 pieces, three at a time, estimated 4 to 5 hours from 08:15 UTC. The frames are kept for five days.

## Next
1. #939 merged? Then: Renderer run on `main` green, release `renderer-latest` new, the game's deploy after it, film page has the new version.
2. When all pieces are there, look at the frames (the city has changed since the last film: does a camera path run into something new?).
3. In `renderer/shots/film/cut.json`: run 51543410571, parts a b c, for 2-avenue (last 119), 3-headlights (119), 99-fog (139), 21-tram (149), 35-cafe (89). Push to `cut/<name>`, look at the film, measure flicker, send it to the user, PR for `cut.json`.
4. Open question: the live page's `shaders/sparks.wgsl` still draws lights at .55 pixel. Try .8 only if it still blinks; it costs sharpness.

## Measured
Four pictures of 2-avenue at 960x402, motion taken out (`flow.py`): before, 4 rays: mean 1.89, p99 10.5, detail 12.8. Now, 12 rays: 1.49, 5.1, 9.7. Grain alone is about 1.4.

`docs/t27-tools/` holds the measuring scripts; their paths point to the old scratchpad. Scenes are made again by `export.mjs`, `places.sh` and `film-scenes.sh`.
