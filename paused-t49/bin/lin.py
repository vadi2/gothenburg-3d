import json,sys
R=json.load(open(sys.argv[1]))['segments']
for q in [(-931,1033),(-886,890),(-895,918),(-924,1224)]:
  X,Z=q[0]*10,-q[1]*10
  for i,s in enumerate(R):
    if s['t']!='road' or s['c'] not in('path','cycleway','footway'):continue
    p=s['p']
    for a in range(0,len(p)-3,2):
      ax,ay,bx,by=p[a:a+4];d=(bx-ax)**2+(by-ay)**2 or 1;k=max(0,min(1,((X-ax)*(bx-ax)+(Z-ay)*(by-ay))/d))
      e=((ax+k*(bx-ax)-X)**2+(ay+k*(by-ay)-Z)**2)**.5
      if e<30: print(q,i,s['c'],s.get('n'),'s',s.get('s'),'w',s.get('w'),'f',s.get('f'),round(e/10,1));break
