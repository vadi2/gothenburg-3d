import json,sys
R=json.load(open(sys.argv[1]))['segments']
for i in sys.argv[2:]:
    s=R[int(i)];p=s['p'];print(i,{k:v for k,v in s.items() if k not in('p','t')},[(p[j]/10,-p[j+1]/10) for j in range(0,len(p),2)])
