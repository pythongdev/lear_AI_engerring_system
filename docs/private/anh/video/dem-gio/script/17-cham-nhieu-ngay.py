"""Chấm hai bản model theo đáp án đếm bằng mắt của từng video.

    python3 script/17-cham-nhieu-ngay.py 1230-0730 1231-0730 ...   # sau khi chạy script/16, đứng ở dem-gio

Luật giữ nguyên từ các lần chấm trước, khoá trước khi chạy model:
- lấy ô có độ tin >= 0,25; hai ô trùng nhau (IoU >= 0,4) chỉ giữ ô tin hơn; bỏ dải mép phải bàn x >= 1285;
- cộng theo đợt: im hơn 5 giây thì sang đợt mới, mỗi đợt lấy số miếng lớn nhất thấy ở ít nhất 5 khung.
Giây trong đáp án là giây của hình có thật trong file, tính từ 1 (camera ngưng ghi khi không có chuyển động).
"""
import json
import sys

DAP_AN = json.load(open('ket-qua/dap-an-nhieu-ngay.json'))


def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    g = max(w, 0) * max(h, 0)
    return g / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - g)


def loc(o):
    giu = []
    for c, *q in sorted(o, reverse=True):
        if c >= .25 and (q[0] + q[2]) / 2 < 1285 and all(iou(q, z) < .4 for z in giu):
            giu.append(q)
    return giu


def cong(n):
    dot, cuoi = [], -99
    for i, v in enumerate(n):
        if v:
            if i - cuoi > 25:
                dot.append([i, i])
            dot[-1][1] = cuoi = i
    ra = [(a / 5 + 1, b / 5 + 1, max([x for x in range(1, 6) if sum(y >= x for y in n[a:b + 1]) >= 5] or [0]))
          for a, b in dot]
    return [z for z in ra if z[2]]


def doan(n, a, b):
    return n[round((a - 1) * 5):round((b - 1) * 5) + 1]


tong = {'that': 0, '1': 0, '2': 0}
gop = {'1': {}, '2': {}}
for ten in sys.argv[1:]:
    d, o = DAP_AN[ten], json.load(open(f'tam/o-{ten}.json'))
    that = d['mieng_trong_bat'] + d['mieng_trong_coc']
    tong['that'] += that
    print(f"== {ten}: thật {that} miếng = {d['mieng_trong_bat']} trong {d['bat_co_gio']} bát"
          f" + {d['mieng_trong_coc']} trong {d['coc_co_gio'] if 'coc_co_gio' in d else 0} cốc"
          f"; gắp mang đi riêng {d['mieng_gap_rieng']}")
    for m in '12':
        n = [len(loc(k)) for k in o[m]]
        dot = cong(n)
        t = sum(z[2] for z in dot)
        tong[m] += t
        thay = sum(sum(x > 0 for x in doan(n, a, b)) >= 5 for a, b, _ in d['bat'])
        co_gio = d['bat'] + d['coc']
        du = [z for z in dot if not any(z[0] <= b + 1 and z[1] >= a - 1 for a, b, _ in co_gio)]
        print(f"  bản {m}: cộng ra {t}; thấy {thay}/{len(d['bat'])} bát có giò;"
              f" {len(du)} đợt báo giò khi không có bát hay cốc nào có giò ({sum(z[2] for z in du)} miếng)")
        loai = {}
        for a, b, k, l in d['cua_so']:
            v = doan(n, a, b)
            z = loai.setdefault(l, [0, 0])
            z[0] += sum(x == k for x in v)
            z[1] += len(v)
            g = gop[m].setdefault(l, [0, 0])
            g[0] += sum(x == k for x in v)
            g[1] += len(v)
        print('     khung đếm đúng:', '; '.join(f'{l} {a}/{b} ({100 * a / b:.1f}%)' for l, (a, b) in loai.items()))
        print('     các đợt:', ' '.join(f'{a:.0f}-{b:.0f}s:{x}' for a, b, x in dot))
if len(sys.argv) > 2:
    print(f"== Cộng cả {len(sys.argv) - 1} video: thật {tong['that']}, bản 1 ra {tong['1']}, bản 2 ra {tong['2']}")
    for m in '12':
        print(f'   bản {m}, khung đếm đúng:', '; '.join(f'{l} {a}/{b} ({100 * a / b:.1f}%)' for l, (a, b) in gop[m].items()))
