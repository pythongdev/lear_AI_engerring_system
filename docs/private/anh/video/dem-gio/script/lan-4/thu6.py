"""thu6.py <ngay,..> <nhom model> [so lan thu]: do luat noi.py tren ngay giau, tim tham so ngau nhien"""
import sys,os,itertools,numpy as np; from multiprocessing import Pool
from thu_quytac import M,cham,nap
from noi import noi,chia2,dem_bat
L3={'1230a':['resnet18-0-1230a+1230b','mobilenet-0-1230a+1230b'],'1230b':['resnet18-0-1230a+1230b','mobilenet-0-1230a+1230b'],'1231a':['resnet18-0-khong','mobilenet-0-1231a+1231b'],'1231b':['resnet18-0-khong','mobilenet-0-1231a+1231b']}
g=sys.argv[2].split(','); N=int(sys.argv[3]) if __name__=="__main__" and len(sys.argv)>3 else 60
def cac():
    R=np.random.default_rng(0); L=[dict(b2=1.,lam=3.,len_=3.,xuong=6.,he=.25,san=.05,som=0)]
    for _ in range(N): L.append(dict(b2=float(R.choice([.15,.3,.5,1.])),lam=3.,len_=float(R.choice([2.,3.,4.5,6.])),xuong=float(R.choice([6.,10.,16.,25.])),he=float(R.choice([.1,.25])),san=float(R.choice([.02,.05,.1])),som=int(R.choice([0,4]))))
    return L
def mot(t):
    d=t[:4]; F=[]
    for x in g:
        x,_,w=x.partition('@'); w=float(w or 1)
        F+=[(f'p/{z}-{t}.npy',w/2) for z in L3.get(t,['resnet18-1-khong','mobilenet-1-khong'])] if x=='L3' else [(f'p/{x}-{d}a+{d}b-{t}.npy',w)]
    if not all(os.path.exists(f) for f,_ in F): return t,None
    k,o,c=nap(t); V=M.manh(k,o); P0=sum(np.load(f)*w for f,w in F)/sum(w for _,w in F); R={}; A=[]
    for q in cac():
        q=dict(q); b2=q.pop('b2'); lam=q.pop('lam'); P=chia2(P0,b2)
        if (b2,lam) not in R: R[b2,lam]=noi(V,P,o,lam=lam)
        A.append(cham(t,[x/5+1 for x in dem_bat(V,P,R[b2,lam],**q)]))
    return t,np.array(A)
if __name__=='__main__':
    T=[d+x for d in sys.argv[1].split(',') for x in 'ab']
    with Pool(3) as p: A=[(t,a) for t,a in p.map(mot,T,chunksize=1) if a is not None]
    L=cac(); S=sum(a for _,a in A); loi=S[:,0]+S[:,1]-2*S[:,2]
    print('mac dinh',S[0],loi[0],[f'{t} {a[0].tolist()}' for t,a in A])
    for i in np.argsort(loi,kind='stable')[:12]: print(loi[i],S[i],L[i],' '.join(f'{t}:{a[i][1]}/{a[i][0]}({a[i][2]})' for t,a in A))
    for z in ('b2','len_','xuong','he','san','som'): print(z,{v:round(float(np.mean([loi[i] for i in range(len(L)) if L[i][z]==v])),1) for v in sorted({l[z] for l in L})})
