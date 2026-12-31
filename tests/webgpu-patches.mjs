// The WebGPU renderer changes the features' shader texts (PATCHES in src/webgpu/glsl/kinds.js). Each change looks for a line of theirs and does nothing, without a word, where that line
// is gone: renamed, or a comment, which the build takes out (bareShaders in vite.config.js). So: is every such line in the built game?
// Usage: npm run build && node tests/webgpu-patches.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { PATCHES } from '../src/webgpu/glsl/kinds.js';

// Put together while the game runs: these parts of them are in the build.
const GRAIN = 'fract(52.98 * fract(dot(gl_FragCoord.xy'; // core/lens-fade.js
const MADE = new Map([
  ['vLens < 1.0 && fract(', ['vLens < 1.0 && ', GRAIN]],
  ['uLensBand && fract(', ['uLensBand && ', GRAIN]],
  ['bool isPane = vCabin.y > 0.5;', ['bool isPane = ', 'vCabin.y > 0.5']],
  ['outgoingLight += vLamp * glow;', ['outgoingLight += vLamp', ' * glow']],
  ['#ifdef SUN_COLOR\n      float ', ['#ifdef SUN_COLOR\n', 'float through = ']],
]);
const flat = (s) => s.replace(/\\n/g, '\n').replace(/\s+/g, ' ');
const files = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8'));
const ours = files.filter((f) => f.includes("webgpu/glsl/kinds.js: a feature's shader has changed")); // the texts to look for are in there themselves
if (ours.length !== 1) throw new Error(`the renderer's own part of the build: found ${ours.length} instead of 1`);
const game = files.filter((f) => f !== ours[0]).map(flat);

let failed = 0;
const has = (file, text) => (MADE.get(text) ?? [text]).every((part) => file.includes(flat(part)));
const miss = (what, text) => { failed++; console.error(`FAIL ${what}: ${flat(text).slice(0, 160)}`); };
for (const [mark, changes] of PATCHES) {
  const shaders = game.filter((file) => has(file, mark)); // as near as one gets without a browser: the features in the same file
  if (!shaders.length) { miss('no shader with the line that a change goes by', mark); continue; }
  const look = (text, what) => { if (!shaders.some((file) => has(file, text))) miss(what, text); };
  for (const [find, second, third, how] of changes) {
    if (third !== true) look(find, 'no line to be changed beside that one');
    if (how === 'span') look(second, 'no end of the lines to be changed beside that one');
  }
}
console.log(`${PATCHES.length} shaders changed, ${failed} lines not found`);
process.exit(failed ? 1 : 0);
