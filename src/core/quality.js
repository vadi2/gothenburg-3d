// Two quality levels. 'standard' must run smoothly on a normal laptop; 'cinematic' may need a strong graphics card.
//
// Features read ctx.quality once, while they build:   if (ctx.quality === 'cinematic') { ...expensive extras... }
// It never changes while the city is running: switching saves the choice and loads the city again, and the player
// comes back to the same place, time and weather. So no feature has to be able to switch over live.
//
// `?quality=cinematic` (or standard) wins over the saved choice and is not saved.
export const LEVELS = ['standard', 'cinematic'];
const KEY = 'gothenburg3d.quality', RESUME = 'gothenburg3d.resume';

// Storage can be switched off in the browser; the game then just starts afresh in Standard.
const attempt = (fn) => { try { return fn(); } catch { return null; } };

export function readQuality() {
  if (isLight()) return 'standard';
  const wanted = [new URLSearchParams(location.search).get('quality'), attempt(() => localStorage.getItem(KEY))];
  return wanted.find((q) => LEVELS.includes(q)) ?? 'standard';
}

/**
 * Pixels drawn per CSS pixel in Cinematic. Drawing more than the screen shows gives clean thin lines (wires, window
 * bars, paving joints). At most as many as a 4K screen has, but never fewer than Standard starts with.
 */
export function cinematicPixelRatio(width, height, screen) {
  return Math.max(Math.min(screen, 2), Math.min(2, Math.sqrt((3840 * 2160) / (width * height))));
}

/** Asked for with `?light`, after the page ran out of memory (index.html): Standard with no more pixels than the screen has points, and edges not smoothed. */
export const isLight = () => new URLSearchParams(location.search).has('light');

let kept = null; // what the last page left here
/** Keeps the player's place, time and weather for when the city is loaded again. Is it not ready yet, then what the last page kept. */
export function remember(ctx, ready = true) {
  if (!ready) { if (kept) attempt(() => sessionStorage.setItem(RESUME, kept)); return; }
  const p = ctx.player, { fly, sky } = ctx, { x, z, heading } = ctx.ferry?.ashore() ?? { x: p.position.x, z: p.position.z, heading: p.heading };
  attempt(() => sessionStorage.setItem(RESUME, JSON.stringify({
    ride: ctx.mode === 'ride' && { x, z, heading }, walk: p.walking,
    fly: fly && { x: fly.target.x, y: fly.target.y, z: fly.target.z, dist: fly.dist, yaw: fly.yaw, pitch: fly.pitch },
    sky: sky && { time: sky.time, rain: sky.rain, running: sky.running, fog: sky.fog, snow: sky.snow, snowLies: sky.snowLies },
  })));
}

/** Save the level and load the city again. */
export function switchQuality(ctx, level) {
  attempt(() => localStorage.setItem(KEY, level));
  remember(ctx);
  // In the address too, or an older ?quality= there would win; and it still works without storage.
  const url = new URL(location.href);
  url.searchParams.set('quality', level);
  if (level === 'cinematic') url.searchParams.delete('light');
  location.replace(url);
}

/** After a switch: put the player back. Call once, when the city stands. Returns whether there was a switch. */
export function resume(ctx) {
  const saved = attempt(() => {
    const s = JSON.parse(kept = sessionStorage.getItem(RESUME));
    sessionStorage.removeItem(RESUME);
    return s;
  });
  if (!saved) return false;
  if (saved.sky && ctx.sky) {
    const { fog = 0, snow = 0, snowLies = 0 } = saved.sky; // only src/webgpu/ draws these
    Object.assign(ctx.sky, { fog, snow, snowLies });
    ctx.sky.setTime(saved.sky.time); ctx.sky.setRain(saved.sky.rain); ctx.sky.run(saved.sky.running);
  }
  if (saved.fly && ctx.fly) {
    const { x, y, z, ...view } = saved.fly;
    ctx.fly.target.set(x, y, z);
    Object.assign(ctx.fly, view);
  }
  ctx.player.walking = !!saved.walk;
  if (saved.ride) { ctx.player.spawn(saved.ride.x, saved.ride.z, saved.ride.heading); ctx.mode = 'ride'; }
  else { ctx.mode = 'fly'; ctx.player.model.visible = false; }
  return true;
}
