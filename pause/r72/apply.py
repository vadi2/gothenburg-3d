import sys,json,re; sys.path.insert(0,'pipeline'); import build_boats as B; from shapely.geometry import LineString
p='src/features/boats.data.json'; t=open(p).read(); d=json.loads(t); o=json.load(open('../r72/old.json'))['loop']; q=o['p']
P=[(q[i]/10,q[i+1]/10) for i in range(0,len(q),2)]; l=B.through_arches(LineString(P+P[:1]))
new=[round(v*10) for c in l.coords[:-1] for v in c]
print(o['len'],l.length,len(new)==len(q),sum(a!=b for a,b in zip(new,q)))
t=re.sub(r'("loop":\s*\{"p":\s*)\[[^\]]*\](,\s*"len":\s*)[\d.]+',lambda m:m[1]+json.dumps(new,separators=(',',':'))+m[2]+str(round(l.length,2)),t)
json.loads(t); open(p,'w').write(t)
