import json,urllib.request,urllib.parse,sys
from concurrent.futures import ThreadPoolExecutor
def get(base,extra,off):
    q=f"{base}/store/search?type=solr&limit=100&offset={off}&query="+urllib.parse.quote("public:true AND rdfType:http\\://www.w3.org/ns/dcat#Dataset"+extra)
    return json.load(urllib.request.urlopen(q,timeout=40))
def show(d,filt=None):
    for c in d['resource']['children']:
        for s,m in c['metadata'].items():
            t=[x['value'] for x in m.get('http://purl.org/dc/terms/title',[])]
            if not t: continue
            de=[x['value'] for x in m.get('http://purl.org/dc/terms/description',[])]
            if filt and not any(f in (t[0]+' '+(de[0] if de else '')).lower() for f in filt): continue
            print('-',t[0],'|',s,'|',[x['value'].split('/')[-1] for x in m.get('http://www.w3.org/ns/dcat#distribution',[])],'|',(de[0][:160].replace('\n',' ') if de else ''))
b='https://catalog.goteborg.se'
with ThreadPoolExecutor(6) as p: r=list(p.map(lambda o:get(b,'',o),range(0,600,100)))
print(r[0].get('results'))
for d in r: show(d,sys.argv[1:] or None)
