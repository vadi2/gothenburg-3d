import json,sys,math
x0,z0,x1,z1=map(float,sys.argv[1:5])
W=json.load(open("/home/user/gothenburg-3d/data-raw/osm_ways.json"))
print(type(W),W[0]["g"][:4])
for w in W:
    g=w["g"];pts=g if isinstance(g[0],list) else list(zip(g[::2],g[1::2]))
    if any(x0<x<x1 and z0<-y<z1 for x,y in pts) and w["t"].get("highway") in("cycleway","path","footway","pedestrian"):
        print({k:v for k,v in w["t"].items()},[(round(x),round(-y)) for x,y in (pts[0],pts[-1])])
