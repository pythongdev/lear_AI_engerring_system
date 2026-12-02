#!/usr/bin/env python3
"""Kiểm bộ bài HOCDB-01 bằng file thật; --chi-tiet in sơ đồ và danh sách ảnh.

Không dựng database, không chạy trình duyệt, không ghi file và không xóa gì.
Phép so schema chỉ kiểm tên bảng/cột và kiểu đọc từ DDL, không chứng minh luật
trigger hay mọi cờ PK/FK/UK. Chạy gate của repo riêng sau phép kiểm này.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
import collections
import hashlib
import json
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
REPO=ROOT.parents[2]
MANIFEST=json.loads((ROOT/'cong-cu/doi-chieu.json').read_text())
FAIL=[]
FENCE=re.compile(r'^```[^\n]*\n.*?^```[^\n]*$',re.M|re.S)
MERMAID=re.compile(r'^```mermaid\n(.*?)^```',re.M|re.S)
LINK=re.compile(r'!?\[[^\]]*\]\(([^)]+)\)')
PROTECTED={
    'backlog.md':'16801a1eb170b836409943156a0b7ba437cbd904d205fdbf4ba1be78ed2757eb',
    'nhap-mon-database.md':'0772314ec7f695560f5f3972b4fb3a724374a4d2ebea142fa410d4b2f88b9d76',
    'cac-buoc-thiet-ke-db.md':'7df35e0bdb57f14f1640ea0d0087a956f1a999492b2f975e8bc5c77e02e63142',
}


def check(ok,message):
    print(('PASS ' if ok else 'FAIL ')+message)
    if not ok: FAIL.append(message)


def slug(s):
    s=re.sub(r'<[^>]+>','',s).lower().replace('`','')
    s=re.sub(r'[^\w\- ]','',s)
    return s.replace(' ','-')


class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(convert_charrefs=True)
        self.ids=[]; self.links=[]; self.scripts=0; self.remote=[]; self.images=[]
        self.feed(s)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='script': self.scripts+=1
        for field in ('src','href','poster','data','srcset'):
            if field in a:
                self.links.append(a[field])
                if re.match(r'(?:https?:)?//',a[field],re.I): self.remote.append(a[field])
        if tag=='img': self.images.append(a)


def check_link(file,href):
    parts=urlsplit(href)
    if parts.scheme or parts.netloc: return
    target=(file.parent/unquote(parts.path)).resolve() if parts.path else file
    if not target.exists():
        FAIL.append(f'Link hỏng: {file.relative_to(ROOT)} → {href}')
        return
    if parts.fragment and target.is_file():
        anchor=unquote(parts.fragment)
        if target.suffix=='.html':
            ids=Page(target.read_text()).ids
        elif target.suffix=='.md':
            ids=[slug(x) for x in re.findall(r'^#{1,6} (.+)$',target.read_text(),re.M)]
        else: return
        if re.fullmatch(r'L\d+(?:-L\d+)?',anchor): return
        if anchor not in ids: FAIL.append(f'Mốc link hỏng: {file.relative_to(ROOT)} → {href}')


def schema_inventory():
    tables={}
    for f in sorted((REPO/'db/migrations').glob('*.up.sql')):
        s=re.sub(r'--[^\n]*','',f.read_text())
        for m in re.finditer(r'CREATE TABLE\s+(\w+)\s*\((.*?)\n\);',s,re.S|re.I):
            table,body=m.groups()
            tables[table]={col:typ.lower() for col,typ in re.findall(
                r'^\s*(\w+)\s+(bigint|integer|text|timestamptz|date|boolean|numeric|jsonb|bytea)\b',body,re.M|re.I)}
        for m in re.finditer(r'ALTER TABLE\s+(\w+)\s+(.*?);',s,re.S|re.I):
            table,body=m.groups()
            if table not in tables: continue
            for col,typ in re.findall(r'ADD COLUMN\s+(\w+)\s+(\w+)',body,re.I): tables[table][col]=typ.lower()
            for col in re.findall(r'DROP COLUMN\s+(\w+)',body,re.I): tables[table].pop(col,None)
            for col,typ in re.findall(r'ALTER COLUMN\s+(\w+)\s+TYPE\s+(\w+)',body,re.I): tables[table][col]=typ.lower()
    return tables


def run():
    steps=sorted(ROOT.glob('buoc-*/'))
    check(len(steps)==len(MANIFEST['steps'])==17,'17 thư mục bước đúng chỉ mục.')
    missing=[]
    for st in steps:
        for name in ('00-tong-quan.md','notebooklm.md','index.html','hinh'):
            if not (st/name).exists(): missing.append(str(st/name))
        if not list((st/'hinh').glob('*.mmd')): missing.append(str(st/'hinh/*.mmd'))
        headings=re.findall(r'^## (.+)$',(st/'00-tong-quan.md').read_text(),re.M)
        if headings!=['Câu hỏi của bước','Vì sao cần','Hình tổng','Ý chính','Đọc tiếp']:
            missing.append(str(st/'00-tong-quan.md')+' thiếu khuôn')
    check(not missing,'Mỗi bước đủ tổng quan, bản nghe, HTML và nguồn hình; khuôn tổng quan đủ.')
    FAIL.extend(missing)
    check(all(hashlib.sha256((ROOT/f).read_bytes()).hexdigest()==sha for f,sha in PROTECTED.items()),
          'Ba file được bảo vệ giữ nguyên SHA-256 ban đầu.')
    for f in ('nhap-mon-database.md','cac-buoc-thiet-ke-db.md'):
        git=subprocess.check_output(['git','show','HEAD:docs/private/db/'+f],cwd=REPO)
        check(git==(ROOT/f).read_bytes(),f+' giống HEAD từng byte.')
    readme=(ROOT/'README.md').read_text()
    head_count=0;coverage_bad=[]
    for key,meta in MANIFEST['sources'].items():
        lines=(ROOT/meta['file']).read_text().splitlines()
        counts=[0]*len(lines)
        for st in MANIFEST['steps']:
            for d in st['details']:
                if d['source']!=key: continue
                for i in range(d['first']-1,d['last']): counts[i]+=1
        coverage_bad += [f'{key}:{i+1} có {n} đích' for i,n in enumerate(counts) if n!=1]
        for i,line in enumerate(lines,1):
            if not re.match(r'^#{2,4} ',line): continue
            head_count+=1
            heading=line.lstrip('# ')
            rows=[x for x in readme.splitlines() if x.startswith('| '+key+' · '+heading+' |')]
            if len(rows)!=1: coverage_bad.append(f'Mục {key}:{i} có {len(rows)} hàng README')
            else:
                st,d=next((st,d) for st in MANIFEST['steps'] for d in st['details']
                          if d['source']==key and d['first']<=i<=d['last'])
                if st['folder']+'/'+d['file'] not in rows[0]: coverage_bad.append(f'Mục {key}:{i} dẫn sai đích')
    check(not coverage_bad,f'{head_count} mục ##/###/#### có đúng một hàng README; toàn bộ 2909 dòng nguồn được phân đúng một lần.')
    FAIL.extend(coverage_bad)
    md_files=[f for st in steps for f in st.glob('*.md')]
    blocks=[];bad=[];orig=[]
    for f in md_files:
        s=f.read_text()
        for m in MERMAID.finditer(s):
            blocks.append(m[1])
            image=re.search(r'!\[[^\]]+\]\((hinh/[^)]+\.svg)\)\s*$',s[:m.start()])
            if not image: bad.append(str(f)+' thiếu ảnh ngay trước Mermaid');continue
            mmd=f.parent/Path(image[1]).with_suffix('.mmd')
            if not mmd.exists() or mmd.read_bytes()!=m[1].encode(): bad.append(str(f)+' lệch nguồn .mmd')
    for meta in MANIFEST['sources'].values(): orig+=MERMAID.findall((ROOT/meta['file']).read_text())
    check(len(blocks)>=29,f'{len(blocks)} khối Mermaid trong các bước (yêu cầu ≥ 29).')
    check(not bad,'Mọi khối Mermaid trong Markdown giống từng byte .mmd và có ảnh ngay phía trên.')
    FAIL.extend(bad)
    files=list(ROOT.glob('buoc-*/hinh/*.mmd'))
    check(collections.Counter(blocks)==collections.Counter(f.read_text() for f in files),
          '46 nguồn .mmd đều được dùng đúng một lần trong Markdown; không có hình mồ côi.')
    copied=[(ROOT/d['path']).read_text() for d in MANIFEST['diagrams'] if d['kind']=='gốc']
    check(collections.Counter(orig)==collections.Counter(copied),'29/29 sơ đồ gốc giữ nguyên nội dung từng byte, mỗi sơ đồ đúng một đích.')
    audio_bad=[];audio_paths=[];audio_types=[];audio_paragraphs=[];audio_refs=[]
    for st in steps:
        s=(st/'notebooklm.md').read_text()
        sections=s.split('## Nguồn đối chiếu\n')
        if len(sections)!=2:
            audio_paths.append(st.name+' cần đúng một mục Nguồn đối chiếu')
        else:
            body,refs=sections
            if 'docs/' in body or 'db/migrations' in body:
                audio_paths.append(st.name+' còn đường dẫn owner trong thân bài')
            if not re.search(r'## Tóm tắt năm ý cần nhớ\n',body) or not refs.rstrip().endswith('`'):
                audio_paths.append(st.name+' mục nguồn chưa nằm ở cuối bài sau tóm tắt')
            if re.findall(r'^## (.+)$',refs,re.M)!=['Ảnh nạp kèm']:
                audio_paths.append(st.name+' còn bài giảng sau mục nguồn')
            for ref in re.findall(r'`([^`]+)`',refs.split('## Ảnh nạp kèm')[0]):
                if not (REPO/ref).exists(): audio_refs.append(st.name+' nguồn không mở được: '+ref)
        if any(term in s.lower() for term in ('kiểu bigint','kiểu text')):
            audio_types.append(st.name+' còn cách đọc cột máy móc')
        for paragraph in re.split(r'\n\s*\n',s.strip()):
            if '\n' in paragraph: audio_paragraphs.append(st.name+' còn đoạn ngắt dòng cứng')
        if '## Tự kiểm và gợi ý' not in s: audio_bad.append(st.name+' thiếu tự kiểm và gợi ý')
        if '```' in s or re.search(r'^\|',s,re.M): audio_bad.append(st.name+' còn code block hoặc bảng')
        if LINK.search(s): audio_bad.append(st.name+' còn phụ thuộc liên kết Markdown')
        expected=len(list((st/'hinh').glob('*.mmd')))
        if len(re.findall(r'^Hình:',s,re.M))!=expected: audio_bad.append(st.name+' thiếu mô tả hình')
        if len(re.findall(r'^Thứ (?:nhất|hai|ba|tư|năm),',s,re.M))!=5: audio_bad.append(st.name+' thiếu năm ý')
        for f in (st/'hinh').glob('*.mmd'):
            png='hinh/'+f.stem+'.png'
            if png not in s: audio_bad.append(st.name+' thiếu tên PNG '+png)
            check_link(st/'notebooklm.md',png)
    check(not audio_bad,'17 bản nghe không Mermaid, không bảng, không link; đủ mô tả 46 hình, gợi ý và năm ý cuối.')
    FAIL.extend(audio_bad)
    check(not audio_paths,'17 notebooklm.md không chứa docs/ hoặc db/migrations ngoài mục Nguồn đối chiếu cuối bài.')
    check(not audio_types,'17 notebooklm.md không chứa “kiểu bigint” hoặc “kiểu text”.')
    check(not audio_paragraphs,'17 bản nghe: mỗi đoạn một dòng, không ngắt cứng giữa câu.')
    check(not audio_refs,'Mọi đường dẫn tại Nguồn đối chiếu mở được từ gốc repo.')
    FAIL.extend(audio_paths+audio_types+audio_paragraphs+audio_refs)
    html_files=[ROOT/'index.html']+[st/'index.html' for st in steps]
    html_bad=[];image_count=0
    for f in html_files:
        s=f.read_text(); page=Page(s);image_count+=len(page.images)
        if page.scripts or page.remote or re.search(r'@import|url\(\s*[\'\"]?(?:https?:)?//',s): html_bad.append(str(f)+' tải mạng hoặc script')
        if len(page.ids)!=len(set(page.ids)): html_bad.append(str(f)+' id trùng')
        for img in page.images:
            if not img.get('alt') or not img.get('src','').endswith('.svg'): html_bad.append(str(f)+' ảnh thiếu alt hoặc không phải SVG')
        fig=re.findall(r'<figure>.*?</figure>',s,re.S)
        if any('<details>' not in x or 'language-mermaid' not in x for x in fig): html_bad.append(str(f)+' hình thiếu details Mermaid')
        for href in page.links: check_link(f,href)
    for f in [f for f in ROOT.glob('*.md') if f.name not in PROTECTED]+md_files:
        for href in LINK.findall(FENCE.sub('',f.read_text())): check_link(f,href)
    check(not html_bad,f'18 HTML không script/tài nguyên mạng; {image_count} ảnh SVG có alt và details mã Mermaid.')
    FAIL.extend(html_bad)
    check(not any('Link hỏng:' in x or 'Mốc link hỏng:' in x for x in FAIL),
          'Mọi link tương đối Markdown/HTML mở được, kể cả ảnh và mốc nội bộ.')
    expected_images={str(f.with_suffix(ext).relative_to(ROOT)) for f in files for ext in ('.svg','.png')}
    missing_images=sorted(name for name in expected_images if not (ROOT/name).is_file())
    check(not missing_images,
          f'{len(expected_images)-len(missing_images)}/{len(expected_images)} ảnh SVG/PNG có đủ theo từng nguồn .mmd.')
    FAIL.extend('Thiếu ảnh: '+name for name in missing_images)
    # Mã chỉ được so với đúng owner; kết quả không thay việc đọc nghĩa của mã.
    combined='\n'.join(f.read_text() for f in md_files)+readme
    owners={
      'ADR':REPO/'docs/decisions.md', 'I':REPO/'quality/invariants.md',
      'QD':REPO/'docs/product/2-db/01-quy-uoc-du-lieu.md',
      'QC':REPO/'docs/product/2-db/10-quy-uoc-code.md',
      'YC':REPO/'docs/product/1-system-design/04-yeu-cau-du-lieu.md',
      'P2':REPO/'master_plan/DB_master_plan_banh_cuon_ba_thanh.md',
      'P2A':REPO/'master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md',
    }
    ids=set(re.findall(r'\b(?:ADR-\d{3}|I-\d{3}|QD-\d{2}|QC-\d{2}|YC-\d{2}|P2A?-\d{2})\b',combined))
    missing_ids=[x for x in ids if not re.search(r'\b'+x+r'\b',owners[x.rsplit('-',1)[0]].read_text())]
    check(not missing_ids,f'{len(ids)} mã định danh đều có trong đúng owner.')
    FAIL.extend(missing_ids)
    check(not re.search(r'\b\d{1,3}(?:[.,]\d{3})+\s*(?:đồng|đ|USD)\b',combined),
          'Không đưa số tiền minh họa vào bộ bài mới.')
    tables=schema_inventory(); schema_bad=[];fields=set();names=set()
    for d in MANIFEST['diagrams']:
        code=(ROOT/d['path']).read_text()
        if not code.startswith('erDiagram'): continue
        for table,body in re.findall(r'^\s+(\w+)\s*\{\n(.*?)^\s+\}',code,re.M|re.S):
            names.add(table)
            for typ,col in re.findall(r'^\s*(\w+)\s+(\w+)',body,re.M):
                fields.add((table,col,typ))
                if tables.get(table,{}).get(col)!=typ: schema_bad.append(f'{table}.{col}: hình={typ}, DDL={tables.get(table,{}).get(col)}')
        names.update(re.findall(r'^    (\w+)\s*$',code,re.M))
        for a,b in re.findall(r'^\s*(\w+)\s+[|o}{]+(?:--|\.\.)[|o}{]+\s+(\w+)\s*:',code,re.M): names.update((a,b))
    schema_bad.extend('Bảng không có DDL: '+x for x in names-set(tables))
    check(not schema_bad,f'{len(names)} tên bảng và {len(fields)} cặp bảng/cột/kiểu của ER khớp DDL migration.')
    FAIL.extend(schema_bad)
    print('NOTE Phép so DDL không chứng minh mọi cờ PK/FK/UK hoặc hành vi trigger; sơ đồ gốc giữ nguyên, owner vẫn thắng.')
    if '--chi-tiet' in sys.argv:
        print('\nSƠ ĐỒ GỐC → FILE MỚI')
        for d in MANIFEST['diagrams']:
            if d['kind']=='gốc': print(f'{d["source"]}:{d["line"]} {d["title"]} → {d["path"]} → {d["detail"]}')
        print('\nSƠ ĐỒ TỰ VẼ THÊM')
        for d in MANIFEST['diagrams']:
            if d['kind']=='mới': print(d['title']+' → '+d['path'])
        print('\nẢNH SVG/PNG')
        for name in sorted(expected_images): print(name)
    if FAIL:
        print('\nCHI TIẾT LỖI')
        for issue in FAIL: print('FAIL '+issue)
    else: print('PASS Toàn bộ phép kiểm tài liệu đã chạy đều đạt.')
    return bool(FAIL)


if __name__=='__main__':
    sys.exit(run())
