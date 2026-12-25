// How much memory is left, in GB, for what is started here: that of the machine, or less if the programs of this shell have a limit of their own.
// In a container /proc/meminfo knows nothing of that limit. (25 December: "1.5 GB free" was said when Linux had begun to kill browsers.)
import { readFileSync } from 'node:fs';

const read = (file) => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };
const count = (text, name) => Number(new RegExp(`^${name}:? +(\\d+)`, 'm').exec(text)?.[1] ?? 0);

/** The groups this program belongs to, from its own to the outermost: [{ limit, used() }] in bytes. */
function groups() {
  const own = read('/proc/self/cgroup'), v1 = /^\d+:(?:[^:]*,)?memory(?:,[^:]*)?:(.*)$/m.exec(own)?.[1], v2 = /^0::(.*)$/m.exec(own)?.[1], found = [];
  const [root, path, most] = v1 !== undefined ? ['/sys/fs/cgroup/memory', v1, 'memory.limit_in_bytes'] : ['/sys/fs/cgroup', v2 ?? '/', 'memory.max'];
  for (let at = path; ; at = at.slice(0, at.lastIndexOf('/'))) {
    const dir = root + at.replace(/\/$/, ''), limit = Number.parseInt(read(`${dir}/${most}`), 10);
    // Files that were read count as used too, but Linux lets go of those: what the programs hold themselves is what matters.
    const used = () => { const stat = read(`${dir}/memory.stat`); return v1 !== undefined ? count(stat, 'total_rss') + count(stat, 'total_shmem') : count(stat, 'anon') + count(stat, 'shmem'); };
    if (limit > 0 && limit < 2 ** 50) found.push({ limit, used });
    if (at.length < 2) return found;
  }
}
const GROUPS = groups();

/** NaN where it is not known (not Linux). */
export function freeMemory() {
  const machine = count(read('/proc/meminfo'), 'MemAvailable') * 1024 || NaN;
  return Math.min(machine, ...GROUPS.map((g) => g.limit - g.used())) / 2 ** 30;
}
