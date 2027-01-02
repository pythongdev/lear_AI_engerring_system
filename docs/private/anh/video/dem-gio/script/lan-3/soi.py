"""soi.py <ten> <mp4>: di het mot video (5 hinh/giay), do bat, cat moi bat thanh anh 160x160 -> s/<ten>.npz (o, khung, anh)
   soi.py <ten> : dung khung da cat san trong f/<ten>"""
import sys,os,glob,time,subprocess,cv2,numpy as np
from ultralytics import YOLO
W,H,LO=1340,940,32; B=160; ten=sys.argv[1]; m=YOLO(next(p for p in ('runs/detect/runs/bat/weights/last.pt',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','gio-lan-3-bat-yolo26n.pt')) if os.path.exists(p))); os.makedirs('s',exist_ok=True)
def nguon():
    if len(sys.argv)==2:
        F=sorted(glob.glob(f'f/{ten}/*.jpg'))
        for i in range(0,len(F),LO): yield [int(os.path.basename(x)[:5]) for x in F[i:i+LO]],[cv2.imread(x) for x in F[i:i+LO]]
        return
    p=subprocess.Popen(['ffmpeg','-v','error','-hwaccel','videotoolbox','-i',sys.argv[2],'-vf',f'fps=5,crop=1341:940:225:562,scale={W}:{H}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,bufsize=10**8); n=W*H*3;k=0
    while True:
        b=p.stdout.read(n*LO); q=len(b)//n
        if not q: return
        yield list(range(k,k+q)),[np.frombuffer(b[i*n:(i+1)*n],np.uint8).reshape(H,W,3) for i in range(q)]; k+=q
def cat(im,b):
    cx,cy,r=(b[0]+b[2])/2,(b[1]+b[3])/2,max(b[2]-b[0],b[3]-b[1])*.6
    return cv2.warpAffine(im,np.array([[B/(2*r),0,B/2-cx*B/(2*r)],[0,B/(2*r),B/2-cy*B/(2*r)]]),(B,B),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
K,O,C=[],[],[]; t=time.time(); n=0
for kk,im in nguon():
    n+=len(im)
    for k,i,r in zip(kk,im,m.predict(im,imgsz=640,conf=.25,iou=.5,device='mps',verbose=False)):
        for b in r.boxes.data.tolist(): K.append(k);O.append(b);C.append(cv2.imencode('.jpg',cat(i,b),[1,93])[1].tobytes() if b[5]==0 and b[4]>=.4 else b'')
np.savez(f's/{ten}.npz',k=np.array(K),o=np.array(O),d=np.cumsum([0]+[len(x) for x in C]),c=np.frombuffer(b''.join(C),np.uint8)); print(ten,n,'khung',len(K),'o',round(time.time()-t),'giay',flush=True)
