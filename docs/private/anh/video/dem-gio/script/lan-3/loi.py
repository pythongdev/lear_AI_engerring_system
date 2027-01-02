"""loi.py <model-seed-bo> <ten> [ydir]: anh nao sai, theo vet"""
import sys,numpy as np
from chuoi import nap
k,o,c=nap(sys.argv[2]); Y,nh=np.load(f'{sys.argv[3] if len(sys.argv)>3 else "y6"}/{sys.argv[2]}.npy'); P=np.load(f'p/{sys.argv[1]}-{sys.argv[2]}.npy')
for n in np.unique(nh[Y>=0]):
    for l in (0,1,2):
        I=np.where((nh==n)&(Y==l))[0]
        if len(I): print(n,l,len(I),f'{k[I[0]]/5+1:.0f}-{k[I[-1]]/5+1:.0f}',np.bincount(P[I].argmax(1),minlength=3),P[I].mean(0).round(2))
