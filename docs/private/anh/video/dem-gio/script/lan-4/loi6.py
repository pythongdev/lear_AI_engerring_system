"""loi6.py <ten> <nhom> : liet ke mieng sot/thua theo luat noi.py (che do L3+dino@2)"""
import sys,numpy as np
import thu6; from thu_quytac import M,cham,nap,that
from noi import noi,chia2,dem_bat
t=sys.argv[1]; d=t[:4]
P0=(2*np.load(f'p/dino-20-{d}a+{d}b-{t}.npy')+sum(np.load(f'p/{z}-{t}.npy')/2 for z in thu6.L3.get(t,['resnet18-1-khong','mobilenet-1-khong'])))/3
k,o,c=nap(t); V=M.manh(k,o); R=noi(V,P0,o); E=[x/5+1 for x in dem_bat(V,P0,R,2.,6.,.25,.02,som=4)]
T=that(t); print(t,cham(t,E)); 
from thu_quytac import gh,csr_matrix
X=gh(csr_matrix([[int(a-3<=x<=b+1) for x in E] for a,b in T]),perm_type='column'); Z=set(X.tolist())
print(' SOT',[T[i] for i in range(len(T)) if X[i]<0]); print(' THUA',[round(e,1) for j,e in enumerate(E) if j not in Z])
if len(sys.argv)>3:
    from noi import gm
    for w in sys.argv[3].split(','):
        a,b=map(float,w.split('-')); print('--',a,b)
        for i,m in enumerate(R):
            x=[(f/5+1,j) for q in m for f,j in V[q]]
            if x[0][0]<=b and x[-1][0]>=a:
                s=gm(P0[[j for _,j in x]],2.,6.,.25,.02); n=max(1,len(x)//14)
                print(i,[round(x[0][0],1),round(x[-1][0],1)],'dem',s[0],'->',s[-1],[(round(x[q][0]),round(x[q+1][0]),s[q+1]) for q in range(len(s)-1) if s[q]!=s[q+1]],'P>0/2:',' '.join(f'{round(x[q][0])}:{1-P0[x[q][1],0]:.1f}/{P0[x[q][1],2]:.1f}' for q in range(0,len(x),n)), 'o',np.round(o[x[0][1]]).astype(int).tolist())
