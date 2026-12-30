# Blender for the browser game: what it is good for (T37)

| Trial | Worth it? |
|---|---|
| Light baked for the streets | No, see below |
| Pictures of trees with real leaves, 15 m and further away | **Yes, in the game**: [Trees](#trees-in-the-middle-distance) |
| Edges, dirt and worn paint on the parts of houses | No, but the parts themselves are: [Parts of houses](#parts-of-houses) |

**Light baked in Blender is not worth it for the streets of the game: once the brightness is right, the picture with it is hard to tell
from the one without, and the inner city would cost an estimated 180 MB of download.** Blender is worth it as a yardstick: it shows
what a view would look like with perfect light, and that says work on geometry and materials pays more. Nothing of that trial is in the game.

The trial street is Haga Nygata, box -560,940 to -340,1040 (2.2 ha). All times are from a machine with 4 cores and no graphics card.

## What was tried

The game gives every surface the same even light from the sky, wherever it stands. In a real street the foot of a wall sees less sky than
its cornice, and a wall in the shade gets warm light from the sunny one opposite. A coarse 3D grid can hold that. Two ways to fill it:
**baked** in Blender and downloaded, or **worked out in the game** from a map of roof heights, in a worker.

Each was compared with the same view lit by Cycles, which follows every ray through the same geometry. Only the indirect light is compared:
sky, and light sent back by walls and ground. *Brightness*: 1 is right. *Off by*: how far the pattern is off once the brightness is right, in
stops; 0 is right. Averages of 8 x 8 pixels.

| View, time | Even light (the game) | Baked grid, 2 m | Worked out in the game, 2 m |
|---|---|---|---|
| Haga Nygata (-447,987), 13:00 | 1.74, off by 0.47 | 1.09, off by 0.34 | 0.73, off by 0.35 |
| Haga Nygata (-447,987), 19:15 | 2.34, off by 0.44 | 1.12, off by 0.27 | 0.82, off by 0.33 |
| Further east (-395,989), 13:00 | 2.52, off by 0.51 | 1.26, off by 0.35 | 1.20, off by 0.40 |
| Further east (-395,989), 19:15 | 2.82, off by 0.49 | 1.26, off by 0.32 | 1.13, off by 0.36 |

| | Baked, 2 m | Baked, 1 m | Worked out in the game |
|---|---|---|---|
| Making it, trial street | 49 s, two sun positions | 8 to 9 min, six sun positions | 0.4 to 1.3 s |
| Making it, inner city (900 ha, estimate) | about 6 h | about 55 h | nothing |
| Download, trial street | 0.45 MB | not packed | 0 |
| Download, inner city (estimate) | about 180 MB | far more | 0 |
| When a house changes, or for another hour of sun | bake again | bake again | nothing to do |

- The finer grid gained little: off by 0.25 to 0.35 stops in an earlier run, where the 2 m grid was off by 0.30 to 0.35.
- **A lightmap was not built.** The Cycles picture has the right light in every pixel, so it shows the most a lightmap could give. It would
  need a second set of texture coordinates for every wall, and would be many times larger than the grid.
- A value per corner was ruled out without a trial: walls are large plain rectangles, with corners only at their ends.

## Why it is not in the game

So the grid is nearer to the truth by a third or so. But:

1. **The even light is too bright on purpose.** Eyes and cameras open up in a narrow street, and the game's brightness was set from photos. With the
   true amount, the paving of Vallgatan (-277,445) went from `#817d7a` to `#353331`, where photos of asphalt in shade have `#6b6465` to `#727678`.
2. **With the brightness put back, little is left to see.** Vallgatan then has `#6d6967`, Andra Långgatan (-1126,902) `#7b7774`. In 8 of 14 pairs
   in Standard fewer than a third of the pixels change by more than 8 of 255. The rest are mostly the narrowest streets at 19:15, and what changes
   there is mostly that they get darker. Squares, quays and wide streets look the same.
3. **It costs something.** Without a graphics card a frame took about 13% longer in Standard and 6% in Cinematic, with a wide scatter; not measured on a
   real one. All materials need two more textures. Gateways got too dark, because their colours are already painted dark for the even light.

The version that ran in the game is commit `348047e737` in pull request #651 (`src/features/baked-light.js`, `src/core/street-light.js` and a test): both
levels, any time of day, no visible jump while riding, load time unchanged. Worth another look when walls have real depth.

## What still separates the picture from a photo

Cycles with the game's own geometry and colours is the best that light alone can do. Next to a real photo of the street that picture is
still easy to tell apart. What is left, in this order, by eye:

1. **Geometry.** Walls are flat with sharp edges, and windows, doors and signs have little depth. Real panelling, frames and gutters catch
   light and throw small shadows.
2. **Materials.** The same few bricks and planks repeat, too clean and too even: no patches, stains or repairs.
3. **Light.** The smallest part.

## Trees in the middle distance

From 16 to 22 m on, a tree in Standard is one upright card with a picture of it (`src/features/trees/cards.js`). The game used to draw these
pictures itself, from its close-up model: about 230 flat cards with leaves on them. They now come from Blender, where 23 000 to 62 000 single scanned
leaves grow on the same twigs. Two files hold eight trees from eight sides:

- `trees-colour.webp`: the colour under an even sky. It is dark inside the crown because little sky reaches there.
- `trees-sun.webp`: how much sunlight comes back from each point, for any place of the sun. It is fitted to eight suns that Cycles rendered, so
  it holds the shadow the crown throws on itself and the light through the leaves. The normal and depth pictures of the first plan were not needed.

| | Drawn in the game | From Blender |
|---|---|---|
| Real crowns appear, after the game is playable (Standard, no graphics card, two runs) | 35 and 38 s | 32 and 33 s |
| Download | 0 beyond the leaves for close trees | 0.77 MB for four trees, 1.3 MB for six, 1.45 MB for seven, 1.6 MB for eight |
| Draw calls, frame time | | the same, within the scatter |
| Making them | in the game, every time | 33 min for six, once |

So the gain is in how the trees look, not in how soon they are there.

What to know before making more:
- The colour is raised a little for leaves (`GAINS` in `pack_pictures.py`), and since T36's third round it has more red. In five photos of the city's
  parks and hills by day, leaves of middle brightness have 1.03 to 1.10 times as much green as red; the game had 1.2 to 1.5. Change `LEAF` in `trees/close-up.js` with it.
- WebP below quality 80 smears the leaves.
- When `SHAPE` in `close-up.js` or the wood of the lime changes, make them again, or a tree changes shape as one rides up to it. Those from the air, too.

```sh
npm run build && mkdir trees && node pipeline/blender/export-trees.mjs trees
for t in linden birch spruce linden-forked linden-full linden-oval pine woodland; do ~/bvenv/bin/python pipeline/blender/tree_pictures.py ${t%%-*} trees/$t.bin trees/$t; done
~/bvenv/bin/python pipeline/blender/pack_pictures.py public/materials/trees trees/linden trees/birch trees/spruce trees/linden-forked trees/linden-full trees/linden-oval trees/pine trees/woodland  # prints OUTLINE
```

### From the air and in the distance

Beyond the upright cards, and everywhere once the camera is 20 m up, a tree is a card that faces the camera (`src/features/trees/above.js`), with
the same eight trees seen from eight sides and from 5, 22, 42 and 66 degrees above the horizon. Between two of these the shader blends. This replaces a shape
of 26 triangles that looked like a green ball, with two triangles. `trees-above-colour.webp` and `-sun.webp`, 0.75 MB together, hold the same things as the two files above.

- Blend the heights, don't let patches of leaves change over one by one: at the edges of such patches the graphics card reads the smallest mipmap, and the crowns get holes.
- It takes 35 minutes for the eight trees on four cores.

```sh
for t in linden birch spruce linden-forked linden-full linden-oval pine woodland; do ~/bvenv/bin/python pipeline/blender/tree_pictures.py ${t%%-*} trees/$t.bin trees/$t --up 5,22,42,66 --samples 24; done
~/bvenv/bin/python pipeline/blender/pack_pictures.py public/materials/trees-above trees/linden trees/birch trees/spruce trees/linden-forked trees/linden-full trees/linden-oval trees/pine trees/woodland --above  # prints BOXES
```

## Parts of houses

The game has eight light parts that stand out from a front: window boards, sills, gables, mouldings, a door frame, a cornice, a pipe
(`src/features/house-kit.js`, T34). Blender gave them rounded edges, wood grain, dirt in the corners and chipped paint, as two pictures for all
eight. Compared on the wooden houses with stone or brick ground floors on Haga Nygata, at 3 m (-451,985) and 15 m (-462,986):

| | What one sees | Costs |
|---|---|---|
| The parts alone, against the painted trim of today | A clear gain at 3 m and 15 m: gables, sills with brackets and cornices that throw shadows | 30 to 40 draw calls and about 0.5 to 0.7 million triangles in that street |
| The parts with the bake, against the parts alone | Hardly anything: at 3 m the mouldings are drawn a little sharper, at 15 m nothing | 140 kB of pictures, heavier geometry with texture coordinates, 4.5 min of baking |

Why so little: a rounded edge of 5 mm is one pixel wide at 3 m. The photographed paint that is already on the parts shows more surface than the bake.
Looked at in Standard at 13:00 and 19:15, and in Cinematic at 3 m at 13:00. Not tried: 22:30, frame time, and baking the boards of the upper storeys
and door leaves; the boards start 4 m up, so what holds for the parts at 3 m holds there even more.

**Worth doing instead (T07):** put the parts on Haga Nygata with `ctx.houseKit.dress(...)`. First see to three things: the moulding between the storeys
stops at gateways, the painted sill shows below the new one, and the frame time needs measuring on a real graphics card.

The trial ran in the game at commit `a8ff8c6ef9` (`?kit=kit` and `?kit=worn`). To bake again:

```sh
npm run build && mkdir kit && node pipeline/blender/export-kit.mjs kit/kit.json
~/bvenv/bin/python pipeline/blender/bake_kit.py kit/kit.json kit
```

## How to run it again

Blender comes from PyPI as `bpy` and stays outside the repository. Run everything from the root of the repository.

```sh
python3.13 -m venv ~/bvenv && ~/bvenv/bin/pip install bpy numpy pillow OpenEXR
npm run build
node pipeline/blender/export-scene.mjs haga.bin -560 940 -340 1040       # the solid geometry of the running game
node pipeline/blender/export-view.mjs view -447 987.5 268 4               # x z yaw pitch: camera, lights, bare colours
~/bvenv/bin/python pipeline/blender/bake_grid.py haga.bin baked.npz -560 940 -340 1040 --cell 2 --high 2 --suns 13,19.25
~/bvenv/bin/python pipeline/blender/target.py haga.bin view.json view-albedo.png out --grid baked.npz
```

`target.py` prints the first table and writes the pictures: `-true` (Cycles), `-flat` (the game) and `-baked`. Leave out `--grid` to only see a view in perfect light.
