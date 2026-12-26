// A parser for GLSL ES 3.00 after the preprocessor. The top level is read at once; a function's body only when somebody calls it (body()), because
// most of what three.js puts into a program is never reached.
import { isName } from './preprocess.js';

export const TYPE_NAMES = new Set(('void float int uint bool vec2 vec3 vec4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 bvec2 bvec3 bvec4 mat2 mat3 mat4 mat2x2 mat2x3 mat2x4 mat3x2 mat3x3 mat3x4 mat4x2 mat4x3 mat4x4 '
  + 'sampler2D sampler3D samplerCube sampler2DArray sampler2DShadow samplerCubeShadow sampler2DArrayShadow isampler2D isampler3D isamplerCube isampler2DArray usampler2D usampler3D usamplerCube usampler2DArray').split(' '));
const QUALIFIERS = new Set(['const', 'uniform', 'in', 'out', 'inout', 'attribute', 'varying', 'flat', 'smooth', 'centroid', 'invariant', 'highp', 'mediump', 'lowp', 'precise']);
const BINARY = { '||': 1, '^^': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '<': 8, '>': 8, '<=': 8, '>=': 8, '<<': 9, '>>': 9, '+': 10, '-': 10, '*': 11, '/': 11, '%': 11 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

export class Parser {
  constructor({ toks, at, lines }, stage) {
    this.toks = toks; this.at = at; this.lines = lines; this.stage = stage;
    this.p = 0;
    this.structNames = new Set();
  }

  fail(why, p = this.p) {
    const row = this.at[Math.min(p, this.at.length - 1)] ?? 0;
    throw new Error(`${this.stage} line ${row + 1}: ${why}\n    ${(this.lines[row] ?? '').trim()}`);
  }

  peek(n = 0) { return this.toks[this.p + n]; }
  next() { const t = this.toks[this.p++]; if (t === undefined) this.fail('the text ends too soon'); return t; }
  take(t) { if (this.toks[this.p] === t) { this.p++; return true; } return false; }
  expect(t) { if (this.toks[this.p] !== t) this.fail(`'${t}' expected, not '${this.toks[this.p]}'`); this.p++; }
  name() { const t = this.next(); if (!isName(t)) this.fail(`a name expected, not '${t}'`, this.p - 1); return t; }
  isType(t) { return TYPE_NAMES.has(t) || this.structNames.has(t); }

  /** Jump over a bracketed part that starts here. */
  skip(open, close) {
    this.expect(open);
    for (let depth = 1; depth > 0;) {
      const t = this.next();
      if (t === open) depth++; else if (t === close) depth--;
    }
  }

  qualifiers() {
    const q = {};
    for (;;) {
      const t = this.peek();
      if (t === 'layout') {
        this.p++; this.expect('(');
        do {
          const what = this.name();
          if (this.take('=')) q[what] = this.expression(false); else q[what] = true;
        } while (this.take(','));
        this.expect(')');
        q.layout = true;
      } else if (QUALIFIERS.has(t)) { q[t] = true; this.p++; } else return q;
    }
  }

  arraySize() {
    if (!this.take('[')) return undefined;
    if (this.take(']')) return null;
    const e = this.expression(false);
    this.expect(']');
    if (this.peek() === '[') this.fail('arrays of arrays are not GLSL ES 3.00');
    return e;
  }

  struct() {
    const p = this.p;
    this.expect('struct');
    const name = this.peek() === '{' ? `Unnamed${p}` : this.name();
    this.structNames.add(name);
    const fields = [];
    this.expect('{');
    while (!this.take('}')) {
      this.qualifiers();
      const type = this.name();
      if (!this.isType(type)) this.fail(`unknown type ${type}`, this.p - 1);
      const size = this.arraySize();
      do {
        const field = this.name(), own = this.arraySize();
        fields.push({ name: field, type, size: own === undefined ? size : own });
      } while (this.take(','));
      this.expect(';');
    }
    return { k: 'struct', name, fields, p };
  }

  /** Names after a type: `a = 1.0, b[2], c;` */
  declarators(type, size, out) {
    for (;;) {
      const p = this.p, name = this.name(), own = this.arraySize();
      const init = this.take('=') ? this.expression(false) : null;
      out.push({ name, type, size: own === undefined ? size : own, init, p });
      if (!this.take(',')) break;
    }
    this.expect(';');
    return out;
  }

  /** -> the top level: globals, functions and structs, in their order */
  module() {
    const items = [];
    while (this.p < this.toks.length) {
      const t = this.peek();
      if (t === ';') { this.p++; continue; }
      if (t === 'precision') { while (this.next() !== ';'); continue; }
      if (t === 'struct') {
        const s = this.struct();
        items.push(s);
        if (!this.take(';')) for (const v of this.declarators(s.name, undefined, [])) items.push({ k: 'global', q: {}, ...v });
        continue;
      }
      const start = this.p;
      const q = this.qualifiers();
      if (this.peek() === ';') { this.p++; continue; }
      if (this.peek() === 'struct') {
        const s = this.struct();
        items.push(s);
        if (!this.take(';')) for (const v of this.declarators(s.name, undefined, [])) items.push({ k: 'global', q, ...v });
        continue;
      }
      if (q.invariant && !this.isType(this.peek())) { while (this.next() !== ';'); continue; }
      if ((q.uniform || q.in || q.out) && this.peek(1) === '{') { // a uniform block: its members are uniforms of the material like any other
        this.p += 2;
        const members = [];
        while (!this.take('}')) {
          this.qualifiers();
          const type = this.name(), size = this.arraySize();
          this.declarators(type, size, members);
        }
        let instance = null;
        if (this.peek() !== ';') { instance = this.name(); if (this.arraySize() !== undefined) this.fail('arrays of uniform blocks are not supported'); }
        this.expect(';');
        if (instance) this.fail('a uniform block with an instance name is not supported', start);
        for (const m of members) items.push({ k: 'global', q, ...m });
        continue;
      }
      const type = this.name();
      if (!this.isType(type)) this.fail(`unknown type ${type}`, this.p - 1);
      const size = this.arraySize();
      if (this.peek(1) === '(') {
        const p = this.p, name = this.name(), params = [];
        this.expect('(');
        if (this.peek() === 'void' && this.peek(1) === ')') this.p++;
        while (!this.take(')')) {
          const pq = this.qualifiers(), ptype = this.name();
          if (!this.isType(ptype)) this.fail(`unknown type ${ptype}`, this.p - 1);
          let psize = this.arraySize();
          const pname = isName(this.peek()) ? this.name() : `unnamed${params.length}`;
          const own = this.arraySize();
          if (own !== undefined) psize = own;
          params.push({ q: pq, type: ptype, size: psize, name: pname });
          if (!this.take(',')) { this.expect(')'); break; }
        }
        if (this.take(';')) continue; // a prototype
        const from = this.p;
        this.skip('{', '}');
        items.push({ k: 'func', name, ret: type, retSize: size, params, from, p, parsed: null });
        continue;
      }
      for (const v of this.declarators(type, size, [])) items.push({ k: 'global', q, ...v });
    }
    return items;
  }

  /** The statements of a function, read on first use. */
  body(func) {
    if (!func.parsed) { this.p = func.from; func.parsed = this.block(); }
    return func.parsed;
  }

  block() {
    const p = this.p, list = [];
    this.expect('{');
    while (!this.take('}')) list.push(this.statement());
    return { k: 'block', list, p };
  }

  /** Is this the start of a declaration? (`vec3 a`, `float[2] b`, but not `vec3(...)`) */
  declares() {
    const t = this.peek();
    if (QUALIFIERS.has(t)) return true;
    if (!this.isType(t)) return false;
    let n = 1;
    if (this.peek(n) === '[') { let depth = 0; do { const u = this.peek(n++); if (u === '[') depth++; else if (u === ']') depth--; } while (depth > 0 && n < 100); }
    const u = this.peek(n);
    return u !== undefined && isName(u);
  }

  declaration() {
    const p = this.p, q = this.qualifiers(), type = this.name();
    if (!this.isType(type)) this.fail(`unknown type ${type}`, this.p - 1);
    const size = this.arraySize();
    return { k: 'decl', q, list: this.declarators(type, size, []), p };
  }

  condition() { this.expect('('); const e = this.expression(true); this.expect(')'); return e; }

  statement() {
    const p = this.p, t = this.peek();
    switch (t) {
      case '{': return this.block();
      case ';': this.p++; return { k: 'block', list: [], p };
      case 'if': {
        this.p++;
        const c = this.condition(), a = this.statement();
        return { k: 'if', c, a, b: this.take('else') ? this.statement() : null, p };
      }
      case 'for': {
        this.p++; this.expect('(');
        let init = null;
        if (!this.take(';')) { if (this.declares()) init = this.declaration(); else { init = { k: 'expr', e: this.expression(true), p: this.p }; this.expect(';'); } }
        const c = this.peek() === ';' ? null : this.expression(true);
        this.expect(';');
        const step = this.peek() === ')' ? null : this.expression(true);
        this.expect(')');
        return { k: 'for', init, c, step, body: this.statement(), p };
      }
      case 'while': this.p++; return { k: 'while', c: this.condition(), body: this.statement(), p };
      case 'do': {
        this.p++;
        const body = this.statement();
        this.expect('while');
        const c = this.condition();
        this.expect(';');
        return { k: 'do', body, c, p };
      }
      case 'switch': {
        this.p++;
        const e = this.condition(), cases = [];
        this.expect('{');
        while (!this.take('}')) {
          if (this.peek() === 'case' || this.peek() === 'default') {
            const value = this.next() === 'case' ? this.expression(true) : null;
            this.expect(':');
            if (!cases.length || cases[cases.length - 1].list.length) cases.push({ values: [], list: [] });
            cases[cases.length - 1].values.push(value);
          } else {
            if (!cases.length) this.fail('a statement before the first case');
            cases[cases.length - 1].list.push(this.statement());
          }
        }
        return { k: 'switch', e, cases, p };
      }
      case 'return': {
        this.p++;
        const e = this.peek() === ';' ? null : this.expression(true);
        this.expect(';');
        return { k: 'return', e, p };
      }
      case 'break': case 'continue': case 'discard': this.p++; this.expect(';'); return { k: t, p };
      case 'struct': { const s = this.struct(); if (!this.take(';')) return { k: 'block', list: [s, { k: 'decl', q: {}, list: this.declarators(s.name, undefined, []), p }], p, open: true }; return s; }
      case 'precision': while (this.next() !== ';'); return { k: 'block', list: [], p };
      default: {
        if (this.declares()) return this.declaration();
        const e = this.expression(true);
        this.expect(';');
        return { k: 'expr', e, p };
      }
    }
  }

  /** comma: whether `a, b` is one expression here */
  expression(comma) {
    let e = this.assignment();
    while (comma && this.peek() === ',') { const p = this.p++; e = { k: 'comma', a: e, b: this.assignment(), p }; }
    return e;
  }

  assignment() {
    const a = this.binary(1), t = this.toks[this.p];
    if (t === '?') {
      const p = this.p++;
      const yes = this.expression(true);
      this.expect(':');
      return { k: 'cond', c: a, a: yes, b: this.assignment(), p };
    }
    if (ASSIGN.has(t)) { const p = this.p++; return { k: 'assign', op: t, a, b: this.assignment(), p }; }
    return a;
  }

  binary(min) {
    let a = this.unary();
    for (;;) {
      const op = this.toks[this.p], prec = BINARY[op];
      if (prec === undefined || prec < min) return a;
      const p = this.p++;
      a = { k: 'bin', op, a, b: this.binary(prec + 1), p };
    }
  }

  unary() {
    const t = this.toks[this.p], p = this.p;
    if (t === '-' || t === '+' || t === '!' || t === '~') { this.p++; return { k: 'un', op: t, a: this.unary(), p }; }
    if (t === '++' || t === '--') { this.p++; return { k: 'inc', op: t, a: this.unary(), post: false, p }; }
    return this.postfix();
  }

  postfix() {
    let e = this.primary();
    for (;;) {
      const t = this.toks[this.p], p = this.p;
      if (t === '[') { this.p++; e = { k: 'index', a: e, i: this.expression(true), p }; this.expect(']'); } else if (t === '.') {
        this.p++;
        const name = this.name();
        if (name === 'length' && this.peek() === '(') { this.p++; this.expect(')'); e = { k: 'length', a: e, p }; } else e = { k: 'field', a: e, name, p };
      } else if (t === '++' || t === '--') { this.p++; e = { k: 'inc', op: t, a: e, post: true, p }; } else return e;
    }
  }

  args() {
    const list = [];
    this.expect('(');
    if (this.peek() === 'void' && this.peek(1) === ')') this.p++;
    while (!this.take(')')) {
      list.push(this.assignment());
      if (!this.take(',')) { this.expect(')'); break; }
    }
    return list;
  }

  primary() {
    const p = this.p, t = this.next(), c = t.charCodeAt(0);
    if ((c >= 48 && c <= 57) || (c === 46 && t.length > 1)) return { k: 'num', text: t, p };
    if (t === '(') { const e = this.expression(true); this.expect(')'); return e; }
    if (!isName(t)) this.fail(`unexpected '${t}'`, p);
    if (t === 'true' || t === 'false') return { k: 'bool', v: t === 'true', p };
    if (this.isType(t)) {
      const size = this.arraySize();
      return { k: 'construct', type: t, size, args: this.args(), p };
    }
    if (this.peek() === '(') return { k: 'call', name: t, args: this.args(), p };
    return { k: 'id', name: t, p };
  }
}
