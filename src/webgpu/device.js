// The graphics card: asks for it, and for more than the smallest promised sizes where they are offered.
import { t } from '../core/i18n.js';

const WANTED = { maxStorageBufferBindingSize: 1024 * 2 ** 20, maxBufferSize: 1024 * 2 ** 20, maxStorageBuffersPerShaderStage: 10, maxColorAttachmentBytesPerSample: 48, maxSampledTexturesPerShaderStage: 32, maxSamplersPerShaderStage: 16, maxInterStageShaderVariables: 28, maxTextureDimension2D: 16384, maxTextureArrayLayers: 512 };
const USEFUL = ['timestamp-query', 'float32-filterable', 'rg11b10ufloat-renderable', 'shader-f16', 'subgroups', 'texture-compression-bc', 'indirect-first-instance'];

/** { device, adapter, features } or throws an Error whose message says to a visitor what is missing. */
export async function openDevice() {
  if (!navigator.gpu) throw new Error(t('This browser has no WebGPU.'));
  // A browser that has only just started may say no for its first half second (Chrome on Linux).
  let adapter = null;
  for (let i = 0; i < 5 && !adapter; i++) {
    if (i) await new Promise((next) => { setTimeout(next, 300); });
    adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  }
  if (!adapter) throw new Error(t('The browser gives no graphics card for WebGPU.'));
  if (adapter.limits.maxColorAttachmentBytesPerSample < 40) throw new Error(t('This graphics card cannot draw enough at once.')); // the five pictures of SURFACE, layout.js
  const requiredFeatures = USEFUL.filter((f) => adapter.features.has(f));
  const requiredLimits = Object.fromEntries(Object.entries(WANTED).filter(([k]) => adapter.limits[k] !== undefined).map(([k, v]) => [k, Math.min(v, adapter.limits[k])]));
  const device = await adapter.requestDevice({ requiredFeatures, requiredLimits });
  return { device, adapter, features: new Set(requiredFeatures) };
}
