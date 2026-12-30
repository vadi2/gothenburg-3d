# The two sides of the moat

Read on 24 December 2026. The moat from Stora Nygatan round Kungstorget to the bridge at Vasagatan has two quite different shores. The game gave both the
same dressed granite wall with a raised edge.

Sources, for reference only, none of the pictures is in the repository:
- F. Harrysson and A. Jarhage, *Verktyg för utveckling av publika vattennära mötesplatser i städer*, SLU 2021, pages 70 to 75: six small photos from early
  spring and a field study of this stretch ([PDF](https://stud.epsilon.slu.se/16640/3/harrysson_f_jarhage_a_210510.pdf)).
- [moat-boat] ([page](moat-boat-and-the-book.md)) and two photos of Kungsparken on [goteborg.com](https://www.goteborg.com/en/places/kungsparken).

## Towards the parks
- **A low slope of rough grey stone**, fitted without courses, about a metre and a half wide (a), its foot in the water and moss in places. Above it a strip
  of grass, half a metre by the paths, elsewhere the lawn itself, which slopes down to the water. **No wall, no railing, no posts.**
- The study: the south side "mostly green areas with winding paths along the water", the north side "stricter lines with much hard material".
- No boat is moored on this side in any of the photos.
- Willows and bushes lean over the water by Trädgårdsföreningen; a gravel path there runs half a metre from the stones.

## Towards the town
- **A dark wall of fitted boulders**, 25 to 50 cm (a), brown-grey, dry laid, with plants in the joints; straight along the water.
- **Flat pale granite slabs** on top, about 0.7 m deep (a), level with the street, long joints. Behind them in the setts **thick tapering granite posts with a
  rusty chain**. People sit on the slabs with their feet over the water.
- **Steps at three points of the star**, broad and pale, down to a landing by the water; at Kungstorget a sunk square of setts with slabs round it.
- At Kungstorget the ground is setts up to the slabs, full of parked cars.

## Built in T08's round 46
`src/bridges/moat.js`: the slope, the grass above it, the wall and the slabs; the photo `rubble` (Poly Haven, CC0). A shore that borders a park and has no street beside it is a
slope, which gives about 1,180 m; by the bridges and towards the town it is the wall. The quays are paved (`STONE` in `src/core/terrain-mesh.js`).
West of the bridge at Vasagatan the canal keeps its granite blocks ([Rosenlund](rosenlund-canal.md)), and so does Stora Hamnkanalen.
**Kungstorget's sunk corner** (`src/bridges/moat-steps.js`): the triangle of setts, one high step below the square, slabs round it, and a recess by its eastern side
with a landing at the water. Its three corners are read off the aerial photo of 2025 (Göteborgs Stad, CC0), its form off the photo above; the height of the step and the size
of the recess are guesses. The bike stays above, on the square.
**At Grönsakstorget the wall is another** (T29, 30 December): in [moat-hotel](sodra-hamngatan-ostra-larmgatan.md), from -42,578 facing yaw 334, it is dressed grey granite in even courses, about six above the water (a), under pale coping slabs, with dark round-topped posts and a chain on top. In the game field stones there too. Where one wall changes to the other is not seen.
**Still open:** the steps at the other two points of the star (Stora Nygatan: a flight in the wall beside the corner; the third was not found), setts and parked cars at Kungstorget, the path by the water in Trädgårdsföreningen, willows.
