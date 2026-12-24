// Stop/go gate for agents doing improvement rounds. Reads how much of the weekly usage limit is used,
// from the rate-limit event the Claude CLI emits on a tiny request.
// Usage: node scripts/usage-gate.mjs [limit=0.95]
// Exit 0 = below the limit, start another round. Exit 1 = limit reached, stop. Exit 2 = could not read it, stop.
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const limit = Number(process.argv[2] ?? 0.95);

function read() {
  // An empty directory keeps the request small: no project instructions are loaded.
  const cwd = mkdtempSync(join(tmpdir(), 'usage-gate-'));
  const r = spawnSync('claude', ['-p', 'Reply OK', '--model', 'claude-haiku-5-5', '--output-format', 'stream-json', '--verbose'],
    { cwd, encoding: 'utf8', timeout: 50_000 });
  for (const line of (r.stdout || '').split('\n')) {
    if (!line.includes('"rate_limit_event"')) continue;
    try {
      const u = JSON.parse(line).rate_limit_info?.unifiedWindows?.seven_day?.utilization;
      if (typeof u === 'number') return u;
    } catch { /* not a complete JSON line */ }
  }
  return null;
}

const used = read() ?? read();
if (used === null) { console.log('STOP: weekly usage could not be read'); process.exit(2); }
const pct = `${Math.round(used * 100)}% of the weekly limit used, stopping at ${Math.round(limit * 100)}%`;
console.log(used < limit ? `GO: ${pct}` : `STOP: ${pct}`);
process.exit(used < limit ? 0 : 1);
