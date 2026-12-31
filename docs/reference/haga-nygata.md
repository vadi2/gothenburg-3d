# Haga Nygata, four places beside their photos

Two photos that were filed under the wrong spot are placed now, so the houses in them can be named. Game seen in Standard on aa21b8201, 12:00.
**Seen** unless marked: (a) = assumed, (w) = written in the city museum's programme ([Haga, block by block](haga.md)), (air) = read off the city's aerial photo of 2025.
The first two sections and the fourth rest on photos taken at dusk: colours are darker and warmer than by day; use the hue, not the brightness. Photo names: [photos.md](photos.md).

## The four houses of 1859 and 1860, Fänriken (row 323)
Photo [haga-street]; game: -683,949, 4 m up, facing yaw 281. The nearest house on the right is (-688,916), its south gable stands on the street; behind a fence follows (-716,933) (a: that the far ones look the same).

| | Real | Game (`haRows` in `src/buildings/districts/haga.js`) |
|---|---|---|
| Brick | **Two colours**: fields of worn orange-red brick, `#6d4528`, between flat piers, corners and a foot of brown-yellow brick, `#6d5337` | one even red with pale joints |
| Gable | A stepped frieze of small brick teeth climbs along the slope of the roof; a pier in the middle divides the wall in two fields | plain wall, white boards along the slope |
| Windows | **Upright**, about twice as high as wide (a), two lights with small panes, two to a field on each floor, dark red-brown frames set deep in the wall, thick sloping sills | nearly square, one large pane, white frames |
| Foot | about 1.3 m high (a), brown-yellow brick, its top edge a slope of bricks set on end; small cellar openings low in it | a thin grey strip |
| Shops | **none**: no shop window, no sign, no board on the pavement along this side | two shop fronts on (-716,933) |

Right in the game: place, height, the gable to the street, the grey saddle roofs, the dark fence between the houses. (air) Each of the two long houses, (-733,905) and (-688,916), has two dark fire walls across the roof, so three parts, with a pair of chimneys on each part; the two short ones have a raised part in the middle.

## Haga Nygata 9 and 7, across the street (row 324)
Same photo, left side. (-710,970), wood on a cellar storey of yellow brick (w), and (-716,956).

- **No. 9, real**: **boards lie flat** on both floors, pale grey (`#ab937a` in lamp light), and only the low strip under the eaves has upright boards with small dark openings. Under them a foot of **brown-yellow brick on rough stone**, about 1.3 m at this end (a), with dark cellar windows in it and a white ledge on top. Windows with two lights and six panes, brown frames in wide pale surrounds. At the west corner a **double door in moss green** with a yellow lattice above. A string of bulbs at the first floor. No shop front.
- *Game*: upright boards, cream; the foot is 2.2 m of the same boards painted ochre, no brick; three small windows on the upper floor; a dark blue shop front along the whole side.
- **Beside it, real**: a low fence of upright pale boards with one tree behind it, against the fence two or three black benches and a black bin, an old-style lantern on a black post. The game has tree and benches, no board fence.
- **Then a house in dark grey-green upright boards** (`#3e3f34`), its blank gable towards the tree, round lit signs at the door. *Game*: a mint house and a white one stand there.

## Haga Nygata 24, corner of Husargatan (-408,976), 1892 (row 325)
Photo [haga-24], daylight; game: -428,992 facing yaw 52, pitch 32. The most richly decorated front in the street that we have a photo of. The game has the brick, the striped arches and a spire; the shape of the front is missing.

- **A round bay on the corner**, from the first floor to the eaves, on a stepped, rounded foot of plaster; narrow arched windows, a plaster band with relief at each floor. On it a small slate-coloured cone with a thin tip, not more than half as wide as the bay (a). *Game*: the corner is cut straight and flat, the cone on it is about twice as wide.
- **A curved gable** over the first pair of windows on Haga Nygata, beside the bay: a striped double arch, a round ornament, a scrolled top above the eaves. *Game*: a straight white cornice.
- **Plaster in yellow-brown** (`#927156` in shade), close to the colour of the brick, not white: surrounds with small capitals at every window, bands between the floors, two of them with leaves in relief.
- **Half-round fields with a small vase in each** over the windows of the first floor. The windows in pairs beside the bay, then single and wider ones.
- The stripes in the arches are dark red-brown and yellow. The arches on the first floor are nearly flat, on the second slightly bent, on the top floor half round in the gable. Window frames red-brown.
- Straight grey downpipes in front of it all.
- *Not seen*: the ground floor, the front on Husargatan, everything east of the third column of windows.

## The cut corner of Löjtnanten, Haga Nygata and Kaponjärgatan (row 326)
Photo [haga-banners]; game: -613,968, 4 m up, facing yaw 282. The model (`landmarks/haga-dickson.js`) is a good likeness: zigzag band, plaster fields, red sheet, fence, the grey boarded house opposite with its green awning. **One thing gives it away: the cut corner has a slit 0.4 m wide on each floor.**

- **Real**: on each floor one **wide window of two lights with a band of small square panes across its top third**, brown frames, a thick stone sill, brick round it: straight on the ground floor and the top one, a bent arch on the first floor. In the foot a wide barred cellar window under it.
- **Why**: the model gives a wide window to corner walls shorter than 4 m (`e.len < 4`); this one is 4.03 m and falls among the short side walls, which get slits. The three other corners are 3.2 to 3.6 m.
- The band of small panes is missing in the model's other wide windows too (seen in the photo only on this corner).

## The flags across the street
In the three photos of September 2023 every line of flags says **HAGA**, with two small-lettered ones at each end, and reaches from wall to wall. The game's lines also say HANTVERK, LOPPIS and other words, and hang close together in the middle.
