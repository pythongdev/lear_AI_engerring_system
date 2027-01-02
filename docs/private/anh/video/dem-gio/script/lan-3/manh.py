"""Manh vet ngan (chi noi khi dut <=5 khung), roi noi manh thanh bat theo thoi gian, khoang cach va SO GIO hai dau. Dem = so lan them mieng trong mot bat."""
import numpy as np
from scipy.optimize import linear_sum_assignment as gan
from theo import xa,tam
from vet import iou
from chuoi import au_gan
from dem import dem
def manh(k,o,diem=.4,ngan=5):
    O={}; I=np.where((o[:,5]==0)&(o[:,4]>=diem))[0]
    for i in I[np.argsort(-o[I,4],kind='stable')]:
        t=int(k[i]); g=au_gan(k,o,t)
        if g is not None and iou(o[i],g)>.45: continue
        L=O.setdefault(t,[])
        if all(iou(o[i],o[j])<=.5 for j in L): L.append(i)
    V=[];song=[]
    for t in sorted(O):
        song=[v for v in song if t-v[-1][0]<=5]
        cap=sorted((xa(o[v[-1][1]],o[j]),a,b) for a,v in enumerate(song) for b,j in enumerate(O[t])); dv=set();db=set()
        for d,a,b in cap:
            if a in dv or b in db or d>min(150+50*(t-song[a][-1][0]-1),300): continue
            dv.add(a);db.add(b);song[a].append((t,O[t][b]))
        for b,j in enumerate(O[t]):
            if b not in db: v=[(t,j)]; V.append(v); song.append(v)
    return [v for v in V if len(v)>=ngan]
def bat(V,P,o,lam=6.,lam2=10.,xa_w=1.,gap_w=.1,G=90,c0=12.,doi=20,luc=False,**kw):
    """-> [(khung dau, khung cuoi, so mieng, [manh])]"""
    S=[dem(P[[x for _,x in v]],dau=False,**kw)[0] for v in V]; S1=[dem(P[[x for _,x in v]],**kw)[0] for v in V]; n=len(V)
    C=np.full((n,2*n),c0)
    for i,a in enumerate(V):
        for j,b in enumerate(V):
            g=b[0][0]-a[-1][0]
            if i==j or g<=0 or g>G: C[i,j]=1e3; continue
            pa,pb=o[a[-1][1]],o[b[0][1]]; d=xa(pa,pb)
            noi=tam(pa)[0]<420 or tam(pb)[0]<420   # ra noi canh roi ve
            d=0 if noi else max(0,d-80-25*g)        # duoc cam di: cho phep xa dan theo thoi gian
            e=S[j][0]-S[i][-1]
            C[i,j]=gap_w*g+xa_w*d/50+(lam*e if e>0 else -lam2*e)
    r,c=gan(C); nx={i:j for i,j in zip(r,c) if j<n and C[i,j]<c0}; co=set(nx.values()); B=[]; E=[]
    for i in range(n):
        if i in co: continue
        M=[i]
        while M[-1] in nx: M.append(nx[M[-1]])
        s=S1[M[0]]+sum((S[m] for m in M[1:]),[]); t=sum(([a for a,_ in V[m]] for m in M),[])
        B.append([t[0],t[-1],s[0]+sum(max(y-x,0) for x,y in zip(s,s[1:])),M])
        L=[(t[0],s[0])]*(s[0]>0)+[(t[q],s[q]-s[q-1]) for q in range(1,len(s)) if s[q]!=s[q-1]]; E+=[(a,d,len(B)-1) for a,d in L]
    # mot bat mat gio dung luc bat khac co them gio: do sang bat khac hoac may doi nham hai bat -> khong tinh them
    for a,d,i in sorted(e for e in E if e[1]<0):
        for _ in range(-d):
            U=[q for q,(b,e,j) in enumerate(E) if e>0 and j!=i and abs(b-a)<=doi]
            if U: q=min(U,key=lambda q:abs(E[q][0]-a)); b,e,j=E[q]; B[j][2]-=1; E[q]=(b,e-1,j)
    if luc: return sorted(b for b,e,_ in E for _ in range(max(e,0)))   # khung ma tung mieng duoc dem
    return [tuple(b) for b in B]
