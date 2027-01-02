"""Theo tung bat/coc: noi o giua cac khung (5 hinh/giay), roi noi lai khi bat bi che hoac dua ra noi canh."""
import numpy as np
def tam(b): return ((b[0]+b[2])/2,(b[1]+b[3])/2)
def xa(a,b): p,q=tam(a),tam(b); return ((p[0]-q[0])**2+(p[1]-q[1])**2)**.5
def theo(O):
    """O: dict so_khung -> list o [x0,y0,x1,y1]. Tra list vet: dict khung->o"""
    V=[];song=[]
    for k in sorted(O):
        song=[v for v in song if k-max(v)<=5]
        cap=sorted(((xa(v[max(v)],b),i,j) for i,v in enumerate(song) for j,b in enumerate(O[k])),key=lambda t:t[0])
        dv=set();db=set()
        for d,i,j in cap:
            if i in dv or j in db or d>min(150+50*(k-max(song[i])-1),300): continue
            dv.add(i);db.add(j);song[i][k]=O[k][j]
        for j,b in enumerate(O[k]):
            if j not in db: v={k:b}; V.append(v); song.append(v)
    # noi lai
    V=[v for v in V if len(v)>=3]; V.sort(key=min); doi=True
    while doi:
        doi=False; U=[]
        for i,a in enumerate(V):
            for j,b in enumerate(V):
                if i==j: continue
                ka,kb=max(a),min(b); g=kb-ka
                if g<=0 or g>75: continue
                pa,pb=a[ka],b[kb]; d=xa(pa,pb); noi=tam(pa)[0]<360 and tam(pb)[0]<420
                if (d<80 and g<=50) or (noi and g<=75) or (g<=8 and d<330): U.append((g+d/20,i,j))
        if U:
            _,i,j=min(U); V[i]={**V[i],**V[j]}; V.pop(j); doi=True
    return sorted((v for v in V if len(v)>=8),key=min)
