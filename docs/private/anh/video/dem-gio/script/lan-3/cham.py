"""Cham theo tung bat. Dap an: danh sach [tu, den, so mieng] cua bat va coc; khong chi nhin tong vi thua va thieu bu nhau.
cham.py <mau ten file p/...> <ten,...> : in tong, so bat dung, thua, thieu"""
import sys,json,os,numpy as np
from chuoi import nap,vet
from dem import dem
DA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','ket-qua','dap-an-nhieu-ngay.json')))
KH={'1230a':'1230-0730','1230b':'1230-0800','1231a':'1231-0730','1231b':'1231-0800','1229a':'1229-0730','1229b':'1229-0800'}
def that(ten):
    if ten=='0101': return None
    d=DA[KH[ten]]; return [(a,b,n) for a,b,n in d['bat']+d.get('coc',[])]
def may(V,P,**kw):
    R=[]
    for v in V:
        d,n=dem(P[[x for _,x in v]],**kw); R.append((v[0][0]/5+1,v[-1][0]/5+1,n))
    return R
def ghep(T,M):
    """ghep tung bat that voi vet may chong gio nhieu nhat; tra (dung, thieu, thua)"""
    U=sorted(((min(a[1],b[1])-max(a[0],b[0])-.5*abs(a[2]-b[2]),i,j) for i,a in enumerate(T) for j,b in enumerate(M) if b[2]>0 and min(a[1],b[1])-max(a[0],b[0])>-1),reverse=True); x=set();y=set();dung=thieu=thua=0
    for _,i,j in U:
        if i in x or j in y: continue
        x.add(i);y.add(j);d=M[j][2]-T[i][2]; dung+=d==0; thua+=max(d,0); thieu+=max(-d,0)
    thieu+=sum(a[2] for i,a in enumerate(T) if i not in x); thua+=sum(b[2] for j,b in enumerate(M) if j not in y and b[2]>0)
    return dung,thieu,thua
if __name__=='__main__':
    for ten in sys.argv[2].split(','):
        V=vet(ten); T=that(ten); P=np.load(sys.argv[1].replace('@',ten)); M=may(V,P); d,i,u=ghep(T,M)
        print(ten,'that',sum(t[2] for t in T),'may',sum(m[2] for m in M),f'| dung {d}/{len(T)} bat, thieu {i}, thua {u}')
        if len(sys.argv)>3:
            for v,m in zip(V,M):
                if m[2]: print('   vet',V.index(v),f'{m[0]:.1f}-{m[1]:.1f}',m[2])
            print('   that',T)
