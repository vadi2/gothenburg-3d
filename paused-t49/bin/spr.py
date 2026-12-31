import json
r=json.load(open("public/data/roads.json"))["segments"]
for i,s in enumerate(r):
    p=s["p"]
    pts=p if isinstance(p[0],list) else list(zip(p[::2],p[1::2]))
    if any(-450<x/10<-385 and 1130<-y/10<1260 for x,y in pts):
        print(i,{k:v for k,v in s.items() if k!="p"},[(round(x/10,1),round(-y/10,1)) for x,y in pts][:14])
