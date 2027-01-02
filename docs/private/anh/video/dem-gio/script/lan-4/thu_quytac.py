import numpy as np,itertools,sys
from chuoi import nap; import manh as M; from cham2 import dapan
from scipy.sparse.csgraph import maximum_bipartite_matching as gh; from scipy.sparse import csr_matrix
from dem import dem
from scipy.optimize import linear_sum_assignment as gan
B='1230a+1230b'
R={'1230a':['resnet18-0-'+B,'mobilenet-0-'+B],'1230b':['resnet18-0-'+B,'mobilenet-0-'+B],'1231a':['resnet18-0-khong','mobilenet-0-1231a+1231b'],'1231b':['resnet18-0-khong','mobilenet-0-1231a+1231b'],'1226a':['resnet18-1-khong','mobilenet-1-khong'],'1226b':['resnet18-1-khong','mobilenet-1-khong'],'1229a':['resnet18-1-khong','mobilenet-1-khong'],'1229b':['resnet18-1-khong','mobilenet-1-khong']}
def that(t):
    T=[(a,b) for a,b,n in dapan(t) for _ in range(n)]
    if t=='1229b': T=[x for x in T if x!=(738,752)]+[(1243,1264)]   # chu quan chot: mieng tra lai khong tinh, bat ham trong noi co tinh
    if t=='1231a': T=T+[(270,274)]   # dua den gap mang di luon, chu quan chot co tinh
    return T
def cham(t,L):
    T=that(t); X=csr_matrix([[int(a-3<=x<=b+1) for x in L] for a,b in T]) if L else None
    d=int((gh(X,perm_type='column')>=0).sum()) if L else 0; return np.array([len(T),len(L),d])
def bang(ten,f):
    S=0; C=[]
    for t in D: r=cham(t,[x/5+1 for x in f(t)]); S=S+r; C.append(f'{t} {r[1]}/{r[0]} khop {r[2]}')
    print(f'{ten:38} that {S[0]} may {S[1]} khop {S[2]} sot {S[0]-S[2]} thua {S[1]-S[2]} |',' ; '.join(C))
if __name__=='__main__':
    bang('hien tai',lambda t: M.bat(D[t][1],D[t][2],D[t][0],luc=True))
    for kw in (dict(G=150),dict(G=150,c0=20.),dict(doi=40),dict(doi=10),dict(lam=3.),dict(lam=12.),dict(gap_w=.05),dict(G=150,gap_w=.05),dict(G=250,gap_w=.05)):
        bang(str(kw),lambda t: M.bat(D[t][1],D[t][2],D[t][0],luc=True,**kw))
