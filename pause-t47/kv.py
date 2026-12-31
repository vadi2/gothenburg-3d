# kv.py x z radius : KartaView photos near a point, with world place, heading, date
import sys,json,math,subprocess,re,glob

LA,LO=57.7072,11.9668
kx=111320*math.cos(math.radians(LA));ky=111320
x,z,r=map(float,sys.argv[1:4]);la=LA-z/ky;lo=LO+x/kx
d=json.loads(subprocess.run(['curl','-s','-m','60',f'https://api.kartaview.org/2.0/photo/?lat={la:.6f}&lng={lo:.6f}&radius={r:.0f}&itemsPerPage=100'],capture_output=True,text=True).stdout)
D=d['result']['data'];print(len(D),d['result'].get('hasMoreData'))
for p in sorted(D,key=lambda p:(p['shotDate'] or '')):print((p['shotDate'] or '')[:10],round((float(p['lng'])-LO)*kx),round((LA-float(p['lat']))*ky),p.get('heading'),p['id'],p.get('imageLthUrl') or p.get('fileurlLTh'),sep='\t')
