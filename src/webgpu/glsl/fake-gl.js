// A WebGL context that does nothing but remember shader texts. three.js puts a material's program together (its chunks, #defines and every change
// that a feature makes in onBeforeCompile) while it "compiles" on this one, and to-wgsl.js translates what came out. So the city's houses, streets and
// people keep their own shaders, written for three.js, and new ones from `main` need nothing done to them here.
const LIMITS = {
  MAX_TEXTURE_IMAGE_UNITS: 32, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 32, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 64, MAX_TEXTURE_SIZE: 8192, MAX_CUBE_MAP_TEXTURE_SIZE: 8192, MAX_VERTEX_ATTRIBS: 16,
  MAX_VERTEX_UNIFORM_VECTORS: 1024, MAX_FRAGMENT_UNIFORM_VECTORS: 1024, MAX_VARYING_VECTORS: 30, MAX_SAMPLES: 4, MAX_UNIFORM_BUFFER_BINDINGS: 24,
};

export function fakeGL() {
  const names = WebGL2RenderingContext.prototype, limits = new Map(Object.entries(LIMITS).map(([k, v]) => [names[k], v]));
  const own = {
    canvas: null, drawingBufferWidth: 1, drawingBufferHeight: 1,
    getContextAttributes: () => ({ alpha: true, depth: true, stencil: false, antialias: false }),
    getExtension: () => null,
    getParameter: (p) => limits.get(p) ?? (p === names.VERSION ? 'WebGL 2.0' : p === names.SHADING_LANGUAGE_VERSION ? 'WebGL GLSL ES 3.00' : p === names.SCISSOR_BOX || p === names.VIEWPORT ? [0, 0, 1, 1] : 0),
    getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    createShader: (type) => ({ type, text: '' }), shaderSource: (shader, text) => { shader.text = text; },
    createProgram: () => ({ shaders: [] }), attachShader: (program, shader) => { program.shaders.push(shader); },
    getProgramParameter: (_, p) => (p === names.ACTIVE_UNIFORMS || p === names.ACTIVE_ATTRIBUTES ? 0 : true),
    getProgramInfoLog: () => '', getShaderInfoLog: () => '', getShaderParameter: () => true, isContextLost: () => false, getError: () => 0,
    checkFramebufferStatus: () => names.FRAMEBUFFER_COMPLETE,
  };
  const nothing = () => null, thing = () => ({});
  return new Proxy(own, { get: (o, k) => (k in o ? o[k] : typeof k !== 'string' ? undefined : /^[A-Z][A-Z0-9_]+$/.test(k) ? names[k] : k.startsWith('create') ? thing : nothing) });
}
