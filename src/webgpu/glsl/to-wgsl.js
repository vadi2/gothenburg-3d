// GLSL ES 3.00, as three.js assembles it, into WGSL: one module with the entry points `vs` and `fs`. Only what main() reaches is translated: functions when
// they are first called, globals and uniforms when they are first named. Types are followed all the way, and whatever is not understood is an error, never a guess.
// What differs between WebGL and WebGPU is put right here: depth (near = 1, far = 0), gl_FragCoord from below, dFdy, mod, and copies for out parameters.
// Plain JavaScript without the DOM: it runs in the game, in a worker and in Node.
import { FRAME, OBJECT, OBJECT_TEXTURES } from '../layout.js';
import { preprocess } from './preprocess.js';
import { Parser } from './parse.js';
import B from './builtins.js';
import { TYPES, FLOAT, INT, UINT, BOOL, VOID, RESERVED, vec, mat, array, isNumber, isFloat, isInteger } from './types.js';

const PRIMARY = 20, UNARY = 15;
const roundUp = (n, to) => Math.ceil(n / to) * to;
const paren = (v, min, op) => (v.p >= min || (op !== undefined && v.op === op) ? v.s : `(${v.s})`);
/** As an argument: a comparison in brackets, or WGSL may read `a < b, c > (d)` as a type's `<...>` */
const argument = (v) => (v.op !== undefined && v.p < UNARY && v.s.includes('<') ? `(${v.s})` : v.s);
const all = (list, key) => list.every((v) => v[key]);
const LETTERS = 'xyzw';
const SWIZZLE = [/^[xyzw]+$/, /^[rgba]+$/, /^[stpq]+$/];
const GL = {
  vertex: { gl_Position: vec('f', 4), gl_PointSize: FLOAT, gl_VertexID: INT, gl_InstanceID: INT },
  fragment: { gl_FragCoord: vec('f', 4), gl_FrontFacing: BOOL, gl_PointCoord: vec('f', 2), gl_FragDepth: FLOAT },
};
// name -> [rows' size, align] of a column, for what lies in a uniform buffer
function measure(t) {
  if (t.k === 's') return { size: 4, align: 4 };
  if (t.k === 'v') return { size: 4 * t.n, align: t.n === 2 ? 8 : 16 };
  if (t.k === 'm') { const align = t.r === 2 ? 8 : 16; return { size: t.c * align, align }; }
  throw new Error(`no uniform can be a ${t.name}`);
}

/** Could evaluating this change something? Then it may not be left out, nor done twice or early. */
function hasEffects(n, funcs) {
  if (!n || typeof n !== 'object') return false;
  if (n.k === 'assign' || n.k === 'inc' || (n.k === 'call' && funcs.has(n.name))) return true;
  for (const key in n) {
    const c = n[key];
    if (Array.isArray(c)) { if (c.some((d) => hasEffects(d, funcs))) return true; } else if (c && typeof c === 'object' && hasEffects(c, funcs)) return true;
  }
  return false;
}

/** A uniform of the material's struct: written out (and its members kept) only when somebody uses it whole. */
class Uniform {
  constructor(T, rec, path, t) { this.T = T; this.rec = rec; this.path = path; this.t = t; this.p = PRIMARY; this.st = true; this.ch = true; this.simple = (t.k === 's' || t.k === 'v' || t.k === 'm') && t.b !== 'b'; }
  get s() { return this.T.materialise(this.rec, this.path, this.t); }
}

class Translator {
  constructor() {
    this.taken = new Set();
    this.privateNames = new Set();
    this.allLocals = new Set();
    this.structs = new Map(); // signature -> type
    this.structText = [];
    this.helpers = new Map(); // key -> name
    this.helperText = [];
    this.functions = [];
    this.byText = new Map(); // same function in both stages -> one
    this.privates = new Map(); // glsl name and type -> wgsl name
    this.privateText = [];
    this.constText = [];
    this.members = new Map(); // path -> member of the material's struct
    this.textures = new Map(); // wgsl name -> texture
    this.order = new Map(); // uniform's name -> its place among the declarations
    this.usesFrame = false;
    this.usesObject = false;
    this.pointSize = false;
    this.discards = false;
    this.frameTypes = new Map();
    this.objectTypes = new Map();
    const light = this.struct('SunLight', [['direction', vec('f', 3)], ['color', vec('f', 3)]]);
    const sky = this.struct('HemisphereLight', [['direction', vec('f', 3)], ['skyColor', vec('f', 3)], ['groundColor', vec('f', 3)]]);
    const type = (n) => (n === 'SunLight[1]' ? array(light, 1) : n === 'HemisphereLight[1]' ? array(sky, 1) : TYPES[n]);
    for (const [name, t] of FRAME) this.frameTypes.set(name, type(t));
    for (const [name, t] of OBJECT) this.objectTypes.set(name, type(t));
    this.bindIndex = false;
  }

  // ---------------------------------------------------------------- names, text, types

  unique(base, taken = this.taken) {
    let name = base.startsWith('__') ? `x${base}` : base;
    for (let i = 1; RESERVED.has(name) || taken.has(name); i++) name = `${base}_${i}`;
    taken.add(name);
    return name;
  }

  local(base) {
    const { locals } = this.fn, funcs = this.stage.funcs;
    let name = base.startsWith('__') ? `x${base}` : base;
    // a local may hide one of the module's variables, as in GLSL, but no name that the WGSL we write may need
    for (let i = 1; RESERVED.has(name) || locals.has(name) || funcs.has(name) || name.startsWith('glsl_') || (this.taken.has(name) && !this.privateNames.has(name)); i++) name = `${base}_${i}`;
    locals.add(name);
    this.allLocals.add(name);
    return name;
  }

  line(text) { this.out.push('  '.repeat(this.depth) + text); }

  /** Run `make` with its lines kept apart, `deeper` levels further in. -> [its result, the lines] */
  apart(make, deeper = 0) {
    const mark = this.out.length;
    this.depth += deeper;
    const value = make();
    this.depth -= deeper;
    return [value, this.out.splice(mark)];
  }

  put(lines) { for (const l of lines) this.out.push(l); }

  fail(node, why) { this.stage.parser.fail(why, node?.p); }

  helper(key, make, base) {
    let name = this.helpers.get(key);
    if (!name) { this.helpers.set(key, name = this.unique(base)); this.helperText.push(make(name)); }
    return name;
  }

  struct(name, fields) {
    const sig = `${name}{${fields.map(([n, t]) => `${n}:${t.wgsl}`).join(';')}}`;
    let t = this.structs.get(sig);
    if (!t) {
      const taken = new Set();
      t = { k: 't', name, wgsl: this.unique(name), fields: fields.map(([n, type]) => ({ name: n, wgsl: this.unique(n, taken), type })) };
      this.structs.set(sig, t);
      this.structText.push(`struct ${t.wgsl} {\n${t.fields.map((f) => `  ${f.wgsl}: ${f.type.wgsl},`).join('\n')}\n}`);
    }
    return t;
  }

  /** name of a type and the size written after it (undefined: no array; null: from what it is given) */
  type(name, size, node, given) {
    let t = TYPES[name];
    if (!t) {
      const { structs } = this.stage;
      t = structs.get(name);
      if (!t) this.fail(node, `unknown type ${name}`);
      if (t.k === 'struct') structs.set(name, t = this.struct(name, t.fields.map((f) => [f.name, this.type(f.type, f.size, t)])));
    }
    if (size === undefined) return t;
    if (size === null) {
      if (given === undefined) this.fail(node, 'an array without a size');
      return array(t, given);
    }
    const n = this.fn ? this.expr(size) : this.moduleContext(() => this.expr(size))[0];
    if (n.v === undefined || (n.t !== INT && n.t !== UINT)) this.fail(node, 'the size of an array must be a constant');
    return array(t, n.v);
  }

  // ---------------------------------------------------------------- values

  get vertex() { return this.stage.name === 'vertex'; }

  paren(v, min) { return paren(v, min); }

  raw(t, s, ...from) { return { t, s, p: PRIMARY, st: all(from, 'st'), ch: all(from, 'ch') }; }

  variable(t, ref, extra) { return { t, s: ref, p: PRIMARY, st: false, ch: true, simple: true, lv: { ref, sw: null, root: null }, ...extra }; }

  literal(t, v) {
    if (t === BOOL) return { t, s: v ? 'true' : 'false', p: PRIMARY, v: +v, k: true, st: true, ch: true, simple: true };
    let s;
    if (t === INT) { v |= 0; s = v === -2147483648 ? 'i32(-2147483647 - 1)' : String(v); } else if (t === UINT) { v >>>= 0; s = `${v}u`; } else {
      s = String(v);
      if (!/[.e]/.test(s)) s += '.0';
    }
    return { t, s, p: s.startsWith('-') ? UNARY : PRIMARY, v, k: true, st: true, ch: true, simple: true };
  }

  number(node) {
    const text = node.text;
    if (/^0[xX]/.test(text) || !/[.eE]/.test(text)) {
      const unsigned = /[uU]$/.test(text), digits = text.replace(/[uU]$/, '');
      const v = Number(/^0\d/.test(digits) ? `0o${digits.slice(1)}` : digits);
      if (!Number.isFinite(v) || v > 0xffffffff) this.fail(node, `${text} is no 32-bit integer`);
      return this.literal(unsigned ? UINT : INT, v);
    }
    let s = text.replace(/[fF]$/, '');
    const v = Number(s);
    if (s.startsWith('.')) s = `0${s}`;
    s = s.replace(/\.(?=[eE]|$)/, '.0').replace(/^0+(?=\d)/, '');
    if (!(v <= 3.4028234e38)) s = '3.4028234e38';
    return { t: FLOAT, s, p: PRIMARY, v, k: true, st: true, ch: true, simple: true };
  }

  /** `let name = value;` */
  bind(v, hint = 'tmp') {
    const name = this.local(hint);
    this.line(`let ${name}: ${v.t.wgsl} = ${v.s};`);
    return { t: v.t, s: name, p: PRIMARY, v: v.v, st: true, ch: true, simple: true };
  }

  splat(to, a) {
    return { t: to, s: `${to.wgsl}(${argument(a)})`, p: PRIMARY, k: a.k, v: a.v, st: a.st, ch: a.ch, simple: a.simple };
  }

  call(fn, t, args, opts) {
    return { t, s: `${fn}(${args.map(argument).join(', ')})`, p: PRIMARY, k: !opts?.user && all(args, 'k'), st: all(args, 'st'), ch: all(args, 'ch') };
  }

  derivative(fn, args) { return { t: args[0].t, s: `${fn}(${args[0].s})`, p: PRIMARY, st: false, ch: false }; }

  infix(op, t, a, b, prec, left, right, same) {
    return { t, s: `${paren(a, left, same)} ${op} ${paren(b, right)}`, p: prec, op, k: a.k && b.k, st: a.st && b.st, ch: a.ch && b.ch };
  }

  unary(op, t, a) {
    const s = paren(a, UNARY);
    return { t, s: op === '-' && s.startsWith('-') ? `-(${s})` : `${op}${s}`, p: UNARY, k: a.k, st: a.st, ch: a.ch };
  }

  swizzle(v, list) {
    const t = list.length === 1 ? vec(v.t.b, 1) : vec(v.t.b, list.length);
    if (v.t.k === 's') return list.length === 1 ? v : this.splat(t, v);
    const letters = list.map((i) => LETTERS[i]).join('');
    const lv = v.lv ? { ...v.lv, sw: v.lv.sw ? list.map((i) => v.lv.sw[i]) : list, whole: false } : null;
    let value;
    if (v.v !== undefined) value = v.v; // a vector of one constant
    return { t, s: `${paren(v, PRIMARY)}.${letters}`, p: PRIMARY, v: value, k: v.k, st: v.st, ch: v.ch, simple: v.simple, lv };
  }

  /** a op b, column by column, for what WGSL cannot do with whole matrices */
  matByColumn(a, b, op, what) {
    const m = a.t.k === 'm' ? a.t : b.t, cols = [0, 1, 2, 3].slice(0, m.c);
    const at = (v, name, i) => (v.t.k === 'm' ? `${name}[${i}]` : name);
    const name = this.helper(`${what}_${a.t.wgsl}_${b.t.wgsl}`,
      (n) => `fn ${n}(a: ${a.t.wgsl}, b: ${b.t.wgsl}) -> ${m.wgsl} { return ${m.wgsl}(${cols.map((i) => `${at(a, 'a', i)} ${op} ${at(b, 'b', i)}`).join(', ')}); }`, `glsl_${what}_${m.name}`);
    return this.call(name, m, [a, b], { user: true });
  }

  /** The divisor of a division: WGSL refuses one that it knows to be zero while it compiles. */
  divisor(b) { return b.k && !(b.v !== undefined && b.v !== 0) ? this.bind(b, 'by') : b; }

  equals(t, a, b) {
    if (t.k === 's') return `${a} == ${b}`;
    if (t.k === 'v') return `all(${a} == ${b})`;
    const name = this.helper(`eq_${t.wgsl}`, (n) => {
      let parts;
      if (t.k === 'm') parts = [0, 1, 2, 3].slice(0, t.c).map((i) => `all(a[${i}] == b[${i}])`);
      else if (t.k === 'a') parts = Array.from({ length: t.len }, (_, i) => `(${this.equals(t.of, `a[${i}]`, `b[${i}]`)})`);
      else parts = t.fields.map((f) => `(${this.equals(f.type, `a.${f.wgsl}`, `b.${f.wgsl}`)})`);
      return `fn ${n}(a: ${t.wgsl}, b: ${t.wgsl}) -> bool { return ${parts.join(' && ')}; }`;
    }, `glsl_eq_${t.name.replace(/\W+/g, '_')}`);
    return `${name}(${a}, ${b})`;
  }

  binary(op, a, b, node) {
    const x = a.t, y = b.t, wrong = () => this.fail(node, `${x.name} ${op} ${y.name} is not possible`);
    const both = a.v !== undefined && b.v !== undefined && a.k && b.k;
    switch (op) {
      case '+': case '-': case '*': case '/': case '%': {
        if (x.k === 'm' || y.k === 'm') return this.matrices(op, a, b, node);
        if (!isNumber(x) || !isNumber(y) || x.b !== y.b || (x.n !== y.n && x.n !== 1 && y.n !== 1) || (op === '%' && x.b === 'f')) wrong();
        const t = x.n >= y.n ? x : y;
        if (t.k === 's' && both && t.b !== 'f' && !((op === '/' || op === '%') && b.v === 0)) {
          const r = op === '+' ? a.v + b.v : op === '-' ? a.v - b.v : op === '*' ? Math.imul(a.v, b.v) : op === '/' ? Math.trunc(a.v / b.v) : a.v % b.v;
          return this.literal(t, r);
        }
        if (op === '/' || op === '%') b = this.divisor(b);
        const out = op === '+' || op === '-' ? this.infix(op, t, a, b, 12, 12, 13) : this.infix(op, t, a, b, 13, 13, UNARY);
        if (t === FLOAT && both) out.v = op === '+' ? a.v + b.v : op === '-' ? a.v - b.v : op === '*' ? a.v * b.v : a.v / b.v;
        return out;
      }
      case '<': case '>': case '<=': case '>=':
        if (x !== y || x.k !== 's' || x.b === 'b') wrong();
        if (both) return this.literal(BOOL, op === '<' ? a.v < b.v : op === '>' ? a.v > b.v : op === '<=' ? a.v <= b.v : a.v >= b.v);
        return this.infix(op, BOOL, a, b, 10, 11, 11);
      case '==': case '!=': {
        if (x !== y || x.k === 'x' || x === VOID) wrong();
        if (x.k === 's') { if (both) return this.literal(BOOL, (a.v === b.v) === (op === '==')); return this.infix(op, BOOL, a, b, 10, 11, 11); }
        if (x.k === 'v') return this.call(op === '==' ? 'all' : 'any', BOOL, [this.infix(op, vec('b', x.n), a, b, 10, 11, 11)]);
        const out = { t: BOOL, s: this.equals(x, a.s, b.s), p: PRIMARY, st: a.st && b.st, ch: a.ch && b.ch };
        return op === '==' ? out : this.unary('!', BOOL, out);
      }
      case '&&': case '||':
        if (x !== BOOL || y !== BOOL) wrong();
        return op === '&&' ? this.infix(op, BOOL, a, b, 5, 10, 10, op) : this.infix(op, BOOL, a, b, 4, 10, 10, op);
      case '^^': if (x !== BOOL || y !== BOOL) wrong(); return this.infix('!=', BOOL, a, b, 10, 11, 11);
      case '&': case '|': case '^': {
        if (!isInteger(x) || !isInteger(y) || x.b !== y.b || (x.n !== y.n && x.n !== 1 && y.n !== 1)) wrong();
        const t = x.n >= y.n ? x : y;
        if (t.k === 's' && both) return this.literal(t, op === '&' ? a.v & b.v : op === '|' ? a.v | b.v : a.v ^ b.v);
        if (x !== t) a = this.splat(t, a);
        if (y !== t) b = this.splat(t, b);
        return this.infix(op, t, a, b, op === '&' ? 8 : op === '^' ? 7 : 6, UNARY, UNARY, op);
      }
      case '<<': case '>>': {
        if (!isInteger(x) || !isInteger(y) || (y.n !== 1 && y.n !== x.n)) wrong();
        if (x.k === 's' && both) return this.literal(x, op === '<<' ? a.v << b.v : x === UINT ? a.v >>> b.v : a.v >> b.v);
        if (b.k && b.v !== undefined) b = this.literal(UINT, b.v & 31);
        else if (y.b !== 'u') b = this.call(vec('u', y.n).wgsl, vec('u', y.n), [b]);
        if (b.t.n !== x.n) b = this.splat(vec('u', x.n), b);
        if (a.k) a = this.bind(a, 'bits'); // a constant shifted out of its sign is refused while compiling
        return this.infix(op, x, a, b, 11, UNARY, UNARY);
      }
      default: return wrong();
    }
  }

  matrices(op, a, b, node) {
    const x = a.t, y = b.t, wrong = () => this.fail(node, `${x.name} ${op} ${y.name} is not possible`);
    if (!isFloat(x) && x.k !== 'm') wrong();
    if (!isFloat(y) && y.k !== 'm') wrong();
    if (op === '%') wrong();
    if (x.k === 'm' && y.k === 'm') {
      if (op === '*') { if (x.c !== y.r) wrong(); return this.infix(op, mat(y.c, x.r), a, b, 13, 13, UNARY); }
      if (x !== y) wrong();
      return op === '/' ? this.matByColumn(a, b, op, 'matdiv') : this.infix(op, x, a, b, 12, 12, 13);
    }
    const m = x.k === 'm' ? x : y, o = x.k === 'm' ? y : x;
    if (op === '*') {
      if (o === FLOAT) return this.infix(op, m, a, b, 13, 13, UNARY);
      if (o.k !== 'v' || (x.k === 'm' ? m.c : m.r) !== o.n) wrong();
      return this.infix(op, vec('f', x.k === 'm' ? m.r : m.c), a, b, 13, 13, UNARY);
    }
    if (o !== FLOAT) wrong();
    return this.matByColumn(a, b, op, op === '/' ? 'matdiv' : op === '+' ? 'matadd' : 'matsub');
  }

  // ---------------------------------------------------------------- names in the source

  symbol(node) {
    const name = node.name;
    if (this.fn) {
      const { scopes } = this.fn;
      for (let i = scopes.length - 1; i >= 0; i--) { const got = scopes[i].get(name); if (got) return this.value(got); }
    }
    const rec = this.stage.globals.get(name);
    if (rec) return this.global(rec);
    if (GL[this.stage.name][name]) return this.builtinVariable(name);
    return this.fail(node, `unknown name ${name}`);
  }

  value(sym) {
    if (sym.k === 'tex') return { t: sym.t, tex: sym.tex, s: sym.tex.wgsl, p: PRIMARY, st: true, ch: true };
    if (sym.k === 'let') return { t: sym.t, s: sym.wgsl, p: PRIMARY, v: sym.v, st: true, ch: true, simple: true };
    return { t: sym.t, s: sym.wgsl, p: PRIMARY, st: false, ch: true, simple: true, lv: { ref: sym.wgsl, sw: null, root: sym, whole: true } };
  }

  declarePrivate(glsl, t) {
    const key = `${glsl} ${t.wgsl}`;
    let name = this.privates.get(key);
    if (!name) {
      this.privates.set(key, name = this.unique(glsl));
      this.privateNames.add(name);
      this.privateText.push(`var<private> ${name}: ${t.wgsl};`);
    }
    return name;
  }

  builtinVariable(name) {
    const t = GL[this.stage.name][name];
    this.stage.gl.add(name);
    if (name === 'gl_PointSize') this.pointSize = true;
    return this.variable(t, this.declarePrivate(name, t));
  }

  /** Work outside of any function: constants and the sizes of arrays. */
  moduleContext(make) {
    const { fn, out, depth } = this;
    this.fn = { scopes: [new Map()], locals: new Set(), ret: VOID };
    this.out = []; this.depth = 1;
    const value = make(), lines = this.out;
    this.fn = fn; this.out = out; this.depth = depth;
    return [value, lines, fn];
  }

  global(rec) {
    if (rec.cls === 'uniform') return this.uniform(rec);
    if (rec.cls === 'const' && rec.value === undefined) {
      const d = rec.item;
      const [v, lines] = this.moduleContext(() => this.expr(d.init));
      const t = this.type(d.type, d.size, d, v.t.len);
      if (v.t !== t) this.fail(d, `${d.name} is a ${t.name}, not a ${v.t.name}`);
      if (lines.length === 0 && v.k) {
        const name = this.unique(d.name);
        this.constText.push(`const ${name}: ${t.wgsl} = ${v.s};`);
        rec.value = { t, s: name, p: PRIMARY, v: v.v, k: true, st: true, ch: true, simple: true };
      } else { rec.value = null; rec.cls = 'private'; }
    }
    if (rec.value) return rec.value;
    if (rec.wgsl === undefined) {
      const d = rec.item;
      rec.type = this.type(d.type, d.size, d, d.init?.args?.length);
      if (rec.type.k === 'x') this.fail(d, 'a sampler must be a uniform');
      rec.wgsl = this.declarePrivate(d.name, rec.type);
      this.stage.used.push(rec);
    }
    return this.variable(rec.type, rec.wgsl);
  }

  uniform(rec) {
    if (rec.value) return rec.value;
    const d = rec.item, name = d.name;
    let t = this.type(d.type, d.size, d);
    const elem = t.k === 'a' ? t.of : t;
    if (elem.k === 'x') {
      if (d.init) this.fail(d, 'a uniform cannot be given a value');
      if (t.k === 'a') return rec.value = { t, texArray: rec, p: PRIMARY, st: true, ch: true };
      const tex = this.texture(name, t, null);
      return { t, tex, s: tex.wgsl, p: PRIMARY, st: true, ch: true }; // not kept: each use says which stage it is in
    }
    for (const [block, types] of [['frame', this.frameTypes], ['obj', this.objectTypes]]) {
      if (types.get(name) !== t) continue;
      if (block === 'frame') this.usesFrame = true; else this.usesObject = true;
      const ref = `${block}.${name}`;
      return { t, s: t === BOOL ? `(${ref} != 0u)` : ref, p: PRIMARY, st: true, ch: true, simple: t !== BOOL };
    }
    return new Uniform(this, rec, name, t);
  }

  texture(name, t, index) {
    const glsl = index === null ? name : `${name}[${index}]`;
    let tex = this.byName?.get(glsl);
    if (!tex) {
      const wgsl = this.unique(index === null ? name : `${name}_${index}`);
      const group = OBJECT_TEXTURES.includes(name) ? 1 : 2;
      tex = { name, wgsl, index, t, group, sampled: false, stages: new Set(), order: this.order.get(name) * 100 + (index ?? 0), sampler: this.unique(`${wgsl}_s`) };
      (this.byName ??= new Map()).set(glsl, tex);
      this.textures.set(wgsl, tex);
    } else if (tex.t !== t) throw new Error(`the sampler ${glsl} has two types: ${tex.t.name} and ${t.name}`);
    tex.stages.add(this.stage.name);
    return tex;
  }

  // ---------------------------------------------------------------- the material's uniforms

  member(rec, path, t, count) {
    let m = this.members.get(path);
    if (!m) {
      const wgsl = this.unique(path.replace(/\W+/g, '_').replace(/_$/, ''), (this.memberNames ??= new Set()));
      this.members.set(path, m = { path, wgsl, t, count, order: this.order.get(rec.item.name), seq: this.members.size });
    } else if (m.t !== t || m.count !== count) throw new Error(`the uniform ${path} differs between the vertex and the fragment shader`);
    return m;
  }

  /** What a member of type t, or element `index` of an array member, reads as */
  element(m, t, index) {
    let ref = `mtl.${m.wgsl}`;
    if (index !== null) {
      ref += `[${index}]`;
      if (t.k === 's') ref += '.x'; else if (t.k === 'v' && t.n === 2) ref += '.xy'; else if (t.k === 'v' && t.b === 'b' && t.n === 3) ref += '.xyz';
    }
    if (t.b !== 'b') return ref;
    return `(${ref} != ${t.n === 1 ? '0u' : `vec${t.n}u()`})`;
  }

  materialise(rec, path, t) {
    if (t.k === 't') return `${t.wgsl}(${t.fields.map((f) => this.materialise(rec, `${path}.${f.name}`, f.type)).join(', ')})`;
    if (t.k === 'a') {
      const list = [];
      if (t.of.k === 't') for (let i = 0; i < t.len; i++) list.push(this.materialise(rec, `${path}[${i}]`, t.of));
      else { const m = this.member(rec, path, t.of, t.len); for (let i = 0; i < t.len; i++) list.push(this.element(m, t.of, i)); }
      return `${t.wgsl}(${list.join(', ')})`;
    }
    return this.element(this.member(rec, path, t, 0), t, null);
  }

  // ---------------------------------------------------------------- expressions

  /** Several expressions, evaluated from left to right: if a later one needs statements of its own, the earlier ones are kept first. */
  seq(nodes) {
    const list = [];
    for (let i = 0; i < nodes.length; i++) {
      const mark = this.out.length;
      const v = this.expr(nodes[i]);
      if (this.out.length > mark) {
        let at = mark;
        for (let j = 0; j < list.length; j++) {
          const u = list[j];
          if (u.st || u.tex || u.texArray) continue;
          const [bound, lines] = this.apart(() => this.bind(u));
          this.out.splice(at++, 0, ...lines);
          list[j] = { ...bound, lv: u.lv };
        }
      }
      list.push(v);
    }
    return list;
  }

  bool(node) {
    const v = this.expr(node);
    if (v.t !== BOOL) this.fail(node, `a condition must be a bool, not a ${v.t.name}`);
    return v;
  }

  expr(node) {
    switch (node.k) {
      case 'num': return this.number(node);
      case 'bool': return this.literal(BOOL, node.v);
      case 'id': return this.symbol(node);
      case 'bin': {
        if (node.op === '&&' || node.op === '||') return this.logical(node);
        const [a, b] = this.seq([node.a, node.b]);
        return this.binary(node.op, a, b, node);
      }
      case 'un': {
        const a = this.expr(node.a), t = a.t;
        if (node.op === '!') { if (t !== BOOL) this.fail(node, `! of a ${t.name}`); return a.k && a.v !== undefined ? this.literal(BOOL, !a.v) : this.unary('!', t, a); }
        if (node.op === '~') { if (!isInteger(t)) this.fail(node, `~ of a ${t.name}`); return t.k === 's' && a.k && a.v !== undefined ? this.literal(t, ~a.v) : this.unary('~', t, a); }
        if (!isNumber(t) && t.k !== 'm') this.fail(node, `${node.op} of a ${t.name}`);
        if (node.op === '+') return a;
        if (t.k === 'm') return this.infix('*', t, a, this.literal(FLOAT, -1), 13, 13, UNARY);
        if (t.k === 's' && t.b !== 'f' && a.k && a.v !== undefined) return this.literal(t, -a.v);
        if (t.b === 'u') return this.infix('-', t, this.splat(t, this.literal(UINT, 0)), a, 12, 12, 13);
        const out = this.unary('-', t, a);
        if (a.v !== undefined) out.v = -a.v;
        return out;
      }
      case 'assign': { const lv = this.assign(node); return this.read(lv); }
      case 'inc': return this.increment(node, true);
      case 'comma': this.exprStmt(node.a); return this.expr(node.b);
      case 'cond': return this.ternary(node);
      case 'index': {
        const [base, i] = this.seq([node.a, node.i]);
        return this.index(base, i, node);
      }
      case 'field': return this.field(this.expr(node.a), node.name, node);
      case 'length': {
        const v = this.expr(node.a);
        if (v.t.k !== 'a') this.fail(node, '.length() of something that is no array');
        return this.literal(INT, v.t.len);
      }
      case 'construct': return this.construct(node);
      case 'call': {
        const args = this.seq(node.args);
        const funcs = this.stage.funcs.get(node.name);
        if (funcs) {
          const f = funcs.find((g) => this.params(g).length === args.length && this.params(g).every((p, i) => p.t === args[i].t));
          if (f) return this.userCall(f, args, node);
        }
        const built = B[node.name]?.(this, args, node);
        if (built) return built;
        return this.fail(node, `no function ${node.name}(${args.map((a) => a.t.name).join(', ')})`);
      }
      default: return this.fail(node, `unknown expression ${node.k}`);
    }
  }

  /** && and ||: the right side only runs when it counts */
  logical(node) {
    const a = this.bool(node.a);
    const [b, lines] = this.apart(() => this.bool(node.b), 1);
    if (!lines.length) return this.binary(node.op, a, b, node);
    const name = this.local(node.op === '&&' ? 'both' : 'either');
    this.line(`var ${name}: bool = ${a.s};`);
    this.line(`if (${node.op === '&&' ? '' : '!'}${name}) {`);
    this.put(lines);
    this.line(`  ${name} = ${b.s};`);
    this.line('}');
    return { t: BOOL, s: name, p: PRIMARY, st: true, ch: true, simple: true };
  }

  ternary(node) {
    const c = this.bool(node.c);
    const [a, first] = this.apart(() => this.expr(node.a), 1);
    const [b, second] = this.apart(() => this.expr(node.b), 1);
    const t = a.t;
    if (t !== b.t || t === VOID || t.k === 'x') this.fail(node, `the two sides of ?: are ${a.t.name} and ${b.t.name}`);
    if (!first.length && !second.length && a.ch && b.ch && (t.k === 's' || t.k === 'v')) {
      const out = this.call('select', t, [b, a, c]);
      if (c.k && c.v !== undefined) out.v = (c.v ? a : b).v;
      return out;
    }
    const name = this.local('pick');
    this.line(`var ${name}: ${t.wgsl};`);
    this.line(`if (${c.s}) {`);
    this.put(first);
    this.line(`  ${name} = ${a.s};`);
    this.line('} else {');
    this.put(second);
    this.line(`  ${name} = ${b.s};`);
    this.line('}');
    return { t, s: name, p: PRIMARY, st: true, ch: true, simple: true };
  }

  index(base, i, node) {
    if (i.t !== INT && i.t !== UINT) this.fail(node, `an index must be an int, not a ${i.t.name}`);
    const t = base.t;
    const len = t.k === 'a' ? t.len : t.k === 'v' ? t.n : t.k === 'm' ? t.c : this.fail(node, `a ${t.name} cannot be indexed`);
    if (i.v !== undefined && (i.v < 0 || i.v >= len)) this.fail(node, `index ${i.v} is outside of ${t.name}`);
    const out = t.k === 'a' ? t.of : t.k === 'v' ? vec(t.b, 1) : vec('f', t.r);
    if (base.texArray) {
      if (i.v === undefined) this.fail(node, 'an array of samplers needs a constant index');
      const tex = this.texture(base.texArray.item.name, out, i.v);
      return { t: out, tex, s: tex.wgsl, p: PRIMARY, st: true, ch: true };
    }
    if (this.bindIndex && !i.st) i = this.bind(i, 'i');
    if (base instanceof Uniform && t.k === 'a') {
      if (out.k !== 't') {
        const m = this.member(base.rec, base.path, out, len);
        return { t: out, s: this.element(m, out, i.s), p: PRIMARY, st: i.st, ch: i.ch, simple: i.simple && out.b !== 'b' };
      }
      if (i.v !== undefined) return new Uniform(this, base.rec, `${base.path}[${i.v}]`, out);
    }
    let lv = null;
    if (base.lv) {
      if (base.lv.sw) { // an index into a swizzle
        if (i.v !== undefined) return this.swizzle(this.variable(vec(t.b, 4), base.lv.ref, { lv: { ...base.lv, sw: null } }), [base.lv.sw[i.v]]);
      } else lv = { ...base.lv, ref: `${base.lv.ref}[${i.s}]`, dyn: base.lv.dyn || !i.st, whole: false, ptr: null };
    }
    return { t: out, s: `${paren(base, PRIMARY)}[${i.s}]`, p: PRIMARY, v: t.k === 'v' ? base.v : undefined, k: base.k && i.k, st: base.st && i.st, ch: base.ch && i.ch, simple: base.simple && i.simple, lv };
  }

  field(base, name, node) {
    const t = base.t;
    if (t.k === 't') {
      const f = t.fields.find((g) => g.name === name);
      if (!f) this.fail(node, `${t.name} has no field ${name}`);
      if (base instanceof Uniform) return new Uniform(this, base.rec, `${base.path}.${name}`, f.type);
      const lv = base.lv ? { ...base.lv, ref: `${base.lv.ref}.${f.wgsl}`, whole: false, ptr: null } : null;
      return { t: f.type, s: `${paren(base, PRIMARY)}.${f.wgsl}`, p: PRIMARY, k: base.k, st: base.st, ch: base.ch, simple: base.simple, lv };
    }
    if (t.k !== 'v' && t.k !== 's') this.fail(node, `.${name} of a ${t.name}`);
    const set = SWIZZLE.findIndex((r) => r.test(name));
    if (set < 0 || name.length > 4) this.fail(node, `bad swizzle .${name}`);
    const list = [...name].map((c) => ['xyzw', 'rgba', 'stpq'][set].indexOf(c));
    if (list.some((i) => i >= t.n)) this.fail(node, `.${name} is outside of ${t.name}`);
    return this.swizzle(base, list);
  }

  // ---------------------------------------------------------------- constructors

  /** `v` as the base type b (f, i, u, b), keeping its size */
  convert(v, b) {
    const from = v.t.b;
    if (from === b) return v;
    const t = vec(b, v.t.n);
    if (v.v !== undefined && v.k) {
      if (t.k === 's') {
        const x = v.v;
        if (b === 'b') return this.literal(BOOL, x !== 0);
        if (b === 'f') return this.literal(FLOAT, x);
        if (from !== 'f') return this.literal(b === 'i' ? INT : UINT, x);
        if (x >= (b === 'i' ? -2147483648 : 0) && x <= (b === 'i' ? 2147483647 : 4294967295)) return this.literal(b === 'i' ? INT : UINT, Math.trunc(x));
        v = this.bind(v);
      }
    } else if (v.k && from === 'f') v = this.bind(v);
    return this.call(t.wgsl, t, [v]);
  }

  construct(node) {
    const args = this.seq(node.args);
    const t = this.type(node.type, node.size, node, args.length);
    const bad = () => this.fail(node, `${t.name}(${args.map((a) => a.t.name).join(', ')}) is not possible`);
    if (t.k === 'a' || t.k === 't') {
      const want = t.k === 'a' ? Array(t.len).fill(t.of) : t.fields.map((f) => f.type);
      if (args.length !== want.length || args.some((a, i) => a.t !== want[i])) bad();
      return this.call(t.wgsl, t, args, { user: !all(args, 'k') });
    }
    if (!args.length || args.some((a) => a.t.k !== 's' && a.t.k !== 'v' && a.t.k !== 'm')) bad();
    if (t.k === 's') {
      let a = args[0];
      if (args.length !== 1) bad();
      if (a.t.k === 'm') a = this.swizzle(this.index(a, this.literal(INT, 0), node), [0]);
      else if (a.t.k === 'v') a = this.swizzle(a, [0]);
      return this.convert(a, t.b);
    }
    if (t.k === 'v') {
      if (args.length === 1 && args[0].t.k === 's') return this.splat(t, this.convert(args[0], t.b));
      const parts = [];
      let left = t.n;
      for (let a of args) {
        if (left <= 0) bad(); // GLSL too refuses an argument that nothing is taken from
        if (a.t.k === 'm') {
          if (!a.simple) a = this.bind(a, 'm');
          for (let c = 0; c < a.t.c && left > 0; c++) {
            const col = this.index(a, this.literal(INT, c), node), n = Math.min(left, col.t.n);
            parts.push(this.convert(n === col.t.n ? col : this.swizzle(col, [0, 1, 2, 3].slice(0, n)), t.b));
            left -= n;
          }
          continue;
        }
        const n = Math.min(left, a.t.n);
        if (n < a.t.n) a = this.swizzle(a, [0, 1, 2, 3].slice(0, n));
        parts.push(this.convert(a, t.b));
        left -= n;
      }
      if (left > 0) bad();
      if (parts.length === 1 && parts[0].t === t) return parts[0];
      return this.call(t.wgsl, t, parts);
    }
    // a matrix
    const { c, r } = t;
    if (args.length === 1 && args[0].t.k === 's') {
      const x = this.convert(args[0], 'f');
      const name = this.helper(`diag_${t.wgsl}`, (n) => `fn ${n}(x: f32) -> ${t.wgsl} { return ${t.wgsl}(${Array.from({ length: c * r }, (_, i) => (Math.floor(i / r) === i % r ? 'x' : '0.0')).join(', ')}); }`, `glsl_${t.name}`);
      return this.call(name, t, [x], { user: true });
    }
    if (args.length === 1 && args[0].t.k === 'm') {
      const m = args[0].t;
      if (m === t) return args[0];
      const col = (i) => {
        if (i < m.c && m.r >= r) return r === m.r ? `m[${i}]` : `m[${i}].${LETTERS.slice(0, r)}`;
        const list = i < m.c ? [`m[${i}]`] : [];
        for (let j = i < m.c ? m.r : 0; j < r; j++) list.push(i === j ? '1.0' : '0.0');
        return `vec${r}f(${list.join(', ')})`;
      };
      const name = this.helper(`resize_${t.wgsl}_${m.wgsl}`, (n) => `fn ${n}(m: ${m.wgsl}) -> ${t.wgsl} { return ${t.wgsl}(${Array.from({ length: c }, (_, i) => col(i)).join(', ')}); }`, `glsl_${t.name}_from_${m.name}`);
      return this.call(name, t, args, { user: true });
    }
    if (args.length === c && args.every((a) => a.t.k === 'v' && a.t.n === r)) return this.call(t.wgsl, t, args.map((a) => this.convert(a, 'f')));
    const parts = [];
    for (let a of args) {
      if (a.t.k === 'm' || parts.length >= c * r) bad();
      if (a.t.k === 's') { parts.push(this.convert(a, 'f')); continue; }
      if (!a.simple) a = this.bind(a, 'v');
      a = this.convert(a, 'f');
      for (let i = 0; i < a.t.n && parts.length < c * r; i++) parts.push(this.swizzle(a, [i]));
    }
    if (parts.length < c * r) bad();
    return this.call(t.wgsl, t, parts);
  }

  // ---------------------------------------------------------------- assignments

  /** The place that `node` names. steady: what picks it out must stay as it is while the right side runs. */
  lvalue(node, steady) {
    const was = this.bindIndex;
    this.bindIndex = steady;
    const v = this.expr(node);
    this.bindIndex = was;
    if (!v.lv) this.fail(node, 'this cannot be assigned to');
    return { ...v.lv, t: v.t };
  }

  read(lv) {
    const base = { t: lv.t, s: lv.ref, p: PRIMARY, st: false, ch: true, simple: true, lv };
    if (!lv.sw) return base;
    return { ...base, s: `${lv.ref}.${lv.sw.map((i) => LETTERS[i]).join('')}` };
  }

  write(lv, v, node) {
    if (lv.root) lv.root.written = true;
    if (!lv.sw) { this.line(`${lv.ref} = ${v.s};`); return; }
    if (lv.sw.length === 1) { this.line(`${lv.ref}.${LETTERS[lv.sw[0]]} = ${v.s};`); return; }
    if (new Set(lv.sw).size !== lv.sw.length) this.fail(node, 'a component is written twice');
    const kept = this.bind(v, 'parts');
    lv.sw.forEach((c, i) => this.line(`${lv.ref}.${LETTERS[c]} = ${kept.s}.${LETTERS[i]};`));
  }

  assign(node) {
    const lv = this.lvalue(node.a, hasEffects(node.b, this.stage.funcs));
    let v = this.expr(node.b);
    if (node.op === '=') {
      if (v.t !== lv.t) this.fail(node, `a ${v.t.name} cannot be assigned to a ${lv.t.name}`);
      this.write(lv, v, node);
      return lv;
    }
    const op = node.op.slice(0, -1), x = lv.t, y = v.t;
    const plain = !lv.sw && (('+-*/%'.includes(op) && (x.k === 's' || x.k === 'v') && (x === y || y.k === 's'))
      || (op === '*' && (x.k === 'm' || y.k === 'm')) || ((op === '+' || op === '-') && x.k === 'm' && x === y) || ('&|^'.includes(op) && x === y));
    if (plain && (op === '/' || op === '%')) v = this.divisor(v);
    const result = this.binary(op, this.read(lv), v, node);
    if (result.t !== x) this.fail(node, `${x.name} ${node.op} ${y.name} is not possible`);
    if (!plain) { this.write(lv, result, node); return lv; }
    if (lv.root) lv.root.written = true;
    this.line(`${lv.ref} ${node.op} ${v.s};`);
    return lv;
  }

  increment(node, used) {
    const lv = this.lvalue(node.a, false), t = lv.t, op = node.op[0];
    if (!isNumber(t)) this.fail(node, `${node.op} of a ${t.name}`);
    const old = used && node.post ? this.bind(this.read(lv), 'old') : null;
    if (lv.root) lv.root.written = true;
    const scalarPlace = !lv.sw || lv.sw.length === 1;
    const place = lv.sw ? `${lv.ref}.${LETTERS[lv.sw[0]]}` : lv.ref;
    if (scalarPlace && (t === INT || t === UINT)) this.line(`${place}${node.op};`);
    else {
      const one = this.literal(vec(t.b, 1), 1);
      const by = t.k === 's' ? one : this.splat(t, one);
      if (scalarPlace) this.line(`${place} ${op}= ${by.s};`);
      else this.write(lv, this.binary(op, this.read(lv), by, node), node);
    }
    return old ?? this.read(lv);
  }

  // ---------------------------------------------------------------- functions

  params(f) {
    return f.sig ??= f.params.map((p) => ({ name: p.name, out: !!(p.q.out || p.q.inout), t: this.type(p.type, p.size, f) }));
  }

  userCall(f, args, node) {
    const sig = this.params(f);
    const texArgs = args.filter((a) => a.t.k === 'x').map((a) => a.tex);
    const key = `${f.p}|${texArgs.map((x) => x.wgsl).join()}`;
    let inst = this.stage.instances.get(key);
    if (inst === undefined) {
      this.stage.instances.set(key, null);
      this.stage.instances.set(key, inst = this.func(f, texArgs));
    } else if (inst === null) this.fail(node, `${f.name} calls itself`);
    else for (const tex of inst.textures) tex.stages.add(this.stage.name);
    const list = [], copies = [], seen = new Set();
    sig.forEach((p, i) => {
      const a = args[i];
      if (p.t.k === 'x') return;
      if (!p.out) { list.push(argument(a)); return; }
      const lv = a.lv;
      if (!lv) this.fail(node, `argument ${i + 1} of ${f.name} must be something that can be assigned to`);
      // a whole variable of this function's own is passed as it is; anything else goes through a copy, as GLSL does it
      if (lv.whole && lv.root && lv.root.k === 'var' && !seen.has(lv.root)) {
        seen.add(lv.root);
        lv.root.written = true;
        list.push(lv.root.ptr ?? `&${lv.ref}`);
        return;
      }
      const name = this.local(p.name);
      this.line(`var ${name}: ${p.t.wgsl} = ${a.s};`);
      list.push(`&${name}`);
      copies.push([{ ...lv, t: p.t }, { t: p.t, s: name, p: PRIMARY, st: false, ch: true, simple: true }]);
    });
    const text = `${inst.name}(${list.join(', ')})`;
    const value = { t: inst.ret, s: text, p: PRIMARY, st: false, ch: false, direct: true };
    if (!copies.length) return value;
    let out = { t: VOID, s: '', p: PRIMARY, st: true, ch: true };
    if (inst.ret === VOID) this.line(`${text};`); else out = this.bind(value, 'result');
    for (const [lv, v] of copies) this.write(lv, v, node);
    return out;
  }

  func(f, texArgs) {
    const { fn, out, depth, bindIndex } = this;
    const main = f.name === 'main';
    const ret = this.moduleContext(() => this.type(f.ret, f.retSize, f))[0];
    this.fn = { scopes: [new Map()], locals: new Set(), ret, main, textures: new Set() };
    this.out = []; this.depth = 1; this.bindIndex = false;
    const scope = this.fn.scopes[0], params = [], textures = [...texArgs];
    for (const p of this.params(f)) {
      if (p.t.k === 'x') { const tex = textures.shift(); scope.set(p.name, { k: 'tex', t: p.t, tex }); continue; }
      const name = this.local(p.name);
      const sym = { k: 'var', t: p.t, wgsl: p.out ? `(*${name})` : name, ptr: p.out ? name : null, written: false };
      scope.set(p.name, sym);
      params.push({ name, sym, t: p.t, out: p.out });
    }
    const body = this.stage.parser.body(f);
    for (const s of body.list) this.stmt(s);
    if (ret !== VOID && !this.returns(body)) this.line(`return ${ret.wgsl}();`);
    const copies = [];
    const header = params.map((p) => {
      if (p.out) return `${p.name}: ptr<function, ${p.t.wgsl}>`;
      if (!p.sym.written) return `${p.name}: ${p.t.wgsl}`;
      const given = this.local(`${p.name}_in`);
      copies.push(`  var ${p.name}: ${p.t.wgsl} = ${given};`);
      return `${given}: ${p.t.wgsl}`;
    });
    const text = `(${header.join(', ')})${ret === VOID ? '' : ` -> ${ret.wgsl}`} {\n${[...copies, ...this.out].join('\n')}\n}`;
    this.fn = fn; this.out = out; this.depth = depth; this.bindIndex = bindIndex;
    let base = main ? (this.stage.name === 'vertex' ? 'mainVertex' : 'mainFragment') : f.name;
    const overloaded = !main && this.stage.funcs.get(f.name).length > 1;
    if (overloaded) base += `_${this.params(f).map((p) => (p.t.k === 'x' ? '' : p.t.name.replace(/\W+/g, ''))).filter(Boolean).join('_') || 'void'}`;
    if (texArgs.length) base += `_${texArgs.map((x) => x.wgsl).join('_')}`;
    const same = `${base} ${text}`;
    let name = this.byText.get(same);
    if (!name) {
      name = base;
      for (let i = 1; RESERVED.has(name) || this.taken.has(name) || (name !== f.name && this.allLocals.has(name)); i++) name = `${base}_${i}`;
      this.taken.add(name);
      this.byText.set(same, name);
      this.functions.push(`fn ${name}${text}`);
    }
    return { name, ret, textures: texArgs };
  }

  // ---------------------------------------------------------------- statements

  /** Does every path through this end in `return`? (WGSL must be able to tell.) */
  returns(s) {
    if (!s) return false;
    if (s.k === 'return') return true;
    if (s.k === 'block') return s.list.some((x) => this.returns(x));
    if (s.k === 'if') return this.returns(s.a) && this.returns(s.b);
    return false;
  }

  /** A statement in braces of its own (the braces themselves are the caller's) */
  inner(s) {
    this.fn.scopes.push(new Map());
    this.depth++;
    if (s.k === 'block' && !s.open) for (const x of s.list) this.stmt(x); else this.stmt(s);
    this.depth--;
    this.fn.scopes.pop();
  }

  declaration(node) {
    const scope = this.fn.scopes[this.fn.scopes.length - 1];
    for (const d of node.list) {
      let v = null;
      if (d.init) v = this.expr(d.init);
      const t = this.type(d.type, d.size, d, v?.t.len);
      if (v && v.t !== t) this.fail(d, `${d.name} is a ${t.name}, not a ${v.t.name}`);
      if (t.k === 'x' || t === VOID) this.fail(d, `a variable cannot be a ${t.name}`);
      const name = this.local(d.name);
      if (node.q.const) {
        if (!v) this.fail(d, 'a const needs a value');
        this.line(`let ${name}: ${t.wgsl} = ${v.s};`);
        scope.set(d.name, { k: 'let', t, wgsl: name, v: v.k ? v.v : undefined });
      } else {
        this.line(v ? `var ${name}: ${t.wgsl} = ${v.s};` : `var ${name}: ${t.wgsl};`);
        scope.set(d.name, { k: 'var', t, wgsl: name, written: false });
      }
    }
  }

  exprStmt(node) {
    if (node.k === 'assign') { this.assign(node); return; }
    if (node.k === 'inc') { this.increment(node, false); return; }
    if (node.k === 'comma') { this.exprStmt(node.a); this.exprStmt(node.b); return; }
    if (node.k === 'cond') {
      const c = this.bool(node.c);
      const first = this.apart(() => this.exprStmt(node.a), 1)[1], second = this.apart(() => this.exprStmt(node.b), 1)[1];
      this.line(`if (${c.s}) {`); this.put(first); this.line('} else {'); this.put(second); this.line('}');
      return;
    }
    const v = this.expr(node);
    if (v.t === VOID) { if (v.s) this.line(`${v.s};`); return; }
    if (hasEffects(node, this.stage.funcs)) this.line(v.direct ? `${v.s};` : `_ = ${v.s};`);
  }

  stmt(s) {
    switch (s.k) {
      case 'expr': this.exprStmt(s.e); return;
      case 'decl': this.declaration(s); return;
      case 'struct':
        this.stage.structs.set(s.name, this.struct(s.name, s.fields.map((f) => [f.name, this.type(f.type, f.size, s)])));
        return;
      case 'block':
        if (s.open) { for (const x of s.list) this.stmt(x); return; }
        if (!s.list.length) return;
        this.line('{'); this.inner(s); this.line('}');
        return;
      case 'if': this.ifStmt(s); return;
      case 'for': this.forStmt(s); return;
      case 'while': {
        const [c, lines] = this.apart(() => this.bool(s.c), 1);
        if (!lines.length) { this.line(`while (${c.s}) {`); this.inner(s.body); this.line('}'); return; }
        this.line('loop {');
        this.put(lines);
        this.line(`  if (!${paren(c, UNARY)}) { break; }`);
        this.inner(s.body);
        this.line('}');
        return;
      }
      case 'do': {
        this.line('loop {');
        this.depth++;
        this.line('{'); this.inner(s.body); this.line('}');
        const [c, lines] = this.apart(() => this.bool(s.c), 1);
        this.line('continuing {');
        this.put(lines);
        this.line(`  break if !${paren(c, UNARY)};`);
        this.line('}');
        this.depth--;
        this.line('}');
        return;
      }
      case 'switch': this.switchStmt(s); return;
      case 'return': {
        if (!s.e) { if (this.fn.ret !== VOID) this.fail(s, 'return without a value'); this.line('return;'); return; }
        const v = this.expr(s.e);
        if (v.t !== this.fn.ret) this.fail(s, `return of a ${v.t.name} where a ${this.fn.ret.name} is due`);
        this.line(v.t === VOID ? 'return;' : `return ${v.s};`);
        return;
      }
      case 'break': this.line('break;'); return;
      case 'continue': this.line('continue;'); return;
      case 'discard':
        if (this.stage.name === 'vertex') this.fail(s, 'discard in a vertex shader');
        this.discards = true;
        this.line('discard;');
        return;
      default: this.fail(s, `unknown statement ${s.k}`);
    }
  }

  ifStmt(s) {
    let c = this.bool(s.c);
    this.line(`if (${c.s}) {`);
    this.inner(s.a);
    let other = s.b;
    while (other) {
      if (other.k !== 'if') { this.line('} else {'); this.inner(other); break; }
      const [next, lines] = this.apart(() => this.bool(other.c), 1);
      if (lines.length) { // its condition needs statements: an `if` of its own inside the else
        this.line('} else {');
        this.depth++;
        this.put(lines.map((l) => l));
        this.line(`if (${next.s}) {`);
        this.inner(other.a);
        if (other.b) { this.line('} else {'); this.inner(other.b); }
        this.line('}');
        this.depth--;
        break;
      }
      c = next;
      this.line(`} else if (${c.s}) {`);
      this.inner(other.a);
      other = other.b;
    }
    this.line('}');
  }

  forStmt(s) {
    this.fn.scopes.push(new Map());
    const [, init] = this.apart(() => { if (s.init) this.stmt(s.init); });
    const [c, cond] = this.apart(() => (s.c ? this.bool(s.c) : null), 2);
    const [, step] = this.apart(() => { if (s.step) this.exprStmt(s.step); }, 3);
    const short = !cond.length && init.length <= 1 && step.length <= 1 && !/[{}]/.test((init[0] ?? '') + (step[0] ?? ''));
    if (short) {
      const bare = (l) => (l ? l.trim().replace(/;$/, '') : '');
      this.line(`for (${bare(init[0])}; ${c ? c.s : ''}; ${bare(step[0])}) {`);
      this.inner(s.body);
      this.line('}');
    } else {
      this.line('{');
      this.put(init.map((l) => `  ${l}`));
      this.depth++;
      this.line('loop {');
      this.put(cond);
      if (c) this.line(`  if (!${paren(c, UNARY)}) { break; }`);
      this.depth++;
      this.line('{'); this.inner(s.body); this.line('}');
      if (step.length) { this.line('continuing {'); this.put(step); this.line('}'); }
      this.depth--;
      this.line('}');
      this.depth--;
      this.line('}');
    }
    this.fn.scopes.pop();
  }

  switchStmt(s) {
    const e = this.expr(s.e);
    if (e.t !== INT && e.t !== UINT) this.fail(s, 'switch needs an int');
    const ends = (list) => { const last = list[list.length - 1]; return !!last && (['break', 'continue', 'return', 'discard'].includes(last.k) || (last.k === 'block' && ends(last.list))); };
    this.line(`switch (${e.s}) {`);
    this.depth++;
    let hasDefault = false;
    s.cases.forEach((group, i) => {
      const labels = group.values.map((node) => {
        if (!node) { hasDefault = true; return 'default'; }
        const v = this.expr(node);
        if (v.t !== e.t || v.v === undefined) this.fail(node, 'a case needs a constant of the switch’s type');
        return v.s;
      });
      this.line(labels.length === 1 && labels[0] === 'default' ? 'default: {' : `case ${labels.join(', ')}: {`);
      // WGSL does not fall through: what follows is written again
      const list = [...group.list];
      for (let j = i + 1; j < s.cases.length && !ends(list); j++) list.push(...s.cases[j].list);
      this.fn.scopes.push(new Map());
      this.depth++;
      for (const x of list) this.stmt(x);
      this.depth--;
      this.fn.scopes.pop();
      this.line('}');
    });
    if (!hasDefault) this.line('default: {}');
    this.depth--;
    this.line('}');
  }

  // ---------------------------------------------------------------- the stages

  parse(name, text) {
    const parser = new Parser(preprocess(text, name), name);
    const stage = { name, parser, globals: new Map(), funcs: new Map(), structs: new Map(), instances: new Map(), used: [], gl: new Set() };
    let seq = 0;
    for (const item of parser.module()) {
      if (item.k === 'func') {
        let list = stage.funcs.get(item.name);
        if (!list) stage.funcs.set(item.name, list = []);
        list.push(item);
      } else if (item.k === 'struct') stage.structs.set(item.name, item);
      else {
        const q = item.q;
        const cls = q.uniform ? 'uniform' : q.const ? 'const' : q.in || q.attribute ? (name === 'vertex' ? 'attribute' : 'varying') : q.out || q.varying ? (name === 'vertex' || q.varying ? 'varying' : 'output') : 'private';
        stage.globals.set(item.name, { item, cls, seq: seq++ });
        if (cls === 'uniform' && !this.order.has(item.name)) this.order.set(item.name, this.order.size + (name === 'vertex' ? 0 : 100000));
      }
    }
    if (!stage.funcs.has('main')) parser.fail('there is no main()', 0);
    return stage;
  }

  /** main() and all it needs; -> the statements that give the globals their first values */
  run(stage) {
    this.stage = stage; this.fn = null; this.out = []; this.depth = 1;
    const main = stage.funcs.get('main')[0];
    stage.main = this.func(main, []).name;
    const starts = [];
    for (let i = 0; i < stage.used.length; i++) { // the list grows while their values are worked out
      const rec = stage.used[i], d = rec.item;
      if (rec.cls !== 'private' || !d.init) continue;
      const [, lines] = this.moduleContext(() => {
        const v = this.expr(d.init);
        if (v.t !== rec.type) this.fail(d, `${d.name} is a ${rec.type.name}, not a ${v.t.name}`);
        this.line(`${rec.wgsl} = ${v.s};`);
      });
      starts.push([rec.seq, lines]);
    }
    return starts.sort((a, b) => a[0] - b[0]).flatMap((s) => s[1]);
  }

  translate(vertex, fragment) {
    const vs = this.parse('vertex', vertex), fs = this.parse('fragment', fragment);
    // the fragment shader first: what it reads decides what the vertex shader has to hand over
    const fsStarts = this.run(fs), vsStarts = this.run(vs);
    return this.module(vs, fs, vsStarts, fsStarts);
  }

  // ---------------------------------------------------------------- the module

  /** What goes from the vertex to the fragment shader: the struct, and the lines that fill and empty it */
  varyings(vs, fs) {
    const items = [];
    for (const rec of [...fs.used].sort((a, b) => a.seq - b.seq)) {
      if (rec.cls !== 'varying') continue;
      const name = rec.item.name, from = vs.globals.get(name);
      if (!from || from.cls !== 'varying') throw new Error(`vertex: the fragment shader reads ${name}, which the vertex shader does not write`);
      if (from.wgsl === undefined) { this.stage = vs; this.global(from); }
      if (from.type !== rec.type) throw new Error(`the varying ${name} is a ${from.type.name} in the vertex shader and a ${rec.type.name} in the fragment shader`);
      const q = rec.item.q;
      const take = (t, place, label) => {
        if (t.k === 'a') { for (let i = 0; i < t.len; i++) take(t.of, `${place}[${i}]`, `${label}_${i}`); return; }
        if (t.k === 'm') { for (let i = 0; i < t.c; i++) take(vec('f', t.r), `${place}[${i}]`, `${label}_${i}`); return; }
        if (t.k !== 's' && t.k !== 'v') throw new Error(`the varying ${name} cannot be a ${t.name}`);
        if (t.b === 'b') throw new Error(`the varying ${name} cannot be a bool`);
        const interp = t.b !== 'f' || q.flat ? '@interpolate(flat) ' : q.centroid ? '@interpolate(perspective, centroid) ' : '';
        items.push({ t, place, label, interp });
      };
      take(rec.type, rec.wgsl, rec.wgsl);
    }
    const fields = ['@builtin(position) gl_Position: vec4f'], write = [], read = [];
    const limit = fs.gl.has('gl_FrontFacing') ? 15 : 16; // front_facing takes one of the sixteen
    if (items.length <= limit) {
      const taken = new Set(['gl_Position']);
      items.forEach((it, location) => {
        const field = this.unique(it.label, taken);
        fields.push(`@location(${location}) ${it.interp}${field}: ${it.t.wgsl}`);
        write.push(`o.${field} = ${it.place};`);
        read.push(`${it.place} = i.${field};`);
      });
    } else { // too many: packed by kind, the widest first, into vectors of four
      const slots = [];
      for (const it of [...items].sort((a, b) => b.t.n - a.t.n)) {
        const kind = `${it.interp}${it.t.b}`;
        let slot = slots.find((s) => s.kind === kind && s.used + it.t.n <= 4);
        if (!slot) slots.push(slot = { kind, interp: it.interp, b: it.t.b, used: 0, items: [] });
        slot.items.push({ ...it, at: slot.used });
        slot.used += it.t.n;
      }
      if (slots.length > limit) throw new Error(`the varyings need ${slots.length} locations, more than ${limit}`);
      slots.forEach((slot, location) => {
        const t = vec(slot.b, Math.max(slot.used, 1)), field = `v${location}`;
        fields.push(`@location(${location}) ${slot.interp}${field}: ${t.wgsl}`);
        const parts = slot.items.map((it) => it.place);
        write.push(`o.${field} = ${parts.length === 1 ? parts[0] : `${t.wgsl}(${parts.join(', ')})`};`);
        for (const it of slot.items) read.push(`${it.place} = i.${field}${slot.used === it.t.n ? '' : `.${LETTERS.slice(it.at, it.at + it.t.n)}`};`);
      });
    }
    return { fields, write, read };
  }

  module(vs, fs, vsStarts, fsStarts) {
    const pass = this.varyings(vs, fs);
    // the vertex shader's inputs
    const attributes = [], inputs = [], take = [];
    let location = 0;
    for (const rec of [...vs.used].sort((a, b) => a.seq - b.seq)) {
      if (rec.cls !== 'attribute') continue;
      const t = rec.type, name = rec.item.name, at = rec.item.q.location?.text;
      if (t.k !== 's' && t.k !== 'v' && t.k !== 'm') throw new Error(`the attribute ${name} cannot be a ${t.name}`);
      const columns = t.k === 'm' ? t.c : 1, first = at === undefined ? location : Number(at);
      location = first + columns;
      attributes.push({ name, type: t.name, location: first, columns });
      if (columns === 1) {
        inputs.push(`@location(${first}) a_${name}: ${t.wgsl}`);
        take.push(`${rec.wgsl} = a_${name};`);
      } else {
        const col = vec('f', t.r);
        for (let c = 0; c < columns; c++) inputs.push(`@location(${first + c}) a_${name}_${c}: ${col.wgsl}`);
        take.push(`${rec.wgsl} = ${t.wgsl}(${Array.from({ length: columns }, (_, c) => `a_${name}_${c}`).join(', ')});`);
      }
    }
    const builtin = (stage, glsl) => this.privates.get(`${glsl} ${GL[stage][glsl].wgsl}`);
    // WebGPU's points are one pixel: a program that sizes them is drawn as a square per point (a strip of four corners, its attributes one per instance)
    const square = this.pointSize;
    if (square) { inputs.push('@builtin(vertex_index) corner: u32'); pass.fields.push(`@location(${pass.fields.length - 1}) g_pointCoord: vec2f`); }
    if (vs.gl.has('gl_VertexID')) { const index = square ? 'instance_index) pointIndex' : 'vertex_index) vertexIndex'; inputs.push(`@builtin(${index}: u32`); take.push(`${builtin('vertex', 'gl_VertexID')} = i32(${square ? 'pointIndex' : 'vertexIndex'});`); }
    if (vs.gl.has('gl_InstanceID')) { inputs.push('@builtin(instance_index) instanceIndex: u32'); take.push(`${builtin('vertex', 'gl_InstanceID')} = i32(instanceIndex);`); }
    const position = this.declarePrivate('gl_Position', vec('f', 4));

    // the fragment shader's inputs and outputs
    const fragIn = ['i: Varyings'], fragTake = [...pass.read];
    if (fs.gl.has('gl_FrontFacing')) { fragIn.push('@builtin(front_facing) frontFacing: bool'); fragTake.push(`${builtin('fragment', 'gl_FrontFacing')} = frontFacing;`); }
    if (fs.gl.has('gl_FragCoord')) {
      this.usesFrame = true;
      // as in WebGL: y from below, z from 0 (near) to 1 (far)
      fragTake.push(`${builtin('fragment', 'gl_FragCoord')} = vec4f(i.gl_Position.x, frame.gSize.y - i.gl_Position.y, 1.0 - i.gl_Position.z, i.gl_Position.w);`);
    }
    if (fs.gl.has('gl_PointCoord')) fragTake.push(`${builtin('fragment', 'gl_PointCoord')} = ${square ? 'i.g_pointCoord' : 'vec2f(0.5)'};`);
    const pictures = [], outputs = [], give = [];
    let next = 0;
    for (const rec of [...fs.used].sort((a, b) => a.seq - b.seq)) {
      if (rec.cls !== 'output') continue;
      const t = rec.type, at = rec.item.q.location;
      const where = at === undefined ? next : Number(at.text);
      if (t.k !== 's' && t.k !== 'v') throw new Error(`the output ${rec.item.name} cannot be a ${t.name}`);
      next = where + 1;
      outputs.push(where);
      pictures.push(`@location(${where}) ${rec.wgsl}: ${t.wgsl}`);
      give.push(`o.${rec.wgsl} = ${rec.wgsl};`);
    }
    const fragDepth = fs.gl.has('gl_FragDepth');
    if (fragDepth) {
      const depth = builtin('fragment', 'gl_FragDepth');
      fragTake.push(`${depth} = 1.0 - i.gl_Position.z;`);
      pictures.push('@builtin(frag_depth) depth: f32');
      give.push(`o.depth = 1.0 - ${depth};`);
    }

    // uniforms of the material
    const members = [...this.members.values()].sort((a, b) => a.order - b.order || a.seq - b.seq);
    const uniforms = [], struct = [];
    let offset = 0;
    for (const m of members) {
      let t = m.t, wgsl = t.b === 'b' ? (t.n === 1 ? 'u32' : `vec${t.n}u`) : t.wgsl, { size, align } = measure(t), stride = size;
      if (m.count) {
        if (t.k === 's' || (t.k === 'v' && t.n === 2)) { wgsl = `vec4<${t.b === 'b' ? 'u32' : vec(t.b, 1).wgsl}>`; size = 16; align = 16; }
        if (t.k === 'v' && t.b === 'b' && t.n === 3) wgsl = 'vec3u';
        stride = roundUp(size, align);
        if (stride % 16) throw new Error(`an array of ${t.name} cannot be a uniform`);
        const extra = align < 16 ? '@align(16) ' : '';
        offset = roundUp(offset, 16);
        struct.push(`  ${extra}${m.wgsl}: array<${wgsl}, ${m.count}>,`);
        uniforms.push({ name: m.path, type: t.name, offset, count: m.count, stride });
        offset += stride * m.count;
      } else {
        offset = roundUp(offset, align);
        struct.push(`  ${m.wgsl}: ${wgsl},`);
        uniforms.push({ name: m.path, type: t.name, offset, count: 1, stride });
        offset += size;
      }
    }
    const uniformSize = roundUp(offset, 16);

    // textures and samplers
    const textures = [], bindings = [];
    let binding = 1;
    for (const x of [...this.textures.values()].sort((a, b) => a.order - b.order)) {
      let at, samplerBinding = null;
      if (x.group === 1) {
        at = 1 + OBJECT_TEXTURES.indexOf(x.name);
        if (x.sampled) samplerBinding = at + OBJECT_TEXTURES.length;
      } else {
        at = binding++;
        if (x.sampled) samplerBinding = binding++;
      }
      bindings.push(`@group(${x.group}) @binding(${at}) var ${x.wgsl}: ${x.t.wgsl};`);
      if (x.sampled) bindings.push(`@group(${x.group}) @binding(${samplerBinding}) var ${x.sampler}: ${x.t.shadow ? 'sampler_comparison' : 'sampler'};`);
      textures.push({ name: x.name, dimension: x.t.dim, sampleType: x.t.sample, group: x.group, binding: at, samplerBinding, index: x.index, stages: ['vertex', 'fragment'].filter((s) => x.stages.has(s)) });
    }

    const frameStruct = (name, list, types) => `struct ${name} {\n${list.map(([n]) => `  ${n}: ${types.get(n) === BOOL ? 'u32' : types.get(n).wgsl},`).join('\n')}\n}`;
    const block = (lines) => lines.map((l) => `  ${l}\n`).join('');
    const code = [
      'diagnostic(off, derivative_uniformity);',
      ...this.structText,
      frameStruct('Frame', FRAME, this.frameTypes),
      frameStruct('ObjectData', OBJECT, this.objectTypes),
      ...(struct.length ? [`struct Material {\n${struct.join('\n')}\n}`] : []),
      ['@group(0) @binding(0) var<uniform> frame: Frame;', '@group(1) @binding(0) var<uniform> obj: ObjectData;', ...(struct.length ? ['@group(2) @binding(0) var<uniform> mtl: Material;'] : []), ...bindings].join('\n'),
      [...this.constText, ...this.privateText].join('\n'),
      ...this.helperText,
      ...this.functions,
      `struct Varyings {\n${pass.fields.map((f) => `  ${f},`).join('\n')}\n}`,
      ...(pictures.length ? [`struct Pictures {\n${pictures.map((f) => `  ${f},`).join('\n')}\n}`] : []),
      `@vertex\nfn vs(${inputs.join(', ')}) -> Varyings {\n${block(take)}${vsStarts.map((l) => `${l}\n`).join('')}  ${vs.main}();\n  var o: Varyings;\n`
        // three's depth runs from -w (near) to w; ours from 1 (near) to 0
        + `  let p = ${position};\n  o.gl_Position = vec4f(p.x, p.y, (p.w - p.z) * 0.5, p.w);\n${block(pass.write)}${square ? `  let q = vec2f(f32(corner & 1u), f32(corner >> 1u)) * 2.0 - 1.0;\n  o.gl_Position = vec4f(o.gl_Position.xy + q * ${builtin('vertex', 'gl_PointSize')} * frame.gSize.zw * p.w, o.gl_Position.zw);\n  o.g_pointCoord = vec2f(q.x, -q.y) * 0.5 + 0.5;\n` : ''}  return o;\n}`,
      `@fragment\nfn fs(${fragIn.join(', ')})${pictures.length ? ' -> Pictures' : ''} {\n${block(fragTake)}${fsStarts.map((l) => `${l}\n`).join('')}  ${fs.main}();\n`
        + `${pictures.length ? `  var o: Pictures;\n${block(give)}  return o;\n` : ''}}`,
    ].filter(Boolean).join('\n\n');
    return {
      code: `${code}\n`, attributes, uniforms, uniformSize, textures, usesFrame: this.usesFrame, usesObject: this.usesObject,
      outputs: outputs.sort(), discards: this.discards, fragDepth, pointSize: this.pointSize,
    };
  }
}

/** { vertex, fragment } (GLSL ES 3.00, as assemble.js gives them) -> { code, attributes, uniforms, uniformSize, textures, ... }. Throws what it cannot translate. */
export function toWGSL({ vertex, fragment }) {
  return new Translator().translate(vertex, fragment);
}
