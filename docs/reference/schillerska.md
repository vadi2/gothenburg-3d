# Vasagatan at the old school: Schillerska, Betlehemskyrkan and the blocks round the square

Points are x east and z south in metres. Letters say where a fact comes from: (s) the city's study of the block, TU 2012 61 appendix 3, pp. 11, 18, 22, 23 and 29,
https://www5.goteborg.se/prod/intraservice/namndhandlingar/namndhandlingararkiv/samrumportalarkiv.nsf/93ec9160f537fa30c12572aa004b6c1a/2bf85ae69862df83c1257a610052f678/$FILE/TU_2012_61_bilaga_3.pdf;
(b) the city museum's "Moderna Göteborg: Centrum", p. 226, https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_4.pdf; (o) the city's aerial photo of 2025; (h) its base map,
for the school's outline and all eaves; (g) guess. No photo is in the game or the repository.

## Models in `src/features/landmarks/`
| House | What is seen | Guessed |
|---|---|---|
| Göteborgs realläroverk, now Schillerska (95,1105; 62,1090), `schillerska.js`, Hans Hedlund 1886, one storey and the two wings towards the square 1911 (s) | The whole front: red-yellow brick with grey-blue stripes, dark stone foot, three round doors under three round windows, a floor of tall arches, brackets under the cornices, the red storey of 1911, chimneys, red tiles (s). Yards behind strong walls (s) | Walls towards the yards, inner sides of the front wings, the hall's long sides, how the windows of the side streets are grouped |
| Nya Betlehemskyrkan (47,946), `betlehemskyrkan.js`, Johannes Olivegren 1963-66 (b) | Dark red brick, round window of concrete 5.8 m wide, five coloured panes, oak doors under a dark board with the name, deep windows in groups of five at the ends, a row of small ones below the eaves, copper roof with a strip of windows above Vasagatan (s, b, o) | The side streets from the first windows on, everything towards the yard, where the shops' windows begin and end |

## Looks in `src/buildings/districts/vasagatan-south.js`
Walls round the square from a panorama of all fronts and seven street views (s); the study calls the scale of colours white, cream, golden ochre and brick. Roofs from (o), eaves from (h).

| Houses | What is seen | Guessed |
|---|---|---|
| East side of the square, from Vasagatan (122,996) to Engelbrektsgatan (157,1108) | White palace under a pale mansard with round dormers; cream, white and white under red and brown sheet; then yellow | Which of the two last is the paler yellow |
| West side, from Vasagatan (7,1031) to (19,1100) | Stone below and red brick in upright fields above at the corner; white; yellow; ochre | The corner's front towards Vasagatan is as the one towards the square |
| Vasagatan's south side, from the same strip of fronts ([vasa-report](photos.md), printed p. 34) | At Viktoriagatan (-41,1046) golden yellow with a small pointed tower on the corner and balconies; beside it (-20,1033) white; at Aschebergsgatan (155,985) yellow under its green dome | How far the yellow goes down Viktoriagatan |
| Corner of Engelbrektsgatan (-7,1161) | Cream, ornate, a stack of green balconies (the same report, printed p. 33) | |
| West side of Viktoriagatan, north from Vasagatan: (-12,970), (-12,949), (-26,930) | Yellow stone with heavy hoods over a grey cellar; pale pink; white (s) | |
| Corner of Vasagatan east of the church (106,942), in `vasaplatsen.js` | Pale stone below, red brick between pale courses above (s) | How far up the stone goes |
| All other houses: Viktoriagatan, Aschebergsgatan (those on Engelbrektsgatan: [gotabergsgatan.md](gotabergsgatan.md)) | Roofs (o) | **Colour of the street fronts**: cream, white or pale yellow in turn, as most of the street has it. Their eaves are measured (h) |

## The car park on the square (T42)
Read off the city's aerial photo of 2025 (CC0), to about half a metre. Two double rows of cars run down its middle. On either side lies a strip of lawn with trees along the street, crossed by one paved path, and on the lawn stand broad
clipped hedges, six in the sun on each side and more in the shade of the school: some 6.5 m long and 2 m wide, 1.3 to 1.5 m high by their shadows, still brown in April, so beech or hornbeam (a). The southern ends are paved in reddish stone.
*Game*: `src/yards/vasagatan-square.js`, `pipeline/seen_ground.py`, `pipeline/traced_bays.py`. The eastern pair of rows stands 0.8 m too far east, because the map's middle lane does.
