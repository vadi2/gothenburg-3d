# Otterhällan, Kaserntorget and the English church

Points are x east and z south in metres. Letters say where a fact comes from: (b) the city museum's "Moderna Göteborg: Centrum", pp. 204 to 208,
https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_4.pdf; (r) the national register of buildings, by property name at
https://bebyggelseregistret.raa.se; (p) photographs of 2007 to 2014 found by address at kulturarvsdata.se; (o) the city's aerial photo of 2025; (h) its base map, for eaves and ridges;
(g) guess. No photo is in the game or the repository.

## Models in `src/features/landmarks/`
| House | What is seen | Guessed |
|---|---|---|
| Televerkets hus (-340,471), `telegraph-house.js`, Hans Hedlund 1909-12, listed (r) | Rough granite foot, dark brick, square stone tower with a clock, red glazed tiles and copper; the wings of the 1940s grey towards the yard and red brick on pillars towards Hvitfeldtsgatan (p) | The yard's ground, the backs of the dormers |
| The oval on Otterhällan (-445,338), `otterhallan-oval.js`, Rune Lund: east 1969, west 1977 (b) | East: pale concrete and slabs, green copper roof. West: beige and brown metal cassettes, shallow balconies, a brown terrace on the roof (b, o) | Where one house ends and the other begins is read off the aerial photo; which side carries which balconies; the depth of the set-back floor |
| Hästkvarnen (-352,317; -370,260), `hastkvarnen.js`: N E Eriksson 1964 and 1965, Lund & Valentin 1964 (b, r) | Six floors behind pale stone; car park and offices in bare concrete on round pillars; ten floors of yellow brick with a round corner in copper | The yard sides, the steps between the houses |
| Sidenvävaren (-308,410), `sidenvavaren.js`, N E Eriksson 1956 (b) | Strips of pale stone, wide windows, violet mosaic under each, a floor set back | The front on Kungsgatan is as the one beside it; the yard sides; the south front of the white house in the same outline |
| The English church (-297,568), `english-church.js`, A W Edelsvärd 1855-57, listed (r) | Yellow-grey brick, buttresses, pointed windows in sandstone, a chancel of five sides, bell-cote, two turrets, west door (p); the nave's roof is pale grey sheet on the city's aerial photos of 2021 and 2025 ([from above](linne-haga-majorna-from-above.md)) | The south side is as the north side; depth of the porch; tracery. **Left out**: the low stone wall and hedge round the churchyard, which lies in the church's shadow in the aerial photo |

## Looks in `src/buildings/districts/otterhallan.js`
| House | What is seen | Guessed |
|---|---|---|
| Magasinsgatan 6 (-280,250), insurance office, V Bäckman 1927 (r) | Yellow brick over a grey stone floor with round arches, brackets, copper roof (p) | |
| Drottninggatan 3 / Magasinsgatan 8 (-283,285) | Pale yellow banded plaster over grey rusticated arches (p) | |
| The old storehouse at Drottninggatan (-318,250) | Roughcast in brown-grey, smooth pale corners, rows of half-round dormers in red sheet (p) | The glass over its yard is built; the outer slopes should be orange-brown tiles, not red sheet: [Roofs in the inner city](roofs-inner-city.md) |
| Magasinsgatan 3 (-316,276 to -322,296), T Svanberg 1937 (r) | Smooth white plaster in steps of two to seven floors, wide windows (p) | |
| (-317,320) and (-314,378) | | Wall colours come from a narrow strip in one photo |
| Kaserntorget 6 (-296,472), D Gip 1940 (r) | Bands of windows, top floor set back (o) | Plaster colour |
| The Salvation Army's hall (-288,496), N E Pettersson 1954 (r) | Yellow brick, three tall windows in concrete frames, green mansard (p) | The shops' fronts |
| Kaserntorget 8 (-285,514) | Two floors in pink plaster, red-orange tiles (p) | Its gateway is left out |
| Kungsgatan's north side (-430,430 to -374,400) | Red-brown brick, square windows, solar cells (o) | The brick's exact colour, from the edge of a photo |
| Kungsgatan 10 (-462,440), Zetterström & Jonsson 1908-09 (r) | Red-brown brick with green windows and no pale surrounds, two grey floors at the low corner, round arches on the floor over them, white strips under the eaves, a brick bay beside the corner; on the roof a round room with windows at the corner and a smaller one at either end; two stacks of black balconies on Kungsgatan (register's photo of 2012 to 2014 from the south-east); red sheet (o) | The number of windows on Kungsgatan and the places of its balconies |
| Kungshöjdsgatan (-380,545; -380,588) | Yellow brick with red bands over a rough floor; the corner in smooth plaster | Where plaster meets brick |
| Hvitfeldtsplatsen 4 (-315,607), J A Westerberg 1872 (r) | Yellow brick, a round wooden bay of two floors on the west side (r) | The bay's place and colour |
| Gegerfeltska villan (-286,600), V von Gegerfelt 1874, listed (r) | Roughcast, pale corner chains (p) | |

Without a source, so not touched: the block with the grey roof (-304,349) and the red-roofed houses beside it. The offices with glass yards at Hvitfeldtsplatsen have a source now: [hvitfeldtsplatsen.md](hvitfeldtsplatsen.md).
