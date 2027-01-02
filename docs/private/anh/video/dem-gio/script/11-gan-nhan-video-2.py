import os,glob,json,requests,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
key=open(os.path.expanduser('~/.config/ultralytics/api_key')).read().strip()
BO={408,440,488,640,688,1181,1217}
fr=[f for f in sorted(glob.glob('gui/*.jpg')) if int(f[4:8]) not in BO]
def go(f):
    with open(f,'rb') as h: r=requests.post('https://api.ultralytics.com/v1/predict',headers={'Authorization':'Bearer '+key},data={'model':'vlm-4b','classes':['bowl','slice of pork roll in a bowl']},files={'file':h},timeout=100)
    return int(f[4:8]),r.status_code,(r.json()['images'][0]['results'] if r.ok else r.text[:150])
with ThreadPoolExecutor(6) as ex: R=list(ex.map(go,fr))
print(len(R),'khung; lỗi:',[(a,b,c) for a,b,c in R if b!=200][:5])
L={i:[[round(v) for v in b['box'].values()] for b in res if b['class']==1] for i,s,res in R if s==200}
json.dump(L,open('vlm4b.json','w'))
S=[]
for i,B in L.items():
    im=cv2.imread(f'../n/f5/{i:04d}.jpg')
    for n,q in enumerate(B): cv2.rectangle(im,(q[0],q[1]),(q[2],q[3]),(255,0,255),3); cv2.putText(im,str(n),(q[0]-4,q[1]-6),0,1.5,(255,255,0),4)
    t=cv2.resize(im[130:690,60:1060],(500,280)); cv2.putText(t,f'{i}',(5,26),0,.9,(0,255,255),2); S.append(t)
for k in range(0,len(S),28):
    q=S[k:k+28]
    while len(q)%4: q.append(np.zeros_like(S[0]))
    cv2.imwrite(f'nhan{k//28}.jpg',np.vstack([np.hstack(q[r:r+4]) for r in range(0,len(q),4)]))
print('số khung theo số ô:',{n:sum(len(b)==n for b in L.values()) for n in range(7)})
