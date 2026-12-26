# Fences of iron and slats round the inner city's parks

The city's survey (Baskarta) says where a fence stands, not what it is made of. This is what a description or a photo says of them; `MADE` in
`pipeline/park_fences.py` says the same to the game. A fence that is not here is drawn as wire mesh, because nothing is known of it.

Marks: (a) assumed, (w) read in the county's care programme for the park, *Trädgårdsföreningen, Vårdprogram, rev. 2007*
([PDF](https://catalog.lansstyrelsen.se/store/13/resource/2007_36), pages 53 to 55, 85 to 87 and 143; its photos are for looking only).

| Where | x, z | What | Height |
|---|---|---|---|
| Fogelbergsparken, both sides of the path | -120,1235 | old black iron, upright bars with points ([city-parks](city-parks.md)) | 1 m |
| Kronhusparken, all round | -250,-40 | black iron, upright bars, on a low granite edge; a clipped dark hedge of 1 m inside it ([kronhusparken-smedjegatan](kronhusparken-smedjegatan.md)) | 1.5 m |
| Trädgårdsföreningen along Slussgatan | 560,0 | wrought iron, 1876 (w) | 2 m (a) |
| Trädgårdsföreningen along Nya Allén and Södra Vägen | 415,427; 636,70 | upright wooden slats between posts of cast iron, 1904 (w); dark green (a) | 2 m (a) |

Not parks, so not in `MADE`: Smaragden's front garden (797,418) and the rail on the wall of Föreningsgatan 23 (-25,1347) are in `src/yards/traced-fences.js`, Vasakyrkan's stone posts with a rail (377,1111) in `src/features/vasakyrkan-terrace.js`.

The hedge's distance from the iron, 0.95 m, is assumed. *Not in the game*: the granite edge of Kronhusparken.

## The gate of Trädgårdsföreningen at Södra Vägen (354,438)
- **Four posts of red brick with bands of limestone**, 1882 (w): two tall ones either side of a wide opening, a low one beyond each with a white globe on it. Iron gates between them.
- **The park's name in an arch of letters** over the wide opening, a neon sign of 1946 (w).
- Place: the middle gate of the survey, between the gatehouse and the kiosk. Sizes are measured against the people in the photos (a): the tall posts 3 m, the low ones 2.4 m. [tradgardsforeningen](tradgardsforeningen.md) gives about 2 m for the posts, which fits the low ones, and
  has the letters on two dark curved posts, so newer photos may show another arch. *In the game* the uprights are straight.
- A tree that the city's survey has in front of the narrow opening on the right is left out: the aerial photo of 2025 shows open paving there.
- **The gatehouse, Grindstugan, 1902** (354,428): yellow-beige boards, dark brown woodwork, an orange hipped tile roof, a closed-in glass porch (w). In the game since 26 December, with the ticket booth and the toilets south of the gate ([tradgardsforeningen](tradgardsforeningen.md)).
