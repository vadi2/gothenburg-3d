import json,re,subprocess,os,sys,time
d=json.load(open('r/ks12.json'))
for i in map(int,sys.argv[1:]):
  o='dl/ks8/%03d.jpg'%i
  if os.path.exists('dl/ks7/%03d.jpg'%i) or os.path.exists(o): continue
  u=re.findall(r'https://pub.raa.se/dokumentation/[^\'" ]+/original',str(d[i]))[0]
  subprocess.run(['curl','-sSL','--max-time','60','-A','city-model-research/1.0','-o','dl/ks8/tmp',u]);
  r=subprocess.run(['convert','dl/ks8/tmp[0]','-resize','1500x1500>',o],capture_output=True,text=True); print(i,d[i]['l'],r.stderr[:80]); time.sleep(1.5)
