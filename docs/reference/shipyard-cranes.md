# Shipyard and harbour cranes

Which cranes still stand in December 2026, and what they look like. Main source [inv]: Hans Hellman, *Hamn- och varvskranar i Västra Götalands län*,
Västarvet report 2018:5, https://www.vastarvet.se/contentassets/b33cbcffb1f549e09276bf33f75283df/pdf-kranar/rapport-hamn--och-varvskranar-i-vastra-gotalands-lan-2018.pdf
(also at slojdochbyggnadsvard.se). It counted twelve in Gothenburg, out of more than 220 around 1950. Its photos are reference only: copyright.

## Standing
| Crane | Place (game east, north) | Maker, year | Sizes | Source for "still there" |
|---|---|---|---|---|
| 10 | Stapelkajen, inner end of the pier (-801, 147) | Hensen, Rotterdam 1962, new jib 1974 | gauge 15 m, 90 t at 20 m, 25 t at 57 m, lifts 36 m | owner, May 2026 [own]; OpenStreetMap |
| 11 | the same pier, outer end (-861, -30) | the same | the same | the same |
| 42 | root of the pier in the dock bay (-995, -38) | Kampnagel, Hamburg 1954, portal rebuilt about 1961 | gauge 15 m, 19.5 m over the buffers, 40 t at 21 m, 6 t at 39 m, lifts 42.6 m | the same |
| 47 | outer on that pier (-1028, -124) | Kone K4476, Finland 1974 | gauge 15 m, portal 12 m high, 93.8 m high with the jib up, 75 m with it out, 12 t at 63 m | the same |
| Eriksberg gantry | over the old dry dock (-3440, -1092) | PHB, Cologne 1968-69; beam by NOHAB | beam 120 m long, 8 m high; span 107.85 m; 73 m clear; 1750 t | listed building since 2012 |

[own] The owner's statement of 8 May 2026, quoted in full at
https://www.helahisingen.se/alvstranden-utveckling-darfor-river-vi-annu-en-kran-i-goteborgs-hamn-oldsbergs-avtal-galler-inte-langre/ :
it owns 10, 11, 24, 42 and 47, and is taking down 24. Nothing found says that another one went after that.

## Gone: these must not be in the game (`tests/shipyard-cranes.mjs` checks the yard)
- **24** (Landsverk, Landskrona 1947), Götaverken: taken down from 4 May 2026.
  https://www.sjofartstidningen.se/kultur/haer-rivs-en-av-goeteborgs-aeldsta-kranar/317575
- **43** (Kampnagel 1955), Hammarkajen: gone, for the new ferry stop at Lundbystrand [own article].
- **50** (Götaverken 1917), Lundbyhamnen, and **89** (Götaverken 1925), Packhuskajen: both gone in the 2020s, 89 in early 2021 [own article].

## Ringön
Places and directions read off the city's aerial photo of 2025; types, sizes and colours from [inv pp. 33-35 and 55]. Built in `src/landmarks/ringon-cranes.js`.
- **Kampnagel 1960**, on the quay by the floating docks (548, 1372): gauge 6 m, 20 t at 18 m, 8 t at 30 m, lifts 41 m, 200 t. Came from Lindholmen in 1990. Faded raspberry legs, blue
  house, yellow mast with a rocking counterweight, orange-red jib.
- **Liebherr 45A/55**, 1964, on rails along the quay (557, 1421): red tower crane, 30 m jib, 3.7 t at its end.
- **Raimondi LR 60**, on the west wall of the large dock (583, 1357): cream tower on a grey portal, blue 30 m jib, 5 t.
- **The boatyard's crane** (102, 1071): maker unknown, from Lindholmen, gauge 7 m, 20 t, on concrete blocks. Turquoise portal, white house, yellow jib. The map has it as a building.
- **Not found** in the aerial photos of 2015 to 2025, so not built: the Kampnagel of 1957 and the small fixed Tornborg crane with a 25 m folding arm.

## Shapes and colours
Seen [inv, photos of 2017-18, mostly under cloud]:
- **10 and 11:** four box legs joined by a frame at about 10 m, above it a framework that narrows to the slewing ring at about 20 m. Blue machine house with
  small windows. The jib is a smooth box girder, widest a little above its foot. From its head hangs a pointed framework; a tie runs from there back to a frame behind
  the house, with the counterweight in a pair of drums. Legs brown-red; jib orange on 10, bleached to salmon on 11.
  Crane 10 in May 2026 (goteborg.com, `Vassen_Peter-Kvarnstrom_2605-3`, ©, reference only): the house is bleached to a pale blue `#bfcee3`, its rear corners are cut off, the rear wall is a darker
  grey-blue with a white oval badge (in the game a plain ring), its underside slopes in and is red. A steep stair hangs in one side of the portal. The jib is a paler orange than the drums.
- **The yard beside crane 10**, same photo, taken from about (-835, 195): new asphalt; from the corner of the long hall eastwards a wall of painted containers, a gateway under a red container,
  a hoarding of plywood, then wire mesh; strings of lamps above. The aerial photo of 2025 has the fence and not yet the containers. Built in `src/landmarks/painted-containers.js`; all patterns on it are invented.
- **42:** everything is open framework. Four legs lean in to the ring, crossed bars above the first level, lorries can pass below. House pale sea-green with rust, orange tower and jib.
- **47:** long skirts over the bogies, an arch, then one square column up to about 35 m. Light blue house. The mast leans back and carries the counterweight; the jib and the tie are boxes,
  only the outermost part is framework. Orange-red above, darker red below.
- Paint is chalky and uneven: every bar has its own shade, with rust at joints and edges.
- **Eriksberg gantry:** dark green until 1979, orange-red from 1992, faded to salmon by 2016. Repainted in 2021 in a strong red; a photo from the work shows new beside old,
  about `#ee4440` beside `#dbaf9a` in full sun: https://www.gp.se/nyheter/goteborg/folj-med-upp-i-den-nymalade-eriksbergskranen.552e42a7-84cf-4e40-8c22-df3648dfb43f
  Shape [inv pp. 50-51, and that photo]: in the west a leg that is a solid slab for some 7 m below the beam, then forks; about 8 m broad along the beam at the top and 2.5 m at the
  foot, zigzag stairs and a glazed cab in the fork, a sill beam longer than the leg is wide. In the east two slender legs hinged under the beam, whose end slants outwards.
  Machinery blue-grey, lifting beam orange, bogies yellow. "ERIKSBERG" in pale block letters over about 40 % of the beam. Built in `src/landmarks/eriksberg-crane.js`.

Assumed: heights not given above (measured in photos against the gauge), the directions the jibs point, the red lamps at the ends (`[bf L2]` shows them on cranes of this kind).
