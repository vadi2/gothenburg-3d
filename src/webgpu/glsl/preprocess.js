// The preprocessor of GLSL ES 3.00: from the text that three.js assembled to a flat list of tokens, with macros expanded and the branches of #if gone.
// three's chunks are the same lines in every program, so a line is cut into tokens only once (the cache below).

const TOKEN = /[A-Za-z_]\w*|0[xX][\da-fA-F]+[uU]?|(?:\d+\.\d*|\.\d+)(?:[eE][+-]?\d+)?[fF]?|\d+[eE][+-]?\d+[fF]?|\d+[uU]?|<<=|>>=|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||\^\^|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|##|\S/g;
const cache = new Map();
const NONE = [];
function tokens(line) {
  let got = cache.get(line);
  if (got === undefined) {
    got = line.match(TOKEN) ?? NONE;
    if (cache.size > 200000) cache.clear();
    cache.set(line, got);
  }
  return got;
}
export const isName = (t) => { const c = t.charCodeAt(0); return (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95; };

/** text -> { toks: string[], at: line number of each token (from 0), lines: the text's lines, for messages } */
export function preprocess(text, stage) {
  // comments become blanks, but keep their line breaks, so that line numbers stay right
  const clean = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => (c.charCodeAt(1) === 42 ? ' ' + c.replace(/[^\n]/g, '') : ''));
  const lines = clean.split('\n');
  const toks = [], at = [];
  const macros = new Map([['__VERSION__', { body: ['300'] }], ['GL_ES', { body: ['1'] }], ['GL_FRAGMENT_PRECISION_HIGH', { body: ['1'] }]]);
  let pend = [], pendAt = []; // the tokens since the last directive: a macro's arguments may run over several lines
  const open = []; // one for each #if: { on: this branch is taken, done: some branch was, outer: the surroundings are taken }
  let on = true, row = 0;
  const fail = (why) => { throw new Error(`${stage} line ${row + 1}: ${why}\n    ${(lines[row] ?? '').trim()}`); };

  function expand(src, srcAt, out, outAt, off) {
    for (let i = 0; i < src.length; i++) {
      const t = src[i], line = srcAt === null ? off : srcAt[i];
      const m = macros.get(t);
      if (m === undefined || m.busy) {
        if (t === '__LINE__') out.push(String(line + 1)); else out.push(t);
        outAt.push(line);
        continue;
      }
      let body = m.body;
      if (m.params) {
        if (src[i + 1] !== '(') { out.push(t); outAt.push(line); continue; }
        const args = [[]]; let depth = 0, j = i + 2;
        for (; j < src.length; j++) {
          const u = src[j];
          if (u === '(' || u === '[' || u === '{') depth++;
          else if (u === ')' || u === ']' || u === '}') { if (depth === 0) break; depth--; } else if (u === ',' && depth === 0 && args.length < m.params.length) { args.push([]); continue; }
          args[args.length - 1].push(u);
        }
        if (j === src.length) { row = line; fail(`the call of macro ${t} has no end`); }
        if (args.length !== m.params.length && !(m.params.length === 0 && args.length === 1 && args[0].length === 0)) { row = line; fail(`macro ${t} takes ${m.params.length} arguments, not ${args.length}`); }
        i = j;
        const full = args.map((a) => { const o = []; expand(a, null, o, [], line); return o; });
        body = [];
        for (let k = 0; k < m.body.length; k++) {
          const u = m.body[k];
          if (u === '##') { // paste: no blank between
            const next = m.body[++k], p = m.params.indexOf(next);
            const right = p >= 0 ? args[p] : [next];
            body.push((body.pop() ?? '') + (right[0] ?? ''), ...right.slice(1));
            continue;
          }
          const p = m.params.indexOf(u);
          if (p < 0) body.push(u); else body.push(...(m.body[k + 1] === '##' || m.body[k - 1] === '##' ? args[p] : full[p]));
        }
      }
      m.busy = true;
      expand(body, null, out, outAt, line);
      m.busy = false;
    }
  }
  function flush() {
    if (pend.length) { expand(pend, pendAt, toks, at, 0); pend = []; pendAt = []; }
  }

  function condition(src) {
    const marked = [];
    for (let i = 0; i < src.length; i++) {
      if (src[i] !== 'defined') { marked.push(src[i]); continue; }
      const paren = src[i + 1] === '(';
      marked.push(macros.has(src[i + (paren ? 2 : 1)]) ? '1' : '0');
      i += paren ? 3 : 1;
    }
    const e = [];
    expand(marked, null, e, [], row);
    let p = 0;
    const PREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
    const DO = {
      '||': (a, b) => +!!(a || b), '&&': (a, b) => +!!(a && b), '|': (a, b) => a | b, '^': (a, b) => a ^ b, '&': (a, b) => a & b, '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b),
      '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '<<': (a, b) => a << b, '>>': (a, b) => a >> b,
      '+': (a, b) => (a + b) | 0, '-': (a, b) => (a - b) | 0, '*': (a, b) => Math.imul(a, b), '/': (a, b) => (b ? (a / b) | 0 : fail('#if divides by zero')), '%': (a, b) => (b ? a % b : fail('#if divides by zero')),
    };
    const unary = () => {
      const t = e[p++];
      if (t === '!') return +!unary();
      if (t === '-') return -unary() | 0;
      if (t === '+') return unary();
      if (t === '~') return ~unary();
      if (t === '(') { const v = binary(1); if (e[p++] !== ')') fail('#if: a ) is missing'); return v; }
      if (t === undefined) fail('#if ends too soon');
      if (/^\d/.test(t)) return Number(t.replace(/[uU]$/, '').replace(/^0(\d)/, '0o$1')) | 0;
      return isName(t) ? 0 : fail(`#if: unexpected ${t}`);
    };
    const binary = (min) => {
      let a = unary();
      while (PREC[e[p]] >= min) { const op = e[p++]; a = DO[op](a, binary(PREC[op] + 1)); }
      return a;
    };
    const value = binary(1);
    if (p < e.length) fail(`#if: unexpected ${e[p]}`);
    return value;
  }

  for (row = 0; row < lines.length; row++) {
    let line = lines[row];
    let first = 0; while (line.charCodeAt(first) <= 32) first++;
    if (line.charCodeAt(first) !== 35) { // not #
      if (on) { const t = tokens(line); for (let i = 0; i < t.length; i++) { pend.push(t[i]); pendAt.push(row); } }
      continue;
    }
    while (line.endsWith('\\') && row + 1 < lines.length) line = line.slice(0, -1) + ' ' + lines[++row];
    const m = /^\s*#\s*(\w*)\s*(.*)$/.exec(line);
    if (!m) fail('a directive that cannot be read');
    const [, what, rest] = m;
    flush();
    if (what === 'if' || what === 'ifdef' || what === 'ifndef') {
      let yes = false;
      if (on) yes = what === 'if' ? condition(tokens(rest)) !== 0 : macros.has(tokens(rest)[0]) === (what === 'ifdef');
      open.push({ on: yes, done: yes, outer: on });
      on = on && yes;
    } else if (what === 'elif' || what === 'else') {
      const f = open[open.length - 1];
      if (!f) fail(`#${what} without #if`);
      f.on = f.outer && !f.done && (what === 'else' || condition(tokens(rest)) !== 0);
      f.done ||= f.on;
      on = f.on;
    } else if (what === 'endif') {
      const f = open.pop();
      if (!f) fail('#endif without #if');
      on = f.outer;
    } else if (!on) continue;
    else if (what === 'define') {
      const d = /^([A-Za-z_]\w*)(\(([^)]*)\))?(.*)$/.exec(rest);
      if (!d) fail('a #define that cannot be read');
      macros.set(d[1], { params: d[2] ? d[3].split(',').map((s) => s.trim()).filter(Boolean) : null, body: tokens(d[4].trim()) });
    } else if (what === 'undef') macros.delete(tokens(rest)[0]);
    else if (what === 'error') fail(`#error ${rest}`);
    else if (!['version', 'extension', 'pragma', 'line', ''].includes(what)) fail(`unknown directive #${what}`);
  }
  flush();
  if (open.length) fail('an #if without #endif');
  return { toks, at, lines };
}
