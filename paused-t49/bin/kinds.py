import shapefile,collections,sys
from concurrent.futures import ProcessPoolExecutor
def f(n):
    r=shapefile.Reader(f'city/{n}.dbf' if 0 else f'city/{n}',encoding='utf-8'); F=[x[0] for x in r.fields[1:]]
    c=collections.Counter(); ex={}
    keys=[k for k in F if k.lower() in('typ','detaljtyp','undertyp','kategori','status','niva','text')]
    for rec in r.iterRecords(): c[tuple(str(rec[k])[:40] for k in keys)]+=1
    return n,F,keys,r.shapeTypeName,c.most_common(70)
if __name__=='__main__':
    with ProcessPoolExecutor() as p:
        for n,F,k,s,c in p.map(f,['kommunikation','markdetaljer','anlaggningar_l','anlaggningar_p']):
            print('==',n,s,F,k); [print('  ',*x) for x in c]
