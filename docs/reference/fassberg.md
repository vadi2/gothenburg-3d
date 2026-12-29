# Fässbergs by and the west of Mölndal (beyond the height grid of the city)

x 0 to 1000, z 4980 to 6750, without Eklanda (`eklanda.md`): the villas at Strågatan, Slåttervallsgatan and Axgatan, Fässbergs by with its farms, the car dealers on Jolengatan and the works on Alfagatan (T63, 26 December). Until then plain boxes of `outskirts.js`.
`python3 -I pipeline/fassberg.py data-raw public/data` writes `pipeline/far/fassberg-houses.json` (183) and `src/yards/fassberg-ground.js`; then `python3 -I pipeline/far_houses.py data-raw public/data lists`. Looks: `src/buildings/districts/fassberg.js`, for the villas `eklanda.js`. The rest of the ground: `src/yards/far/fassberg.js`.

## Read off sources
- **Outlines and lines of streets**: Overture Maps (OpenStreetMap).
- **The city's aerial photo of 2021**, west of x 612, and south of z 6362 as far as x 850: roofs, yards, rows of cars, the store of white cloth beside the southern dealer's; since 28 December also the farm and the garden centre east of there,
  the timber yard at (30, 6640), the trailers for hire south of it, the car park in the wood at (89, 5757) and the cairn on the hill at (421, 5762), 14 m across; how high it is, is a guess. The garden centre, one outline in the map, is a shop under tiles, a small and a large glasshouse, a dark hall and glass under dark nets; its plants, sacks and stones: `src/yards/far/fassberg-garden-centre.js`.
- **Not there on the photo**: the barns of the map at (641, 6427) and (657, 6447), a field and bales of hay in white film.
- **Heights of three works** at (891, 6687), (920, 6680) and (967, 6665): OpenStreetMap. The dealers' halls: how far the roof lies from its foot in the photo.
- **The village**: the best kept one in the valley. Red barns under red tiles, farmhouses white or yellow ([Mölndal's plan for the valley](https://www.molndal.se/download/18.7dca557719a7d85cddd147ff/1764250779205/F%C3%96P_Fassbergsdalen.pdf), pages 14 and 17).
- **The villas**: one storey on a cellar, by an advert of 2025 for a house on Slåttervallsgatan (122 m² and 120 m² below).

The land of `outskirts.bin` ends at z 6752: one hall of the works, at (950, 6756), would hang over that edge and is left out.

## Guesses
- **Elsewhere no free photo from above was found.** Which house is a barn is by its size; colours of the roofs and the asphalt between the works are guesses. Bays lie along the lanes that the map calls those of a car park.
- The gate of a barn is in its long wall towards the nearest street or yard, unless another house stands right before it.
- Heights of the villas (eaves 3.4 m), farmhouses (4 to 4.6 m), barns (3 to 4.8 m) and the other works; walls, doors and windows.
- No source shows the hedges between the gardens of the villas, so there are none.
