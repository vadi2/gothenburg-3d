# Schools, preschools, a care home and shops on western Hisingen (T48)

Twenty places the game drew as post-war flats or modern offices because the map knows only an outline and one height. Code: `src/buildings/districts/schools-west.js`;
the nine of several parts are cut by `pipeline/blocks/schools.py`.

Sources, all from the City of Gothenburg's open data (CC0): the aerial photos of 2021, 2023 and 2025, which lean a little to one side and so show strips of the southern
walls; the edges of roofs in the base map (`byggnad_l`), given in metres above the sea; the terrain model. Height of a part: the edge of its roof less the ground beside it.
A search on the web brought nothing about when most of them were built or by whom, so the only years given here are those between two of the photos. Names: the map's list of places (`places.json`) and the nearest street.

| Place (x, z) | Seen | Assumed |
|---|---|---|
| **-3572,245** Bräckeskolan, Tönsbergsgatan | Seven parts stepping down a hill. Roof edges at 33 m above the sea for the long wing (orange tiles), 35 m for the tall middle (orange, brown to the north), 28 to 31.5 m north of it, about 24.6 m for the low wing round the lower yard (brown, then grey), 22.4 m for the hall in the east: one half orange, one grey. The grey half, 10 m wide, is missing on the map | Cream walls; three floors in the long wing (12.2 m), the tall middle (13.5 m) and the part north of it (9.5 m). The brown slope of the middle is not made. The grey half without windows; in the game its roof is 0.9 m too high, or the ground would come through it. Which sides of the hall stand in the slope |
| **-3612,324** its new hall, Trondheimsgatan | Not there in 2021, in scaffolding in 2023; dark flat roof with solar panels, pale walls | Three floors, 11.5 m |
| **-3865,940** and **-3913,937** Taubeskolan in Eriksberg | Flat roofs planted with stonecrop, green-brown on the school, red-brown on the sports hall; white walls. The hall 9.4 m, the low part round it 4.5 m (the map has 4.7 m for both) | Three floors in the school, 11.9 m; two rows of windows in the hall |
| **-3189,-805** the care home, Fyrväpplingsgatan | A white low roof with solar panels over two wings at right angles, light brick, 9.5 m to the lower side; a wing of red-brown brick under a dark flat roof; a glazed link and a low part between them | Colour of the link |
| **-3285,431** shops, Säterigatan | Grey roof in two levels: the front 13.3 m above the sea, the back 16.6 to 19.6 m; white foot of the walls | Grey sheet on the walls of the back; what is in it |
| **-3942,-197** homes round small yards, Martha Sennegårds väg | One floor, 3.1 m, wide low roofs of beige-brown sheet; at the end a house twice as high under grey | Beige walls. The yard between the two long bars is open. The gables over the links are flat roofs in the game, and the small huts beside the wide houses are not made |
| **-3513,115** preschool, Biskopsgatan | Built 2023 to 2025: an angle of two floors under white sheet with solar panels, planted flat ends, pale yellow boards | |
| **-3028,-795** preschool, Prästvägen | White plaster, orange hipped roofs over three wings | |
| **-3785,-571** preschool, Södra Sälöfjordsgatan | White, blue-grey sheet with hips, solar panels | |
| **-3958,-1995** preschool, west of Långströmsgatan | Two floors, finished after 2023, low blue-grey ridged roof with solar panels (the map says flat) | Light grey walls |
| **-3841,267** Diakonissgatan, **-2951,-1952** Bäckuddsgatan and **-3377,-605** Eketrägatan: preschools | Modules under pale ribbed sheet, two floors, the last one floor | Pale walls |
| **-3090,-2375** Älvhålegatan | A long house under grey ridged sheet, red porches to the east (not made) | Light walls |
| **-3698,-1318** preschool, Jättestensgatan | White, planted roof | |
| **-3381,251** preschool, Prebendegatan | White, orange tiles on a low ridge, three chimneys (not made) | |
| **-3545,372** preschool by Trondheimsgatan | One floor round a yard, low roofs of grey-brown felt, white eaves | Beige walls |
| **-3936,-1512** preschool, Hakefjordsgatan, and the hall at its end | Orange tiles, one floor | White walls |
| **-3403,-627** preschool, Eketrägatan | One floor, an angle under grey-brown ridges, white walls | |
| **-3752,-1505** preschool, Almquistgatan | Two houses under dark low ridges with a flat link, pale long walls | A touch of green in them |

## Missing
- The solar panels, roof lights and plant on the roofs; the stairs and outdoor galleries of the modules.
- A round building with a white flat roof and a grey wedge beside it at (-3034,-834), about 10 m across: on the photo of 2025, on no map we have, and no source says what it is. Left out.
