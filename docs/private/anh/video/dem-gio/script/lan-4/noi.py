"""noi.py: luat dem lan 4. Noi manh thanh bat nhu manh.py, roi giai ma SO MIENG MOT LAN cho ca doi cua bat (khong cong tung manh roi rac), co he so giam lop 2 mieng."""
import numpy as np
from scipy.optimize import linear_sum_assignment as gan
from theo import xa,tam
def gm(P,len_,xuong,he,san):
    L=np.log(np.clip(P,san,1))*he; T=np.array([[-(len_*(j-i) if j>i else xuong*(i-j) if j<i else 0) for j in range(3)] for i in range(3)],float)
    S=L[0].copy(); B=[]
    for l in L[1:]: M=S[:,None]+T; B.append(M.argmax(0)); S=M.max(0)+l
    d=[int(S.argmax())]
    for b in B[::-1]: d.append(int(b[d[-1]]))
    return d[::-1]
def noi(V,P,o,b2=1.,lam=3.,lam2=10.,xa_w=1.,gap_w=.1,G=90,c0=12.):
    """-> danh sach bat, moi bat la day manh. Chi phu thuoc so mieng hai dau tung manh."""
    S=[gm(P[[x for _,x in v]],3.,6.,.25,.05) for v in V]; n=len(V); C=np.full((n,2*n),c0); d0=[v[0][0] for v in V]; d1=[v[-1][0] for v in V]
    for i,a in enumerate(V):
        for j,b in enumerate(V):
            g=d0[j]-d1[i]
            if i==j or g<=0 or g>G: C[i,j]=1e3; continue
            pa,pb=o[a[-1][1]],o[b[0][1]]; noi_=tam(pa)[0]<420 or tam(pb)[0]<420; d=0 if noi_ else max(0,xa(pa,pb)-80-25*g); e=S[j][0]-S[i][-1]; C[i,j]=gap_w*g+xa_w*d/50+(lam*e if e>0 else -lam2*e)
    r,c=gan(C); nx={i:j for i,j in zip(r,c) if j<n and C[i,j]<c0}; co=set(nx.values()); R=[]
    for i in range(n):
        if i in co: continue
        M=[i]
        while M[-1] in nx: M.append(nx[M[-1]])
        R.append(M)
    return R
def chia2(P,b2): Q=P.copy(); Q[:,2]*=b2; return Q/Q.sum(1,keepdims=True)
def dem_bat(V,P,R,len_=3.,xuong=6.,he=.25,san=.05,doi=20,khoi=False,som=0,ngan=0):
    """-> cac khung (khung/giay 5) ma tung mieng duoc dem"""
    E=[]
    for b,M in enumerate(R):
        t=[a for m in M for a,_ in V[m]]; s=gm(P[[x for m in M for _,x in V[m]]],len_,xuong,he,san)
        if som: q0=sum(x-t[0]<=som for x in t); s=[max(s[:q0])]*q0+s[q0:]
        if khoi and s[0]: E.append((t[0],s[0],b))
        E+=[(t[q],s[q]-s[q-1],b) for q in range(1,len(s)) if s[q]!=s[q-1]]
    for a,d,i in sorted(e for e in E if e[1]<0):
        for _ in range(-d):
            U=[q for q,(b,e,j) in enumerate(E) if e>0 and j!=i and abs(b-a)<=doi]
            if U: q=min(U,key=lambda q:abs(E[q][0]-a)); b,e,j=E[q]; E[q]=(b,e-1,j)
    return sorted(b for b,e,_ in E for _ in range(max(e,0)))
