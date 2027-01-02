"""bang5.py: bang 5 ngay lan luot bi giau, lan 3 nguyen ban va lan 4 (luat da khoa)"""
import sys,numpy as np; sys.argv=['x','x','x']
from multiprocessing import get_context; import thu6; from thu_quytac import M,cham,nap; from noi import noi,dem_bat
def mot(t):
    d=t[:4]; k,o,c=nap(t); V=M.manh(k,o); P=np.load(f'p/dino-20-{d}a+{d}b-{t}.npy'); Q=sum(np.load(f'p/{z}-{t}.npy') for z in thu6.L3.get(t,['resnet18-1-khong','mobilenet-1-khong']))/2
    f=lambda E: cham(t,[x/5+1 for x in E]); r=lambda P: dem_bat(V,P,noi(V,P,o,lam=3.),len_=2.,xuong=25.,he=.25,san=.02,som=0)
    return t,f(M.bat(V,Q,o,luc=True)),f(r(Q)),f(r(P))
if __name__=='__main__':
    with get_context('fork').Pool(4) as p: A=p.map(mot,[d+x for d in ('1226','1227','1229','1230','1231') for x in 'ab'])
    for i,n in ((1,'lan 3 nguyen ban'),(2,'model lan 3 + luat moi'),(3,'lan 4')):
        print(n); S=0
        for d in ('1226','1227','1229','1230','1231'): s=sum(a[i] for a in A if a[0][:4]==d); S=S+s; print('  ',d,'that %d may %d dung %d sot %d thua %d'%(*s,s[0]-s[2],s[1]-s[2]))
        print('   CONG that %d may %d dung %d sot %d thua %d'%(*S,S[0]-S[2],S[1]-S[2]))
