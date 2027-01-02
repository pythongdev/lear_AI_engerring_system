"""doan-nhanh.py <model-seed-bo> <ten,...>: nhu doan.py nhung chi doan cac o nam trong manh vet, va khung nao hinh gan nhu khong doi so voi khung vua doan cua cung manh thi dung lai ket qua (toi da 8 khung)"""
import sys,time,numpy as np,torch,nhin,cv2; from chuoi import nap; from manh import manh
m=nhin.dung(sys.argv[1].split('-')[0]); m.load_state_dict(torch.load(f'p/{sys.argv[1]}.pt',map_location='cpu',weights_only=True)); m.eval()
for t in sys.argv[2].split(','):
    k,o,c=nap(t); P=np.tile(np.float32([1,0,0]),(len(o),1)); t0=time.time(); D=[]; A=[]; L=[]; n=0
    def chay():
        if D: P[np.array(D)]=nhin.doan(m,np.stack(A)); D.clear(); A.clear()
    V=manh(k,o)
    for v in V:
        q=None; r=0
        for _,x in v:
            a=c[x]; g=cv2.resize(cv2.cvtColor(a,6),(32,32),interpolation=3).astype(np.int16); n+=1
            if q is not None and r<8 and np.abs(g-q).mean()<2.5 and (np.abs(g-q)>25).mean()<.004: L.append((x,y)); r+=1; continue
            D.append(x);A.append(a);q=g;y=x;r=0
            if len(D)>=960: chay()
    chay()
    for x,y in L: P[x]=P[y]
    np.save(f'p/{sys.argv[1]}-{t}.npy',P.astype(np.float32)); print(sys.argv[1],t,n,'o, doan',n-len(L),round(time.time()-t0),'s',flush=True)
