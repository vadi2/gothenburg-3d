// ?renderer=webgpu&bench: a ride that is the same every time, down Avenyn to Brunnsparken at noon, and then one block of figures with a button that copies it.
// &flying=2: so many pictures may be under way to the card (else three; 99: any number).
// &steps=600: a ray gives up after so many steps through its tree (else rays/index.js: STEPS), to see whether one that finds no end holds up the card.
// &room=130000: triangles that the rays' buffers hold from the start (else rays/index.js: LEVELS), to see what it costs when they have to grow on the way.
// &count: the steps that the rays of each picture take, in `window.__game.rays` (rays/count.js). The counting itself costs time.
// &share=0.67 (0.3 to 1): pixels traced per pixel shown, along each side; without it that of the level. It does not change on the way, or two rides could not be compared.
import { t } from '../core/i18n.js';

const WAY = [[545, 825], [482, 742], [383, 614], [319, 531], [225, 410], [200, 375], [170, 338], [137, 274], [124, 204], [106, 147]]; // x, z
const WARM = 6000, LONGEST = 120000; // ms
const LONG = 25; // ms between two pictures from which on they count as slow ones
const round = (x, n = 1) => +x.toFixed(n);

/**
 * What the page did for each picture, summed up for those that came in time and those that came late: a late one shows where its time went.
 * From the end of one picture to the end of the next, by the page's own clock: the browser's time of a turn may lie one turn back when the page was busy.
 */
function createShares(ctx, renderer) {
  const { device } = renderer.opened;
  const make = () => ({ n: 0, gap: 0, between: 0, features: 0, spare: 0, draw: 0, own: new Float64Array(ctx._took.length) }), quick = make(), slow = make();
  const { queue } = device, { writeBuffer } = queue, { createBuffer } = device; let sent = 0, made = 0; // bytes in buffers, of all that draws; textures are not counted
  queue.writeBuffer = (buffer, at, data, from = 0, n = (data.length ?? data.byteLength) - from) => { sent += n * (data.BYTES_PER_ELEMENT ?? 1); writeBuffer.call(queue, buffer, at, data, from, n); };
  device.createBuffer = (d) => { made += d.size; return createBuffer.call(device, d); };
  const { count } = renderer.ours.light; count?.take().catch(() => {}); // what has been counted so far is of no ride
  let was = performance.now(); const trail = window.__game.rays = []; // of each picture, what the rays' trees were like: for who looks from outside for what made one slow
  renderer.worked = (between) => {
    const now = performance.now(), s = now - was > LONG ? slow : quick;
    s.n++; s.gap += now - was; s.between += +between; s.spare += ctx._spared(); s.draw += renderer.took; was = now; trail.push({ ms: round(now), round: renderer.ours.casters.round, ...renderer.ours.rays.now, sent, made }); sent = made = 0;
    const row = trail.at(-1); count?.take().then((steps) => { row.steps = steps; }, () => {});
    for (let i = 0; i < ctx._owners.length; i++) { s.own[i] += ctx._took[i]; s.features += ctx._took[i]; }
  };
  const say = ({ n, gap, between, features, spare, draw, own }) => {
    if (!n) return { pictures: 0 };
    const each = (ms) => round(ms / n, 2), most = {};
    ctx._owners.forEach((name, i) => { most[name] = (most[name] ?? 0) + own[i]; });
    return {
      pictures: n, 'ms since the picture before': each(gap), 'ms for the features': each(features), 'of it spare': each(spare), 'ms for drawing': each(draw), 'ms for the rest, mostly waiting': each(gap - features - draw),
      'made between turns': each(between), 'features that take most, ms': Object.fromEntries(Object.entries(most).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, ms]) => [name, each(ms)])),
    };
  };
  return () => { renderer.worked = null; delete queue.writeBuffer; delete device.createBuffer; return { 'in time': say(quick), late: say(slow) }; };
}

export async function bench(renderer) {
  const { ours, opened, pace } = renderer, asked = +new URLSearchParams(location.search).get('share');
  while (!window.__game?.ready) await new Promise((next) => { setTimeout(next, 200); });
  await import('../ui/stutter-panel.css').catch(() => {}); // the workbench has no styles
  const { ctx, player } = window.__game, make = (tag, text = '') => Object.assign(document.createElement(tag), { textContent: text });
  const panel = make('aside'), title = make('strong', t('Measuring: please keep this window in front')), copy = make('button', t('Copy')), figures = make('textarea');
  panel.id = 'stutter'; panel.append(title); document.body.append(panel);
  for (const type of ['pointerdown', 'pointerup', 'click', 'wheel']) panel.addEventListener(type, (e) => e.stopPropagation()); // or the click lands the bike

  pace.hold(asked >= 0.3 && asked <= 1 ? asked : pace.top);
  ctx.sky.setTime(12); ctx.sky.setRain(false);
  const [[x, z], [x1, z1]] = WAY;
  player.walking = false; player.spawn(x, z, Math.atan2(x1 - x, z1 - z)); ctx.mode = 'ride';
  player.autopilot = { throttle: 0, steer: 0 };
  await new Promise((next) => { setTimeout(next, WARM); });

  const gaps = [], page = [], endShares = createShares(ctx, renderer), begun = performance.now(); let goal = 1, was = begun, drawn = renderer.pictures;
  ours.timer?.start();
  await new Promise((done) => {
    const step = (now) => {
      if (renderer.pictures === drawn && now - begun < LONGEST) { requestAnimationFrame(step); return; } // the page left this turn out
      gaps.push(now - was); was = now; drawn = renderer.pictures; page.push(renderer.took ?? 0);
      const p = player.position;
      while (goal < WAY.length && Math.hypot(WAY[goal][0] - p.x, WAY[goal][1] - p.z) < 9) goal++;
      if (goal === WAY.length || now - begun > LONGEST) { done(); return; }
      const off = Math.atan2(WAY[goal][0] - p.x, WAY[goal][1] - p.z) - player.heading, turn = Math.atan2(Math.sin(off), Math.cos(off));
      player.autopilot = { throttle: 1, boost: Math.abs(turn) < 0.3, steer: Math.max(-1, Math.min(1, 2.5 * turn)) };
      requestAnimationFrame(step);
    };
    requestAnimationFrame((now) => { was = now; requestAnimationFrame(step); });
  });
  const shares = endShares(); ours.timer?.stop(); player.autopilot = { throttle: 0, steer: 0 };
  await opened.device.queue.onSubmittedWorkDone();
  await new Promise((next) => { setTimeout(next, 300); }); // the last times are still on their way

  const { info } = opened.adapter, sorted = [...gaps].sort((a, b) => a - b), at = (list, share) => list[Math.min(list.length - 1, Math.floor(share * list.length))], total = gaps.reduce((a, b) => a + b, 0);
  const passes = ours.timer?.result ?? null, busy = [...page].sort((a, b) => a - b), canvas = renderer.domElement;
  const report = {
    bench: 1, card: [info.vendor, info.architecture, info.device, info.description].filter(Boolean).join(' '), browser: navigator.userAgent, level: ours.level,
    shown: `${canvas.width} x ${canvas.height}`, traced: ours.size.join(' x '), seconds: round(total / 1000), arrived: goal === WAY.length, bumps: player.bumps,
    'pictures a second': { mean: round(1000 * gaps.length / total), 'slowest 1 %': round(1000 / at(sorted, 0.99)) },
    'ms between pictures': { middle: round(at(sorted, 0.5), 2), '95 %': round(at(sorted, 0.95), 2), '99 %': round(at(sorted, 0.99), 2), longest: round(sorted.at(-1), 1), [`over ${LONG} ms`]: gaps.filter((g) => g > LONG).length, 'over 50 ms': gaps.filter((g) => g > 50).length },
    'ms of the page for drawing': { middle: round(at(busy, 0.5), 2), '99 %': round(at(busy, 0.99), 2) },
    'where the time went': shares,
    'ms of the card': passes && { all: round(Object.values(passes).reduce((a, b) => a + b, 0), 2), ...passes },
    MB: { shapes: Math.round(ours.buffers.bytes / 1e6), textures: Math.round(ours.textures.bytes / 1e6), rays: Math.round(ours.rays.stats.cardBytes / 1e6), page: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) },
    'steps a ray may take': ours.rays.steps, 'triangles for the rays': ours.casters.stats?.triangles, programs: ours.raster.programs, failed: [...ours.raster.failed.keys()], errors: window.__game.errors.length,
  };
  figures.value = JSON.stringify(report, null, 1); figures.readOnly = true; figures.style.height = '50vh';
  title.textContent = `${report['pictures a second'].mean} ${t('frames per second')}`;
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(figures.value); copy.textContent = t('Copied'); } catch { figures.select(); } // not allowed: then by hand
  });
  panel.append(figures, copy);
  pace.hold(null);
  window.__game.bench = report;
  console.info('[bench]', figures.value);
}
