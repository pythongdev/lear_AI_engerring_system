# Chấm model train thử trên video ngày 01-01-2027 (khác ngày với video để train). Chạy từ thư mục dem-gio.
# Đếm bằng mắt: 4 bát có giò, mỗi bát 1 miếng (giây 36-138); hai bát cuối (từ giây 236) không có giò.
import glob,os,subprocess
V=glob.glob('../video/*.MOV')[0]; os.makedirs('tam/ngay-khac',exist_ok=True)
if not glob.glob('tam/ngay-khac/*.jpg'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-vf','fps=5,drawbox=x=538:y=470:w=128:h=116:color=gray:t=fill,crop=596:418:100:250,scale=1340:940:flags=lanczos','-q:v','3','tam/ngay-khac/%04d.jpg'],check=True)
s=open('script/7-dem-theo-vet.py').read(); exec(s[:s.index('gt={')])
fs=sorted(glob.glob('tam/ngay-khac/*.jpg')); F=[]
for k in range(0,len(fs),16):
    for r in m.predict(fs[k:k+16],imgsz=800,conf=.05,device='mps',verbose=False): F.append(det(r))
C=.25; n=[sum(s>=C for s,_ in d) for d in F]
for a,b,ten in((52,98,'4 bát, rau phủ trên giò, chưa chan'),(124,134,'4 bát, phần lớn đã chan canh'),(142,178,'bàn không có bát giò'),(238,257,'2 bát không có giò')):
    v=n[a*5:b*5]; print(f'{ten}, giây {a}-{b}: {len(v)} khung, số miếng máy thấy:',{x:v.count(x) for x in sorted(set(v))})
ep=[];last=-99
for i,v in enumerate(n):
    if v:
        if i-last>25: ep.append([i,i])
        ep[-1][1]=i; last=i
o=[(f'{a/5:.0f}-{b/5:.0f}s',max([x for x in range(1,6) if sum(y>=x for y in n[a:b+1])>=5] or [0])) for a,b in ep]
print('cộng theo đợt (luật giữ nguyên từ script 8):',o,'TỔNG',sum(x for _,x in o),'| thật 4')
