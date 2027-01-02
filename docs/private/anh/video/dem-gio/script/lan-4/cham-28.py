"""cham-28.py <dap an 28-12.json> : cham lan 4 va lan 3 tren 28-12 (chua model nao hoc). Dap an va cau hinh khoa truoc (khoa-lan-4.txt)."""
import sys,json,numpy as np; from scipy.sparse.csgraph import maximum_bipartite_matching as gh; from scipy.sparse import csr_matrix
DA=json.load(open(sys.argv[1]))
from chuoi import nap; import manh as M; from noi import noi,dem_bat
def that(t): return [(a,b,w) for w in ('bat','coc','khong_trong_bat') for a,b,n in DA[t][w] for _ in range(n)]
S={}
for ten in ('1228a','1228b'):
    k,o,c=nap(ten); V=M.manh(k,o); T=that(ten)
    P4=np.load(f'p/dino-41-het-{ten}.npy'); P3=sum(np.load(f'p/{m}-1-khong-{ten}.npy') for m in ('resnet18','mobilenet'))/2
    E4=dem_bat(V,P4,noi(V,P4,o,lam=3.),len_=2.,xuong=25.,he=.25,san=.02,som=0); E3=M.bat(V,P3,o,luc=True)
    for m,E in (('lan 4',E4),('lan 3',E3)):
        L=[f/5+1 for f in E]; g=gh(csr_matrix([[int(a-3<=t<=b+1) for t in L] for a,b,_ in T]),perm_type='column') if L else np.full(len(T),-1)
        d=int((g>=0).sum()); S[m]=S.get(m,np.zeros(3,int))+[len(T),len(L),d]
        print(f'{ten} {m}: that {len(T)}, may {len(L)}, dung {d}, sot {len(T)-d} {[T[i] for i in range(len(T)) if g[i]<0]}, thua {len(L)-d} {[round(t,1) for j,t in enumerate(L) if j not in set(g.tolist())]}')
for m,(t,l,d) in S.items(): print(f'CONG {m}: that {t}, may {l}, dung {d}, sot {t-d}, thua {l-d}')
