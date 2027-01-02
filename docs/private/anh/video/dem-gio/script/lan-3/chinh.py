"""chinh.py <model-seed> : thu cac bo tham so quy tac dem tren moi video chua hoc (ngay bi giau), chon theo kieu bo tung ngay.
Khong bao gio dung 29-12."""
import sys,os,itertools,numpy as np
from cham2 import chay,dapan; from cham import ghep
F={'1230a':['1230a+1230b'],'1230b':['1230a+1230b'],'1231a':['1231a+1231b','khong'],'1231b':['1231a+1231b','khong'],'0101':['0101+0102'],'0102':['0101+0102']}
def doc(ms,ten):
    R=[]
    for m in ms.split(','):
        for b in F[ten]:
            f=f'p/{m}-{b}-{ten}.npy'
            if os.path.exists(f): R.append(np.load(f)); break
    return sum(R)/len(R) if R else None
LUOI=[dict(len_=l,xuong=x,he=h) for l in (2.,3.,4.,6.) for x in (4.,6.,9.) for h in (.15,.25,.4)]
if __name__=='__main__':
    ms=sys.argv[1]; T=[t for t in F if doc(ms,t) is not None]; K={}
    for i,g in enumerate(LUOI):
        for t in T: B,_=chay(t,doc(ms,t),**g); K[i,t]=ghep(dapan(t),[b[:3] for b in B])+(sum(b[2] for b in B),)
    md=LUOI.index(dict(len_=3.,xuong=6.,he=.25)); sai=lambda i,L: sum(K[i,t][1]+K[i,t][2] for t in L); ngay=lambda t:t[:4]
    A=[] 
    for t in T: d,a,b,n=K[md,t]; that=dapan(t); A.append(f'{t}: that {sum(x[2] for x in that)} may {n} thieu {a} thua {b}')
    print(ms,'| mac dinh: sai',sai(md,T),'|',' ; '.join(A))
    tot=0
    for D in sorted({ngay(t) for t in T}):
        trong=[t for t in T if ngay(t)!=D]; ngoai=[t for t in T if ngay(t)==D]
        if trong: i=min(range(len(LUOI)),key=lambda i:(sai(i,trong),i!=md)); tot+=sai(i,ngoai); print('   giau',D,LUOI[i],'sai tren ngay giau',sai(i,ngoai))
    i=min(range(len(LUOI)),key=lambda i:(sai(i,T),i!=md)); print('   bo tot nhat tren tat ca',LUOI[i],'sai',sai(i,T),'| tong sai khi bo tung ngay',tot)
    print('   so bo tham so dat',sorted(sai(i,T) for i in range(len(LUOI))))
