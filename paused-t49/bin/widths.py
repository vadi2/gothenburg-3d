"""Reads the width of cycle paths off the aerial photo. widths.py out.json index,index,... ; caches tiles in ../orto"""
import sys, json, math, urllib.request, io, time, pathlib
import numpy as np
from PIL import Image
S=pathlib.Path(__file__).resolve().parent.parent; O=S/"orto"; T=200; K=10
lon,lat=11.9668,57.7072; M=111320.0; kx=M*math.cos(math.radians(lat)); mem={}
def tile(i,j):
    if (i,j) in mem: return mem[i,j]
    for layer in ("orto_2025","orto_2021"):
        f=O/f"{layer}_{i}_{j}.jpg"
        if not f.exists():
            x0,z0=i*T,j*T; b=(lon+x0/kx,lat-(z0+T)/M,lon+(x0+T)/kx,lat-z0/M)
            u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers={layer}&styles=&crs=CRS:84&format=image/jpeg&width={T*K}&height={T*K}&bbox="+",".join(f"{v:.8f}" for v in b)
            f.write_bytes(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read()); time.sleep(.6)
        a=np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
        if a[::50,::50].min(axis=2).mean()<240: break
    if len(mem)>30: mem.pop(next(iter(mem)))
    mem[i,j]=a; return a
def look(X,Z):
    out=np.zeros(X.shape+(3,),np.float32); I,J=np.floor(X/T).astype(int),np.floor(Z/T).astype(int)
    for i,j in set(zip(I.ravel(),J.ravel())):
        m=(I==i)&(J==j); a=tile(i,j); out[m]=a[np.clip(((Z[m]-j*T)*K).astype(int),0,T*K-1),np.clip(((X[m]-i*T)*K).astype(int),0,T*K-1)]
    return out
def line(s):
    p=[(s["p"][i]/10,-s["p"][i+1]/10) for i in range(0,len(s["p"]),2)]; q=[]
    for a,b in zip(p,p[1:]):
        l=math.dist(a,b)
        if l<.01: continue
        for t in np.arange(0,l,.5): q.append((a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l,(b[0]-a[0])/l,(b[1]-a[1])/l))
    return np.array(q)
off=np.arange(-6,6.01,.1); mid=len(off)//2
def strip(s):
    q=line(s); return look(q[:,:1]-q[:,3:4]*off,q[:,1:2]+q[:,2:3]*off)  # rows along, columns across; + is to the right of travel (z south)
def measure(s):
    a=strip(s); n=len(a); L,R=[],[]
    for k in range(6,n-6,4):
        r=a[k-4:k+5].mean(axis=0) if n>14 else a[k]; c=np.median(r[mid-5:mid+6],axis=0)
        if c.mean()<62: continue # shadow
        d=r-c; lum=np.abs(d.mean(axis=1)); ch=np.abs((r[:,1]-r[:,2])-(c[1]-c[2]))+np.abs((r[:,1]-r[:,0])-(c[1]-c[0]))
        bad=(lum>20)|(ch>11)
        def edge(st):
            run=0
            for g in range(5,60):
                run=run+1 if bad[mid+st*g] else 0
                if run==3: return (g-2)/10
            return None
        l,rr=edge(-1),edge(1)
        if l and rr: L.append(l); R.append(rr)
    if len(L)<4: return None
    w=np.array(L)+np.array(R); return dict(w=round(float(np.median(w)),2),iq=round(float(np.percentile(w,75)-np.percentile(w,25)),2),shift=round(float(np.median(np.array(R)-np.array(L)))/2,2),n=len(w),of=max(1,(n-12)//4))
if __name__=="__main__":
    seg=json.load(open("/home/user/gothenburg-3d/public/data/roads.json"))["segments"]; out={}
    for i in map(int,sys.argv[2].split(",")):
        out[i]=r=measure(seg[i]); s=seg[i]; print(i,s.get("f"),"game",s.get("w"),"photo",r,flush=True)
    json.dump(out,open(sys.argv[1],"w"))
