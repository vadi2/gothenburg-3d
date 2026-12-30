// On foot: the same player, without the bike. You see the city from your own eyes, walk where you look, and stand still as soon
// as you let go. No momentum, no lean, no bobbing head. ctx.mode stays 'ride' ("down in the street"); ctx.player.walking tells them apart.
// player.heading is where you look, player.speed how fast you walk that way (< 0 backwards), player.position.y the ground as ctx.heightAt has it.
import * as THREE from 'three';
import { keys } from '../core/keys.js';
import { distSqToSegment } from '../core/geo.js';
import { paceLens } from '../core/lens-fade.js';
import { surface } from './ground.js';

const PACE = 2.2, BRISK = 2;      // m/s: a good walk, so that a block goes by in half a minute; with Shift this many times as fast
const BACKWARDS = 0.7;            // share of the pace, backwards and sideways
const START = 12, STOP = 40;      // m/s2: under way in a fifth of a second, still in a tenth
const TURN = 1.7, TURN_IN = 10;   // rad/s with the keys or a stick, and how quickly that begins (1/s)
const UP = -1.35, DOWN = 1.1;     // rad: as far as one looks up at the roofs and down at one's feet
const EYES = 1.68;                // m above the ground
const BODY = 0.5, POST = 0.4;     // m kept from walls (nearer, the camera would see through them), and from lamps, trunks and benches
const PROBES = [0, 0.6, -0.6, 1.2, -1.2];                          // where the front half of the body is tested, as for the bike
const SLIDES = [0.15, 0.3, 0.45, 0.6, 0.8, 1, 1.2, 1.4, 1.5].flatMap((a) => [a, -a]); // rad a blocked step may be bent to go along a wall
const ROUND = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
const STEP = 1 / 60;              // s: the longest step; slower frames are split up
const STEPS_UP = 9;               // 1/s: how soon the eyes follow a kerb or a step
const LENS = { wide: 54, upright: 66 }; // degrees from top to bottom: enough of a facade across the street, without stretching it
const AHEAD = 14;                 // m: how far off what one looks at is. Closer by, the end of a landing would whip the view round (landing.js)
const LENS_SPEED = 3;             // 1/s: from the lens of the ride to this one
const PAVEMENT = 1.1, FAR_PAVEMENT = 14; // m: how far beside the carriageway one lands, and how far one goes for it
const CARRIAGEWAY = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'service', 'cycleway', 'layby']);

const clamp = THREE.MathUtils.clamp;
/** The pace v, h seconds nearer to the wanted one. */
function toward(v, to, h) {
  const most = (Math.abs(to) > Math.abs(v) ? START : STOP) * h;
  return v + clamp(to - v, -most, most);
}

const CHOICE = 'gothenburg3d.walk';
/** What the visitor chose last time, unless the address says it: ?walk or ?ride. */
export function readWalking() {
  const asked = new URLSearchParams(location.search);
  if (asked.has('walk') || asked.has('ride')) return asked.has('walk');
  try { return localStorage.getItem(CHOICE) === 'yes'; } catch { return false; } // storage can be switched off
}
export function storeWalking(on) { try { localStorage.setItem(CHOICE, on ? 'yes' : 'no'); } catch { /* then it holds for this visit */ } }

export function createWalk(ctx, player) {
  const { look } = player, p = player.position;
  const at = new THREE.Vector3(), stood = new THREE.Vector3();
  let side = 0, turning = 0; // m/s to the left, rad/s
  let eyes = 0, lift = 0, liftX = Infinity, liftZ = 0, looked = 0; // height of the eyes; of the ground as drawn above ctx.heightAt, where and how long ago that was asked

  /** Would a step in direction dir end in something? Away from a wall, or along it, is always free. */
  function blocked(dir, dist) {
    const x = p.x + Math.sin(dir) * dist, z = p.z + Math.cos(dir) * dist;
    if (ctx.blockedAt(x, z) || ctx.postAt?.(x, z, POST, Math.sin(dir), Math.cos(dir), p.y) || ctx.dropAt?.(x, z, Math.sin(dir), Math.cos(dir), p.y)) return true;
    return PROBES.some((a) => ctx.blockedAt(x + Math.sin(dir + a) * BODY, z + Math.cos(dir + a) * BODY));
  }

  /** Along the ground, and along whatever is in the way. */
  function move(ahead, left, dt) {
    const dist = Math.hypot(ahead, left) * dt;
    player.wall = 0;
    if (dist) {
      const dir = player.heading + Math.atan2(left, ahead);
      const bend = blocked(dir, dist) ? SLIDES.find((a) => !blocked(dir + a, dist * Math.cos(a))) : 0;
      if (bend === undefined) { player.speed = side = 0; return; } // no way round
      player.wall = Math.abs(bend);
      const d = dist * Math.cos(bend);
      p.x += Math.sin(dir + bend) * d; p.z += Math.cos(dir + bend) * d;
      player.distance += d;
    }
    const gap = ctx.heightAt(p.x, p.z, p.y) - p.y, rise = 3 * dt;
    p.y += clamp(gap, -rise, rise);
  }

  /** How far what one sees under one's feet lies above ctx.heightAt: pavements, steps, platforms. */
  function readGround(dt) {
    if ((looked += dt) < 0.5 && Math.hypot(p.x - liftX, p.z - liftZ) < 0.07) return;
    looked = 0; liftX = p.x; liftZ = p.z;
    lift = surface(ctx, p.x, p.y, p.z, true);
  }

  const key = (...codes) => (codes.some((c) => keys.has(c)) ? 1 : 0);
  const walk = {
    /** Eyes on what is ahead, body at rest. */
    reset() {
      side = turning = 0;
      player.speed = player.steer = player.throttle = player.wall = 0;
      look.reset(); look.limits(UP, DOWN);
      liftX = Infinity; readGround(0);
      eyes = p.y + lift;
    },
    /** Where the eyes are and what they look at. */
    view(eye, target) {
      eye.set(p.x, eyes + EYES, p.z);
      const flat = Math.cos(look.pitch) * AHEAD, h = player.heading + look.yaw;
      target.set(eye.x + Math.sin(h) * flat, eye.y - Math.sin(look.pitch) * AHEAD, eye.z + Math.cos(h) * flat);
    },
    /** Only the lens, from that of the ride to this one: all there is to do while landing. */
    rest(dt) {
      const { camera } = ctx, to = LENS.upright + (LENS.wide - LENS.upright) * clamp((camera.aspect - 0.6) / 0.7, 0, 1);
      if (Math.abs(to - camera.fov) < 0.01) return;
      camera.fov += (to - camera.fov) * (1 - Math.exp(-LENS_SPEED * dt));
      camera.updateProjectionMatrix();
    },
    update(dt) {
      const ap = player.autopilot;
      let ahead = 0, left = 0, turn = 0, fast = false;
      if (ctx.covered) side = 0; // the map lies over it: stand still
      else if (ap) ({ throttle: ahead = 0, side: left = 0, steer: turn = 0, boost: fast = false } = ap);
      else {
        ahead = key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown');
        left = key('KeyQ') - key('KeyE');
        turn = key('KeyA', 'ArrowLeft') - key('KeyD', 'ArrowRight');
        fast = key('ShiftLeft', 'ShiftRight');
        if (key('KeyR')) { keys.delete('KeyR'); player.spawnOnRoad(p.x, p.z, player.heading); }
      }
      // A mouse or a thumb turns the head, and the body with it: the way ahead is always the middle of the picture.
      player.heading += look.yaw; look.yaw = 0;
      const both = Math.max(1, Math.hypot(ahead, left)), pace = (PACE * (fast ? BRISK : 1)) / both;
      const wanted = ahead * pace * (ahead < 0 ? BACKWARDS : 1), aside = left * pace * BACKWARDS;
      player.throttle = ahead;
      for (let n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n; n > 0; n--) {
        turning = turn ? turning + (turn * TURN - turning) * (1 - Math.exp(-TURN_IN * h)) : 0;
        player.heading += turning * h;
        player.speed = toward(player.speed, wanted, h); side = toward(side, aside, h);
        move(player.speed, side, h);
      }
      player.steer = turn;
      readGround(dt);
      eyes += (p.y + lift - eyes) * (1 - Math.exp(-STEPS_UP * dt));
      walk.rest(dt);
      stood.copy(ctx.camera.position);
      walk.view(ctx.camera.position, at);
      paceLens(stood.distanceTo(ctx.camera.position), dt);
      ctx.camera.lookAt(at);
    },
    /** From where the bike would start, in its lane, over to the pavement: the right-hand one if there is room. */
    toPavement() {
      const { x, z } = p, { heading } = player, busy = (px, pz) => {
        let on = false;
        ctx.nearestRoad(px, pz, 16, (s) => {
          if (!on && s.level === 0 && CARRIAGEWAY.has(s.cls)) on = s.drawn.some((line) => near(line, px, pz, s.width / 2 + (s.cls === 'cycleway' ? 0.3 : PAVEMENT)));
          return false;
        });
        return on;
      };
      if (!busy(x, z)) return;
      const y = ctx.heightAt(x, z, p.y);
      for (const hand of [-1, 1]) for (let d = 0.5; d < FAR_PAVEMENT; d += 0.5) {
        const px = x + Math.cos(heading) * d * hand, pz = z - Math.sin(heading) * d * hand;
        if (ctx.blockedAt(px, pz)) break; // not to the other side of a house or of the water
        if (busy(px, pz) || ctx.postAt?.(px, pz, 0.7) || ctx.parkedAt?.(px, pz, y, 0.6) || ctx.penAt?.(px, pz) || Math.abs(ctx.heightAt(px, pz, y) - y) > 1) continue;
        if (ROUND.some((a) => ctx.blockedAt(px + Math.sin(a) * BODY * 1.4, pz + Math.cos(a) * BODY * 1.4))) continue;
        player.spawn(px, pz, heading, ctx.heightAt(px, pz, y));
        return;
      }
    },
  };
  return walk;
}

/** Does x,z lie within r of the line [x0, z0, x1, z1, ...]? */
function near(line, x, z, r) {
  for (let i = 0; i < line.length - 2; i += 2) if (distSqToSegment(x, z, line[i], line[i + 1], line[i + 2], line[i + 3]) < r * r) return true;
  return false;
}
