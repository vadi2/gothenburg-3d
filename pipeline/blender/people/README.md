# People built in Blender

`woman_01` to `_06` and `man_01` to `_06` in `public/cinematic/people/` are bodies of MakeHuman with clothes, most sweaters draped as cloth, on the skeleton of the
photographed people, so every recorded movement fits. Cinematic only.

| Step | What it does |
|---|---|
| `cast.py` | The people: body, face, skin, clothes, what is draped, colours. Add a person here; `<who>` is their key |
| `person.py <who> blend/<who>` | Body, face, skin, hair and clothes, with the add-on MPFB |
| `drape.py <who>` | Lowers the arms, lets sweater or shirt fall over a smooth shape round body and trousers. Reads and writes `blend/<who>.blend`, `blend/<who>-draped.blend` |
| `export.py <who> <folder>` | One mesh, one picture of 3072 x 2048; bakes the shade between hair, chin, lids and folds into it. Lays a bob close to the head and in locks (`bob` in cast.py), takes painted light and stains out of bobs and short hair, ends it in loose locks, draws short hair close to the head (`crop`) and covers it with tufts, paints folds into plain tops and trousers, stubble along the edge of short hair and soles on leather shoes, puts a T-shirt or skin under an open collar, leaves out the trousers under what hangs over them, blanks what no triangle uses, and notes how far each point of the face goes when the lids shut, the mouth smiles or opens |
| `node pipeline/build_lifelike.mjs <folder>` | Fits it to the skeleton `Bip01`, makes three detail levels (only the nearest has the locks and a face that moves), writes the `.glb` and its line in `people.json` |

Needs Python 3.13 with `bpy` 5.x, `numpy` and `pillow`; the add-on MPFB 2 from extensions.blender.org; the asset packs of MakeHuman unzipped
under `$PACKS` (system assets, skins01, skins02, hair01, shirts01, shirts02, pants01, pants02, shoes01, shoes02). Four people take about 10 minutes on 4 cores.

**Another figure** (other tool, other body) needs only a `mesh.json` (with `name` and `sex`) and `mesh.bin` as `export.py` writes them, and the same places in the picture:
`SPOT` in `export.py`. `mesh.bin` has, per part: places (3 floats a point), bones (4 integers), weights (4 floats), the face (8 floats, see `features` in
`export.py`; 0 where nothing moves), then triangles (3 integers) and their places in the picture (6 floats). `src/features/people/face.js` moves the face. The shader in `src/features/people/scanned.js` (`FINE`) tells skin, eyes, hair, shoes and cloth apart by those places.
A new name also needs a line in `CAST` there and its licences in `credits/t13.html` (`CLAUDE.md`, rule 5).

What went wrong on the way, so that nobody repeats it:
- Garments of separate pieces fall apart as cloth: use one-piece ones. Trousers with modelled folds look better left alone.
- Arms close to the hips drag the cuffs off the wrists; cuffs are pinned and the arms held a little out.
- The clear dome over the iris covers it in a game; it is dropped and the shine is the shader's.
- The body under the clothes is never exported.
- Trousers of under 4000 points crumple into spikes above the shoe and end in a jagged hem: `rounded` in `export.py` evens them out below the knee and cuts every face into four.
- A sleeve whose weights change from upper to lower arm within 3 cm folds over itself at the elbow, a hard dark line: `add` in `export.py` spreads the bend over 16 cm. Cloth crumpled where the arm came down: `calm`. A hem in points: `hung`; one that breaks into steps while walking: its weights are evened out in `add`, and `swing` (up to 1) lets a long top follow the thighs.
- Whatever lies on the skin draws a dark line along its edge in the baked shade: the chest skin under an open collar is baked by itself.
- The hem of a sweater rolls up over the waistband of some trousers: `hem=.7` holds it.
- Cloth on the body itself folds along the edge of the chest muscles, sinks between the buttocks and hangs on belt loops: it falls on a smooth
  shape instead, whose level slices are convex and which reaches round the trousers.
- The collarbones: aligned bone by bone with the photographed people, the movements lift the shoulders to the ears. `build_lifelike.mjs` takes the average idle pose as their rest,
  and 14 degrees lower (`SLOPE`): `drape.py` turns down the arms alone, and with collarbones still raised everybody seemed to wear shoulder pads.
- The shoulders: measured over both arms, standing, 38 to 43 cm for the women and 44 to 52 cm for the men, by height, as the photographed people have them (`measure-shoulder-dist`, `torso-scale-horiz`
  in `cast.py`). With narrower ones, as they were until 30 December, heads look too large and jumpers hang like sacks.
- Under a long sleeve there is no arm but the last 10 cm: a bent elbow comes through the cloth.
- Folds painted along lines of equal noise close into rings, like stomach muscles or the shell of a tortoise. `folds()` in `export.py` draws long ones that begin and end.
- Curls on the mesh of `afro01` show its grid; the picture of curls on `short01` does not.
- Hair to the chin (`bob01`, `bob02`, `short03`) covers an eye: look at a face from both sides first.
- A T-shirt modelled to be tucked in ends in a jagged edge and stretches over the hips: `long` levels and lowers its hem, `wide` gives it room, `iron=1` calms the cloth.
- The window of the face in the picture of the skin reaches over parts of the left hand: `export.py` tells them apart by their bones.
- **Black blotches on trousers** came from their own normal map, not from the picture or the baked shade (only the dark spots right at the hem, on the shoe, were that; the lowest 10 cm are kept light): `calmer` in `export.py` limits how steep broad folds are, seams and weave stay.
- **Short hair** of MakeHuman is a shell: `short01` juts out over the forehead like the peak of a cap, and all of them look carved. `crop=.013` in `cast.py` draws it in, and `strands` grows 2200 tufts on it (twice as many short ones where it curls), roots darker than ends. `fade` paints stubble along its edge: not under a fringe that hangs low, there it becomes a brown band across the forehead.
- **A hood** as modelled lies wide over the shoulders like two stiff wings: `hood=1` in `cast.py` draws it in round the neck.
- **White shoes** vanish in the glare of the sun: they are made less white, and their parts clearer (`plain`). `shoes` gives them another colour.
- **Dyeing hides signs from the search for loud colours** (`loud`): a shoe that gets `shoes` needs a window in `plain` for every maker's sign. Look at the tongue in `colour.png`.
- **Tongue and laces** come through the front of a trouser leg: `beneath` in `export.py` keeps the points of a shoe under the cloth 8 mm behind it, and the faces across the hem 2 mm.
