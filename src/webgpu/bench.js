// ?renderer=webgpu&bench: a ride that is the same every time, down Avenyn to Brunnsparken at noon, and then one block of figures with a button that copies it.
// &flying=2: so many pictures may be under way to the card (else three; 99: any number).
// &share=0.67 (0.3 to 1): pixels traced per pixel shown, along each side; without it that of the level. It does not change on the way, or two rides could not be compared.
import { t } from '../core/i18n.js';

const WAY = [[545, 825], [482, 742], [383, 614], [319, 531], [225, 410], [200, 375], [170, 338], [137, 274], [124, 204], [106, 147]]; // x, z
const WARM = 6000, LONGEST = 120000; // ms
const LONG = 25; // ms between two pictures from which on they count as slow ones
const round = (x, n = 1) => +x.toFixed(n);

/** What the page did before each picture, summed up for those that came in time and those that came late: a late one shows where its time went. */
function createShares(ctx, renderer) {
  const make = () => ({ n: 0, gap: 0, left: 0, early: 0, update: 0, spare: 0, draw: 0, own: new Float64Array(ctx._took.length) }), quick = make(), slow = make();
  let open = make(), next = make(); // the work that delays the picture now awaited, and what delays only the one after it
  const add = (to, from) => { for (const k in from) if (k !== 'own') to[k] += from[k]; for (let i = 0; i < ctx._owners.length; i++) to.own[i] += from.own[i]; };
  const clear = (s) => { for (const k in s) if (k === 'own') s.own.fill(0); else s[k] = 0; };
  // The game's own turn comes before this test's and shows its picture there, so its work delays the next one. A picture made between two turns shows in the coming one: its work delayed that.
  renderer.worked = (between) => {
    const s = between ? open : next, took = ctx._took;
    s.draw += renderer.took; s.spare += ctx._spared(); s.early += +between;
    for (let i = 0; i < ctx._owners.length; i++) { s.own[i] += took[i]; s.update += took[i]; }
  };
  const say = ({ n, own, ...sums }) => {
    if (!n) return { pictures: 0 };
    const features = {};
    ctx._owners.forEach((name, i) => { features[name] = (features[name] ?? 0) + own[i]; });
    return {
      pictures: n, 'ms since the picture before': round(sums.gap / n, 2), 'turns without a picture': round(sums.left / n, 2), 'made between turns': round(sums.early / n, 2), 'ms for the features': round(sums.update / n, 2), 'of it spare': round(sums.spare / n, 2), 'ms for drawing': round(sums.draw / n, 2),
      'features that take most, ms': Object.fromEntries(Object.entries(features).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, ms]) => [name, round(ms / n, 2)])),
    };
  };
  return {
    /** In every turn of the page, after the game's. `gap`: ms since the last picture, 0 if there is no new one. */
    turn(gap) {
      if (!gap) { open.left++; add(open, next); clear(next); return; }
      open.n = 1; open.gap = gap; add(gap > LONG ? slow : quick, open); clear(open);
      [open, next] = [next, open];
    },
    get result() { return { 'in time': say(quick), late: say(slow) }; },
    stop() { renderer.worked = null; },
  };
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
  player.spawn(x, z, Math.atan2(x1 - x, z1 - z)); ctx.mode = 'ride';
  player.autopilot = { throttle: 0, steer: 0 };
  await new Promise((next) => { setTimeout(next, WARM); });

  const gaps = [], page = [], shares = createShares(ctx, renderer), begun = performance.now(); let goal = 1, was = begun, drawn = renderer.pictures;
  ours.timer?.start();
  await new Promise((done) => {
    const step = (now) => {
      if (renderer.pictures === drawn && now - begun < LONGEST) { shares.turn(0); requestAnimationFrame(step); return; } // the page left this turn out
      shares.turn(now - was);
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
  shares.stop(); ours.timer?.stop(); player.autopilot = { throttle: 0, steer: 0 };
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
    'where the time went': shares.result,
    'ms of the card': passes && { all: round(Object.values(passes).reduce((a, b) => a + b, 0), 2), ...passes },
    MB: { shapes: Math.round(ours.buffers.bytes / 1e6), textures: Math.round(ours.textures.bytes / 1e6), rays: Math.round(ours.rays.stats.cardBytes / 1e6), page: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) },
    'triangles for the rays': ours.casters.stats?.triangles, programs: ours.raster.programs, failed: [...ours.raster.failed.keys()], errors: window.__game.errors.length,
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
