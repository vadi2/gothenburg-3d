// Finds names that don't exist, before a browser does: the TypeScript compiler reads the plain JavaScript (tsconfig.json), and a few looks of our own go over
// what it has read. No browser, no build, a few seconds. Nothing of it is in the game, and no file needs types or comments for it.
// Usage: node tests/types.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

let ts;
try { ts = { ...await import('typescript/ast'), ...await import('typescript/fs'), ...await import('typescript/sync') }; } catch (e) {
  console.error(`The TypeScript compiler of package.json is not there: run npm ci first. (${e.message})`); process.exit(1);
}
const { SyntaxKind: K } = ts;

// The kinds of error that are nearly always a real fault. Left out, with how many there were on 25 December; none of those looked at was a fault:
//   2345, 2322, 2769, 2739 to 2741: a value of another type than expected (1500). A list [x, z] is "any number of numbers" to the compiler, a table with rows of mixed kinds a muddle.
//   2362, 2363, 2365, 2488, 2538, 2698: arithmetic, spreading and indexing with such values (620).
//   2353, 2339: an option or a property that an object did not have where it was made (330). Instead: 2339 on ctx, and "Nobody's names" below.
//   2556, 2810: spread arguments, and new Promise((r) => r()) (10).
const KINDS = new Set([
  2304, 2552, 2503, 18004, 2662, 2663, // no such name
  2580, 2581, 2582, 2583, 2584, 2591, 2592, 2593, 2867, 2868, // the same, for names that other surroundings have, like process: see NODE
  2448, 2449, 2450, 2372, 2373, // used before it exists: a const further down in the same block, which also hides an import of that name up to there
  2349, 2348, 2351, // called, but not a function
  2554, 2555, 2575, // wrong number of arguments. Too few only for what the browser has: our own may all be left out
  2300, 2451, 2393, 1117, // the same name twice
  2588, 2630, 2632, 2539, // a new value for a const, an import or a function
  2305, 2306, 2307, 2613, 2614, 2724, 1192, // an import of what is not there
  2367, 2678, 2839, 2845, // compared with what it can never be
  2339, 2551, // no such property: on ctx, or with another one of nearly that name
]);
const NODE = /^scripts\/|^vite\.config/, NODES = /^Cannot find name '(process|Buffer|global|require|__dirname|node:.*)'/; // run by node, whose own names the compiler doesn't know
// Properties that come from somewhere this test doesn't look. A new one: add it, one a line.
const OUTSIDE = [
  '__loadFailed', // the script in index.html
  '_jaw', // the models of people: three.js makes it of _JAW
  '_ways',
  'coasting', // the state of the sound, which a test prints as a whole
];
// Nobody in the game has to read what is put into these: tests, shaders and index.html do. ctx: for other features, also later ones.
const READ_ELSEWHERE = new Set(['stats', 'timings', 'counts', 'uniforms', 'defines', 'window', 'ctx']);
// Forgotten to declare, these are still there: they belong to the browser's window. For the real one write window.name.
const WINDOWS = new Set('blur close closed event external find focus frames history length menubar name open opener origin parent print screen scroll status stop toolbar top'.split(' '));

const root = resolve('.'), short = (file) => file.slice(root.length + 1), config = { openProjects: [resolve('tsconfig.json')] };
const texts = new Map(), typed = new Map(); // file => text, and the same with a type for ctx
const faults = new Map(); // one for each name on a line: the first that is found says it best
const fault = (file, at, words, text = texts.get(file)) => {
  const from = text.lastIndexOf('\n', at - 1) + 1, line = String(text.slice(0, at).split('\n').length), key = `${file}:${line.padStart(6)} ${/^[\w$]*/.exec(text.slice(at))[0]}`;
  const code = text.slice(Math.max(from, at - 50), at + 60).split('\n')[0].replace(/\/\*\* @type \{import.*?\*\/ /g, '').trim();
  if (!faults.has(key)) faults.set(key, `${short(file)}:${line}  ${words}\n      ${code}`);
};
const api = new ts.API({ cwd: root });

// ---------- Read everything once
const first = api.createSnapshot(config), read = first.getProjects()[0], all = read.program.getSourceFileNames();
const ours = all.filter((f) => f.startsWith(`${root}/`) && !f.includes('/node_modules/')), game = ours.filter((f) => /^(src|public\/language)\//.test(short(f)));
const named = new Set(OUTSIDE), foreign = new Set(), alsoRead = new Set(), reads = [], sets = [], hiding = [], onCtx = new Set(), writes = new Map(), ctxAt = new Map();
const words = (text, set, pattern = /[A-Za-z_$][\w$]*/g) => { for (const [word] of text.matchAll(pattern)) set.add(word); };
const GIVING = [K.EqualsToken, K.QuestionQuestionEqualsToken, K.BarBarEqualsToken, K.AmpersandAmpersandEqualsToken];
const isGiven = ({ parent: p }, n) => p.kind === K.BinaryExpression && p.left === n && GIVING.includes(p.operatorToken.kind); // not +=, which reads it first
const NAMING = new Set([K.PropertyAssignment, K.ShorthandPropertyAssignment, K.MethodDeclaration, K.PropertyDeclaration, K.GetAccessor, K.SetAccessor]);
const LOCAL = new Set([K.VariableDeclaration, K.Parameter, K.BindingElement, K.FunctionDeclaration, K.ClassDeclaration]);

for (const file of ours) {
  const source = read.program.getSourceFile(file), { text } = source, inGame = game.includes(file), uses = [], imports = new Map(), top = new Set(), inside = new Set(), params = [];
  texts.set(file, text);
  const visit = (n) => {
    const { kind, name } = n;
    if (kind === K.PropertyAccessExpression) {
      if (isGiven(n, n)) {
        const to = n.expression.name?.text ?? n.expression.text;
        named.add(name.text);
        if (to === 'ctx') onCtx.add(name.text);
        writes.set(file, (writes.get(file) ?? new Set()).add(name.text));
        if (inGame && n.parent.operatorToken.kind === K.EqualsToken && !READ_ELSEWHERE.has(to)) sets.push([file, name]);
      } else if (inGame) reads.push([file, name]);
    } else if (NAMING.has(kind)) { if (name.text) named.add(name.text); } else if (kind === K.StringLiteral || kind === K.NoSubstitutionTemplateLiteral) {
      if (/^[\w$]+$/.test(n.text)) { named.add(n.text); alsoRead.add(n.text); } // o['name'], or a list of the names a loop goes through
    } else if (kind === K.ImportSpecifier || kind === K.ImportClause || kind === K.NamespaceImport) {
      if (name) { top.add(name.text); let from = n; while (from.kind !== K.ImportDeclaration) from = from.parent; imports.set(name.text, from.moduleSpecifier.text); }
    } else if (LOCAL.has(kind) && name) {
      if (kind === K.BindingElement && n.parent.kind === K.ObjectBindingPattern && !n.dotDotDotToken && inGame) {
        const key = n.propertyName ?? name;
        if (n.initializer) alsoRead.add(key.text); else if (key.text) reads.push([file, key]); // { size = 3 }: nobody has to give it
      }
      let block = n; // is it one of the file, or inside a function or block?
      do block = block.parent; while (block.parent && !ts.isFunctionLike(block) && ![K.Block, K.CaseBlock, K.ForStatement, K.ForOfStatement, K.ForInStatement].includes(block.kind));
      if (name.text) (block.kind === K.SourceFile ? top : inside).add(name.text);
      if (block.kind === K.SourceFile && name.text) named.add(name.text); // import * as all
      if (kind === K.Parameter && name.text === 'ctx') params.push(name.getStart(source));
    } else if (kind === K.Identifier && inGame) uses.push(n);
    n.forEachChild(visit);
  };
  visit(source);
  if (params.length && inGame) ctxAt.set(file, params);
  // Which of the names used here could mean something else than whoever wrote them thought?
  const ask = uses.filter((n) => n.parent.name !== n && n.parent.propertyName !== n && (WINDOWS.has(n.text) || (top.has(n.text) && inside.has(n.text))));
  if (ask.length) read.checker.getSymbolAtLocation(ask).forEach((symbol, i) => {
    const n = ask[i], where = symbol?.valueDeclaration ?? symbol?.declarations[0];
    if (where) hiding.push({ file, n, at: n.getStart(source), where, hides: top.has(n.text), i18n: imports.get(n.text)?.endsWith('/i18n.js') && n.parent.kind === K.CallExpression && n.parent.expression === n });
  });
}

// ---------- Hidden names
for (const { file, n, at, where, hides, i18n } of hiding) {
  if (where.path.includes('/node_modules/')) { fault(file, at, `\`${n.text}\` is not declared here, so this is the browser's own window.${n.text}`); continue; }
  const found = where.resolve(read);
  if (!hides || !found || !LOCAL.has(found.kind)) continue;
  let from = found; while (from.kind === K.BindingElement || from.kind === K.ObjectBindingPattern || from.kind === K.ArrayBindingPattern) from = from.parent;
  if (from.kind === K.VariableDeclaration && at < found.getStart() && from.parent.parent?.parent?.kind !== K.SourceFile) fault(file, at, `\`${n.text}\` is used before its declaration further down, which hides the one of the same name at the top of the file`);
  else if (i18n) fault(file, at, `\`${n.text}\` is not the function that translates here: a variable or parameter of the same name hides it`);
}

// ---------- The names of the browser's and three.js' own things
for (const file of all) if (file.endsWith('.d.ts')) words(read.program.getSourceFile(file).text.replace(/\/\*[^]*?\*\//g, ''), foreign);
const three = new Set(['build/three.core.js', 'build/three.module.js']);
for (const text of texts.values()) for (const [, file] of text.matchAll(/'three\/((?:addons|examples|src)\/[^']+)'/g)) three.add(file.replace('addons/', 'examples/jsm/'));
for (const file of three) words(readFileSync(resolve('node_modules/three', file), 'utf8').replace(/\/\*[^]*?\*\//g, ''), foreign);

// ---------- The compiler's own errors. Every parameter called ctx gets the type of what createContext returns, and what any file adds with ctx.name = ... may be anything.
const added = [...onCtx].map((name) => `'${name}'`).join(' | '), typeFile = resolve('src/core/ctx-type');
const layer = [[`${typeFile}.ts`, `import { createContext } from './context.js';\ntype Made = ReturnType<typeof createContext>;\nexport type Ctx = Omit<Made, ${added}> & Record<${added}, any>;\n`]];
for (const [file, params] of ctxAt) {
  let text = texts.get(file);
  for (const at of params.sort((a, b) => b - a)) text = `${text.slice(0, at)}/** @type {import("${typeFile}.js").Ctx} */ ${text.slice(at)}`;
  typed.set(file, text); layer.push([file, text]);
}
first.dispose();
const checked = api.createSnapshot({ ...config, fileSystem: ts.createFileSystemLayer(layer) }).getProjects()[0];
const flat = ({ text, messageChain = [] }) => [text, ...messageChain.map(flat)].join(' ');
/** The call that a wrong argument is in. */
function callAt(file, at) {
  let call = null;
  const look = (n) => { if (n.pos > at || n.end < at) return; if ((n.kind === K.CallExpression || n.kind === K.NewExpression) && n.getStart() <= at) call = n; n.forEachChild(look); };
  look(checked.program.getSourceFile(file));
  return call;
}
/** Where the function called there comes from. Null if that is not certain: () => 0 in a let, a parameter or an option only stands in for the real one. */
function declared(file, at) {
  const callee = callAt(file, at)?.expression;
  let symbol = callee && checked.checker.getSymbolAtLocation(callee.name ?? callee);
  if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checked.checker.getAliasedSymbol(symbol); // imported
  const where = symbol?.valueDeclaration ?? symbol?.declarations[0];
  if (!where) return null;
  if (where.path.includes('/node_modules/')) return 'library';
  const found = where.resolve(checked);
  const fixed = [K.FunctionDeclaration, K.MethodDeclaration, K.ClassDeclaration].includes(found?.kind) || (found?.kind === K.VariableDeclaration && !!found.initializer && ts.isFunctionLike(found.initializer) && found.parent.getText().startsWith('const'));
  return fixed ? 'ours' : null;
}
for (const d of [...checked.program.getSyntacticDiagnostics(), ...checked.program.getSemanticDiagnostics()]) {
  const file = d.fileName, message = flat(d);
  if (!file || !texts.has(file) || (d.code >= 2000 && !KINDS.has(d.code))) continue;
  if (NODE.test(short(file)) && NODES.test(message)) continue;
  if (d.code === 2307 && !/^Cannot find module '\.[^?]*'/.test(message)) continue; // packages that only some have, and ?raw and the like, which Vite reads
  if (d.code === 2349 && message.includes('Not all constituents')) continue; // a table with functions and numbers in one row
  if ([2554, 2555, 2575].includes(d.code)) {
    const where = declared(file, d.pos), [, least, got] = /Expected (\d+).*got (\d+)/.exec(message) ?? [];
    if (!where || (where === 'ours' && +got < +least)) continue;
  }
  if (d.code === 2339 || d.code === 2551) {
    const name = /'([^']*)'/.exec(message)[1];
    if (!/on type 'Ctx'/.test(message) && (d.code === 2339 || foreign.has(name) || writes.get(file)?.has(name))) continue;
  }
  fault(file, d.pos, message.replace(/on type 'Ctx'/, 'on ctx: neither src/core/context.js nor any ctx.name = ... makes it'), typed.get(file));
}

// ---------- Nobody's names: read somewhere, but no object, class, data file or library has a property called that. Or the other way round
const QUOTED = /(?<=(["']))[\w$]+(?=\1)/g, pipeline = process.env.PIPELINE ?? 'pipeline';
for (const file of readdirSync('public', { recursive: true })) {
  const bytes = () => readFileSync(resolve('public', file));
  if (file.endsWith('.json')) words(bytes().toString(), named, /(?<=")[\w$]+(?="\s*:)/g);
  else if (file.endsWith('.glb')) words(bytes().toString('utf8', 20, 20 + bytes().readUInt32LE(12)), named, QUOTED);
  else if (file.endsWith('statues.bin')) words(gunzipSync(bytes()).toString('latin1'), named, QUOTED);
}
for (const file of readdirSync(pipeline)) if (file.endsWith('.py')) words(readFileSync(resolve(pipeline, file), 'utf8'), named, QUOTED); // fields that no house or street has at the moment
for (const [file, name] of reads) if (!named.has(name.text) && !foreign.has(name.text)) fault(file, name.getStart(), `nothing has a property called \`${name.text}\`. Misspelled? If it comes from outside src/ and public/, add it to OUTSIDE in tests/types.mjs`);
for (const file of readdirSync('tests', { recursive: true })) if (file.endsWith('.mjs') && file !== 'types.mjs') words(readFileSync(resolve('tests', file), 'utf8'), alsoRead);
const isRead = new Set([...OUTSIDE, ...reads.map(([, name]) => name.text), ...alsoRead, ...foreign]);
for (const [file, name] of sets) if (name.text.length > 1 && !isRead.has(name.text)) fault(file, name.getStart(), `\`${name.text}\` gets a value, but nothing in the game reads a property called that. Misspelled? If not, add it to OUTSIDE in tests/types.mjs`); // one letter: an alphabet

api.close();
const list = [...faults].sort(([a], [b]) => (a < b ? -1 : 1));
for (const [, words] of list) console.log(`FAIL ${words}`);
console.log(`${list.length ? 'FAIL' : 'ok  '} ${ours.length} files, ${reads.length} properties read, ${ctxAt.size} files with ctx: ${list.length || 'no'} fault${list.length === 1 ? '' : 's'}`);
process.exit(list.length ? 1 : 0);
