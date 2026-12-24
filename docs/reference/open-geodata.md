# The city's own open data

All from Göteborgs Stad and CC0, so it may be used in the game, with a line in `public/credits.html`. No key and no account.
Coordinates are SWEREF 99 12 00 (EPSG:3007).

| What | Where | Good for |
|---|---|---|
| **Aerial photo**, 2015 to 2025, straight from above, 25 cm or finer | WMS `https://opengeodata.goteborg.se/services/ortofoto/wms/v2`, layer `orto_2025` | Roof colours, shapes, dormers and solar panels; what was torn down; yards, car parks, markings |
| **Base map** (Baskarta SHP), 700 MB | `https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip` | `byggnad_l`: outline of every roof with the real height of the **eaves** above the sea (code ending in 11). No ridges |
| **Ground heights** (Höjdmodell 2022) | WCS `https://opengeodata.goteborg.se/services/hojdmodell/wcs/v2` | The ground at each house, to take off the eaves; and all the land in the game (`pipeline/real_ground.py`), except Mölndal, which it leaves out |

Measured on Hisingen on 24 December, eaves in the base map against the game: houses whose height was guessed (`g`) stand 2.6 m too high in the
middle, and a tenth of them 5 m and more. Around Kvilletorget the eaves are 11 m above the street, not 17.
In the photo the south slopes are bright and the north slopes dark: compare like with like.

**The game's ground is too high in the south-west of the old town.** The base map also has spot heights of the ground (`hojdpunkt`). 217 of them between
x -460 and 40, z 420 and 720 (Otterhällan, Magasinsgatan, Rosenlund) were compared with `ctx.heightAt` on 24 December. The streets by the moat are
2.5 m above the sea and 0 in the game; counted from there the game is 1.9 m too high in the middle, more than 4 m at 62 points, and 15 m on
Otterhällan (-400, 473). The cause is probably the height grid, which was measured from above, roofs included. `Höjdmodell 2022` is bare ground and
could replace it, but every house with its own model that was fitted to the slope then has to be looked at again.
