import json,cv2,numpy as np
R=json.load(open('nhap.json'))
AU={'0101':(1005,516,1256,745),'0102':(586,603,826,828),'1230a':(631,589,868,812),'1230b':(631,589,868,812)}
RAU={'0101':(785,615,980,805),'0102':(880,655,1085,832),'1230a':(868,600,1055,790),'1230b':(868,600,1055,790)}
def trong(x,y,b,m=0): return b[0]-m<x<b[2]+m and b[1]-m<y<b[3]+m
def iou(a,b):
    w=min(a[2],b[2])-max(a[0],b[0]); h=min(a[3],b[3])-max(a[1],b[1]); g=max(w,0)*max(h,0)
    return g/((a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-g), g/min((a[2]-a[0])*(a[3]-a[1]),(b[2]-b[0])*(b[3]-b[1]))
L={};tr=None
for k,o in R.items():
    v=k.split('/')[0]; B=[]
    for c,s,a,b,x,y in sorted(o,key=lambda t:-(t[4]-t[2])*(t[5]-t[3])):
        w,h=x-a,y-b; cx,cy=(a+x)/2,(b+y)/2
        if s<.12 or not(80<=w<=215 and 80<=h<=215 and .6<w/h<1.65): continue
        if trong(cx,cy,AU[v]) or trong(cx,cy,RAU[v]) or cx>1230 or cy>790: continue
        if any(iou((a,b,x,y),z)[1]>.5 for z in B): continue
        B.append([a,b,x,y])
    B.sort()
    if tr and tr[0]==v and len(tr[1])==len(B) and all(iou(p,q)[0]>.85 for p,q in zip(tr[1],B)) : continue
    tr=(v,B); L[k]=B
json.dump(L,open('loc.json','w')); print(len(R),'->',len(L),{v:sum(k.startswith(v+'/') for k in L) for v in AU})
T=[]
for i,(k,B) in enumerate(L.items()):
    im=cv2.imread(f'f/{k}.jpg')
    for j,(a,b,x,y) in enumerate(B): cv2.rectangle(im,(a,b),(x,y),(0,255,255),5); cv2.putText(im,str(j),(a+8,b+45),0,1.5,(255,0,255),5)
    t=cv2.resize(im[0:830],(400,248),interpolation=cv2.INTER_AREA); cv2.putText(t,f'{i} {k}',(4,18),0,.6,(0,255,0),2); T.append(t)
for s in range(0,len(T),36):
    q=T[s:s+36]
    while len(q)%6: q.append(np.zeros_like(T[0]))
    cv2.imwrite(f'soat-{s//36}.jpg',np.vstack([np.hstack(q[r:r+6]) for r in range(0,len(q),6)]),[1,85])
