# Gửi khung hình lên Ultralytics rồi chấm. Thêm --cham-lai để chỉ chấm từ kết quả đã lưu, không gửi gì.
import os,glob,json,sys,requests,cv2
from concurrent.futures import ThreadPoolExecutor
if '--cham-lai' in sys.argv: R=json.load(open('ket-qua/vlm.json'))
else:
    os.makedirs('tam/send',exist_ok=True)
    key=open(os.path.expanduser('~/.config/ultralytics/api_key')).read().strip()
    C=['bowl','slice of pork roll in a bowl']
    fr=sorted(glob.glob('tam/frames/*.jpg'))
    for i in range(12,80,2):
        if i in(26,28,62,64): continue
        im=cv2.imread(f'tam/wide/b{i:03d}.jpg'); im[:110]=128; cv2.imwrite(f'tam/send/b{i:03d}.jpg',im)
    fr+=sorted(glob.glob('tam/send/*.jpg'))
    def go(a):
        m,f=a
        with open(f,'rb') as h: r=requests.post('https://api.ultralytics.com/v1/predict',headers={'Authorization':'Bearer '+key},data={'model':m,'classes':C},files={'file':h},timeout=100)
        return m,os.path.basename(f)[:4],r.status_code,(r.json() if r.ok else r.text[:200])
    with ThreadPoolExecutor(6) as ex: R=list(ex.map(go,[(m,f) for m in('vlm-2b','vlm-4b') for f in fr]))
    json.dump(R,open('ket-qua/vlm.json','w'))
gt=dict(t002=0,t014=0,t020=0,t024=1,t027=2,t029=2,t040=2,t046=1,t056=2,t062=2,t080=0,t094=0,t097=0,t099=1,t110=0,t118=0,t122=1,t150=0,t200=0)
for i in range(12,80,2): gt[f'b{i:03d}']=int(18<=i<=72)
for m in('vlm-2b','vlm-4b'):
    for p,ten in(('t','19 khung cắt'),('b','đoạn bát thứ ba')):
        ok=n=0;bad=[]
        for mm,k,s,j in R:
            if mm!=m or k[0]!=p: continue
            n+=1
            if s!=200: bad.append((k,s)); continue
            g=0
            for b in j['images'][0]['results']:
                x=b['box']; cx,cy=(x['x1']+x['x2'])/2,(x['y1']+x['y2'])/2
                if b['class']!=1: continue
                if p=='t' and 240<cx<495 and 495<cy<740: continue   # âu giò dự trữ
                g+=1
            if g==gt[k]: ok+=1
            else: bad.append((k,'thật',gt[k],'máy',g))
        print(m,ten,ok,'/',n,bad)
