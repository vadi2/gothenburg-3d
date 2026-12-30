# Bagaregården: landshövdingehus round Uddevallaplatsen, Viloplatsen and Waernsgatan

Most of what stands between Ånäsvägen, Härlandavägen and Landerigatan was built between 1914 and 1925: three floors, the lowest of brick, plaster or stone, two of upright boards, steep tiled roofs. The map has no height for most of these houses, and the guess was five floors (16 to 17 m). The looks are in `src/buildings/districts/bagaregarden.js`.

Source, for all of it: the city museum's conservation programme, *Kulturhistoriskt värdefull bebyggelse i Göteborg, del II*, Bagaregården (area 42), text, block map and black-and-white photos: https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf
Heights: eaves measured from air photos in the City of Gothenburg's base map (CC0, https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip): 9.5 to 11.2 m over the ground on the blocks, 6 to 7 m on the widows' and mothers' homes, 4.9 m on the school.
(w) = written there, (p) = seen in its photos, (a) = assumed. **No colour photo was at hand: apart from "dark brown" and "red brick", every colour is (a)**, only light or dark is (p). The roofs' colour is known since 30 December: orange tiles, see [Gamlestaden and Bagaregården from above](gamlestaden-bagaregarden-from-above.md).

| House | Place x,z | Real |
|---|---|---|
| Vättlefjäll and Aleklätt, Uddevallaplatsen | 2327,-1112; 2345,-1197 | 1914–15. Ground floor of handmade red brick, dark brown upright boards, steep tiles (w). White windows, bays of two floors, broad gables towards the square, low fences and front gardens (p, black and white; by 2025 lawns, railings and trees, seen in the aerial photo). The corner of Ånäsvägen and Falkgatan is of 1924 and a little different (w) |
| Kinnekulle and Halleberg, Viloplatsen | 2597,-1135; 2671,-1162 | 1919–22. Light upright boards (p) on plaster or handmade brick, tiled gabled roofs (w). Towards Härlandavägen Halleberg has a raised middle with a pediment and pilasters on a dark brick ground floor (p) |
| Kungälvsgatan, north side | 2395,-1351 | 1917, national romantic (w) |
| Kungälvsgatan, south side | 2408,-1311 | 1924, bent with the street, with a pediment (w); light all the way down (p) |
| Ålleberg, Mösseberg, Gerumsberget, Hunneberg | 2616,-1324; 2664,-1286; 2705,-1237; 2761,-1169 | About 1920–25, plain classicism, some with new cladding (w) |
| Kynnefjäll and Kroppefjäll, the free-standing houses | 2324,-1266 to 2470,-1344 | 1915–24, landshövdingehus (w) |
| Pensioners' home, Falkgatan and Uddevallagatan | 2413,-1256 | 1921: three floors of white plaster, hipped tiles, a low round tower with a ball on the corner (p) |
| Widows' home; home for mothers and children | 2490,-1310; 2449,-1290 | 1915 and 1916, two floors: a ground floor of rough stone, boards above, tiles (p) |
| Former substation | 2414,-1401; 2435,-1402 | 1913: all masonry, roughcast, steep tiled gables; homes since 1995 (w) |
| Bagaregårdens skola | 2585,-1210 | 1918: one floor, angled, wide brown boards on a rough grey foot, steep tiles, a clock turret (w) |
| Former parish hall | 2535,-1249 | 1931: one floor of wood, tiles, a gable on columns (w) |
| The manor | 2540,-1139 | Two floors of wood, light, tiled gabled roof (p) |
| Villas on Uddevallagatan | 2416,-1086 to 2519,-1280 | 1923–24: wood, one to one and a half floors, steep tiles; stone walls and wooden fences to the street (w) |
| Hökensås, Gustavsgatan | 2463,-1423 to 2580,-1459 | 1917, terraces and pairs for SKF's staff: plaster, tiles (w) |

In the game since December 2026 (`frontons`, `towers` and `art` in `src/buildings/districts/bagaregarden.js`): the broad gables of the two corner houses on Ånäsvägen, bays on Uddevallagatan and Bagaregårdsgatan, the pediments on Härlandavägen and Bagaregårdsgatan, the arched gable on Kungälvsgatan, the corner tower with its ball.
Seen in photos, but their place along the wall is estimated: the bays on Uddevallagatan (two are 14 m apart in the photo; the third is assumed) and the one on Bagaregårdsgatan. The outline of the two broad gables is taken from the gable in the yard of Vättlefjäll; the text only gives their windows.

Still missing in the game: the balconies, the curved gable in the yard of Vättlefjäll, the slightly projecting middle with pilasters on Kungälvsgatan, the school's clock turret.

## Sheds, garages and additions, from Stampen to Lunden

Overture's map leaves out most small buildings. In December 2026 260 were added between x 1400 and 3460, z −2540 and 400 (`pipeline/gamlestaden-lunden-sheds.json`): sheds, garages, and what is built onto houses.

| What | From where |
|---|---|
| Outline | Roof edges in the City of Gothenburg's base map (CC0), those without a house on our map |
| Height | Roof edge in the base map above the ground, at least 2 m |
| That it still stands | Each looked at in the city's aerial photo of 2025. Left out: yards, terraces, decks, strips along a wall, and what would lie on a street |
| Colour of the roof | The same photo, for 164 of them |
| Shape of the roof | A guess: roofs in the colour of tiles have a ridge (on an addition: one slope), all others are flat with a thin edge |
| Walls | A guess: additions have the colour of their house as the game paints it (`src/buildings/districts/eastern-sheds.js`), sheds the game's usual shed colours |
