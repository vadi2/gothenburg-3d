// GLSL's built-in functions in WGSL. Each entry gets the translator and the arguments' values and gives the value of the call, or undefined when
// the types do not fit (the translator then says so).
import { BOOL, FLOAT, INT, UINT, vec, mat, isFloat, isNumber } from './types.js';

const B = {};
/** WGSL computes a call whose arguments are all constants while it compiles, and refuses one outside its domain. A `let` puts it off to when it runs. */
function guard(T, args, i = 0) { if (args.every((a) => a.k)) args[i] = T.bind(args[i]); }
const same = (args) => args.every((a) => a.t === args[0].t);
/** A scalar next to a vector: spread to the vector's size. */
const spread = (T, a, to) => (a.t === to ? a : T.splat(to, a));

// componentwise on floats
for (const [glsl, wgsl, partial] of [['radians'], ['degrees'], ['sin'], ['cos'], ['tan'], ['asin', 'asin', true], ['acos', 'acos', true], ['sinh'], ['cosh'], ['tanh'], ['asinh'], ['acosh', 'acosh', true], ['atanh', 'atanh', true],
  ['exp', 'exp', true], ['log', 'log', true], ['exp2', 'exp2', true], ['log2', 'log2', true], ['sqrt', 'sqrt', true], ['inversesqrt', 'inverseSqrt', true], ['floor'], ['ceil'], ['fract'], ['trunc'], ['round'], ['roundEven', 'round']]) {
  B[glsl] = (T, args) => {
    if (args.length !== 1 || !isFloat(args[0].t)) return;
    if (partial) guard(T, args);
    return T.call(wgsl ?? glsl, args[0].t, args);
  };
}
B.abs = (T, [a, ...more]) => { if (!more.length && a && isNumber(a.t)) return a.t.b === 'u' ? a : T.call('abs', a.t, [a]); };
B.sign = (T, [a, ...more]) => {
  if (more.length || !a || !isNumber(a.t) || a.t.b === 'u') return;
  return T.call('sign', a.t, [a]);
};
B.pow = (T, args) => {
  if (args.length !== 2 || !same(args) || !isFloat(args[0].t)) return;
  guard(T, args);
  return T.call('pow', args[0].t, args);
};
B.atan = (T, args) => {
  if (args.length < 1 || args.length > 2 || !same(args) || !isFloat(args[0].t)) return;
  if (args.length === 1) return T.call('atan', args[0].t, args);
  guard(T, args);
  return T.call('atan2', args[0].t, args);
};
B.mod = (T, args) => {
  const [x, y] = args;
  if (args.length !== 2 || !isFloat(x.t) || (y.t !== x.t && y.t !== FLOAT)) return;
  const name = T.helper(`mod_${x.t.wgsl}`, (n) => `fn ${n}(x: ${x.t.wgsl}, y: ${x.t.wgsl}) -> ${x.t.wgsl} { return x - y * floor(x / y); }`, `glsl_mod_${x.t.name}`);
  return T.call(name, x.t, [x, spread(T, y, x.t)], { user: true });
};
for (const name of ['min', 'max']) {
  B[name] = (T, args) => {
    const [x, y] = args;
    if (args.length !== 2 || !isNumber(x.t) || (y.t !== x.t && y.t !== vec(x.t.b, 1))) return;
    return T.call(name, x.t, [x, spread(T, y, x.t)]);
  };
}
B.clamp = (T, args) => {
  let [x, lo, hi] = args;
  if (args.length !== 3 || !isNumber(x.t) || lo.t !== hi.t || (lo.t !== x.t && lo.t !== vec(x.t.b, 1))) return;
  lo = spread(T, lo, x.t); hi = spread(T, hi, x.t);
  if (lo.k && hi.k && !(lo.v !== undefined && hi.v !== undefined && lo.v <= hi.v)) lo = T.bind(lo); // WGSL refuses constant limits that are the wrong way round
  return T.call('clamp', x.t, [x, lo, hi]);
};
B.mix = (T, args) => {
  const [x, y, a] = args;
  if (args.length !== 3 || x.t !== y.t) return;
  if (a.t.b === 'b') {
    if (a.t.n !== x.t.n || (x.t.k !== 's' && x.t.k !== 'v')) return;
    return T.call('select', x.t, [x, y, a]);
  }
  if (!isFloat(x.t) || (a.t !== x.t && a.t !== FLOAT)) return;
  return T.call('mix', x.t, [x, y, a]); // WGSL has mix(vec, vec, f32) itself
};
B.step = (T, args) => {
  const [edge, x] = args;
  if (args.length !== 2 || !isFloat(x.t) || (edge.t !== x.t && edge.t !== FLOAT)) return;
  return T.call('step', x.t, [spread(T, edge, x.t), x]);
};
B.smoothstep = (T, args) => {
  let [e0, e1, x] = args;
  if (args.length !== 3 || !isFloat(x.t) || e0.t !== e1.t || (e0.t !== x.t && e0.t !== FLOAT)) return;
  e0 = spread(T, e0, x.t); e1 = spread(T, e1, x.t);
  if (e0.k && e1.k && !(e0.v !== undefined && e1.v !== undefined && e0.v < e1.v)) e0 = T.bind(e0); // edges the wrong way round work when it runs, but not as constants
  return T.call('smoothstep', x.t, [e0, e1, x]);
};
B.length = (T, args) => { if (args.length === 1 && isFloat(args[0].t)) return T.call('length', FLOAT, args); };
B.distance = (T, args) => { if (args.length === 2 && same(args) && isFloat(args[0].t)) return T.call('distance', FLOAT, args); };
B.dot = (T, args) => {
  const [a, b] = args;
  if (args.length !== 2 || !same(args) || !isFloat(a.t)) return;
  return a.t === FLOAT ? T.binary('*', a, b) : T.call('dot', FLOAT, args);
};
B.cross = (T, args) => { if (args.length === 2 && same(args) && args[0].t === vec('f', 3)) return T.call('cross', args[0].t, args); };
B.normalize = (T, args) => {
  if (args.length !== 1 || !isFloat(args[0].t)) return;
  guard(T, args);
  return T.call(args[0].t === FLOAT ? 'sign' : 'normalize', args[0].t, args);
};
B.faceforward = (T, args) => { if (args.length === 3 && same(args) && args[0].t.k === 'v' && isFloat(args[0].t)) return T.call('faceForward', args[0].t, args); };
B.reflect = (T, args) => {
  const [i, n] = args;
  if (args.length !== 2 || !same(args) || !isFloat(i.t)) return;
  if (i.t !== FLOAT) return T.call('reflect', i.t, args);
  const name = T.helper('reflect_f32', (h) => `fn ${h}(i: f32, n: f32) -> f32 { return i - 2.0 * n * i * n; }`, 'glsl_reflect');
  return T.call(name, FLOAT, args, { user: true });
};
B.refract = (T, args) => {
  const [i, n, eta] = args;
  if (args.length !== 3 || i.t !== n.t || i.t.k !== 'v' || !isFloat(i.t) || eta.t !== FLOAT) return;
  return T.call('refract', i.t, args);
};

// matrices
B.matrixCompMult = (T, args) => {
  const [a, b] = args;
  if (args.length !== 2 || a.t !== b.t || a.t.k !== 'm') return;
  return T.matByColumn(a, b, '*', 'compmult');
};
B.outerProduct = (T, args) => {
  const [c, r] = args;
  if (args.length !== 2 || c.t.k !== 'v' || r.t.k !== 'v' || !isFloat(c.t) || !isFloat(r.t)) return;
  const t = mat(r.t.n, c.t.n);
  const name = T.helper(`outer_${t.wgsl}`, (n) => `fn ${n}(c: ${c.t.wgsl}, r: ${r.t.wgsl}) -> ${t.wgsl} { return ${t.wgsl}(${'xyzw'.slice(0, r.t.n).split('').map((e) => `c * r.${e}`).join(', ')}); }`, `glsl_outer_${t.name}`);
  return T.call(name, t, args, { user: true });
};
B.transpose = (T, args) => { if (args.length === 1 && args[0].t.k === 'm') return T.call('transpose', mat(args[0].t.r, args[0].t.c), args); };
B.determinant = (T, args) => { if (args.length === 1 && args[0].t.k === 'm' && args[0].t.c === args[0].t.r) return T.call('determinant', FLOAT, args); };
const INVERSE = {
  2: (n) => `fn ${n}(m: mat2x2f) -> mat2x2f {
  let d = m[0].x * m[1].y - m[1].x * m[0].y;
  return mat2x2f(m[1].y / d, -m[0].y / d, -m[1].x / d, m[0].x / d);
}`,
  3: (n) => `fn ${n}(m: mat3x3f) -> mat3x3f {
  let a = cross(m[1], m[2]); let b = cross(m[2], m[0]); let c = cross(m[0], m[1]);
  let d = dot(m[0], a);
  return mat3x3f(a.x / d, b.x / d, c.x / d, a.y / d, b.y / d, c.y / d, a.z / d, b.z / d, c.z / d);
}`,
  4: (n) => `fn ${n}(m: mat4x4f) -> mat4x4f {
  let a = m[0]; let b = m[1]; let c = m[2]; let e = m[3];
  let s0 = a.x * b.y - b.x * a.y; let s1 = a.x * b.z - b.x * a.z; let s2 = a.x * b.w - b.x * a.w;
  let s3 = a.y * b.z - b.y * a.z; let s4 = a.y * b.w - b.y * a.w; let s5 = a.z * b.w - b.z * a.w;
  let c5 = c.z * e.w - e.z * c.w; let c4 = c.y * e.w - e.y * c.w; let c3 = c.y * e.z - e.y * c.z;
  let c2 = c.x * e.w - e.x * c.w; let c1 = c.x * e.z - e.x * c.z; let c0 = c.x * e.y - e.x * c.y;
  let d = 1.0 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
  return mat4x4f(
    (b.y * c5 - b.z * c4 + b.w * c3) * d, (-a.y * c5 + a.z * c4 - a.w * c3) * d, (e.y * s5 - e.z * s4 + e.w * s3) * d, (-c.y * s5 + c.z * s4 - c.w * s3) * d,
    (-b.x * c5 + b.z * c2 - b.w * c1) * d, (a.x * c5 - a.z * c2 + a.w * c1) * d, (-e.x * s5 + e.z * s2 - e.w * s1) * d, (c.x * s5 - c.z * s2 + c.w * s1) * d,
    (b.x * c4 - b.y * c2 + b.w * c0) * d, (-a.x * c4 + a.y * c2 - a.w * c0) * d, (e.x * s4 - e.y * s2 + e.w * s0) * d, (-c.x * s4 + c.y * s2 - c.w * s0) * d,
    (-b.x * c3 + b.y * c1 - b.z * c0) * d, (a.x * c3 - a.y * c1 + a.z * c0) * d, (-e.x * s3 + e.y * s1 - e.z * s0) * d, (c.x * s3 - c.y * s1 + c.z * s0) * d);
}`,
};
B.inverse = (T, args) => {
  const t = args[0]?.t;
  if (args.length !== 1 || t.k !== 'm' || t.c !== t.r) return;
  return T.call(T.helper(`inverse_${t.c}`, INVERSE[t.c], `glsl_inverse${t.c}`), t, args, { user: true });
};

// comparisons of vectors
for (const [name, op] of [['lessThan', '<'], ['lessThanEqual', '<='], ['greaterThan', '>'], ['greaterThanEqual', '>='], ['equal', '=='], ['notEqual', '!=']]) {
  B[name] = (T, args) => {
    const [a, b] = args;
    if (args.length !== 2 || a.t !== b.t || a.t.k !== 'v' || (a.t.b === 'b' && name !== 'equal' && name !== 'notEqual')) return;
    return T.infix(op, vec('b', a.t.n), a, b, 10, 11, 11);
  };
}
B.any = (T, args) => { if (args.length === 1 && args[0].t.k === 'v' && args[0].t.b === 'b') return T.call('any', BOOL, args); };
B.all = (T, args) => { if (args.length === 1 && args[0].t.k === 'v' && args[0].t.b === 'b') return T.call('all', BOOL, args); };
B.not = (T, args) => { if (args.length === 1 && args[0].t.k === 'v' && args[0].t.b === 'b') return T.unary('!', args[0].t, args[0]); };

// bits
const bits = (from, to) => (T, args) => {
  const t = args[0]?.t;
  if (args.length !== 1 || !t || (t.k !== 's' && t.k !== 'v') || t.b !== from) return;
  guard(T, args);
  const out = vec(to, t.n);
  return T.call(`bitcast<${out.wgsl}>`, out, args);
};
B.floatBitsToInt = bits('f', 'i');
B.floatBitsToUint = bits('f', 'u');
B.intBitsToFloat = bits('i', 'f');
B.uintBitsToFloat = bits('u', 'f');
// WGSL has no isnan, and may take for granted that x == x: look at the bits
for (const [name, test] of [['isnan', '>'], ['isinf', '==']]) {
  B[name] = (T, args) => {
    const t = args[0]?.t;
    if (args.length !== 1 || !isFloat(t)) return;
    const out = vec('b', t.n), u = vec('u', t.n).wgsl, lit = (v) => (t.n === 1 ? `${v}u` : `${u}(${v}u)`);
    const h = T.helper(`${name}_${t.wgsl}`, (n) => `fn ${n}(x: ${t.wgsl}) -> ${out.wgsl} { return (bitcast<${u}>(x) & ${lit('0x7fffffff')}) ${test} ${lit('0x7f800000')}; }`, `glsl_${name}_${t.name}`);
    return T.call(h, out, args, { user: true });
  };
}
for (const [glsl, wgsl, from, to] of [['packSnorm2x16', 'pack2x16snorm', vec('f', 2), UINT], ['packUnorm2x16', 'pack2x16unorm', vec('f', 2), UINT], ['packHalf2x16', 'pack2x16float', vec('f', 2), UINT],
  ['unpackSnorm2x16', 'unpack2x16snorm', UINT, vec('f', 2)], ['unpackUnorm2x16', 'unpack2x16unorm', UINT, vec('f', 2)], ['unpackHalf2x16', 'unpack2x16float', UINT, vec('f', 2)]]) {
  B[glsl] = (T, args) => { if (args.length === 1 && args[0].t === from) { guard(T, args); return T.call(wgsl, to, args); } };
}

// derivatives: WebGPU's y runs down the picture
B.dFdx = (T, args) => { if (args.length === 1 && isFloat(args[0].t)) return T.derivative('dpdx', args); };
B.dFdy = (T, args) => { if (args.length === 1 && isFloat(args[0].t)) { const d = T.derivative('dpdy', args); return T.unary('-', d.t, d); } };
B.fwidth = (T, args) => { if (args.length === 1 && isFloat(args[0].t)) return T.derivative('fwidth', args); };

// textures. The first argument is a sampler: { t, tex }
const coordsOf = { '2d': 2, '3d': 3, cube: 3, '2d-array': 3 };
/** `p` swizzled: its components from `from`, n of them */
function part(T, p, from, n) {
  if (from === 0 && n === p.t.n) return p;
  return T.swizzle(p, Array.from({ length: n }, (_, i) => from + i));
}
/**
 * kind: '' (plain, with bias), 'Lod', 'Grad'; proj: divide by the last component first
 */
function sample(T, node, args, kind, proj, offset = false) {
  let [s, p, ...rest] = args;
  if (!s?.tex || !p || !isFloat(p.t)) return;
  const tex = s.tex, t = s.t;
  const array = t.dim === '2d-array', n = coordsOf[t.dim];
  let offsetArg = null;
  if (offset) {
    offsetArg = rest.splice(kind === 'Lod' ? 1 : kind === 'Grad' ? 2 : 0, 1)[0];
    if (!offsetArg?.k || offsetArg.t !== vec('i', t.dim === '3d' ? 3 : 2)) T.fail(node, 'the offset of a texture must be a constant');
  }
  if (t.sample !== 'float' && !t.shadow) T.fail(node, `${t.name} can only be read with texelFetch`);
  if (p.t.n === 1) return;
  if (!p.simple) p = T.bind(p, 'at');
  let coords, layer = null, ref = null;
  if (proj) {
    if (array || t.dim === 'cube') return;
    const m = t.shadow ? 4 : p.t.n;
    if (m <= (t.shadow ? 2 : n) || p.t.n !== m) return;
    const w = part(T, p, m - 1, 1);
    coords = T.binary('/', part(T, p, 0, n), w);
    if (t.shadow) ref = T.binary('/', part(T, p, 2, 1), w);
  } else {
    if (p.t.n !== n + (t.shadow ? 1 : 0)) return;
    coords = part(T, p, 0, array ? 2 : n);
    if (array) layer = T.raw(INT, `i32(floor(${T.paren(part(T, p, 2, 1), 12)} + 0.5))`, p);
    if (t.shadow) ref = part(T, p, p.t.n - 1, 1);
  }
  const vertex = T.vertex;
  tex.sampled = true;
  const list = [tex.wgsl, tex.sampler, coords.s, ...(layer ? [layer.s] : [])];
  let fn;
  if (t.shadow) {
    if (kind === 'Grad') T.fail(node, 'textureGrad on a depth texture is not supported');
    if (kind === 'Lod' && rest.shift()?.v !== 0) T.fail(node, 'only the finest level of a depth texture can be compared');
    fn = vertex || kind === 'Lod' ? 'textureSampleCompareLevel' : 'textureSampleCompare';
    list.push(ref.s);
    if (kind === '') rest.shift(); // a bias means nothing here
  } else if (kind === 'Lod') {
    const lod = rest.shift();
    if (lod?.t !== FLOAT) return;
    fn = 'textureSampleLevel';
    list.push(lod.s);
  } else if (kind === 'Grad') {
    const dx = rest.shift(), dy = rest.shift(), g = vec('f', array ? 2 : n);
    if (dx?.t !== g || dy?.t !== g) return;
    fn = 'textureSampleGrad';
    list.push(dx.s, dy.s);
  } else {
    const bias = rest.shift();
    if (bias && bias.t !== FLOAT) return;
    if (vertex) { fn = 'textureSampleLevel'; list.push('0.0'); } else if (bias) { fn = 'textureSampleBias'; list.push(bias.s); } else fn = 'textureSample';
  }
  if (rest.length) return;
  if (offsetArg) list.push(offsetArg.s);
  const out = t.shadow ? FLOAT : vec(t.b, 4);
  return { t: out, s: `${fn}(${list.join(', ')})`, p: 20, st: false, ch: false };
}
B.texture = (T, a, node) => sample(T, node, a, '', false);
B.textureProj = (T, a, node) => sample(T, node, a, '', true);
B.textureLod = (T, a, node) => sample(T, node, a, 'Lod', false);
B.textureProjLod = (T, a, node) => sample(T, node, a, 'Lod', true);
B.textureGrad = (T, a, node) => sample(T, node, a, 'Grad', false);
B.textureProjGrad = (T, a, node) => sample(T, node, a, 'Grad', true);
B.textureOffset = (T, a, node) => sample(T, node, a, '', false, true);
B.textureLodOffset = (T, a, node) => sample(T, node, a, 'Lod', false, true);
B.textureGradOffset = (T, a, node) => sample(T, node, a, 'Grad', false, true);

function fetch(T, args, offset) {
  let [s, p, lod, off] = args;
  if (!s?.tex || args.length !== (offset ? 4 : 3) || lod.t !== INT) return;
  const t = s.t;
  if (t.shadow || t.dim === 'cube') return;
  if (p.t !== vec('i', t.dim === '2d' ? 2 : 3)) return;
  if (offset) p = T.binary('+', p, t.dim === '2d-array' ? T.raw(vec('i', 3), `vec3i(${off.s}, 0)`, off) : off);
  let list;
  if (t.dim === '2d-array') {
    if (!p.simple) p = T.bind(p, 'at');
    list = [s.tex.wgsl, part(T, p, 0, 2).s, part(T, p, 2, 1).s, lod.s];
  } else list = [s.tex.wgsl, p.s, lod.s];
  return { t: vec(t.b, 4), s: `textureLoad(${list.join(', ')})`, p: 20, st: false, ch: false };
}
B.texelFetch = (T, args) => fetch(T, args, false);
B.texelFetchOffset = (T, args) => fetch(T, args, true);
B.textureSize = (T, args) => {
  const [s, lod] = args;
  if (!s?.tex || args.length !== 2 || lod.t !== INT) return;
  const t = s.t, size = `textureDimensions(${s.tex.wgsl}, ${lod.s})`;
  if (t.dim === '2d-array') return { t: vec('i', 3), s: `vec3i(vec2i(${size}), i32(textureNumLayers(${s.tex.wgsl})))`, p: 20, st: true, ch: true };
  const out = vec('i', t.dim === '3d' ? 3 : 2);
  return { t: out, s: `${out.wgsl}(${size})`, p: 20, st: true, ch: true };
};

export default B;
