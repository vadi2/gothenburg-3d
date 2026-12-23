# Blender for the browser game: what it is good for (T37)

**Baking the light of the streets in Blender for the player to download is not worth it: the game works out nearly the same light
by itself, everywhere, in about half a second and without a download.** Blender is worth it as the yardstick that shows what the
light should be, which is how that solver was made and is checked.

The trial street is Haga Nygata, box -560,940 to -340,1040 (2.2 ha). All times are from a machine with 4 cores and no graphics card.

## What was wrong with the light

Until now every surface got the same even light, wherever it stood. In Haga that is 1.7 to 2.8 times as much as really gets
into the street, and it lacks the pattern: dark at the foot of the walls and lighter towards the cornice, warm where a sunny
wall stands opposite. Squares, quays and wide streets were nearly right already, and look nearly the same now.

## Three ways to get it right

Each is compared with the same view lit by Cycles, which follows every ray through the same geometry. Only the indirect light
is compared: sky and light sent back by walls and ground. Sun and shadows are live in all of them.
*Brightness*: 1 is right. *Off by*: how far the pattern is off once the brightness is right, in stops; 0 is right. Averages of 8 x 8 pixels.

| View, time | Even light (before) | Grid baked in Blender, 2 m | Worked out in the game, 2 m |
|---|---|---|---|
| Haga Nygata (-447,987), 13:00 | 1.74, off by 0.47 | 1.09, off by 0.34 | 0.73, off by 0.35 |
| Haga Nygata (-447,987), 19:15 | 2.34, off by 0.44 | 1.12, off by 0.27 | 0.82, off by 0.33 |
| Further east (-395,989), 13:00 | 2.52, off by 0.51 | 1.26, off by 0.35 | 1.20, off by 0.40 |
| Further east (-395,989), 19:15 | 2.82, off by 0.49 | 1.26, off by 0.32 | 1.13, off by 0.36 |

| | Baked, 2 m | Baked, 1 m | Worked out in the game |
|---|---|---|---|
| Making it, trial street | 49 s, two sun positions | 8 to 9 min, six sun positions | 0.4 to 1.3 s in a worker |
| Making it, inner city (900 ha, estimate) | about 6 h | about 55 h | nothing |
| Download, trial street | 0.45 MB | not packed | 0 |
| Download, inner city (estimate) | about 180 MB | far more | 0 |
| Sun | the baked hours only | the baked hours only | any time of day |
| When a house changes | bake again | bake again | nothing to do |

- The finer grid gains little: in an earlier run it was off by 0.25 to 0.35 stops where the 2 m grid was off by 0.30 to 0.35.
- **A lightmap was not built.** The Cycles picture has the right light in every pixel, so it shows the most a lightmap could give.
  It would need a second set of texture coordinates for every wall, and would be many times larger than the grid.
- A value per corner was ruled out without a trial: walls here are large plain rectangles, with corners only at their ends.

## What is in the game

`src/features/baked-light.js`, in both levels. The graphics card draws a map of roof heights (1 m) around the rider,
`src/core/street-light.js` looks from every cell in 16 directions in a worker, and all lit materials read the result from two small
3D textures: 256 x 256 x 44 m in cells of 2 m. It replaces the hemisphere light only. `?baked=0` turns it off.

- It starts after the city is playable. Load time against `main`: +4%, +6%, +4%, +1%, -2% in five pairs, which is noise.
- No extra draw calls. Two more textures per material: at most 10 in Standard and 12 in Cinematic on the trial street, of the 16 every device has.
- The next grid comes after 24 m of riding. The game waits 4 to 8 ms for it, spread over a few frames. The picture before and after
  differs by at most 1 of 255.
- Frame time without a graphics card, 16 pairs: +13% in Standard (1280 x 720) and +6% in Cinematic (640 x 360). These numbers scatter
  widely (a quarter of the pairs were faster with it). It has not been measured on a real graphics card.
- On purpose it is not quite the true light: eyes open up in a narrow street, so up to 1.6 times is given back there (`OPENS_UP`).
  The table shows the light without that. At night only 30% of it counts, because the even light then stands for lamps and windows.

Its limits: a house counts as solid from the roof down, so an open ground floor gets no light from the side. Canopies and trees do not
count. Gateways keep the even light, because their colours are already painted dark. From 60 to 110 m up it fades out.

## What still separates the picture from a photo

Cycles with the game's own geometry and colours is the best that light alone can do. Next to a real photo of the street
that picture is still easy to tell apart. What is left, in this order, by eye:

1. **Geometry.** Walls are flat with sharp edges, and windows, doors and signs have little depth. Real panelling, frames and
   gutters catch light and throw small shadows.
2. **Materials.** The same few bricks and planks repeat, too clean and too even: no patches, stains or repairs.
3. **Light.** With this change, the smaller part. Missing are the soft contact shadows under small things and the coloured light that one
   particular red or yellow wall sends back; the game counts all walls as the same grey.

So for photorealism, work on geometry and materials pays more than better light.

## How to run it again

Blender comes from PyPI as `bpy` and stays outside the repository.

```sh
python3.13 -m venv ~/bvenv && ~/bvenv/bin/pip install bpy numpy pillow OpenEXR
npm run build
node pipeline/blender/export-scene.mjs haga.bin -560 940 -340 1040       # the solid geometry of the running game
node pipeline/blender/export-view.mjs view -447 987.5 268 4               # x z yaw pitch: camera, lights, bare colours
~/bvenv/bin/python pipeline/blender/bake_grid.py haga.bin baked.npz -560 940 -340 1040 --cell 2 --high 2 --suns 13,19.25
~/bvenv/bin/python pipeline/blender/game_grid.py haga.bin game.npz -560 940 -340 1040 5.5       # 5.5: the base bake_grid.py printed
~/bvenv/bin/python pipeline/blender/target.py haga.bin view.json view-albedo.png out --grid baked.npz --grid game.npz
```

`target.py` prints the table above and writes the pictures: `-true` (Cycles), `-flat` (before), `-baked` and `-game`. After a change in
`street-light.js`, run the last two lines. `node tests/street-light.mjs` checks the solver where the answer is known.
