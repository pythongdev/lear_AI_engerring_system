"""Đếm giò trong một video đã tải từ camera, bằng bản lần 3.

    python3 script/lan-3/dem-video.py ../video/29-12-2026_0730.mp4     # đứng ở thư mục dem-gio

Chạy hoàn toàn trên máy này, không gửi hình đi đâu. In từng bát có giò theo phút:giây trong video, rồi tổng số miếng.
Cần ffmpeg, máy Mac chip M và các gói ultralytics, torch, torchvision, opencv-python, scipy.
Góc camera phải giống các buổi sáng cuối tháng 12-2026, vì vùng bàn được cắt theo toạ độ cố định."""
import os
import subprocess
import sys
import tempfile

import numpy as np
import torch

DAY = os.path.dirname(os.path.abspath(__file__))
MODEL = {'resnet18': 'gio-lan-3-resnet18.pt', 'mobilenet': 'gio-lan-3-mobilenet.pt'}


def phut(giay):
    return f'{int(giay) // 60:02d}:{int(giay) % 60:02d}'


def xac_suat(c, n):
    """Xác suất 0, 1, 2 miếng của từng bát: trung bình hai model."""
    import nhin
    co = np.where(np.diff(c.d) > 0)[0]
    P = np.tile(np.float32([1, 0, 0]), (n, 1))
    P[co] = 0
    for ten, f in MODEL.items():
        m = nhin.dung(ten, goc=False)
        m.load_state_dict(torch.load(os.path.join(DAY, '..', '..', f), map_location='cpu', weights_only=True))
        m.float().eval()
        for i in range(0, len(co), 960):
            P[co[i:i + 960]] += nhin.doan(m, c[co[i:i + 960]]) / len(MODEL)
    return P


def main():
    if len(sys.argv) != 2 or not os.path.isfile(sys.argv[1]):
        sys.exit(__doc__)
    mp4 = os.path.abspath(sys.argv[1])
    os.chdir(tempfile.mkdtemp(prefix='dem-gio-'))
    subprocess.run([sys.executable, os.path.join(DAY, 'soi.py'), 'v', mp4], check=True)
    from chuoi import nap
    from manh import bat, manh
    k, o, c = nap('v')
    P = xac_suat(c, len(o))
    np.save('xac-suat.npy', P)
    tong = 0
    for a, b, n, _ in bat(manh(k, o), P, o):
        if n:
            print(f'  {phut(a / 5)} đến {phut(b / 5)}: {n} miếng')
            tong += n
    print('Tổng:', tong, 'miếng. Số đo trung gian nằm ở', os.getcwd())


if __name__ == '__main__':
    main()
