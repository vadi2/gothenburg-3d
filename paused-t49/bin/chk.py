import sys,json,pathlib
sys.path.insert(0,sys.argv[1]+'/pipeline')
import road_medians as M, shapely
from shapely.geometry import LineString
segs=[(s,M.line(s)) for s in json.load(open('public/data/roads.json'))['segments'] if len(s['p'])>=4]
c=M.chinks(segs);cy=[g for s,g in segs if s['c']=='cycleway' and not s.get('br')];T=shapely.STRtree(cy)
n=[p for p in c if p.area>10 and any(cy[i].intersection(p.buffer(2.5)).length>8 for i in T.query(p.buffer(2.5)))]
print(sys.argv[1][-5:],len(c),round(sum(p.area for p in c)),'by paths',len(n),round(sum(p.area for p in n)))
print([(round(p.representative_point().x),round(-p.representative_point().y),round(p.area)) for p in sorted(n,key=lambda p:-p.area)[:10]])
