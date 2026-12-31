# The city library's roof, Heden's worn pitch, the round place in Kungsparken

Read off the city's aerial photos of April 2025 and of 2021 (Ortofoto, CC0), the fountain also from photos on the ground; compared in Standard on 99aea72a0, 14:00. **Seen** unless marked (a) = assumed or (d) = in the map or the source code, (w) = written in the source named.
Places in metres, x east, z south.

## The city library on Götaplatsen, roof (755,1035; row 209)
`src/features/landmarks/city-library.js` calls its roof a guess. *Game*: one flat brown-grey lid with a cream edge, on it a low bare box with a row of slats, and a single blue pane, 12 x 10 m, lying flat.
In the model's own frame (x along the side to the park, z towards Götaplatsen, as `BODY` and `roof()` have it), measured in both years, about 1 m exact:

- **The box is in the right place, but its eastern wing is missing**: x -12 to 10, z -6 to 16 in the game; real x about -12 to 10, z -6 to 18, about 2 m high (a, from its shadow).
  A wing as high as the box goes on eastwards, x 10 to 23, z 1 to 19, plain, only a narrow pale strip between them. Round the other three sides runs a lower step, 2 to 4 m wide.
- **On the box and the step**, missing in the game:
  - **44 small round glass domes** in a close block, 4 rows of 11, x -9.7 to 7.8 and z 3.5 to 9.4: about 1.75 m from one to the next both ways, each some 1.2 m across;
  - **14 larger domes** (about 1.6 m) loosely round the block. To the park: x -8.4, -4.5, -0.7 at z -2.8 and x -9.3, -5.8, -2.4, 1.1, 4.5 at z 1.3. To Götaplatsen: x -9.6, -6.1, -2.7, 0.8, 4.3 at z 11.5, and one at -2.1,15.4;
  - some fifteen more of the larger ones in a line on the lower step, 1 to 2 m from its outer edge: 6 along the park side, 2 on Avenyn's side, 6 at z 20 on the side to Götaplatsen (x -14.5, -9, -3.4, 2.6, 9.8, 15.9), one or two in the eastern corner.
  - Vents, thin, with clear shadows: at -10.5,15 and -6.7,17 near the corner to Avenyn and Götaplatsen, and at 8,1.5 and 8,11.5. A small brown-pink hut at 12,4.
- **Towards the park the roof is another one**: dark grey felt, `#616d76` in 2025, `#828b8b` in 2021, x -14.5 to 14, z -29 to -14, with a pale rim, perhaps 2 to 3 m above the edge of the house (a). Along its inner edge **eight roof lights in a row**, from x -12.5 to 9.5, at z -16.5, 3.2 m apart: blue-green glass in white frames, each about 2.3 m wide and 4.8 (west) to 3.9 m (east) long with its frame. A white box of plant, about 3 x 3 m, at 9,-23.
- **Roof terrace** in the corner to Avenyn and the park: x -24 to -15, z -30 to -14; brown-grey floor (`#a29d96` in 2021), closely set with tables, chairs and pots, orange deck chairs or parasols along the edge to Avenyn; a pale wall round it, about as high as the roof.
- **Everything else is pale grey sheet**, `#949fa8` in 2025, `#c7cbce` in 2021, in broad flat-sloping fields (a), without a cream edge as broad as in the game.
- The one blue pane in the game (x -16 to -4, z -21 to -11) does not exist.

## Heden's north-eastern field (713,443; row 210)
**Built, looked at on bc27509d8**: gravel, one plain piece of turf with cut corners, the lamp masts on both long sides. Left out: the worn white lines and the goal. *Game* below is how it was.

*Game*: a full football pitch, 104 x 60 m (d: `pitches.json`), of bright striped lawn with fresh white lines and two goals. Real, much the same in 2021 and 2025:

- **Two fifths are bare gravel**, the northern end and a strip along the next pitch: grey-pink `#a09996` in 2025, `#adaca9` in 2021. Smooth in 2021; in 2025 with trodden patches and pale puddles (a).
- **On the rest lies one old piece of artificial turf**, dull blue-green `#667e6f`, 65 m along Sten Sturegatan, 52 m at the north-western end, 66 m at the south-eastern: corners in 2021 730,414; 771,464; 721,504; 689,446.
  Along the next pitch a strip of gravel cuts into it: the edge runs from the western corner to about 705,468, then out to 699,473 and on beside the fence. By 2025 the western corner had worn away to 698,441.
  Its edge towards the gravel is frayed, sand blows over it.
  Only short worn pieces of white lines, no pitch one could read; one loose goal at (709,468) in 2025.
- **Lamp masts**, about 20 m high (a, from their shadows), slim, each with a short cross-bar of lamps at the top: along the fence to the next pitch at (652,421), (674,449), (695,477), (717,505), and towards Sten Sturegatan at (733,400), (756,429), (777,458). *Game*: none. By the other pitches stand more; not placed here.
- The pitch beside it (657,483) is right: new turf, clean lines, net fence.
- Between the great gravel field in the south-west and the pitches there is a **red running track** in a cage of net, new since 2021; T42 has pushed a branch for it (`t42-burgarden-yard-heden-track`), so it has no row.

## The round place in Kungsparken: Floras kulle (6.6,580; row 211)
Between the moat and Allén, where three paths meet. The map names the paths here "Floras kulle" and has a work of art at (6.4,580.7) (d); nothing in the game draws it.
*Game*: the floor of setts and the benches are built (looked at on bc27509d8), with pale strips across the floor that the photo does not show; the fountain is missing.

In the middle stands **a fountain**, *Flickan och sjötrollen* (the girl and the sea trolls) by Ivar Johnsson, 1919, its basin by the architect Arvid Fuhre (w: [Swedish Wikipedia](https://sv.wikipedia.org/wiki/Flickan_och_sj%C3%B6trollen), whose coordinates give the same point). Photos [floras-kulle] and [floras-kulle-girl]:

- **Basin**: round, speckled grey granite, lip in the light `#a6a0a9`, trolls `#6a6a71`, the side in shade `#3e3c3f` to `#545157`, waisted like a bell upside down, about 2.3 m across at the rim (measured on its shadow) and 1.2 m high (a), on a low plain ring of granite blocks. A rounded lip.
  Three **sea trolls** of the same stone hang over the rim at equal distances: a bearded head on the lip, folded cloth under it, a scroll at the foot. Water is said to run from their mouths into the basin (w); none runs in the photo.
- **Pillar and girl**: out of the middle rises an eight-sided pillar, broad and narrow faces by turns, like a square with its corners cut off, darker and browner than the basin (`#59535e` in the light, `#333039` in shade), some 0.4 m above the rim; the moulding under its cap hangs in a shallow arch over each face; on it a girl of dark, smooth **diabase** (w), `#525568` where it shines, `#252b3b` in shade, a little under life size, 1.5 m (a): bobbed hair, head bent, one hand at her chin, a long cloth from the hip.
  All of it about 3.1 m high (a; its shadow gives up to 3.5). She seems to face the moat, north (a). **A figure of our own in this manner, no copy**: the artist died in 1970, so the work is still protected.
- **Floor**: one round of stone about 13 m across, no lawn in it, `#a49c96` in 2025, `#b0aea6` in 2021 from the air, `#a6a5a2` in the photo. **Setts in rows with bands of larger rounded stones between them**, grass and moss in the joints. Round the foot of the basin a ring of smooth grey slabs, `#8b929c` to `#9ea3af`, darker where wet, about 3.5 m across (a).
  The paths that run into it are dark asphalt, with lawn between.
- **Benches** along its eastern edge: at least two, about (12.5,579) and (12.3,583), perhaps four (a), z 575 to 584. Big old trees stand close to the western half.
