import { readFileSync } from 'node:fs'; const { underStreets } = await import('/tmp/claude-0/s/646766523543/scratchpad/next/tests/lib/under-streets.mjs');
for (const f of process.argv.slice(2)) { const t = Date.now(), r = underStreets(JSON.parse(readFileSync(f)).segments); console.log(f, r.metres, 'm', Date.now() - t, 'ms', r.found.filter((q) => q.over > 1).length * 2, 'm over 1 m'); }
