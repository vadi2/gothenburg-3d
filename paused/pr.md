The motorways and trunk roads had two lanes each way nearly everywhere. Now they have the lanes they have in reality, checked against the city's aerial photo of 2025.

## What changed
- **Lanes:** 24 km of carriageway have three to five lanes, from OpenStreetMap: the E6 through Gårda, Alingsåsleden, Oscarsleden, Lundbyleden, Västerleden, Söderleden and others. `pipeline/highway_lanes.py` (new) cuts a carriageway where its lanes change, and `road_widths.py` makes it as wide as on the photo: 12 m for three, 16 m for four, 18.5 m for five, and less at two places measured by hand.
- **Room for them:** where both directions would lie on each other they move apart, 3 m at most, until a barrier fits between. They stop at a path or a street beside them, and their ramps come along.
- **Traffic** uses the outer lanes and one between them, in the middle of its lane also where there are four.
- **Tunnel mouths, bridges and the edge of the map** follow the new widths. The asphalt between the lanes (`road-asphalt.json`) was made again from the photo.
- **By the police headquarters** (995, 165) the wide paved walk is where it is in the photo. Beside the motorway a footpath at (2550, -1830) and the cycle path by Svangatan and Ånäsvägen lie behind the fence, not under the lanes.

## What I saw
At 14:00, Standard, from the road and from above at about 25 places, among them Gårda, Strömmensberg, Oscarsleden, Västerleden, Mölndal, Lundby, the bridge over Säveån, the eastern mouth of the Götatunnel and the bridge over Ånäsvägen. Lane lines, barriers and hard shoulders fit the wider roads, and lawns between lanes that are asphalt in reality are gone. The edges were also compared with the photo along the whole network: mostly within half a metre.

**Before | After** Alingsåsleden below Strömmensberg, Standard, 14:00
![Before and after: Alingsåsleden below Strömmensberg, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/detached/20261231084005-32178.jpg#at=3000,-1908)
**Before | After** The motorway through Gårda, Standard, 14:00
![Before and after: The motorway through Gårda, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/detached/20261231084007-32246.jpg#at=1700,250)
**Before | After** By the police headquarters, Standard, 14:00
![Before and after: By the police headquarters, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/detached/20261231084010-32326.jpg#at=995,165)

## Tests
TESTS

**Not as it should be yet:** long bridges and tunnels are built as models and keep two lanes (Älvsborgsbron, Götatunneln). About 5 km with one lane in the map are still drawn with two. By (2328, -1670), above Ånäsvägen, a gap of 1 to 2 m is left between the cycle path and the motorway. Some ramps that lie close beside a carriageway overlap it by up to 2 m. Kastellgatan is left out: `docs/found/t45.md` says why.

**Review:** three rounds by independent reviewers. They found cars driving between two lanes where there are four or five, carriageways pushed onto cycle paths and ramps, roads broken off at the edge of the map, steps at tunnel mouths, a doubled point and, in the third round, the wider motorway's outer lane on the cycle path by Svangatan and Ånäsvägen. All repaired. The last one was checked with the reviewer's own measurement and on the photo.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV71Z8sZvMciUfr9U7u
