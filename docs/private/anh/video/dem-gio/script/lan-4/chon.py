"""chon.py <nhom model> [N]: chon tham so luat theo kieu giau tung ngay: chon tren 4 ngay, do tren ngay con lai"""
import sys,numpy as np; g=sys.argv[1]; N=sys.argv[2] if len(sys.argv)>2 else '80'; sys.argv=['x','x',g]
from multiprocessing import get_context; Pool=get_context('fork').Pool
import thu6; thu6.N=int(N)
D=['1226','1227','1229','1230','1231']
S=dict(b2=1.,lam=3.,len_=2.,xuong=6.,he=.25,san=.02,som=4)
def cac():
    L=[S,dict(S,xuong=25.,som=0)]+_c()
    return L
_c=thu6.cac; thu6.cac=cac
if __name__=='__main__':
    T=[d+x for d in D for x in 'ab']
    with Pool(4) as p: A=dict(p.map(thu6.mot,T,chunksize=1))
    L=cac(); E=lambda i,Q: sum(int(A[d+x][i][0]+A[d+x][i][1]-2*A[d+x][i][2]) for d in Q for x in 'ab')
    for i in (0,1): print(g,L[i],'loi',E(i,D),{d:E(i,[d]) for d in D},'that/dem/dung',sum(A[t][i] for t in T).tolist())
    tot=0
    for d in D:
        R=[x for x in D if x!=d]; i=min(range(len(L)),key=lambda i:E(i,R)); tot+=E(i,[d]); print('  giau',d,'chon',{k:v for k,v in L[i].items() if k!='lam'},'loi ngay giau',E(i,[d]))
    print('  tong loi khi chon khong nhin ngay giau:',tot)
