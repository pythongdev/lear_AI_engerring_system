"""cham-luc.py <model,..(trung binh)> <ten,...>: ghep tung MIENG may dem (luc no xuat hien) voi tung mieng that.
Mieng may dem khop neu no roi vao khoang [dat xuong - 3 giay, roi ban + 1 giay] cua mot mieng that; ghep toi da, moi mieng mot lan."""
import sys,numpy as np
from scipy.sparse.csgraph import maximum_bipartite_matching as gh; from scipy.sparse import csr_matrix
from chuoi import nap; from manh import manh,bat; from cham2 import dapan
_v={}
def luc(ten,P):
    if ten not in _v: k,o,c=nap(ten); _v[ten]=(o,manh(k,o))
    o,V=_v[ten]; L=[f/5+1 for f in bat(V,P,o,luc=True)]; assert len(L)==sum(b[2] for b in bat(V,P,o)); return L
def cham(ten,P):
    L=luc(ten,P); T=[(a,b) for a,b,n in dapan(ten) for _ in range(n)]; M=csr_matrix([[int(a-3<=t<=b+1) for t in L] for a,b in T]); g=gh(M,perm_type='column')
    sot=[T[i] for i in range(len(T)) if g[i]<0]; du=[round(t,1) for j,t in enumerate(L) if j not in set(g.tolist())]; return len(T),len(L),int((g>=0).sum()),sot,du
if __name__=='__main__':
    S=np.zeros(3,int)
    for t in sys.argv[2].split(','):
        P=sum(np.load(f'p/{m}-{t}.npy') for m in sys.argv[1].split(','))/len(sys.argv[1].split(',')); n,l,d,s,u=cham(t,P); S+=(n,l,d); print(f'{t}: that {n}, may {l}, khop {d}, sot {n-d} {s}, thua {l-d} {u}')
    print(f'CONG that {S[0]}, may {S[1]}, khop {S[2]}, sot {S[0]-S[2]}, thua {S[1]-S[2]}')
