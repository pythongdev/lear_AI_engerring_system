"""Nhan lan 4 theo manh vet ngan (soat.py). Manh khong ghi o day = giu so may dien san, bo 3 khung quanh cho doi va 1 khung hai dau.
[] = bo qua ca manh. -> y4/<ten>.npy (hang 0 nhan, hang 1 nhom)"""
import sys,os,json,numpy as np
from chuoi import nap
Z9=9999
def g(*L): return list(L)
N=json.load(open('sua4.json'))
os.makedirs('y4',exist_ok=True)
for ten in sys.argv[1].split(','):
    k,o,c=nap(ten); Z=np.load(f'q/{ten}.npz'); y=np.full(len(o),-1); nh=y.copy(); S={int(i):v for i,v in N.get(ten,{}).items()}; cell={}
    for i in range(len(Z['n'])-1):
        a,b=Z['n'][i],Z['n'][i+1]; I,F,s=Z['x'][a:b],Z['f'][a:b]/5+1,Z['s'][a:b]; L=np.full(b-a,-1)
        if i in S:
            for u,v,l in S[i]: L[(F>=u)&(F<=(v or Z9))]=l
        else:
            L[:]=s; D=np.where(np.diff(s))[0]
            for d in D: L[max(d-2,0):d+4]=-1
            L[:1]=-1; L[-2:]=-1
        q=o[I]; x,w=(q[:,0]+q[:,2])/2,(q[:,1]+q[:,3])/2; tinh=x.std()<4 and w.std()<4 and (L<=0).all()
        nhom=i if not tinh else cell.setdefault((int(np.median(x)//50),int(np.median(w)//50)),1000+len(cell))
        y[I]=L; nh[I]=np.where(L>=0,nhom,-1)
    np.save(f'y4/{ten}.npy',np.stack([y,nh])); print(ten,'anh theo nhan',np.bincount(y[y>=0],minlength=3).tolist(),'nhom',[len(np.unique(nh[y==l])) for l in (0,1,2)])
