import json,math,sys
from shapely.geometry import LineString,Point
A=json.load(open(sys.argv[1]))['segments'];B=json.load(open(sys.argv[2]))['segments']
ln=lambda s:LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)])
R=[]
for i,(a,b) in enumerate(zip(A,B)):
    if a['p']==b['p'] or a['t']!='road' or not('w' in a and a['c'] in('path','cycleway')):continue
    la,lb=ln(a),ln(b)
    def side(d):
        q=lb.interpolate(d);t=la.project(q);p=la.interpolate(t);u=la.interpolate(min(la.length,t+.5));v=la.interpolate(max(0,t-.5));c=(u.x-v.x)*(q.y-p.y)-(u.y-v.y)*(q.x-p.x);return math.copysign(p.distance(q),c)
    n=int(lb.length/2);o=[side(2*k) for k in range(n+1)]
    for k in range(3,n-3):
        j=min(abs(o[k]-o[k-3]),abs(o[k]-o[k+3]))
        if (o[k]-o[k-3])*(o[k]-o[k+3])>0 and j>.6: q=lb.interpolate(2*k);R.append((round(j,1),i,round(q.x),round(-q.y)))
R.sort(reverse=True);print(len(R),'kinks',R[:14])
