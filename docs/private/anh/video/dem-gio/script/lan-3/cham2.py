"""cham2.py <model-seed-bo> <ten,..> [-v] : dem theo bat va so voi dap an tung bat"""
import sys,json,numpy as np
from chuoi import nap; from manh import manh,bat; from cham import ghep,that
T01={'0101':[(45,139,1)]*4,'0102':[(25,65,1),(22,65,1),(101,127,1)]}
def dapan(ten): return T01.get(ten) or that(ten)
_c={}
def chay(ten,P,**kw):
    if ten not in _c: k,o,c=nap(ten); _c[ten]=(o,manh(k,o))
    o,V=_c[ten]; B=bat(V,P,o,**kw); return [(a/5+1,b/5+1,n,M) for a,b,n,M in B],V
if __name__=='__main__':
    for ten in sys.argv[2].split(','):
        P=np.load(f'p/{sys.argv[1]}-{ten}.npy'); B,V=chay(ten,P); T=dapan(ten); M=[b[:3] for b in B]; d,i,u=ghep(T,M)
        print(ten,'that',sum(t[2] for t in T),'may',sum(m[2] for m in M),f'| dung {d}/{len(T)} bat, thieu {i}, thua {u}')
        if '-v' in sys.argv:
            for a,b,n,m in B:
                if n: print(f'   {a:.1f}-{b:.1f}: {n}  manh',[(m_,round(V[m_][0][0]/5+1,1),round(V[m_][-1][0]/5+1,1)) for m_ in m][:8])
