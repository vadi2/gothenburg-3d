# South of Stensjön (Mölndal, beyond the height grid of the city)

x 3375 to 4400, z 5150 to 5420, and two villas at (3422, 5061) and (3423, 5076): the south of Enerbacken, Ormås, Stensjöhöjd and the new houses at Kvarnbyvallen, taken over from T64 by T55 on 25 December. Until then every house here was one of the plain boxes of `outskirts.js`.
Houses west of x 4000: `pipeline/stensjon-far.json`. East of it, Stensjöhöjd (T64 since 26 December): `pipeline/mapped/homes/stensjon-hill.json`. 287 in all, of which 88 garages and sheds. The first list is put into `public/data/far-houses.json` by `python3 -I pipeline/far_houses.py data-raw public/data lists`; looks: `src/buildings/districts/stensjon-far.js`. What lies north of them is T64's.

## Read off sources
- **Outlines and places**: Overture Maps (OpenStreetMap, and for most sheds Microsoft's outlines from satellite pictures). Under 12 m2 left out. No free aerial photo reaches here: the city's end at z 4750. No survey either.
- **Enerbacksgatan, Eduard Boyes gata**: owner-built homes from 1946 on ([Wikipedia](https://sv.wikipedia.org/wiki/Enerbacken)). The slabs of the housing co-operative beside them, (3440, 5206): 1964, three floors, yellow brick (same page).
- **Gustavsgatan 19 to 35**: ten villas of one kind built into the slope, 1979 and 1980, with their garages in rows (adverts of estate agents, read for the year only). Number 12: 1946. Nine of the ten are here, by their equal outlines.
- **Skräddaregatan**: number 5 of 1944, 7B of about 1922, 9 of 1982, the pairs at (3814, 5336) and (3792, 5352) of 2003 (likewise).
- **Höjdgatan**, the eight long houses x 4306 to 4355: HSB Stensjöhöjd, 1981, terraced homes. **Stensjögatan 22**, (4203, 5201): flats of 1949 (likewise).
- **Kvarnbyvallen**: built 2015 to 2017 to drawings by Semrén & Månsson, terraced homes on two floors with the car in front and the garden behind (the builder's and an agent's page).

## Guesses
- **All colours and materials** but the yellow brick of the slab, and all heights: from age, size and number of floors.
- Roofs: gabled everywhere, but flat at Kvarnbyvallen on rows of garages, and on a good third of the single garages and sheds, by lot.
- Kvarnbyvallen's two rows are cut into homes of about 6 m, six and nine, each a step up the slope; white, a field of boards round the door.
- The flats of 1949 at (4189, 5156): like their neighbour. The block of 94 m at (3661, 5419): like the slab of 1964, but nothing read about it. The long house at (3673, 5288): one high floor, render.
- The rows of garages open towards the lane beside them.

- **Hedges between the gardens**: no map has them. West of x 4000 `python3 -I pipeline/far_gardens.py` makes them up as `build_outskirts.py` does closer to the city, and writes `src/yards/far-hedges.js`. On some slopes they stand up to 1 m lower than the street beside them.

## The yards of Stensjöhöjd
East of x 4000 all that lies between the houses is written by `python3 -I pipeline/mapped_places.py data-raw public/data stensjon-hill`, into `src/yards/far/stensjon-hill.js`: the walks and car parks from OpenStreetMap; the door towards
the street, the path to it, the drive of each garage and the hedges are guesses, made as in the rest of Mölndal. The houses keep their heights, roofs and colours. The eight
terraces of 1981 are one outline each on the map: how many homes are in each, one to 6.5 m, is a guess, and so is that they are entered from the walk between the two rows.

## Car parks
Seven outlines from OpenStreetMap, with the lane between those of Kvarnbyvallen: `src/yards/far/stensjon.js`. How many cars stand there is a guess.
Streets and yards are laid higher than the ground as it is drawn: here by up to 1 m, at (3465, 5333). Left out are (3960, 5370) and (3700, 5412), where it is more, up to 2.8 m. Those east of x 4000 are of Stensjöhöjd, above.

## The ground
Out here it is one height every 48 m, from a satellite. It is drawn as flat triangles, under these houses up to 1.7 m lower and up to 1.1 m higher than `ctx.heightAt` says. These houses stand on what is drawn (`ctx.terrain.surfaceAt`).
Where the slope would cover an uphill wall, the house is higher: 42 of them, by up to 1.7 m.
The streets, paths, trees and the ground are Team A's. South of z 5420 the boxes stay.
