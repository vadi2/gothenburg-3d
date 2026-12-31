// The WebGPU renderer: draws the three.js scene that the features build, with traced light. `?renderer=webgpu`. How it is put together: docs/webgpu/STATE.md.
import { DEPTH } from './layout.js';
import { createAssembler } from './glsl/assemble.js';
import { toWGSL } from './glsl/to-wgsl.js';
import { createBuffers } from './scene/buffers.js';
import { createTextures } from './scene/textures.js';
import { createRaster } from './scene/raster.js';
import { createList } from './scene/list.js';
import { createSurface } from './surface.js';
import { createGround } from './ground.js';
import { createCasters } from './scene/casters.js';
import { createRays } from './rays/index.js';
import { createSky } from './sky/index.js';
import { createFilm } from './film/index.js';
import { createLight } from './light/index.js';
import { createOver } from './over/index.js';
import { createTimer } from './timer.js';
import { createWeather } from './weather/index.js';

const DEGREE = Math.PI / 180;

/** opened: from openDevice(). Everything that draws; it knows nothing of the page. parts: those of another renderer on the same card, to use instead of new ones (jobs of the workbench, which work on one part). */
export async function createRenderer({ device, features }, { THREE, assembler = createAssembler(THREE), textures = createTextures(device, features), format = 'rgba8unorm', level = 'standard', parts = {}, timed = false, steps, room, counted = false }) {
  const buffers = parts.buffers ?? createBuffers(device), raster = parts.raster ?? createRaster(device, { THREE, assembler, buffers, textures, toWGSL });
  const listOf = createList(THREE), surface = createSurface(device), main = raster.frameOf('main camera');
  const clip = new THREE.Matrix4(), clipWas = new THREE.Matrix4(), shaken = new THREE.Matrix4(), inverse = new THREE.Matrix4(), toView = new THREE.Vector3();
  const timer = timed ? createTimer(device) : null, size = [0, 0];
  let number = 0, seconds = 0, lights = null, over = null, hurry = 0; const sunWas = new THREE.Vector3(), sunNow = new THREE.Vector3();
  const rays = parts.rays ?? createRays(device, { level, steps, room }), casters = parts.casters ?? createCasters(THREE, rays, { most: { low: 5e5, standard: 1.3e6, high: 5e6 }[level] });
  const [sky, film] = await Promise.all([parts.sky ?? createSky(device, { level }), parts.film ?? createFilm(device, { format, level })]), light = await createLight(device, { frameLayout: raster.frameLayout, rays, sky, counted });
  const weather = await createWeather(device, { frameLayout: raster.frameLayout, rays, sky, light, level });

  /** The game's own sun and hemisphere: their colours and directions are what the features' shaders ask for. */
  function lightsOf(scene) {
    const found = { sun: null, hemisphere: null };
    for (const o of scene.children) { if (o.isDirectionalLight || o.isSunLight) found.sun ??= o; if (o.isHemisphereLight) found.hemisphere ??= o; }
    return found;
  }
  const none = new THREE.Color(0, 0, 0), ground = createGround(device, { THREE, raster, textures, listOf });
  function useLights(scene) {
    if (lights?.sun?.parent) return;
    lights = lightsOf(scene);
    assembler.setLights([lights.hemisphere, lights.sun].filter(Boolean));
  }

  /** Somebody has turned the clock: the light gathered at the old hour is forgotten, and the eye follows at once instead of in ten seconds. (By itself the clock turns the sun by 0.4 degrees a second.) */
  function turned(sunDir) {
    sunNow.set(...sunDir);
    const angle = number > 1 ? sunNow.angleTo(sunWas) : 0;
    sunWas.copy(sunNow);
    if (angle > 2 * DEGREE) { light.forget(); film.reset(); }
    if (angle > 0.2 * DEGREE) hurry = 20; else if (hurry) hurry--;
  }

  over = parts.over ?? createOver(device, { raster, rays, sky });

  return {
    over, raster, buffers, textures, assembler, rays, casters, sky, film, light, weather, timer, level,
    /** Pixels traced in the last picture. */
    size,
    /** Something that the pictures need is still being made. */
    busy: () => raster.busy() > 0 || rays.busy,
    /** Draws `scene` from straight above into three's `target`: colour and depth, no light. */
    drawInto(target, scene, camera, clear) { useLights(scene); ground(target, scene, camera, clear); },
    /** Gets ready to draw `o` with `material`, one of its own, in `scene`: see raster.warm. */
    warm(o, material, scene) { useLights(scene); return raster.warm(o, material, surface.target, over.target); },
    /** Draws one picture into `to`, the view of a texture of the format given above and width x height pixels; share: pixels traced per pixel shown, along each side. dt: seconds since the last one; hour: { sunDir, night, rain, fog, lamps: 0..1, street: { heads, round, above } } (light/lamps.js). */
    draw(scene, camera, { width: wide, height: high, share = 1, dt = 1 / 60, shake = true, to, hour }) {
      const width = size[0] = Math.max(16, Math.round(wide * share)), height = size[1] = Math.max(16, Math.round(high * share));
      useLights(scene);
      number++; seconds += dt;
      raster.begin();
      const [x, y] = shake ? film.shake(number) : [0, 0], sx = x, sy = -y; // y up, as in clip space
      clipWas.copy(clip); clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); inverse.copy(clip).invert();
      if (number === 1) clipWas.copy(clip);
      shaken.copy(camera.projectionMatrix); shaken.elements[8] -= 2 * sx / width; shaken.elements[9] -= 2 * sy / height;
      const { sun, hemisphere } = lights, facing = (l) => toView.setFromMatrixPosition(l.matrixWorld).sub(l.target ? new THREE.Vector3().setFromMatrixPosition(l.target.matrixWorld) : new THREE.Vector3()).transformDirection(camera.matrixWorldInverse).clone();
      raster.writeFrame(main, {
        projection: shaken, view: camera.matrixWorldInverse, clipNow: clip, clipWas, inverse, position: camera.position, size: [width, height], shake: [sx, sy, number, seconds],
        sun: { direction: facing(sun), color: sun.color.clone().multiplyScalar(sun.intensity) },
        hemisphere: { direction: facing(hemisphere), skyColor: hemisphere.color.clone().multiplyScalar(hemisphere.intensity), groundColor: hemisphere.groundColor.clone().multiplyScalar(hemisphere.intensity) },
        ambient: none, exposure: 1,
      });
      const { surface: list, over: through, heights } = listOf(scene, camera), pictures = surface.size(width, height);
      const draw = raster.prepare(list.concat(heights), scene, camera, surface.target);
      const encoder = timer ? timer.open() : device.createCommandEncoder(), pass = surface.pass(encoder);
      pass.setBindGroup(0, main.group);
      const drawn = draw(pass);
      pass.end();
      casters.update(scene, camera, dt); rays.update();
      const air = weather.ease(hour, dt);
      sky.update(encoder, { sunDir: [...hour.sunDir], night: hour.night, rain: air.skyRain, fog: air.skyFog, flakes: air.snow, snow: air.lies, seconds, camera: [...camera.position] });
      turned(hour.sunDir);
      const lit = light.draw(encoder, weather.lie(encoder, pictures, main.group, camera), main.group, { street: hour.street, on: hour.lamps, moving: hour.moving });
      weather.mist(encoder, { pictures, frame: main.group, lit, lamps: hour.lamps });
      over.draw(encoder, { list: through, scene, camera, frame: main.group, pictures, lit });
      weather.fall(encoder, { pictures, frame: main.group, lit, camera, dt, seconds });
      film.draw(encoder, { light: lit, depth: pictures.textures.at(-1), way: pictures.textures[4], to, width: wide, height: high, seconds, night: hour.night, shake: [x, y], inverse: inverse.elements, clipWas: clipWas.elements, white: sky.white, low: sky.low, adapt: sky.adapt, shady: sky.shady, guard: sky.guard, fallen: light.fallen, bias: air.bias + sky.bias, hurry: hurry > 0 });
      const read = timer?.done(encoder);
      device.queue.submit([encoder.finish()]);
      read?.();
      return { counts: { calls: drawn }, listed: list.length, drawn, over: through.length, lit, pictures };
    },
    destroy() { buffers.destroy(); textures.destroy(); surface.destroy(); raster.destroy(); light.destroy(); weather.destroy(); film.destroy(); sky.destroy(); rays.destroy(); },
  };
}
export { openDevice } from './device.js';
export { DEPTH };
