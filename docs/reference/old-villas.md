# Older villas whose roof was a guess (T69)

Row 69-16 of [worst-first-team-b.md](worst-first-team-b.md). Many villas have no shape of roof in the map's data (`rs`). The game then guesses it from the outline: a ridge along the longer side. Where a villa is nearly
square, that is wrong nearly as often as right. 137 roofs were wrong and are put right in `src/buildings/districts/old-villas.js`: in 101 the ridge ran the wrong way, in the others a wing, a gable or a hip was missing. Since 29 December the table also has 12 rows of T41 and T07 from Bagaregården, Lunden, Gamlestaden and Kungsladugård, read by eye off the same photo.

- **Looked through:** 2,163 villas of 45 to 330 m² without `rs` on Team B's ground, but for Grimmered, Brunnsbo and x 2000 to 2900, z 3380 to 3930, which others had gone over by eye.
- **How they were found:** the city's aerial photos show which slopes the sun lights, from the south in 2025 and from the south-east in 2023. In Mölndal, where those two are blank, the photo of 2021 has it from the
  south-west. A program laid the game's own roof over each photo, and then others (the ridge turned, hipped, wings from the outline, gables on any side), and kept the one whose slopes match the light best. For a wrong ridge
  the game's roof typically matched with 0.2 and the turned one with 0.8, where 1 is perfect.
- **How they were proved:** by eye. The houses with the largest gain were looked at with the photo of each year, the game's roof and the new one side by side, down to where sheets of 50 brought nothing more. After a review all
  were looked at once more, larger: two had been misread (a white gable wall again, and a wide gable taken for the ridge) and were put right. What stayed in doubt was left as it was. In the game the roofs of all 136 were then built and compared with the ones that had been checked.
- **What the program misses:** a white gable wall towards the south looks like a lit slope. Two of the villas named in the row had slipped through that way (2104,406 and 2228,215). All nearly square villas with a ridge from
  west to east were therefore looked at again on the photo of 2023 alone, where a ridge from north to south has a dark western slope; that brought these two and four more.
- **Read before:** about a dozen had words in the table of their district already. They were compared with the photos again, and what stands in `old-villas.js` counts, for it runs last.
- **Left over:** of 50 villas picked by chance among those that already had a shape of their own, none had its ridge the wrong way; a small dormer or gable is still missing on some.
- **A guess:** how wide a gable is, to about a metre, and the slope of all these roofs, which is that of the house's look (but for -4004,4499, which was read as low before and stays so).
