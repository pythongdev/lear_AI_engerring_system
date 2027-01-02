import glob,os,cv2
from ultralytics import YOLOE, settings
settings.update({'sync':False})
m=YOLOE('yoloe-26l-seg.pt')
sets={'A':['bowl','meat slice'],'B':['bowl','pork roll'],'C':['white bowl','sausage','chopped green herbs']}
fs=sorted(glob.glob('tam/frames/*.jpg'))
for k,n in sets.items():
    m.set_classes(n, m.get_text_pe(n))
    os.makedirs(f'tam/out_{k}',exist_ok=True)
    print('==',k,n)
    for f in fs:
        r=m.predict(f,imgsz=1280,conf=0.10,device='mps',verbose=False)[0]
        c={}
        for b in r.boxes:
            c.setdefault(r.names[int(b.cls)],[]).append((round(float(b.conf),2),[int(v) for v in b.xyxy[0]]))
        print(os.path.basename(f),{a:len(v) for a,v in c.items()}, c.get(n[1],[])[:5])
        cv2.imwrite(f'tam/out_{k}/'+os.path.basename(f), r.plot(masks=False,line_width=2))
