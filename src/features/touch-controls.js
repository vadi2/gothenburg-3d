// Touch controls: floating joystick + sprint button for phones and tablets.
//   Ride: thumb on the left side steers and sets the pace, right thumb holds "Sprint".
//   Fly:  drag to move over the city, pinch to zoom, tap a street to land (main.js handles the tap's click).
// Appears on coarse-pointer devices, or on the first touch on hybrid laptops. It drives the bike through
// player.autopilot, only while a finger is down, and never replaces an autopilot set by somebody else.

const REACH = 56;            // px from stick centre to full deflection
const TAP_SLOP = 12;         // px a finger may wander and still count as a tap
const DEAD = 0.14;
const CRUISE = 8.5, SPRINT = 12.5; // m/s; the bike clamps to its own top speeds anyway
const STICK_SIDE = 0.6;      // the left part of the screen that starts the stick while riding

const CSS = `
html.touch, html.touch body { overscroll-behavior: none; }
html.touch #c { touch-action: none; -webkit-touch-callout: none; }
html.touch #hud-help { display: none; }
#touch { position: fixed; inset: 0; pointer-events: none; z-index: 5; font: 600 14px/1.2 system-ui, sans-serif; color: #fff;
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
@media (max-height: 520px) { /* phone held sideways: keep clear of the minimap */
  #touch .small { right: 132px; }
  #touch .street { bottom: 48px; }
  #touch .fly { bottom: 100px; }
}
#touch button.on { background: rgba(255, 255, 255, .9); color: #10202e; }
#touch .hint { position: absolute; left: 50%; bottom: 92px; transform: translateX(-50%); width: max-content; max-width: calc(100vw - 48px);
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
      <button type="button" class="small fly">Fly</button>
      <button type="button" class="small street">To street</button>
      <button type="button" class="sprint">Sprint</button>
      <div class="hint">Tap a street to land · drag to move · pinch to zoom</div>`;
    document.body.appendChild(root);
    const el = (cls) => root.querySelector(`.${cls}`);
    const stickEl = el('stick'), knob = el('knob'), sprintBtn = el('sprint'), hint = el('hint');
    const rideButtons = root.querySelectorAll('button');

    let enabled = false;
    const enable = () => { enabled = true; document.documentElement.classList.add('touch'); };

    const touches = new Map();   // pointerId -> {x, y} of fingers on the canvas
    const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0, live: false }; // x right, y up, both -1..1
    const drive = { throttle: 0, steer: 0, boost: false };
    const held = new Set();      // keys we are holding down on behalf of the fly camera
    let sprintId = null, pinch = 0, swallowClick = false, lastMode = null;

    // The fly camera only listens to keyboard and wheel, so speak its language.
    const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code }));
    function hold(code, down) {
      if (down === held.has(code)) return;
      if (down) held.add(code); else held.delete(code);
      key(down ? 'keydown' : 'keyup', code);
    }

    function releaseStick() { Object.assign(stick, { id: null, x: 0, y: 0, live: false }); }
    function releaseSprint() { sprintId = null; sprintBtn.classList.remove('on'); }
    function releaseAll() { touches.clear(); pinch = 0; releaseStick(); releaseSprint(); }

    function fingerGap() {
      const [a, b] = touches.values();
      return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    }

    // ---------- Fingers on the canvas
    canvas.addEventListener('pointerdown', (e) => {
      if (!touches.size) swallowClick = false;
      if (e.pointerType !== 'touch') return;
      enable();
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ctx.mode === 'fly' && touches.size === 2) {
        pinch = fingerGap(); swallowClick = true; releaseStick();
      } else if (stick.id === null && !pinch && (ctx.mode === 'fly' || e.clientX < innerWidth * STICK_SIDE)) {
        Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0, live: ctx.mode !== 'fly' });
      }
    });
    addEventListener('pointermove', (e) => {
      const t = touches.get(e.pointerId);
      if (!t) return;
      t.x = e.clientX; t.y = e.clientY;
      if (pinch && touches.size === 2) {
        const gap = fingerGap();
        dispatchEvent(new WheelEvent('wheel', { deltaY: (pinch / gap - 1) * 1000 })); // main.js: dist *= 1 + deltaY / 1000
        pinch = gap;
      } else if (e.pointerId === stick.id) {
        const dx = t.x - stick.ox, dy = t.y - stick.oy, len = Math.hypot(dx, dy);
        if (!stick.live && len < TAP_SLOP) return;
        stick.live = true;
        if (ctx.mode === 'fly') swallowClick = true;
        const k = 1 / Math.max(REACH, len);
        stick.x = dx * k; stick.y = -dy * k;
      }
    });
    const lift = (e) => {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = 0;
      if (e.pointerId === stick.id) releaseStick();
      if (e.pointerId === sprintId) releaseSprint();
    };
    addEventListener('pointerup', lift);
    addEventListener('pointercancel', lift);
    addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
    // A drag or pinch must not land the bike where the finger was lifted.
    addEventListener('click', (e) => {
      if (swallowClick && e.target === canvas) e.stopPropagation();
      swallowClick = false;
    }, true);

    // ---------- Buttons
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('contextmenu', (e) => { if (enabled) e.preventDefault(); });
    sprintBtn.addEventListener('pointerdown', (e) => { sprintId = e.pointerId; sprintBtn.classList.add('on'); });
    el('street').addEventListener('click', () => { if (ctx.mode === 'ride') player.spawnOnRoad(player.position.x, player.position.z); });
    el('fly').addEventListener('click', () => { key('keydown', 'KeyF'); key('keyup', 'KeyF'); });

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
      if (stick.y < -0.4) drive.throttle = -1; // pull back: brake, then reverse
      else {
        // Any positive throttle ends at top speed, so hold a pace proportional to the push instead.
        const target = sprint ? SPRINT : CRUISE * mag;
        const diff = target - player.speed;
        drive.throttle = diff > 0 ? Math.min(1, diff) : diff < -1 ? -1 : 0;
      }
      player.autopilot = drive;
    }

    function draw(mode) {
      root.hidden = !enabled;
      if (!enabled) return;
      const riding = mode !== 'fly';
      for (const b of rideButtons) b.hidden = !riding;
      hint.hidden = riding || stick.live || !!pinch;
      stickEl.hidden = !riding && !stick.live;
      const x = stick.live ? stick.ox : 96, y = stick.live ? stick.oy : innerHeight - 156; // clear of the street name
      stickEl.style.transform = `translate(${x}px, ${y}px)`;
      stickEl.style.opacity = stick.live ? 1 : 0.6;
      knob.style.transform = `translate(${stick.x * REACH}px, ${-stick.y * REACH}px)`;
    }

    ctx.onUpdate(() => {
      const mode = ctx.mode;
      if (mode !== lastMode) {
        if (mode !== 'ride' || lastMode !== 'landing') releaseAll(); // a thumb put down while landing keeps working
        lastMode = mode;
      }
      if (mode === 'ride') driveBike();
      else if (player.autopilot === drive) player.autopilot = null;
      const flying = mode === 'fly' && stick.live;
      hold('KeyW', flying && stick.y > 0.38);
      hold('KeyS', flying && stick.y < -0.38);
      hold('KeyD', flying && stick.x > 0.38);
      hold('KeyA', flying && stick.x < -0.38);
      if (enabled) draw(mode);
    });

    if (matchMedia('(pointer: coarse)').matches) enable();
  },
};
