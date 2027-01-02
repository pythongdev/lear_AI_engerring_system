"""Chạy hai bản model trên một video dài, 5 khung mỗi giây, lưu mọi ô có độ tin >= 0,05.

    python3 script/16-chay-hai-ban.py <tên> <video.mp4>     # đứng ở thư mục dem-gio

<tên> là một mục trong ket-qua/dap-an-nhieu-ngay.json; mục đó cho biết âu giò dự trữ nằm đâu để che.
Kết quả: tam/o-<tên>.json. Chấm điểm bằng script/17. Cần ffmpeg, ultralytics, và máy Mac có chip M (device mps).
"""
import json
import os
import subprocess
import sys
import time

import numpy as np
from ultralytics import YOLO

ten, video = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = json.load(open('ket-qua/dap-an-nhieu-ngay.json'))[ten]['che_au']
MODEL = {'1': YOLO('gio-thu-yolo26n.pt'), '2': YOLO('gio-thu-2-yolo26n.pt')}
W, H, LO = 1340, 940, 16

loc = (f'fps=5,crop=1341:940:225:562,scale={W}:{H},'
       f'drawbox=x={x0}:y={y0}:w={x1 - x0}:h={y1 - y0}:color=gray:t=fill')
doc = subprocess.Popen(['ffmpeg', '-v', 'error', '-hwaccel', 'videotoolbox', '-i', video, '-vf', loc,
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE, bufsize=10**8)
ra, n, t, dem = {'1': [], '2': []}, W * H * 3, time.time(), 0
while True:
    b = doc.stdout.read(n * LO)
    q = len(b) // n
    if not q:
        break
    khung = [np.frombuffer(b[i * n:(i + 1) * n], np.uint8).reshape(H, W, 3) for i in range(q)]
    for m, model in MODEL.items():
        for r in model.predict(khung, imgsz=800, conf=.05, device='mps', verbose=False):
            ra[m].append([[round(float(c), 3)] + [round(v) for v in o]
                          for c, o in zip(r.boxes.conf.tolist(), r.boxes.xyxy.tolist())])
    dem += q
os.makedirs('tam', exist_ok=True)
json.dump(ra, open(f'tam/o-{ten}.json', 'w'))
print(ten, dem, 'khung', round(time.time() - t), 'giây')
