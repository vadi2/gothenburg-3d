p='public/data/landuse.json';L=open(p).read().split('\n')
A=('{"r":[[2010,-5005,2180,-4875,','{"r":[[-3043,-10057,-3067,-10004,')
N=[l for l in L if not l.startswith(A)]
assert len(L)-len(N) in(0,2); open(p,'w').write('\n'.join(N)); print(len(L)-len(N))
