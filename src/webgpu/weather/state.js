// What the game says about the weather, for the renderer: called once a picture with the features' ctx. The easing is in index.js.
const asked = new WeakSet(); // skies that have had their ?weather=
let roads = null, of = null;

/** `?weather=clear|rain|fog|snow` in the address sets it at the start; only our renderer reads it. */
export function fromAddress(ctx) {
  const { sky } = ctx;
  if (!sky?.setWeather || asked.has(sky)) return;
  asked.add(sky);
  const kind = new URLSearchParams(location.search).get('weather');
  if (kind) sky.setWeather(kind);
}

/** { rain, fog, snow, lies, rider: place of the bike or null, ground: what tracks.js needs or null } */
export function weatherOf(ctx) {
  fromAddress(ctx);
  const { rain = 0, fog = 0, snow = 0, snowLies: lies = 0 } = ctx.sky;
  // The streets are asked for when snow lies for the first time. (ctx.load keeps them: the features have them already.)
  if (lies > 0 && of !== ctx && ctx.load) { of = ctx; ctx.load('roads').then((r) => { roads = { segments: r.segments, heightAt: (x, z, y) => ctx.heightAt(x, z, y) }; }, () => {}); }
  return { rain, fog, snow, lies, rider: ctx.mode === 'ride' && ctx.player && !ctx.player.walking ? ctx.player.position : null, ground: roads };
}
