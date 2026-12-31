import sys,json
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/next/pipeline')
import streets_off_paths as S, path_room as P, seen_streets
from shapely.geometry import Point
R='/tmp/claude-0/s/646766523543/scratchpad/'
seg=json.load(open(R+'riders/public/data/roads.json'))['segments'];new=json.load(open(R+'next/public/data/roads.json'))['segments']
kk=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'));bl=json.load(open(R+'next/public/data/buildings.json'))['buildings']
at0=[s for s in seg if s['c']=='cycleway' and (3836,-6138) in list(zip(s['p'][::2],s['p'][1::2]))][0]
near=[s for s in seg if s['t']=='road' and abs(s['p'][0]-3836)<3000 and abs(s['p'][1]+6138)<3000]
orig=P.move
def spy(segs,plans,slid=None):
    for k,(l,at,rows,off) in plans.items():
        if segs[k] is at0:
            print('shared',[(p,sum(p in list(zip(s['p'][::2],s['p'][1::2])) for s in segs)) for p in zip(at0['p'][::2],at0['p'][1::2])][:14])
            for (p,left),o in zip(rows,off):
                if abs(p.x-384)<25: print(round(p.x),round(-p.y),round(o,1))
    return orig(segs,plans,slid)
P.move=spy
def walk(want,limits):
    if len(want)==WANT: print('want',[round(w,1) for w in want])
    return st(want,limits)
st=P.steps; WANT=len(P.along_it(P.line_of(at0))[0]); P.steps=walk
so,al=S.fix(near,kk,(),()) if 0 else (0,0)
# streets as they are after the step
S.paths_out(near,kk,[b for b in bl if abs(b['r'][0]-3836)<2500 and abs(b['r'][1]+6138)<2500] if 'r' in bl[0] and not isinstance(bl[0]['r'][0],list) else bl,{})
