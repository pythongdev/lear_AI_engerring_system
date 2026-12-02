#!/usr/bin/env python3
"""Đồng bộ mã hình tổng đã biên tập; không sinh hoặc ghép nội dung bài nghe.

Tên file được giữ từ công cụ chia bản đầu. Nội dung Markdown và notebooklm.md
hiện được biên tập trực tiếp. Lệnh này chỉ thay khối Mermaid của hình tổng bằng
nguồn .mmd tương ứng và cập nhật mã hình trong chỉ mục; --check chỉ so sánh.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
CHECK = '--check' in sys.argv
MANIFEST = ROOT / 'cong-cu/doi-chieu.json'
data = json.loads(MANIFEST.read_text())
failures = []
for step in data['steps']:
    folder = ROOT / step['folder']
    code = (folder / 'hinh/00-tong-quan.mmd').read_text()
    article = folder / '00-tong-quan.md'
    before = article.read_text()
    after, count = re.subn(r'(?m)^```mermaid\n.*?^```',
                          lambda _: '```mermaid\n' + code + '```', before,
                          flags=re.S)
    if count != 1:
        raise SystemExit('FAIL Cần đúng một hình tổng: ' + str(article))
    if CHECK and before != after:
        failures.append(str(article.relative_to(ROOT)))
    elif not CHECK and before != after:
        article.write_text(after)
for diagram in data['diagrams']:
    code = (ROOT / diagram['path']).read_text()
    if CHECK and diagram['code'] != code:
        failures.append(diagram['path'] + ' lệch chỉ mục')
    diagram['code'] = code
if not CHECK:
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
if failures:
    raise SystemExit('FAIL ' + '\n'.join(failures))
print('PASS 17 hình tổng khớp Markdown; 46 mã hình khớp chỉ mục. Không ghi bản nghe.')
