**T08, row 332 of `worst-first.md`: the nine sightseeing boats that go round look like the real ones, and pass under the bridges whole.**

The moving boats were white, red or blue tubs with brown benches and people made of boxes. Before every bridge they were cut off square and came out again on the other side. Row 332 can be struck (T29).

- **The boat** (`src/ferries/tour-boat.js`): 16.8 x 4.2 m, as long as the moored ones. White with a yellow stripe, black rim and fenders, rows of blue seats, grey stern deck with helm, life raft drums and lifebuoy, 46 people sitting. Lamps are red to port, green to starboard, white at the stern.
- **Cost:** 9,706 triangles a boat, 1,708 before, for nine boats in one instanced mesh.
- **Under the bridges:** the shader that hid the boats before a bridge is gone. The course (`through_arches` in `pipeline/build_boats.py`) now runs through the middle of the openings of Kämpebron, Kungsportsbron and Vasabron; the old one ran about 5 m off, into arches or piers. It moves only within 45 m of each.
- **Everyone sits**, skipper and guide too, because the bridges are low. The boats' number at the bow is left out.

**Still wrong:** Vasabron's edge girders hang 1.21 to 1.25 m over the water in the game. For a moment the guide and the skipper go up to 0.3 m into them, and the passengers' heads about 0.1 m. Moving the course does not help.
**Not run:** the whole boat pipeline. The new course was made by applying its `through_arches` to the course in `boats.data.json`, so the timetable is unchanged; the test finds the boats still clear of the ferries at every second.

**Seen** (Standard 13:00 from the quay and from above in Stora Hamnkanalen, at all three bridges; Cinematic 19:15 from the quay): long, low, full boats; they go cleanly through the arches of Kämpebron and Kungsportsbron and beside Vasabron's pier. After these pictures the stern lamp was lowered by 10 cm and the course at Kungsportsbron moved by half a metre.

**Review** (one agent, read-only, three rounds). True and fixed: a box through the hull, slabs facing down, a cap's peak, stale comments, a weak test, three bridges where the boats ran into an arch or pier because I had measured wrongly, a deleted variable in the pipeline, 14 touches of 1 to 2 cm at Kungsportsbron. The contact at Vasabron is described above.

**Before | After** A sightseeing boat in Stora Hamnkanalen, Standard, 13:00
![Before and after: A sightseeing boat in Stora Hamnkanalen, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t08-tour-boats/20261231090401-26576.jpg#at=-300,90)
**Before | After** The same boat from above, Standard, 13:00
![Before and after: The same boat from above, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t08-tour-boats/20261231090404-26643.jpg#at=-300,90)
