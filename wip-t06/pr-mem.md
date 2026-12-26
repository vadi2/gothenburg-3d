On a computer with 16 GB of memory the game crashed. This takes about 0.85 GB less while riding, at both levels, with the same picture. Part of #2003.

**Measured** (tab and graphics process together, headless, one run each, without a graphics card, so what would lie on the card counts here too; `main` at 0734a6647 against this branch before the last merge):

| MB | Standard, 1280×720 | | Cinematic, 1920×1080 | |
|---|---|---|---|---|
| | before | after | before | after |
| highest while loading | 6731 | 6385 | 9696 | 8880 |
| highest while riding through five places | 6998 | 6149 | 10516 | 9639 |
| arrays in the tab, city ready | 2995 | 2441 | 3121 | 2539 |
| buffers on the graphics card, after the ride | 1143 | 905 | 1512 | 1195 |

**The aim** is that Standard loads and rides with other programs open on 16 GB, which I take to be 4 GB in all. This is not there yet. Next: what is still kept in the tab after it has gone to the graphics card, Cinematic's 2.1 GB of textures, and a version that is really lighter.

**What takes less** (`src/core/pack-geometry.js`)
- Normals and colours in 16-bit numbers instead of 32. `perf.js` does it for whatever reaches the scene, so nobody has to change a feature. One byte would be too coarse for normals: bricks are laid out along them.
- Our own models (`landmark-kit.js`) have each corner once instead of once per triangle.
- The copies of what is refilled in every frame begin with room for 1,024 and grow. Before, three copies had room for all 350,000 trees.
- Canopies and passages let go of the arrays they were built in.

**A trap, for whoever packs next:** graphics cards have no format of three small numbers. The browser then makes a copy of its own for every map tile that shares the corners: 20 MB of colours became 170. So there is a fourth number, and `wideFormats()` has WebGL read it. `main` had such colours in the landmarks and motorway rails already.

**Repaired on the way:** the lime trees up close never got their sculpted trunk on `main`: the copy that is drawn kept the old one (3,354 corners instead of 29,586). Now they do, see the pictures.

@@PHOTOS@@

**Looked at:** eight views at both levels, before and after, 19:15: Avenyn, Haga, Gustaf Adolfs torg from the street and the air, the canal, the E6, the towers at Korsvägen, the whole city from 700 m. Different are only people, traffic and leaves in the wind. @@SMOKE@@

**Load time:** 114 -> 105 s (Standard), 137 -> 136 s (Cinematic), one run each, software drawing
**Stutters:** NOT SETTLED, see notes.md

**Review:** found two true faults, both repaired and tested in `tests/pack-geometry.mjs` (each check fails without its repair): wheels and feet missed about half of the packed pavements, and a lime tree's leaves lost their light when it got its trunk. Its six simplifications are in.

@@TESTS@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV6cLP9qVCACf1WSWSf
