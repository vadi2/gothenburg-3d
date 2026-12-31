import json,subprocess
g=lambda r:json.loads(subprocess.check_output(["git","show",r]))
a=g("origin/main:public/data/roads.json");b=json.load(open("public/data/roads.json"))
A,B=a["segments"],b["segments"];d=[i for i,(x,y) in enumerate(zip(A,B)) if x!=y]
print(len(A)==len(B),len(d),all({k:v for k,v in A[i].items() if k!="s"}=={k:v for k,v in B[i].items() if k!="s"} for i in d),[k for k in a if k!="segments" and a[k]!=b[k]])
