// Compiles every shader with the browser's WGSL compiler, which is stricter than the one in wgpu-native.
//   node renderer/tests/shaders.mjs        needs Playwright with its Chromium
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import http from 'node:http';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const dir = new URL('../shaders/', import.meta.url);
const read = (n) => readFileSync(new URL(n, dir), 'utf8').replace(/^#include (\S+)$/gm, (_, f) => read(f));
const names = readdirSync(dir).filter((n) => /@(compute|fragment)/.test(readFileSync(new URL(n, dir), 'utf8')));
const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html>'); }).listen(0);
const browser = await pw.chromium.launch({ args: ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) });
const page = await browser.newPage(); await page.goto(`http://localhost:${server.address().port}/`);
const bad = await page.evaluate(async (all) => {
  const adapter = await navigator.gpu?.requestAdapter(); if (!adapter) return ['this browser has no WebGPU'];
  const device = await adapter.requestDevice(), out = [];
  for (const [name, code] of all) for (const m of (await device.createShaderModule({ code }).getCompilationInfo()).messages) if (m.type === 'error') out.push(`${name}: ${m.message}\n    ${code.split('\n')[m.lineNum - 1]?.trim().slice(0, 160)}`);
  return out;
}, names.map((n) => [n, read(n)]));
await browser.close(); server.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`ok    ${names.length} shaders compile in the browser: ${names.join(', ')}`);
