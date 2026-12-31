f='src/features/roads.js';t=open(f).read()
i=t.index("  const everOn = (xz)");j=t.index("  return (xz) => {",i);t=t[:i]+t[j:]
t=t.replace("      if (!everOn(part)) return [{ xz: part, on: false }];\n","")
open(f,'w').write(t)
