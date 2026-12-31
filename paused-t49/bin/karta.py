import json,sys,subprocess,math,os
# karta.py x z radius n outprefix : street photos nearest x z (reference only)
x,z,r,n=map(float,sys.argv[1:5]);out=sys.argv[5]
lat=57.7072-z/111320;lng=11.9668+x/(111320*math.cos(math.radians(57.7072)))
def get(u,f): return subprocess.run(['curl','-sS','-L','-m','40','-A','city-game-survey/1.0','-o',f,u]).returncode
get(f'https://api.kartaview.org/2.0/photo/?lat={lat:.6f}&lng={lng:.6f}&radius={r:.0f}&itemsPerPage=150&join=sequence',out+'.json')
d=json.load(open(out+'.json'));q=d['result'].get('data') or []
rows=[]
for p in q:
  a,b=float(p['lat']),float(p['lng']);rows.append((round((b-11.9668)*111320*math.cos(math.radians(57.7072))),round((57.7072-a)*111320),p.get('heading'),p.get('shotDate') or p['dateAdded'],p['imageProcUrl'],p['imageLthUrl']))
rows.sort(key=lambda v:(v[3],))
print(len(rows))
for i,v in enumerate(rows): print(i,v[:4])
json.dump(rows,open(out+'.rows','w'))
