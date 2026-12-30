# Slottsskogen's hills, zoo and western side

Three sources: photos in a student's thesis, taken in March 2025, probably on sunny Friday the 14th (a) [slottsskogen-thesis]; the city's development plan, which describes the park part by part [slottsskogen-plan]; and the city's aerial photo of 2025, taken before the leaves were out.
**Seen** unless marked (a) = assumed, (w) = in the plan's or the thesis's text, (air) = the aerial photo. The plan is of 2017: what it says may have changed. Compared on 3db492578, Standard. The photos have bare trees and the game has summer: only what does not depend on that is compared.

| Look from | Yaw | What | Photo |
|---|---|---|---|
| -1957,2255 (a) | 131 | Azaleamattan, the western lawn, with its poplar | page 30 |
| -1445,2400 (the wood, not the exact place) | 10 | the wood by Björngårdsvillan | page 26, left |
| -1849,2733 (a) | 205 | the fruit orchard's seats | page 32 |
| -1235,2574 | 185 | the big pond from its north shore | page 24 |
| -1580,2230, 250 m up | straight down | the zoo | (air) |

## Right already
**The zoo from above**: rock, both ponds, paths, houses and fences lie where they do in the aerial photo. So do the dense stands of pine on the tops, and the brook across the big lawn, spiral and all. Azaleamattan's lawn is open, with its groups of trees.

## The wood: too many birches, and pines that are limes
**Repaired with #2505**, seen on b24f1f910 from -1445,2400 and -1760,2400: pines with bent stems and tufts of grey-green needles, no birch in either view. The *Game* lines below are from before; the black, straight trunks are left (row 105).
- **Kinds.** *Real*: oak, maple and rowan (w, the wood by Björngårdsvillan); on the central hill elm, maple, oak, rowan, hazel and bird cherry, old beeches in the north and on the slope to Björngårdsvillan, old oaks along the east edge; birch is named there only on the thin tops, with pine, oak and rowan. In the hill's northern part, round the observatory, birch is one of five kinds in the mixed wood too (w). In the photo about 25 trunks, none of them a birch.
  *Game*: **about half of the trees without a kind are birches**, in patches, chalk white far into the wood (`birch = wood ? 0.5` in `src/features/trees.js`). They stand out more than anything else in the view.
- **Trunks.** *Real*: slender, 25 to 40 cm (a), grey-brown `#bfac87` in sun with moss on one side, many leaning or bent, the first large branch 4 to 8 m up (a). *Game*: straight and nearly black, forking low into a Y.
- **Pines.** *Real* (air): dark grey-green crowns, `#586148`, in loose tufts with gaps, 5 to 8 m wide. *Game*: the places are right, but each pine is **a lime with a red-brown trunk**: broad leaves that hang in curtains, thick branches in a Y. Seen from the path below, from -1760,2400 facing yaw 45. The far ones have black trunks. The same model stands for all 53,000 evergreens found in the aerial photo.
- **Ground.** *Real*: brown leaves cover all of it, `#bb9f5b` in sun; moss over the feet of the trees and over **low rounded rocks** that come up beside the path, `#94892c`. *Game*: green herbs and ferns with some earth. How much of the leaves is left in summer: not known.
- **Path.** *Real*: narrow, about 2 m (a), dark greenish earth and gravel `#998c5b`, moss on it, no edge. *Game*: a smooth pale grey ribbon.

## The zoo's ground
*Real* (air): the flat part of the deer pen, -1690 to -1625, 2188 to 2240, is **trodden dark earth**, `#4b4a40`, without grass; the pigs' yard round -1615,2368 is bare brown-pink earth `#948a82`; the yards by the north barn (-1572,2132) and at -1535,2176 are pinkish gravel, `#a5978d`.
The rock is mid grey, `#807f72`, broken into ledges and cracks, with yellow moss in the hollows.
*Game*: the pens and yards are right since T46's round 14; the rock paler, `#b1aca4` from above, and smooth at eye level (-1663,2290 facing yaw 70).
South of the zoo, pond after pond along the lane: rhododendrons on the slope down to the seals (w), some evergreen bushes there (air).

## Azaleamattan (-1900,2350)
- **A Lombardy poplar stands alone on the lawn at -1902,2288**, a dark narrow flame about 20 m high (a, from its shadow and the photo), 3 to 4 m wide. *Game*: right.
- Round it: groups of old trees, a white birch leaning on a low mound in the south, dark evergreens behind it. The grass is worn and wet by the path, with wheel ruts and puddles.
- The lane along the east side has **a row of trees on one side only, of mixed kinds** (w): the plan calls it one of the park's strongest rooms. In the south a round of sand for beach volleyball, 28 m wide, at -1895,2478 (air).

## The gravel field in the south-west (-1830,2930)
*Real* (air): 200 m of reddish gravel, `#a59896`, from the paved way at -1864,2842 down to the row of trees along the road at z 3045, with a grassed oval at -1820,2937 and caravans along its east side. North-west of it **a round place of 30 m** at -1896,2861, of the same gravel, with a bush in the middle and many dark things round its rim: four bars 3 m long, small posts, and the curved wall that the city has surveyed. What they are, and what the black fenced court at -1713,3154 is for, was not found.
*Game*: both in place since round 14, with the wall, without the bars and posts and without caravans.

## Azaleadalen (-1770,2340)
A valley between the lawn and the zoo with about 60 kinds of azalea, planted in 1966 after drawings by the garden architect Magnus Johnsson; they flower from the end of May to the beginning of June (w). (air): small winding paths, evergreen bushes round -1772,2334, a few large trees standing free.
*Game*: from above a closed roof of trees like everywhere else on the hill; no bushes can be seen between them; `trees.json` has five `scrub` there since #1960. No photo of it in flower could be opened: don't invent the colours.

## The orchard by Vedbacken (-1865,2755)
*Real*: young fruit trees with a round of bark at the foot; a path of grey gravel, 2 m, that winds from the lane in the north (-1848,2712) to a round place in the south (-1870,2820). Beside it **a round of grey gravel, 8 m wide, at -1856,2741, with nine or so single seats**: dark steel, wooden seat and back, each on one post, round small tables on one post. A second round of 6 m at -1883,2756 (air). Three red wooden tables with benches on the grass (air). Along the west and north a strip of tall yellow-brown weeds.
*Game* (8d39c58d1): trees, the winding path, both rounds and a hedge round one of them are there (#1960). No seats, no tables. A short path runs from the winding one to the lane at -1836,2748; the aerial photo shows none there.

## The brook across Stora mattan
From the small pond (-1190,2237) to a spiral beside the road (-1262,2554). *Real* (air): two brooks in one. **Down to -1170,2397 it is 2.5 to 4 m wide**, dark, with a pale sill of stone or concrete straight across, every 3 m at the top and up to 15 m apart further down, bare earth along it and white benches on its east bank. **Below that it is a channel of 1.1 m** with thin dark edges, rusty steel (the plan says corten for the whole brook, w; on the wide part no steel edge can be seen from above), a small slab across it here and there, and it ends in a spiral 7.5 m wide.
The plan names a second, natural-looking brook from Alpdammen over the grass west of the big pond (w); that is another one.
*Game* (T17, 30 December): both parts, the sills where the city's survey has them, the slabs, the paths over it and the spiral. Guessed: how deep the water lies, what the sills are made of and what the bank looks like. The brook west of the big pond (it begins at -1351,2600) has its stones, with the heap at its beginning: on photos of 2019, 2021 and 2023 it ends there.

## Bragebacken (-1540,2850)
The slope where Gothenburg jumped on skis: laid out in 1922 for competitions, says a guide of 1930 [gothenburg-1930]; **the jump's old tower of 1924 stands there still, facing the lawn** (w, 2017). Fine old stonework somewhere on the hill (w). The tower was not found in the aerial photo of 2025, so its place and its state are open: look for a photo before building it.
On the eastern top a lookout tower (w), not found either. The beginning and the end of a disc golf course of 18 baskets lie here (w); two baskets can be seen on the lawn, -1520,2842 and -1555,2856 (air, a).
*Game*: the lawn between its woods is right; no tower, no baskets.

## The big pond from the north
*Real*: low sun on small ripples, mostly blue sky in the water; the shore is **trodden bare ground, stones and tufts of dry sedge, no reeds**, a big old alder that leans out over the water, about 30 birds, mostly ducks, two geese; the restaurant's deck with folded parasols on the left, about 20° from the middle.
*Game*: tall reeds with cattails in front of everything, trees at the water that hide the restaurant from here, no birds in this view.
