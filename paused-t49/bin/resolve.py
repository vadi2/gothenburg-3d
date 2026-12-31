p='src/cyclists/riders.js';s=open(p).read()
import re
parts=re.findall(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n',s,re.S);assert len(parts)==2
a=parts[0][0]
a=a.replace('const aside = (','const beside = (')
i=a.index('  const sin');j=parts[0][1].index('  const sin')
one=a[:i]+parts[0][1][j:]
two='''    let off = beside(m.x, m.z, a);
    const on = aside === null ? m.vx * at[2] + m.vz * at[3] : m.who.v; // m/s on the way r takes
    if (aside !== null && Math.abs(aside) < Math.abs(off + r.shift)) off = aside - r.shift;
    if (a > 2.5 + Math.max(1, r.v - on) * 2.6) continue;
    const together = m.who && Math.cos(m.who.h - r.h) > 0.5;
    let soon = off; // where two paths run into one, whoever is level with r now is in its way a moment later
    if (together && a < 3) soon = beside(m.x + m.vx * SOON, m.z + m.vz * SOON, a + on * SOON);
    met.push({ a, off, soon, on, room: m.room + ELBOW, who: m.who, queues: (together || aside !== null) && m.who.held > 1 });
'''
it=iter([one,two])
s=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> origin/main\n',lambda m:next(it),s,flags=re.S)
s=s.replace('const off = aside(m.x, m.z, a);','const off = beside(m.x, m.z, a);')
open(p,'w').write(s)
