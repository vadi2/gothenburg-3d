import subprocess,re,sys
fs=subprocess.run("git status --short docs/found",shell=True,capture_output=True,text=True).stdout.split('\n')
for l in fs:
    if not l.strip(): continue
    if "U" not in l[:2] and l[:2]!="AA": continue # else the merge "also changes" it and no short run
    f=l[3:]
    r=subprocess.run(["git","show","origin/main:"+f],capture_output=True,text=True)
    if r.returncode: print("gone on main",f); continue
    t=re.sub(r'(?ms)^## Doors in the air\n.*?(?=^## |\Z)','',r.stdout).rstrip()+'\n'
    if '## ' not in t and '\n- ' not in t: print("EMPTY",f)
    open(f,'w').write(t)
