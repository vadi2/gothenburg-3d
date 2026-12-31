# Sky and film (`src/webgpu/sky/`, `src/webgpu/film/`)

## The unit of light
Linear Rec. 709 radiance. A white surface facing a high clear sun has radiance about 1 (1 unit is about 30,000 cd/m2). Day, dusk and night keep their
real ratios (noon sky 0.02..0.3, sun at 12 degrees 0.01..0.8, sun 5 degrees under 0.0003, night sky 0.00001..0.00005). So lamps must be in the same unit:
lit pavement under a street lamp about 0.0001..0.0003, a lit window 0.0003..0.001 (`sky.glowUnit` = radiance of a glow of 1.0 in the game's materials).
All of that at night: while it is light, lamps and lit things are `sky.lit` times as strong (up to 16), and as warm as at night whatever the white balance (`sky_u.lamp` in a program), or dusk would drown them.

## Sky
`const sky = await createSky(device, {})`; each picture `sky.update(encoder, { sunDir, night, rain, fog, seconds, camera, end })` before whatever reads it
(`sunDir`, `night`, `rain` from `ctx.sky`, `moonDir` from `ctx.sky.uniforms.moonDir.value`; arrays or three's vectors; `fog` 0..1, `flakes` (falling snow, with `rain`: a closed sky) 0..1, `drift`, `cover` optional; `end`: metres where the drawn
world stops, the haze closes it there).
One `update` per submit. In a program: `sky.wgsl({ group })` in front of your text, `sky.layout` in the pipeline layout, `sky.bindGroup` set at that group.

- `skyLight(dir)` radiance, clouds included, no sun disc; below the horizon a lit ground. `skySeen(dir)`: with sun, moon, stars.
- `sunLight(pos)` irradiance facing the sun, the game's cloud shade included: surface radiance = albedo / pi * sunLight * max(0, dot(n, sunDir)).
- `skyAround(n)` irradiance / pi from the whole sky and ground: surface radiance = albedo * skyAround(n) * occlusion.
- `airBetween(eye, dir, distance)` -> `vec4f(added, through)`: colour = colour * through + added. Apply to surfaces only, never to the sky.
- JS: `sky.sunColour` (irradiance, for lights), `sky.white` (white balance) and `sky.bias` (stops of exposure more), for the film; `sky.low`, for its meter; `sky.lit`, for the lamps.

Method: Hillaire 2020 (transmittance 256x64, multiple scattering 32x32, sky view 192x108; ozone's red and the whole sky raised a little, see the
shaders), clouds marched into a 1024x1024 dome, a 64th per picture (after a jump in time, weather or place all of it at once with every second texel each way, sharp within the next 64 to 128 pictures), the sky's light as nine spherical
harmonics, renewed every 8th picture. Costs to watch on a card: `skyLight` 2 texture reads, `airBetween` 1; the cloud pass is 128x128 texels of at most 96 steps: 32 long ones through the layer, a quarter as long once there is cloud (30 m at the least). Boosting at 30 pictures/s, the ages of the texels show only a trace right overhead.

## Film
`const film = await createFilm(device, { format })`; `film.draw(encoder, { light, depth, way, to, width, height, seconds, night, white, low, adapt, shady, guard, fallen, shake, inverse, clipWas })`.
`light` rgba16float, `depth` depth32float (near 1, far 0), `way` as `SURFACE` in layout.js; all three the size of the canvas or down to half of it. `to` is the canvas view.
**Shake:** `film.shake(number)` (also exported) gives pixels of the light picture; FRAME.gShake.xy = that, and the picture must be moved by it:
`clip.x += 2 * shake.x / width * clip.w; clip.y -= 2 * shake.y / height * clip.w`. Pass the same pair to `draw`.
`inverse` (FRAME's gInverse) and `clipWas` (gClipWas) let the sky follow the camera. `film.reset()` after a jump of the camera.
The exposure can be read back from `film.meter` (now, before, log2 of the average, log2 of the light in view against that with the sun on all of it). The smoothing pass makes 18 texture reads a pixel.
In order: meter (histogram, slow adaption, night stays dark), gathering over time and step up in size, glare (dual filter, 4 %), lifted shade, white balance, vignette, AgX with a little punch,
grain, dither.
**White balance:** by the height of the sun (`WHITE` in `sky/index.js`), and by day by the light on what is in view as well: `weigh` in `light/finish.wgsl` adds up what falls on the surfaces and what would fall with the sun on all of
them (`light.fallen`), the meter takes back 60 % of the difference in stops (`sky.adapt` says how far). A street all in shade gets 18 to 21 % less blue and 12 to 14 % more red, a place in the sun 1 to 4 % less blue.
**Exposure by day** (`meter.wgsl`): the sky counts a third (as far as `sky.adapt` says), or bright clouds would leave the city gloomy (`finish.wgsl` writes 0 into the light picture's alpha where the sky is); and a view all in shade
stays darker than one in the sun, by a third of the stops that its light lacks beyond the first (one and a half when the sun is low), 0.8 at most: until sunset (`sky.shady`).
Then the bright part of the view counts (from 4 to 20 % of what the meter weighs): the exposure gives up what that has, on average, beyond half a stop below 1 (`sky.guard`: as `sky.shady`, and by day wherever snow lies; otherwise not in rain, never at night).
**Lifted shade** (`lift.wgsl`, `lifted` in `show.wgsl`): dark surfaces beside bright ones get up to one stop more by day, none at night; the darkest on them less, or the picture has no black and looks as through a veil. How bright the surface is that a pixel belongs to comes from a bilateral grid
(about 30 x 18 cells, 16 layers of a stop) filled from the glare's quarter picture. Beside a sunlit surface shade is lifted 0.11 to 0.15 stops less than far from it; a camera that moves
by a pixel changes the lift by 0.0004 stops on average, 0.07 at most (both calculated for a lift of up to 1.5 stops, the second from saved pictures).

## Checked (workbench, a synthetic street; software rendering, no speed measured)
Hours 9..24, rain, fog, mist; still pictures at 100/67/50 %; a moving box and a walking camera: no trails; a fence of 3 cm bars holds at 67 %.

## Open and weak
- Not yet tried against the real city or on a graphics card: exposure, haze (visibility 35 km, the game's own fog ends at 1.6 km: pass `end`) and lamp
  strengths will need a look there.
- The light at dusk is violet (measured on the road, sun 3 degrees under the horizon: 1.0, 0.8, 1.2). The table `WHITE` in `sky/index.js` balances it by the height of the sun.
- After sunset the bright strip on the horizon lights a cloud only from its side (`strip`, `gone` in `clouds.wgsl`): heads pink, feet grey-blue. As an even light from below it made flat salmon patches. With the sun more than 2 degrees up all of this is 0.
- Clouds (`density`) grow from a flat foot, their widest part, into heads that need ever more of the noise to be cloud; `coverage` says how high they may get. Long steps alone left grain on their edges, and a texel of the dome covers several pixels, so `skySeen` reads it with a cubic filter (4 reads, only where the eye sees the sky). Costs with the software renderer against the old ones: about 1.7 times for the pass and for a jump; on a card not measured.
- Clouds are not the ones that shade the ground (the shade is the game's repeating pattern); only the sun's disc goes in with it.
- Cumulus look soft and alike near the horizon; no rain streaks, wet ground, rainbow or snow. No moonlight on the ground (it would be 0.000005).
- Stars are few and faint. The moon is always full, where the game has it.
