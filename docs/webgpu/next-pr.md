<!-- Text for the next pull request into main. Take this file out of the branch before the tests. -->
Snow, shade and the far horizon in the opt-in WebGPU renderer (`?renderer=webgpu`). The usual game does not change: only `src/webgpu/` and `docs/webgpu/` do.

- **A snowy day is white.** From the air the sky and the far haze were darker than the snow. White ground and closed clouds throw the light to and fro: now the sky gets that light back, the land melts into it, and the exposure is opened as a photographer does for snow, held back where the snow would burn out.
- **Snow under trees lies in patches**, no longer in thin curls and rings like contour lines.
- **No black specks at the edge of the shade under cars** in the first second after a place comes into view.
- **No pale line on the horizon** at dawn and in the evening: far land now has the colour of the sky right behind it.

**Before | After** The inner city in snow from the air, ?renderer=webgpu, 13:00
![Before and after: The inner city in snow from the air, ?renderer=webgpu, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t103-bench/20261231105634-32019.jpg#at=0,300)

**Before | After** Snow at Lilla Bommen, ?renderer=webgpu, 14:00
![Before and after: Snow at Lilla Bommen, ?renderer=webgpu, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t103-bench/20261231105637-32084.jpg#at=-172,-373)

**Before | After** Under a car on Vasagatan, a fifth of a second after it comes into view, ?renderer=webgpu, 9:00
![Before and after: Under a car on Vasagatan, a fifth of a second after it comes into view, ?renderer=webgpu, 9:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t103-bench/20261231105640-32148.jpg#at=-200,900)

**Checked:** pictures of 1280 x 720 in snow at Lilla Bommen, Haga, Slottsskogen, Skansen Kronan (5:18 and 6:18) and over the inner city from the air, and in other weather at Avenyn, Brunnsparken, Götaplatsen, Vasagatan, Gamlestaden, Liseberg at night and Skansen Kronan at dawn; Vasagatan's cars after 12, 30 and 70 pictures. The built game rode with `?renderer=webgpu` without an error. All of it on a software card: **no speed was measured**. No ray and no texture read is added.

**Review:** a reviewer read each change. It found that the first rule against the specks would have made true shade under tyres lighter for good, and on moving people and cars, too: now the allowance ends when all rays are in. It found that snow lost its guard against burning out at a low sun, and three sentences that said more than the code does. All repaired.

LOOKED (say what is seen in `test-results/`)

TESTS (the line of the new run)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV6TczyzzeE5CEXnDB7
