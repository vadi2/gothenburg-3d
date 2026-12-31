import json,urllib.request
for r in (500,502,503,41682,41685,41727,41740,38802,466,476,718,719,460,515):
    try:
        m=json.load(urllib.request.urlopen(urllib.request.Request(f'https://catalog.goteborg.se/store/6/metadata/{r}',headers={'Accept':'application/json'}),timeout=30))
        print('==',r)
        for s,p in m.items():
            for k,v in p.items():
                n=k.split('/')[-1].split('#')[-1]
                if n in('title','description','license','accessURL','downloadURL','format','modified','issued','accessRights'): print('  ',n,':',' | '.join(x['value'][:300].replace('\n',' ') for x in v))
    except Exception as e: print(r,e)
