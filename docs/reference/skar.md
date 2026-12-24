# Skår and the south of Bö (T42, T54)

Sources: the city museum's book "Kulturhistoriskt värdefull bebyggelse", part 2, pages 132 to 139 (photos of Skårsgatan, the church, the school and Skårs gård), "Moderna Göteborg", part 3, page 176, and the
City of Gothenburg's aerial photo of 2025 (CC0). On that photo houses lean by one to three metres, so a strip of the north or south wall shows beside most roofs.

- **Skårsgatan**, 1938 to 1945, most by B. Eliasson: about thirty villas on two floors, light smooth render, tent roofs that are almost flat, in grey sheet or felt. Large windows close to the face of the wall,
  glazed doors under a small roof, balconies with a rounded front round the corner, and terraces on garages; their fronts go on from the wall. Low walls and iron fences to the street.
- **The villas up to Förtroligheten and the woods**, 1930s to 1950s: every wall strip that can be made out is light, white in most cases; 7080, 7088, 7098, 7148, 7226 and 7231 are cream or yellow. Not one is red. Gabled roofs with a
  low pitch; tent roofs round the north of Skårsgatan's hill. The ones by the woods in the south are lower, some with flat roofs.
- **Terraces**: Sankt Sigfridsgatan and the streets south of the school, middle of the 1940s; Gulsparvsgatan 1944 to 1946 by Ingrid Wallberg and G. Hoving. Light render.
- **Skårsskolan**, 1950: two floors, red brick, tiled roof, an entrance framed in stone. Extended after 2000 and in 2015.
- **Skårs gård**, probably 18th century: wood, two floors, a steep tiled roof, corners covered with boards, a half-round window in the gable.
- **Skårs kyrka**, 1959, by Johan Tuvert (`src/features/landmarks/skars-kyrka.js`): a gable of brick under a steep slate roof that comes down almost to the ground, the ridge along the street, ten windows low in the street side,
  a copper cross with a figure on the gable, a small square choir under copper in the northeast; a low wing under a copper roof to the west; in front of it an open bell tower: a box of upright sheets on four white posts. Text: Bebyggelseregistret of
  Riksantikvarieämbetet (CC0) and the city museum's book. Plan and roofs measured on the aerial photo of 2025; heights read off a photo of the parish with that plan as the scale, good to about half a metre.
- **Sankt Sigfridsgatan 83**, 2007: three houses on the hill, flat dark sheet roofs, balconies the whole way along the side to the woods (aerial photo).
- **The terraces north of the church**: 27 homes, each with a gable of its own over the eaves to the east (aerial photo).
- **Sankt Sigfridsgatan by the roundabout** (2301, 1847): five gabled dormers in the middle of the front to the west (aerial photo).
- **The petrol station by Kallebäcksmotet** (`landmarks/skar-station.js`): a long canopy with twelve rows of solar cells over three islands, a shop under a hipped green copper roof with two gables and a small spire (aerial photos of 2021 and 2025). No brand.
- **Omvägen**: an office with a hipped roof and, east of it, a glazed pavilion with a curved front and a passage to the hall behind; two nurseries of one floor (aerial photo).
- **Yards of asphalt**: the station, the garages by Boråsleden, the offices, the school, the front of the church; outlined on the aerial photo in `pipeline/asphalt_yards.py`, which adds them to `public/data/car-parks.json`.

The colours of tiled roofs come from `public/data/roofs.json`; six that it misreads (7108, 7111, 7123, 7125, 7126, 7238) are set in `districts/skar.js`. The houses of the second round are in `districts/skar-south.js`.

**Guessed:** the walls of houses whose strip lies in the shade of trees; the flat roofed ones in the south; the colour of Skårs gård (the photo is black and white) and of the new gym; every wall of the station, the offices, the nurseries and
the garages (only their roofs are seen from the air); all heights there are the map's.
**Not done:** rounded balcony fronts, garages under terraces, windows in the gables of the terraces and in the dormers, the dormers on the east side of (2301, 1847), the stone frame of the school's entrance.
**Left alone on purpose:** the two houses at (2173, 1941) and (2188, 1878), which the city blurs in its aerial photo.
