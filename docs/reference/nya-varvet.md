# Nya Varvet

The naval station by the harbour mouth, a shipyard from 1699, and the villas on the hill west and south of it: 178 houses, garages and sheds in place of the plain boxes of `outskirts.js` at x -5005 to -4500, z 2500 to 2950,
and x -4766 to -4500 down to z 3130 (`pipeline/nya-varvet.json`, `src/buildings/districts/nya-varvet.js`, T69, 25 December).

- **Measured in the city's base map and height model:** outlines, eaves, and floors where the ground slopes. Sheds that get less than 1.9 m from the height model are 2.3 m, a guess, and so is the height of the hall under white cloth at (-4731,2508), which the survey does not have.
- **Seen in the city's photo of 2025,** roof by roof: ridges, hips, dormers, the colour of each roof, solar panels on two villas.
- **Written in the city museum's book** on buildings worth keeping (*Kulturhistoriskt värdefull bebyggelse i Göteborg*, part I, pages 322 to 329,
  https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_1_del_2.pdf): which old house is of wood, stone or brick, its storeys, the shape of its roof, its year. So Nobis has its pilasters, the middle one of the three
  wooden barracks pilasters and a broad gable to the north, the marketenteri, the villas of 1916 and Virginska huset their own roofs, and the prison yellow brick.
- **Seen in photos on Wikimedia Commons,** looked at only: Långa längan in yellow plaster under a black roof; Nobis in yellow boards with white pilasters, a green door and three chimneys of brick; the red wooden house
  at (-4540,2625) with white dormers; the prison pale yellow under red tiles; the hall by the harbour with white panels, and dark roofs on its low parts. On the photos from the air that the landlord shows: the office at (-4648,2506) in yellow brick, two dark red halls under the rock at (-4616,2523) and (-4597,2546), the hall by the harbour with pitched roofs on its western and southern parts.
  The two red halls stand level with the lane, cut into the hill at their backs, with asphalt before them to the hall by the harbour (`src/yards/far/nya-varvet-cliff.js`). Their gates are a guess.
  The office has a dark third storey that stands in from the brick (1.1 m, a guess); the front of the hall by the harbour at (-4549,2494) is a storey lower than its two wings, with a terrace between them and a slope of glass before each; the hall at (-4584,2507) has a glazed balcony in its gable to the water (its size is a guess).
- **Worked out:** the blue chimney at (-4624,2524) is about 27 m high. On the photo of 2025 its shadow is 32 m long, and that of the office's eaves, 9.2 m up, 11 m.
- **A guess:** the colour of every other wall. The old wooden houses with a look of their own are yellow, red or cream, the plaster houses pale; every house in the list of villas is white or cream, also the old ones
  (hus 59, 68, 69 and 71, the two villas of 1916); also where most doors and windows are.
- **Hus 59**, (-4734,2829), has a roof that is longer on one side than the other, says the book; in the game both sides are alike.
- **Not there yet:** the graves and paths of the cemetery, drives and the paving round the big buildings.
- **The ground:** walls, fences and hedges are the city's survey (`pipeline/plot_edges.py`), also the wall round the cemetery. Eleven car parks and yards are traced off the photo of 2025 (`pipeline/asphalt_yards.py`). So is the outline of the
  cemetery, which stands only in `public/data/landuse.json`: put it back if that is ever built anew. How high the hedges are is a guess.
- **Two boxes had no house in the photo:** a lawn at (-4588,3001), a yard with containers at (-4682,2776).

## Långa längan east of x -4500

The rest of the western wing, the middle with the clock tower, the wing east of it and the one that turns away to the north-east under orange tiles, a flat annex and two sheds, x -4502 to -4327, z 2492 to 2604
(`pipeline/nya-varvet-east.json`, `src/buildings/districts/nya-varvet-east.js`, the ground in `src/yards/far-yards-nya-varvet.js`, T70, 25 December).

- **Measured in the city's survey:** outlines and eaves. The ground there is taken as 2.7 m above the sea, as for the western wing. The tower's height is read off a photo by the storeys beside it: its lantern ends about 26 m up.
- **Seen in the city's photo of 2025:** the black sheet and the orange tiles, chimneys, the way with its two rows of parked cars, eight flagpoles, slabs before the southern portal, the porch in the north.
- **Written in the museum's book,** page 328: three storeys in the middle, a clock tower, a way through between two rich portals.
- **Seen in a photo on Wikimedia Commons,** looked at only: the southern front, cream below and yellow above, nine axes in the middle, arched windows at the ground, red frames, the broad cream band under the eaves.
- **Seen in a photo from the air** that the landlord shows, looked at by T61: the orange wing towards the park, one row of arched windows and doors in dark red over a foot of granite, like the last wing north of it.
- **A guess:** the northern front, which has the same windows as the southern one; the columns of its porch; the side of the orange wing to the wood, and how many doors there are to the park; the walls of the annex and the sheds.
- **Not there yet:** the green firewalls in the orange roof, the dials of the clock.

## The quays north of z 2500

The workshops, the dark brick block and the hall under red tiles by the western quay, and by the eastern one the red restaurant, the white hotel, the works' yard and the last hundred metres of Långa längan: 67 houses and sheds
in place of the boxes, x -5008 to -4180, z 2280 to 2510 (`pipeline/nya-varvet-quays.json`, `src/buildings/districts/nya-varvet-quays.js`, the paving in `YARDS` of `pipeline/asphalt_yards.py`, T61, 26 December).

- **Measured in the city's survey:** outlines and eaves.
- **Seen in the city's photo of 2025:** ridges and hips, the colour of each roof, chimneys, dormers, the glass roof over the hotel's middle, what is paved, and where cars stood, row by row (`src/yards/far-yards-nya-varvet-quays.js`).
- **Seen in photos by the landlord, the hotel and the tourist office,** looked at only: the restaurant in red boards with white frames and a glazed veranda to the water; the hotel in white plaster, windows in wine red frames, black dormers
  in orange tiles; the house at (-4372,2422), red boards over a ground floor of brick; the dark brick block; the last wing of Långa längan, one row of arched windows and doors in dark red over a foot of granite.
- **A guess:** how many windows most walls have and where, every wall that no photo shows (the workshops in the west, the works in the east), and all doors but those named above.
- **Five boxes had no house in the photo:** containers, boats and stores at (-5012,2467), (-5001,2463), (-4801,2435), (-4274,2344) and (-4223,2290).
- **Not there yet:** the green firewalls that cut the orange roof into parts, the round dormer on the hotel's western gable, garden tables, fences.

## The new centre: flats, school and shops, x -4640 to -4430, z 2985 to 3115

Five yellow blocks round a garden, a red school south of them and red shops west of them, in `src/buildings/districts/nya-varvet-centre.js` and `src/yards/far/nya-varvet-centre.js` (T70, 28 December).

- **Written in the city museum's inventory of schools,** *Kunskapsbyggen* (2021:08), pages 112 and 113, https://www5.goteborg.se/prod/fastighetskontoret/etjanst/planobygg.nsf/vyFiler/Askim%20-%20Skola%20och%20bost%C3%A4der%20v%C3%A4ster%20om%20Gamla%20S%C3%A4r%C3%B6v%C3%A4gen-Plan%20ut%C3%B6kat%20f%C3%B6rfarande%20-%20samr%C3%A5d-10%20Kunskapsbyggen/$File/10.%20Kunskapsbyggen%20(samr%C3%A5d).pdf :
  Nya Varvets skola, Finnjollegatan 1, is of 1993, by Abako Arkitekter, its grounds by Klas Forssell Konsult; it was planned together with the flats, higher and yellow like barracks, and the shops, low and falu red like the navy's stores.
  Standing boards in falu red, parted by yellow and green mouldings; pale pink frames in ochre casings; canopies of sheet on green posts; a saddle roof of tiles with dormers of black sheet; a middle clad in black sheet, to the yard through both storeys and to the street as a taller dormer, with doors of solid wood;
  green glazed balconies on both gables; four units, each with its own small entrance to the yard. The stair in the middle, and the window up there, are of 2007.
- **Seen in its photos,** looked at only: the upper windows in groups with the larger ones below, the band of glass under the gable of the middle, the red fences.
- **Measured in the city's survey:** outlines and eaves, but for the middle of the school: 10.4 m under a flat roof there, eaves at 9.2 m under a gable in the game, which is a guess. **Seen in the city's photo of 2025:** ridges, the chimneys, dormers, vents and glass on the roofs, the balconies along the north sides of the flats, paths, beds and walls of the garden.
- **A guess:** how many windows there are and where, but for the middle of the school; the walls, windows and doors of the shops; how steep the roofs are; the heights of all in the garden; what grows in its beds; where exactly the balconies hang on the gables.
- **Not there yet:** the clock and the vane of the middle, the benches, the garden's furniture, the ship to play on in the school's yard.

## Ankarhuset, (-4461.6,2859.5)

- **Written in the museum's book,** page 328: a plastered stone house of three storeys under a saddle roof, with a door framed in limestone between ornaments of cast iron, anchors among them, 1805 to 1813.
- **Seen in the photo beside it,** black and white, looked at only: the door on its steps, the two anchors, the frieze over it, the windows on either side and the sizes of all of them.
- **Seen in the city's photos** of 2021 to 2025: pale grey sheet, four chimneys along the ridge, nine windows a floor to the river, pale plaster.
- **A guess:** that the drive's side goes on with the same distance to its ends, eleven windows; the colour of the frames; the slope of the roof.
- **Not there yet:** six small round hoods low on the roof.

## Two homes north of Ankarhuset, x -4497 to -4380, z 2689 to 2843

A villa with its three outbuildings at the edge of the wood, (-4390.2,2705.6), and a bungalow with its garage and three sheds beside the tennis court, (-4469.9,2809): in the same three files, and the court in `public/data/pitches.json`
(T70, 26 December). Plain boxes before, and no court.

- **Measured in the city's survey:** outlines and eaves, but for the shed at (-4443.5,2837.3), whose height is a guess.
- **Seen in the city's photos** of 2017 to 2025: the villa's pale sheet, whose two ridges cross, the bungalow's reddish roof, which bleaches, the ridges of the garages, the slate behind the bungalow, the lines of the court.
- **A guess:** all walls, white and red; gates, doors and windows; how steep the roofs are.
- **Not there yet:** the round pool behind the bungalow; the lane that comes down to it from the north, which the map of streets lacks.
