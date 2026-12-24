# People built in Blender

`woman_01` and `man_01` in `public/cinematic/people/` are bodies of MakeHuman with clothes that were draped as cloth, on the skeleton of the
photographed people, so every recorded movement fits. Cinematic only.

| Step | What it does |
|---|---|
| `person.py <who> <out prefix>` | Body, face, skin, hair and clothes, with the add-on MPFB. The two people are described at the top of the file |
| `drape.py <who>` | Lowers the arms, lets the sweater fall over body and trousers. Reads and writes `blend/<who>.blend`, `blend/<who>-draped.blend` |
| `export.py <draped.blend> <folder> [eyes=] [top=] [legs=] [skin=] [hair=] [plain=1]` | One mesh, one picture of 3072 x 2048; bakes the shade between hair, chin, lids and folds into it |
| `node pipeline/build_lifelike.mjs <folder> <name> <f\|m>` | Fits it to the skeleton `Bip01`, makes three detail levels, writes the `.glb` and its line in `people.json` |

Needs Python 3.13 with `bpy` 5.x, `numpy` and `pillow`; the add-on MPFB 2 from extensions.blender.org; the asset packs of MakeHuman unzipped
under `$PACKS` (system assets, skins01, skins02, hair01, shirts02, pants02, shoes02). Both people take about 5 minutes on 4 cores.

**Another figure** (other tool, other body) needs only a `mesh.json` and `mesh.bin` as `export.py` writes them, and the same places in the picture:
`SPOT` in `export.py`. The shader in `src/features/people/scanned.js` (`FINE`) tells skin, eyes, hair, shoes and cloth apart by those places.
A new name also needs a line in `CAST` there and its licences in `credits/t##.html` (`CLAUDE.md`, rule 5).

What went wrong on the way, so that nobody repeats it:
- Garments of separate pieces fall apart as cloth: use one-piece ones. Trousers with modelled folds look better left alone.
- Arms close to the hips drag the cuffs off the wrists; cuffs are pinned and the arms held a little out.
- The clear dome over the iris covers it in a game; it is dropped and the shine is the shader's.
- The body under the clothes is never exported.
