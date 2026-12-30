// Finds names that don't exist, before a browser does. The TypeScript compiler reads the plain JavaScript (tsconfig.json); no browser, no build, a few seconds, and
// nothing of it is in the game. It reports only what is almost certainly a mistake, and is silent about everything else.
// It finds: a name that is not declared, declared or imported twice, or used above its const; an import of what our own file doesn't export; a property, also of ctx, that nobody gives or nobody reads and
// that is nearly one that exists (setTiem); too many arguments to a function of ours; a name that hides the function one means to call; typeof x === 'nubmer'; ctx.load() and
// new URL() of a file that isn't there; two functions of one name in one place.
// It doesn't find: wrong values and missing arguments, misspelled options ({ roughnes: 1 }), wrong names shorter than 6 letters, wrong names that exist somewhere else or
// resemble nothing, a property set with one letter for another or with one s more (stats.horses may be right) or on a short, common name of a variable, too many arguments to three.js. Imports that three.js doesn't have stop `npm run build`.
// Usage: node tests/types.mjs (beside a full run it may have to wait for memory, 15 minutes at most)
// run-all: 13 s, 2.2 GB
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { freeMemory } from './lib/memory.mjs';

// By hand, beside a full run: run-all.mjs has given nearly all the memory to its tests, and without this wait Linux kills one of their browsers (29 December). In a run it has its own share.
const NEEDS = 3.2; // GB: the 2.2 it takes, and one that stays free
const scarce = () => freeMemory() < NEEDS; // no, where it is not known (NaN)
if (!process.argv[2] && scarce()) {
  console.log(`Less than ${NEEDS} GB of memory free: waiting for up to 15 minutes. If your shell gives up before that, start this in the background.`);
  for (const end = Date.now() + 15 * 60_000; scarce();) {
    if (Date.now() > end) { console.error('FAIL still too little memory after 15 minutes: nothing was checked, run it again later.'); process.exit(1); }
    await new Promise((r) => { setTimeout(r, 2000); });
  }
}

let ts;
try { ts = { ...await import('typescript/ast'), ...await import('typescript/sync') }; } catch (e) {
  console.error(`The TypeScript compiler of package.json is not there: run npm ci first. (${e.message})`); process.exit(1);
}
const { SyntaxKind: K } = ts;

// Properties that are right though they look misspelled, because this test can't see who gives or reads them. One a line.
const OUTSIDE = [
  'invoker', // of a script in the browser's 'long-animation-frame' entries (Chromium)
];
// The compiler's errors that count; all others are ignored. 2345, 2322, 2339 and the like are nearly always correct JavaScript.
const UNDECLARED = new Set([2304, 2552, 2580, 2581, 2582, 2583, 2584, 2591, 2592, 2593, 2662, 2663, 2867, 2868, 18004]);
const EARLY = new Set([2448, 2449, 2588]); // used above its const or class; a new value for a const
const TWICE = new Set([2300, 2440, 2451]); // the same name declared or imported twice in one place
const IMPORTS = new Set([1192, 2305, 2307, 2613, 2614, 2724]);
const TYPEOF = new Set(['bigint', 'boolean', 'function', 'number', 'object', 'string', 'symbol', 'undefined']);
const AT_ONCE = new Set(['map', 'forEach', 'filter', 'some', 'every', 'find', 'findIndex', 'flatMap', 'sort']); // these call the function they get before they return

const root = resolve('.'), short = (file) => file.replace(`${root}/`, ''), faults = new Map();
const api = new ts.API({ cwd: root }), { program, checker } = api.createSnapshot({ openProjects: [resolve('tsconfig.json')] }).getProjects()[0];
const all = program.getSourceFileNames(), ours = all.filter((f) => f.startsWith(`${root}/`) && !f.includes('/node_modules/'));
const sources = new Map(ours.map((file) => [file, program.getSourceFile(file)]));
const lineOf = (text, at) => text.slice(0, at).split('\n').length;
function fault(file, at, words) {
  const { text } = sources.get(file), line = lineOf(text, at), lines = text.split('\n'), from = text.lastIndexOf('\n', at - 1) + 1;
  if (/\/\/ types: right/.test(lines[line - 2])) return;
  const key = `${file}:${String(at).padStart(8)}`; // one for each place
  if (!faults.has(key)) faults.set(key, `${short(file)}:${line}  ${words}\n      ${text.slice(Math.max(from, at - 50), at + 60).split('\n')[0].trim()}`);
}

// ---------- Read everything once
const LITERAL = new Set([K.StringLiteral, K.NoSubstitutionTemplateLiteral, K.TemplateHead, K.TemplateMiddle, K.TemplateTail, K.RegularExpressionLiteral]);
const known = new Set(OUTSIDE), said = new Set(OUTSIDE), whole = new Set(), given = new Map(), reads = [], sets = [], calls = [], onWindow = new Set(), tops = new Map(), asks = [];
const words = (text, set, pattern = /[A-Za-z_$][\w$]*/g) => { for (const [word] of text.matchAll(pattern)) set.add(word); };
const give = (name, node) => { known.add(name); if (given.has(name)) given.get(name).push(node); else given.set(name, [node]); };
const nameOf = (e) => e.name?.text ?? e.text;
/** Does n get a value there? Also in [n, m] = ..., ({ a: n } = ...) and for (n of ...). */
function isGiven(n) {
  let p = n.parent;
  while ([K.ArrayLiteralExpression, K.SpreadElement, K.PropertyAssignment, K.ObjectLiteralExpression, K.SpreadAssignment].includes(p.kind)) { n = p; p = p.parent; }
  return (p.kind === K.BinaryExpression && p.left === n && /^(\?\?|\|\||&&)?=$/.test(p.operatorToken.getText())) || ([K.ForOfStatement, K.ForInStatement].includes(p.kind) && p.initializer === n);
}
for (const [file, source] of sources) {
  const inGame = /^(src|public\/language)\//.test(short(file)), top = new Map(), inside = new Set(), uses = [];
  const readWhole = (owner) => whole.add(owner).add(`${file} ${owner}`);
  const visit = (n) => {
    const { kind, name, parent } = n;
    if (kind === K.FunctionDeclaration && name && parent.statements?.some((f) => f !== n && f.pos < n.pos && f.kind === kind && f.name?.text === name.text)) // the compiler lets it pass in JavaScript
      fault(file, name.getStart(), `a second function \`${name.text}\` in the same place: it silently replaces the first`);
    if (kind === K.PropertyAccessExpression && nameOf(n.expression) !== 'dataset') { // which html and styles use too
      if (isGiven(n)) {
        give(name.text, parent.right);
        if (/^(window|self|globalThis)$/.test(n.expression.text)) onWindow.add(name.text);
        if (inGame) sets.push([file, name, nameOf(n.expression), parent.right]);
      } else if (inGame) reads.push([file, name]);
    } else if (kind === K.ElementAccessExpression) readWhole(nameOf(n.expression)); // LOOKS[k] reads them all
    else if (kind === K.CallExpression || kind === K.NewExpression) {
      const [arg] = n.arguments ?? [], to = arg?.kind === K.StringLiteral && resolve(dirname(file), arg.text);
      if (arg && /^(Object\.(keys|values|entries|assign)|JSON\.stringify|console\.\w+|.*\.postMessage|postMessage)$/.test(n.expression.getText())) readWhole(nameOf(arg));
      if (inGame && n.expression.expression?.text === 'ctx') calls.push([file, n]);
      if (inGame && to && nameOf(n.expression) === 'URL' && /^\..*\.m?js$/.test(arg.text) && n.arguments[1]?.getText() === 'import.meta.url' && !existsSync(to)) fault(file, arg.getStart(), `there is no file ${short(to)}`);
      if (inGame && to && n.expression.getText() === 'ctx.load' && !['json', 'bin'].some((end) => existsSync(`public/data/${arg.text}.${end}`))) fault(file, arg.getStart(), `there is no layer public/data/${arg.text}.json`);
    } else if (kind === K.StringLiteral) {
      const by = parent.kind === K.BinaryExpression ? [parent.left, parent.right] : parent.kind === K.CaseClause ? [parent.parent.parent.expression] : [];
      if (by.some((e) => e.kind === K.TypeOfExpression || e.expression?.kind === K.TypeOfExpression) && /^[!=]==?$|^$/.test(parent.operatorToken?.getText() ?? '') && !TYPEOF.has(n.text)) fault(file, n.getStart(), `typeof is never '${n.text}'`);
    } else if (kind === K.BindingElement && parent.kind === K.ObjectBindingPattern && !n.dotDotDotToken && !n.initializer && inGame) {
      if ((n.propertyName ?? name).text) reads.push([file, n.propertyName ?? name]); // const { size } = o. With a default nobody has to give it
      if (n.propertyName && name.text) known.add(name.text);
    } else if (name?.text) give(name.text, n);
    if (LITERAL.has(kind)) words(n.text, said); // o['name'], a list of names to go through, a shader, the groups of a regular expression
    if (kind === K.Identifier && parent.name !== n && parent.propertyName !== n) uses.push(n);
    if (name?.text && kind !== K.PropertyAccessExpression) {
      let block = parent; while (block.parent && block.kind !== K.Block && !ts.isFunctionLike(block) && ![K.ForStatement, K.ForOfStatement].includes(block.kind)) block = block.parent;
      if (block.kind === K.SourceFile) top.set(name.text, n); else inside.add(name.text);
    }
    n.forEachChild(visit);
  };
  visit(source); tops.set(file, top);
  for (const n of uses) if ((top.has(n.text) && inside.has(n.text)) || (/^(length|name|status)$/.test(n.text) && !/\bself\b|\bonmessage\b/.test(source.text))) asks.push([file, n]);
}
const foreign = new Set(), usual = new Set(), three = new Set(['build/three.core.js', 'build/three.module.js']); // all words of the browser and three.js, and those that are properties
for (const { text } of sources.values()) for (const [, file] of text.matchAll(/'three\/((?:addons|examples|src)\/[^']+)'/g)) three.add(file.replace('addons/', 'examples/jsm/'));
for (const text of [...all.filter((f) => f.endsWith('.d.ts')).map((f) => program.getSourceFile(f).text), ...[...three].map((f) => readFileSync(resolve('node_modules/three', f), 'utf8'))]) {
  const code = text.replace(/\/\*[^]*?\*\//g, '');
  words(code, foreign); words(code, usual, /(?<=\.)[a-z]\w*|(?<![\w$])[a-z]\w*(?=\??[(:<])|(?<=\bclass )[A-Z]\w*/g);
}

// ---------- The compiler's errors
/** The innermost node that begins there. */
function nodeAt(file, at) {
  let found; const look = (n) => { if (n.pos <= at && n.end > at) { if (n.getStart() === at) found = n; n.forEachChild(look); } };
  look(sources.get(file)); return found;
}
/** The compiler reads types in comments. */
const isComment = (text, at) => { const from = text.lastIndexOf('/**', at); return from >= 0 && text.indexOf('*/', from) >= at; };
/** More arguments than our own function has parameters? Not if it is empty, and so only stands in for another. */
function tooMany(file, call, where) {
  const f = where?.kind === K.ClassDeclaration ? where.members.find((m) => m.kind === K.Constructor) : [K.VariableDeclaration, K.PropertyAssignment].includes(where?.kind) ? where.initializer : where;
  if (!f?.body || !ts.isFunctionLike(f) || /^(\{\s*\}|[\w']*)$/.test(f.body.getText()) || f.parameters.some((p) => p.dotDotDotToken) || /\barguments\b/.test(f.getText())) return;
  const own = f.getSourceFile(), most = f.parameters.length, got = call.arguments.length;
  if (got > most && !call.arguments.some((a) => a.kind === K.SpreadElement)) fault(file, call.arguments[most].getStart(), `${nameOf(call.expression)}() takes ${most || 'no'} argument${most === 1 ? '' : 's'}, not ${got}: see ${short(own.fileName)}:${lineOf(own.text, f.getStart())}`);
}
function declared(name) {
  let symbol = checker.getSymbolAtLocation(name);
  if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol); // imported
  return symbol?.declarations?.length === 1 && !symbol.declarations[0].path.includes('/node_modules/') ? symbol.declarations[0].resolve({ program, checker }) : null;
}
for (const d of program.getSyntacticDiagnostics()) if (sources.has(d.fileName)) fault(d.fileName, d.pos, d.text);
for (const { fileName: file, code, pos, text, messageChain = [] } of program.getSemanticDiagnostics()) {
  const n = sources.has(file) && (UNDECLARED.has(code) || EARLY.has(code) || TWICE.has(code) || IMPORTS.has(code) || code === 2349 || code === 2554) && nodeAt(file, pos), whole = sources.get(file)?.text;
  if (!n || isComment(whole, pos)) continue;
  const name = /'([^']*)'/.exec(text)?.[1];
  if (UNDECLARED.has(code)) {
    const byOthers = /^(scripts\/|vite\.config)/.test(short(file)) ? name in globalThis || name.startsWith('node:') || /^(require|module|exports|__\w+)$/.test(name) : /\b(registerProcessor|importScripts)\b/.test(whole); // node, a worklet, or a worker with scripts of others
    if (byOthers || onWindow.has(name) || new RegExp(`\\btypeof ${name}\\b`).test(whole)) continue; // or the file asks whether there is one
  } else if (IMPORTS.has(code)) {
    let from = n; while (from && !from.moduleSpecifier) from = from.parent;
    const path = (from?.moduleSpecifier ?? n).text ?? '';
    if (!/^\.[^?]*$/.test(path) || (code === 2307 ? existsSync(resolve(dirname(file), path)) : !/\.m?js$/.test(path))) continue;
  } else if (code === 2554) {
    let arg = n; while (arg && !arg.parent?.arguments?.includes(arg)) arg = arg.parent;
    const callee = arg?.parent.expression, where = callee && declared(callee.name ?? callee);
    if (where && (callee.name ? where.parent.kind === K.ClassDeclaration && given.get(callee.name.text)?.length === 1 : where.kind !== K.VariableDeclaration || where.parent.getText().startsWith('const'))) tooMany(file, arg.parent, where);
    continue;
  } else if (code === 2349) {
    const hidden = tops.get(file).get(n.text), where = hidden && declared(n), type = /Type '(Number|String|\{.*\}|.*\[\])' has no call/.exec(JSON.stringify(messageChain))?.[1];
    if (type && where && where !== hidden && (/Import/.test(K[hidden.kind]) || ts.isFunctionLike(hidden.initializer ?? hidden))) fault(file, pos, `\`${n.text}\` is not the function here: a parameter or variable of the same name in line ${lineOf(whole, where.getStart())} hides it`);
    continue;
  }
  fault(file, pos, short(text));
}
for (const [file, call] of calls) { // ctx is a parameter, which the compiler knows nothing about
  const name = call.expression.name?.text, [where, more] = given.get(name) ?? [];
  if (where && !more && !foreign.has(name)) tooMany(file, call, where);
}

// ---------- Hidden names
const atOnce = (f) => ts.isFunctionLike(f) && f.parent.arguments?.[0] === f && AT_ONCE.has(f.parent.expression.name?.text);
if (asks.length) checker.getSymbolAtLocation(asks.map(([, n]) => n)).forEach((symbol, i) => {
  const [file, n] = asks[i], where = symbol?.declarations?.[0], top = tops.get(file).get(n.text);
  if (!where) return;
  if (!top || where.path.includes('/node_modules/')) { if (where.path.includes('/node_modules/')) fault(file, n.getStart(), `\`${n.text}\` is not declared. If you mean the browser's, write window.${n.text}`); return; }
  const found = where.resolve({ program, checker });
  if (found?.kind === K.VariableDeclaration && found.pos > n.pos && found.parent.parent.kind === K.VariableStatement) { // used above its const, in list.map(), which the compiler lets pass
    const block = found.parent.parent.parent, between = []; for (let f = n; f && f !== block && f.kind !== K.SourceFile; f = f.parent) if (ts.isFunctionLike(f)) between.push(f);
    if (between.length && between.every(atOnce)) fault(file, n.getStart(), `\`${n.text}\` is used above its declaration in line ${lineOf(sources.get(file).text, found.getStart())}`);
  } else if (n.text === 't' && n.parent.expression === n && n.parent.kind === K.CallExpression && found?.kind === K.Parameter && atOnce(found.parent) && /Import/.test(K[top.kind])) fault(file, n.getStart(), '`t` is not the function that translates here: the parameter hides it');
});

// ---------- Nearly the name of another
/** How many letters have to be changed, added, left out or swapped with the next to make one word of the other. */
function distance(a, b) {
  let before, row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const last = row; row = [i];
    for (let k = 1; k <= b.length; k++) row[k] = Math.min(last[k] + 1, row[k - 1] + 1, last[k - 1] + (a[i - 1] !== b[k - 1]), a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1] ? before[k - 2] + 1 : 99);
    before = last;
  }
  return row[b.length];
}
function near(name, names, most = name.length < 8 ? 1 : 2) {
  const longer = (a, b) => a.startsWith(b) || a.endsWith(b); // wrestlers is not a misspelled wrestlersAt
  for (let far = 1; name.length > 5 && far <= most; far++) for (const other of names) if (Math.abs(other.length - name.length) <= far && other !== name && distance(name, other) <= far && (far === 1 || !(longer(name, other) || longer(other, name)))) return other;
}
/** Do they differ by an s at the end, or by one letter for another? Then both are more likely real words. */
const isPlural = (a, b) => (`${a}s` === b || a === `${b}s`) && !/ss$/.test(a + b.slice(a.length)); // but roughnes isn't one
const isOther = (a, b) => a.length === b.length && [...a].sort().join('') !== [...b].sort().join(''); // one letter for another, as in gantries and pantries
for (const file of readdirSync('public/data')) if (file.endsWith('.json')) words(readFileSync(resolve('public/data', file), 'utf8'), known, /(?<=")[\w$]+(?="\s*:)/g);
const read = new Set(reads.map(([, name]) => name.text)), seen = new Set();
for (const file of readdirSync('tests', { recursive: true })) if (file.endsWith('.mjs') && file !== 'types.mjs') words(readFileSync(resolve('tests', file), 'utf8'), seen);
const names = [...given.keys(), ...usual], wanted = [...read, ...usual];
for (const [file, name] of reads) if (![known, said, foreign].some((set) => set.has(name.text))) {
  const other = near(name.text, names);
  if (other) fault(file, name.getStart(), `nobody gives a property \`${name.text}\`. Did you mean \`${other}\`?`);
}
for (const [file, name, owner, value] of sets) if (![read, said, foreign, seen].some((set) => set.has(name.text))) {
  const other = near(name.text, wanted, 1), flag = /^(true|false)$/.test(value?.getText());
  // LOOKS[k] anywhere may read what another file puts into LOOKS; for true and false only the same file counts. castShadows = true is castShadow. But stats.lights = 3 is not a misspelled light, and stats.horses = 3 no misspelled houses
  if (other && !whole.has(flag ? `${file} ${owner}` : owner) && (flag ? !isOther(name.text, other) || name.text.length >= 8 : !isPlural(name.text, other) && !isOther(name.text, other))) fault(file, name.getStart(), `nobody reads the property \`${name.text}\`. Did you mean \`${other}\`?`);
}

api.close();
const list = [...faults].sort(([a], [b]) => (a < b ? -1 : 1));
for (const [, text] of list) console.log(`FAIL ${text}`);
if (list.length) console.log('Is one of them right? A property: add it to OUTSIDE in tests/types.mjs. Anything else: write a line `// types: right, because ...` above it.');
console.log(`${list.length ? 'FAIL' : 'ok  '} ${ours.length} files, ${reads.length} properties read: ${list.length || 'no'} fault${list.length === 1 ? '' : 's'}`);
process.exit(list.length ? 1 : 0);
