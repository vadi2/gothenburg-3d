# The city's own open data

All from Göteborgs Stad and CC0, so it may be used in the game, with a line in `credits/t##.html` (`CLAUDE.md`, rule 5). No key and no account.
Coordinates are SWEREF 99 12 00 (EPSG:3007).

| What | Where | Good for |
|---|---|---|
| **Aerial photo**, 2015 to 2025, straight from above, 25 cm or finer | WMS `https://opengeodata.goteborg.se/services/ortofoto/wms/v2`, layer `orto_2025`; in Mölndal that and 2023 are blank, `orto_2021`, `2019`, `2017` and `2015` are not | Roof colours, shapes, dormers and solar panels; what was torn down; yards, car parks, markings |
| **Base map** (Baskarta SHP), 700 MB | `https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip` | `byggnad_l`: outline of every roof with the real height of the **eaves** above the sea (code ending in 11). No ridges |
| **Ground heights** (Höjdmodell 2022) | WCS `https://opengeodata.goteborg.se/services/hojdmodell/wcs/v2` | The ground at each house, to take off the eaves; and all the land in the game (`pipeline/real_ground.py`), except Mölndal, which it leaves out |

Measured on Hisingen on 24 December, eaves in the base map against the game: houses whose height was guessed (`g`) stand 2.6 m too high in the
middle, and a tenth of them 5 m and more. Around Kvilletorget the eaves are 11 m above the street, not 17.
In the photo the south slopes are bright and the north slopes dark: compare like with like.

**The ground is `Höjdmodell 2022`** since 24 December (`pipeline/real_ground.py`). Before, the height grid came from a model measured from above, roofs
included: Otterhällan was 15 m too high, and 47 % of the streets were more than 2 m off. The base map also has spot heights of the ground (`hojdpunkt`),
good for checking a single place. The streets by the moat are 2.5 m above the sea, 0 to 0.5 in the game. A model that was fitted to the old slope, with
heights of its own in the code, has to be looked at again.
