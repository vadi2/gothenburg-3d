// Touch controls: floating joystick + sprint button for phones and tablets.
//   Ride: thumb on the left side steers and sets the pace, right thumb holds "Sprint".
//         The rest of the right side looks around (look-around.js).
//   Walk: the same; the stick walks forwards and back, and turns.
//   Fly:  only the hint; map-gestures.js moves the map and main.js lands on a tap.
// Appears on coarse-pointer devices, or on the first touch on hybrid laptops. It drives the bike through
// player.autopilot, only while a finger is down, and never replaces an autopilot set by somebody else.

import { t } from '../core/i18n.js';

const REACH = 56;            // px from stick centre to full deflection
const DEAD = 0.14;
export const STICK_SIDE = 0.6; // the left part of the screen that starts the stick while riding

const CSS = `
html.touch, html.touch body { overscroll-behavior: none; }
html.touch #c { touch-action: none; -webkit-touch-callout: none; }
html.touch #hud-help { display: none; }
#touch { position: fixed; inset: 0; pointer-events: none; z-index: 5; font: 600 15px/1.2 var(--type); color: #fff;
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
#touch[hidden], #touch [hidden] { display: none; }
#touch .stick { position: absolute; left: 0; top: 0; width: 128px; height: 128px; margin: -64px 0 0 -64px; border-radius: 50%;
  background: rgba(16, 28, 40, .3); border: 2px solid rgba(255, 255, 255, .6); box-sizing: border-box; }
#touch .knob { position: absolute; left: 50%; top: 50%; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%;
  background: rgba(255, 255, 255, .85); box-shadow: 0 2px 8px rgba(0, 0, 0, .35); }
#touch button { position: absolute; pointer-events: auto; touch-action: none; padding: 0; color: inherit; font: inherit;
  background: rgba(16, 28, 40, .55); border: 2px solid rgba(255, 255, 255, .6); }
#touch .sprint { right: 24px; bottom: 48px; width: 92px; height: 92px; border-radius: 50%; }
#touch .small { right: 24px; height: 44px; width: 92px; border-radius: 22px; }
#touch .street { bottom: 156px; }
#touch .fly { bottom: 210px; }
#touch .hop { bottom: 264px; }
@media (max-height: 520px) { /* phone held sideways: too low for them over the sprint button */
  #touch .small { right: 132px; }
  #touch .street { bottom: 48px; }
  #touch .fly { bottom: 100px; }
  #touch .hop { bottom: 152px; }
}
#touch .around { position: absolute; right: 24px; bottom: 322px; max-width: calc(40vw - 24px); box-sizing: border-box;
  padding: 7px 12px; border-radius: 18px; text-align: center; text-wrap: balance; background: rgba(16, 28, 40, .6); transition: opacity .6s; }
@media (max-height: 520px) { #touch .around { bottom: 206px; } }
@media (min-height: 521px) { #touch :is(.sprint, .small, .around) { margin-bottom: 26px; } } /* clear of "Made with AI" */
@media (min-width: 1600px) and (min-height: 1200px) { #touch :is(.sprint, .small, .around) { margin-bottom: 48px; } } /* which is larger there */
#touch button.on { background: rgba(255, 255, 255, .9); color: #10202e; }
#touch .hint { position: absolute; left: 50%; bottom: calc(52px + var(--menu, 40px)); transform: translateX(-50%); width: max-content; max-width: calc(100vw - 48px);
  box-sizing: border-box; padding: 8px 16px; border-radius: 20px; text-align: center; text-wrap: balance; background: rgba(16, 28, 40, .6); }
`;

export default {
  name: 'touch-controls',
  order: 1, // needs nothing from the city; early is cheap because boot renders a frame between features
  init(ctx) {
    const canvas = ctx.renderer.domElement;
    const player = ctx.player;

    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
    const root = document.createElement('div');
    root.id = 'touch';
    root.hidden = true;
    root.innerHTML = `
      <div class="stick"><div class="knob"></div></div>
      <button type="button" class="small hop"></button>
      <button type="button" class="small fly">${t('Fly')}</button>
      <button type="button" class="small street">${t('To street')}</button>
      <button type="button" class="sprint">${t('Sprint')}</button>
      <div class="hint">${t('Drag to move · pinch to zoom · twist to turn')}</div>
      <div class="around">${t('Drag here to look around')}</div>`;
    document.body.appendChild(root);
    const el = (cls) => root.querySelector(`.${cls}`);
    const stickEl = el('stick'), knob = el('knob'), sprintBtn = el('sprint'), hint = el('hint'), hop = el('hop'), around = el('around');
    const rideButtons = root.querySelectorAll('button');

    let enabled = false;
    const enable = () => { enabled = true; document.documentElement.classList.add('touch'); };

    const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0, live: false }; // x right, y up, both -1..1
    const drive = { throttle: 0, steer: 0, boost: false };
    let walking = null, sprintId = null, lastMode = null, untold = 8; // s of riding for which the hint about looking around stays

    function releaseStick() { Object.assign(stick, { id: null, x: 0, y: 0, live: false }); }
    function releaseSprint() { sprintId = null; sprintBtn.classList.remove('on'); }
    function releaseAll() { releaseStick(); releaseSprint(); }

    // ---------- The stick: any finger on the left part of the canvas
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      enable();
      if (stick.id === null && ctx.mode !== 'fly' && e.clientX < innerWidth * STICK_SIDE) {
        Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0, live: true });
      }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerId !== stick.id) return;
      const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, k = 1 / Math.max(REACH, Math.hypot(dx, dy));
      stick.x = dx * k; stick.y = -dy * k;
    });
    const lift = (e) => {
      if (e.pointerId === stick.id) releaseStick();
      if (e.pointerId === sprintId) releaseSprint();
    };
    addEventListener('pointerup', lift);
    addEventListener('pointercancel', lift);
    addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

    // ---------- Buttons
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('contextmenu', (e) => { if (enabled) e.preventDefault(); });
    sprintBtn.addEventListener('pointerdown', (e) => { sprintId = e.pointerId; sprintBtn.classList.add('on'); });
    el('street').addEventListener('click', () => { if (ctx.mode === 'ride') player.spawnOnRoad(player.position.x, player.position.z, player.heading); });
    hop.addEventListener('click', () => player.walk());
    el('fly').addEventListener('click', () => { for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code: 'KeyF' })); });

    // ---------- Per frame
    function driveBike() {
      const sprint = sprintId !== null;
      const mag = Math.min(1, Math.hypot(stick.x, stick.y));
      const active = sprint || mag > DEAD;
      if (!active || (player.autopilot && player.autopilot !== drive)) {
        if (player.autopilot === drive) player.autopilot = null; // hand back to the keyboard and coast
        return;
      }
      drive.boost = sprint;
      drive.steer = mag > DEAD ? -Math.sign(stick.x) * Math.abs(stick.x) ** 1.5 : 0;
      if (player.walking) drive.throttle = mag > DEAD ? stick.y : 1; // only the button: straight on
      else if (stick.y < -0.4) drive.throttle = -1; // pull back: brake, then reverse
      else drive.throttle = sprint ? 1 : mag; // the bike holds a pace proportional to the push
      player.autopilot = drive;
    }

    function draw(mode, dt) {
      root.hidden = !enabled;
      if (!enabled) return;
      const riding = mode !== 'fly';
      for (const b of rideButtons) b.hidden = !riding;
      if (walking !== player.walking) {
        walking = player.walking;
        hop.textContent = walking ? t('Ride') : t('Walk');
        sprintBtn.textContent = walking ? t('Faster') : t('Sprint');
      }
      hint.hidden = riding || ctx.fly.still; // gone once you know how
      if (mode === 'ride') untold = player.look.yaw || player.look.pitch ? 0 : untold - (Math.abs(player.speed) > 1 ? dt : 0);
      around.style.opacity = untold > 0.6 ? 1 : 0; // fades
      around.hidden = mode !== 'ride' || untold < -1;
      stickEl.hidden = !riding;
      const x = stick.live ? stick.ox : 96, y = stick.live ? stick.oy : innerHeight - 156; // clear of the street name
      stickEl.style.transform = `translate(${x}px, ${y}px)`;
      stickEl.style.opacity = stick.live ? 1 : 0.6;
      knob.style.transform = `translate(${stick.x * REACH}px, ${-stick.y * REACH}px)`;
    }

    ctx.onUpdate((dt) => {
      const mode = ctx.mode;
      if (mode !== lastMode) {
        if (mode !== 'ride' || lastMode !== 'landing') releaseAll(); // a thumb put down while landing keeps working
        lastMode = mode;
      }
      if (mode === 'ride') driveBike();
      else if (player.autopilot === drive) player.autopilot = null;
      if (enabled) draw(mode, dt);
    });

    if (matchMedia('(pointer: coarse)').matches) enable();
  },
};
