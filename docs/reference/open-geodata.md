# The city's own open data

All from Göteborgs Stad and CC0, so it may be used in the game, with a line in `public/credits.html`. No key and no account.
Coordinates are SWEREF 99 12 00 (EPSG:3007); `sweref()` in `pipeline/roof_colours.py` turns metres in the game into it.

| What | Where | Good for |
|---|---|---|
| **Aerial photo**, 2015 to 2025, straight from above, 25 cm or finer | WMS `https://opengeodata.goteborg.se/services/ortofoto/wms/v2`, layer `orto_2025` | Roof colours, shapes, dormers and solar panels; what was torn down; yards, car parks, markings |
| **Base map** (Baskarta SHP), 700 MB | `https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip` | `byggnad_l`: outline of every roof with the real height of the **eaves** above the sea (code ending in 11). No ridges |
| **Ground heights** (Höjdmodell 2022) | WCS `https://opengeodata.goteborg.se/services/hojdmodell/wcs/v2` | The ground at each house, to take off the eaves |

Measured on Hisingen on 24 December, eaves in the base map against the game: houses whose height was guessed (`g`) stand 2.6 m too high in the
middle, and a tenth of them 5 m and more. Around Kvilletorget the eaves are 11 m above the street, not 17.

Roof colours: `python3 -I pipeline/roof_colours.py`. To do another part of the city, add its outline to `AREAS`.
In the photo the south slopes are bright and the north slopes dark: compare like with like.
