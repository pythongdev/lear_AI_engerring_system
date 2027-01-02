"""Cong so mieng theo tung bat: chuoi trang thai 0,1,2; len thi cong, xuong thi khong; doi trang thai phai co bang chung keo dai."""
import numpy as np
def dem(P,len_=3.,xuong=6.,he=.25,san=.05,dau=True):
    L=np.log(np.clip(P,san,1))*he; T=np.array([[-(len_*(j-i) if j>i else xuong if j<i else 0) for j in range(3)] for i in range(3)],float)
    S=L[0]+(np.array([0,-len_,-2*len_]) if dau else 0); B=[]
    for l in L[1:]:
        M=S[:,None]+T; B.append(M.argmax(0)); S=M.max(0)+l
    d=[int(S.argmax())]
    for b in B[::-1]: d.append(int(b[d[-1]]))
    d=d[::-1]; return d, d[0]+sum(max(b-a,0) for a,b in zip(d,d[1:]))
