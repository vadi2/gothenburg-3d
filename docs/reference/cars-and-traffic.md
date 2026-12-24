# Cars and traffic

Little material yet: no photo so far was taken for its cars.
- Side streets off Avenyn: **both kerbs fully parked**, one car every 6 m or so, nearly all black, grey, white or dark blue; a single
  bright car in about 20 [avenyn-air].
- Avenyn itself: almost no private cars. One delivery van on the footway, trams, bikes, people walking on the tracks.
- Magasinsgatan and Haga Nygata: no moving cars in any photo, a few cargo bikes and handcarts [magasin-air, haga-above].
- Tredje Långgatan: parking lane used as café terrace in summer, cars parked further along [tredje-lang].
- Car shapes in 2023–2026 photos are mostly tall hatchbacks and SUVs (seen at Magasinsgatan and Avenyn). The game's cars are long,
  low estates and saloons that look like the 1990s.
- Painted bodies mirror sky and façades; windows are darker than the paint. A flat colour gives them away at once.

To do: count colours and body types at Linnégatan, Allén and Lundbyleden.

Stigberget [stigberget]: about ten parked cars in view, **eight of them black**, one white, one grey; estates and hatchbacks, parked with
two wheels near the kerb. On Lundbyleden cars are mostly pale or dark grey, one red, one blue lorry [lundbyleden].

## The ground of car parks
OpenStreetMap outlines car parks on the ground inside our map: 995 areas, 83 ha in all (`public/data/car-parks.json`, `pipeline/car_park_ground.py`).
The asphalt runs over all of each: between the rows, round their ends, up to the kerb. Left out: what the map calls gravel, sand or stone,
and garages. Houses, lawns, water, rails and streets with a pavement are cut out.
Where the map says nothing about the surface, asphalt is a guess.

## Skanstorget, the car park below Skansen Kronan
From the city's parking study of 2024 (Koucky & Partners, "Mobilitets- och parkeringsutredning", with a plan of every bay) and the city's
photos of 2022 and 2024. Built in `src/traffic/skanstorget.js`, on its plan laid over the map (within about 1 m).
- 166 places: 146 on the square, 20 at the kerbs of the three small streets. **135 to 151 were taken** whenever it was counted.
- One sheet of asphalt from kerb to kerb, a narrow kerb without a pavement towards the small streets. Bays 2.35 to 2.45 m wide, white lines.
- Double rows along the western and the northern street and in the south; single bays follow the oval lawn (about 37 m across).
- Not in the game yet: the railing between the cars and Sprängkullsgatan's pavement (the map has it as a fence; the game draws none of
  the map's 1,383 fences), the two flat-roofed kiosks, grey-green and white, where the game has a red cottage, and the grey lamps with two arms.
