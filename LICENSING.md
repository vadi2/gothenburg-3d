# Licences

Gothenburg 3D is open: anyone may use it, change it and pass it on, also commercially. Which licence counts depends on the part.

| Part | Where | Licence |
|---|---|---|
| **Code** | `src/`, `pipeline/`, `scripts/`, `tests/`, `renderer/`, `index.html`, the pages and scripts in `public/` and the files that build and test the game, except the lists of data and the pictures in them | [GNU General Public License, version 3](LICENSE) |
| **Data** about the city | the files in `public/data/`, except the three named in the next row, and the lists in the code (see below) | [Open Database License 1.0](LICENSES/ODbL-1.0.txt) |
| **Our own texts, pictures and models** | `docs/`, `credits/`, the `*.md` files, in `public/data/` the files `histories.json`, `history-links.json` and `statues.bin`, `models/`, `public/loading.webp`, the materials `setts-arcs` and `asphalt-new` (made from the owner's photos; the photos themselves are not included), pictures of the game (also those in `renderer/gallery/` and `renderer/web/`, and on the branch `pr-photos`), and in `public/models/` the bench, the shelter, the trim of houses and the wood of the lime trees | [Creative Commons Attribution 4.0](LICENSES/CC-BY-4.0.txt) |
| **What others made** | see below | their own licences |

**Lists in the code.** Many houses, yards and streets are written down as lists of places and numbers in `src/`, `pipeline/` and `tests/`. Those lists are data, under the Open Database License: many come from OpenStreetMap, which asks for that. The code round them is under the GPL.

**Since when.** This covers every version since the first commit, of 22 December 2026. The code has been under the GPL all along; the other two licences were added on 27 December 2026 and count for the older versions too.

## How to name us

- **Data:** "Contains information from Gothenburg 3D, made available under the Open Database License (ODbL)", with links to <https://github.com/vadi2/gothenburg-3d> and <https://opendatacommons.org/licenses/odbl/1-0/>, and "© OpenStreetMap contributors, Overture Maps Foundation". Trees, woods and the ground have sources that want to be named too: ESA WorldCover, Meta and the World Resources Institute, and Copernicus, in the words of the credits page.
- **Texts, pictures and models:** "Gothenburg 3D, CC BY 4.0", with links to the same page and to <https://creativecommons.org/licenses/by/4.0/>, and a word on what you changed.

If you publish a changed or extended version of the data, you have to do so under the Open Database License too. A map, a picture or a report made from the data may have any licence, as long as it carries the line above; if you changed the data for it, offer the changed data, or the changes, as well.

## What others made

The licences above cover what is ours to give, and do not touch what comes from others; that goes for the artist's rights in a sculpture we modelled, too. All of it is named with its licence on the [credits page](public/credits.html) and in `credits/`, some also in a file beside it:

- **Data:** OpenStreetMap and Overture Maps (ODbL; this is why ours is too), the City of Gothenburg, the Swedish National Heritage Board and the Geological Survey of Sweden (CC0), ESA WorldCover and the canopy heights by Meta and the World Resources Institute (CC BY 4.0), the Copernicus height model (terms of its own).
- **Materials, skies, objects, clothes and people:** `public/materials/` and `public/cinematic/` (except our own two materials), `public/sky/`, `public/shops/`, `public/models/people/`, the rider, the backpack and the helmet (CC0, CC BY and MIT).
- **The typefaces:** `public/fonts/` (SIL Open Font License 1.1).
- **three.js** (MIT), and the review tools in `.claude/` (see `.claude/licences/`).

## What the data is, and is not

Not everything in it is measured. Outlines and heights mostly come from surveys and maps; many colours, doors, roof shapes and some heights are read off photos or guessed, and small things such as parked cars and garden furniture are often invented. Don't use it where a mistake can do harm without checking it at the source.
