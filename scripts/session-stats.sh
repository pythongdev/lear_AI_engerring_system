#!/usr/bin/env bash
# Phiên nào tốn, phiên nào bị sửa lại, prompt mở đầu kiểu nào và model · effort nào cho kết quả tốt hơn (T-544).
#
# Chạy tay:  ./scripts/session-stats.sh              các phiên mở trong 7 ngày gần nhất
#            ./scripts/session-stats.sh --days 30    đổi số ngày
#
# In mỗi phiên một dòng, rồi hai bảng gộp: theo loại prompt mở đầu, và theo model · effort. Đọc các số ấy thế nào:
# docs/prompt-guideline.md §8.
#
# ĐỌC ĐÂU: ~/.claude/projects/, thư mục của repo này và của các worktree ../lean_wt/<TÊN>, mỗi phiên một file .jsonl.
#   SESSION_STATS_DIR=<thư mục> thì chỉ đọc các file .jsonl ở thư mục ấy (test dùng).
# TIỀN là quy đổi theo giá công bố (bảng GIA ở dưới), không phải hoá đơn. Phiên có lượt gọi model không có trong
#   bảng thì cột tiền là "?" và không vào các số tiền của bảng gộp.
# LOẠI PROMPT và "sửa lại", "tiếp tục" đoán bằng từ khoá trên chữ chủ repo gõ: đúng để so các nhóm, không đúng tuyệt
#   đối ở từng câu.
# KHÔNG LÀM: không ghi file, không gọi mạng, không in nội dung prompt (tên phiên thì in), không tính lượt và token của
#   phiên phụ, không chặn gì.

set -uo pipefail

usage() {
  echo 'Cách dùng: ./scripts/session-stats.sh [--days N]' >&2
  exit 2
}

days=7
while [ $# -gt 0 ]; do
  case "$1" in
    --days) [ $# -ge 2 ] || usage; days="$2"; shift 2 ;;
    *) usage ;;
  esac
done
[[ "$days" =~ ^[1-9][0-9]{0,3}$ ]] || usage

command -v python3 >/dev/null 2>&1 || { echo 'session-stats: cần python3' >&2; exit 1; }

# Gốc của repo chính, kể cả khi gọi từ một worktree: cha của thư mục git chung.
root=""
if [ -z "${SESSION_STATS_DIR:-}" ]; then
  common="$(git rev-parse --git-common-dir 2>/dev/null)" || { echo 'session-stats: không đứng trong repo git' >&2; exit 1; }
  root="$(dirname "$(cd "$common" && pwd -P)")"
fi

exec python3 -I - "$days" "$root" "${SESSION_STATS_DIR:-}" <<'PY'
import collections, datetime, glob, json, os, re, statistics, sys, time, unicodedata

# Đô la cho một triệu token: vào, ra, đọc cache. Ghi cache tính theo giá vào: ×1.25 loại 5 phút, ×2 loại 1 giờ.
GIA = {'claude-opus-5-6': (4, 20, 0.20), 'claude-opus-5-5': (4, 20, 0.20),
       'claude-sonnet-5-6': (2, 10, 0.10), 'claude-sonnet-5-5': (2, 10, 0.10)}

# Dòng "user" mở bằng một trong các chuỗi này là tin của máy, không phải câu chủ repo gõ.
CUA_MAY = ('<task-notification>', '<local-command', '<command-name>', '<command-message>', '<cross-session',
           '<bash-', 'Stop hook feedback', 'Caveat:', 'This session is being continued')
# "git commit", kể cả "git -C <thư mục> commit"; không tính "--no-commit" hay "git log ... commit".
LENH_COMMIT = re.compile(r'''\bgit(?:\s+(?:-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|--no-pager))*\s+commit(?![\w-])''')
# Mã việc của một lane chưa có tên trong loai_mo_dau: chữ HOA, gạch, hai hay ba chữ số. Mã của tài liệu (ADR, U, F…) và tên
# chuẩn (UTF-16, ISO-…) cùng hình nhưng không phải việc.
MA_LANE = re.compile(r'\b(?!(?:ADR|QC|QD|U|F|I|UTF|ISO|SHA)-)[A-Z][A-Z0-9]*-\d{2,3}(?![\w-])')
LOAI = {'phieu': 'phiếu', 'ma': 'mã/sổ việc', 'trang': 'trang + ý muốn', 'khac': 'câu khác'}


def bo_dau(s):
    s = s.replace('đ', 'd').replace('Đ', 'D')
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()


def bo_dan(s):
    return re.sub(r'<pasted_content id="\w+">.*?</pasted_content id="\w+">', '', s, flags=re.S).strip()


def loai_mo_dau(x):
    t = bo_dau(x)
    dan = '<pasted_content' in x and len(x) > 600 and not re.search(r'make dev|command not found', t[:300])
    if dan or '_claude_logs' in t or re.search(r'\bdoc\b.*(tiep-tuc|handoff|prompt)', t):
        return 'phieu'
    if re.search(r'backlog|\b(t|tkk|qln|kc|tq|vh|qr|yt|nv2?|dkl|tqg|vh3|tq3)-\d+|findings\.md', t) or MA_LANE.search(x):
        return 'ma'
    if re.search(r'http://|\.html|/khach|/chu-quan|make dev', t):
        return 'trang'
    return 'khac'


def loai_noi(x):
    """'sua' = chủ repo sửa lại, 'tiep' = tiếp tục trơn, None = câu khác. Thứ tự các luật là một phần của luật."""
    goc, tay = bo_dau(x), bo_dau(bo_dan(x))
    n = len(tay)
    # chuyện git và chuyển phiên: không phải sửa lại dù có chữ "lỗi", "chưa được"
    if re.search(r'head da doi|terminated with exit code|error: your local|overwritten by merge|khong commit dc|'
                 r'ko commit dc|commit fail|da merge|merge (chua|chea|code)|lenh merge|chay lenh merge|'
                 r'nhap (code|lai|tiep)|, nhap |nhap .* (vao|ve) p4a|commit|git push|xoa worktree|da xoa|hash|'
                 r'rebase|dong y, doi sang adr|doi sang t-5', goc) and not re.search(r'thiet ke|giao dien', tay):
        return None
    if re.search(r'prompt|promot|promopt|prompd|pronpt|pronto|session khac|sesion|sessioni?|het context|context da|'
                 r'context sap|context gan', goc) and 'answering your' not in goc:
        return None
    if re.search(r'khong (nhin )?thay (thay doi|su thay)|chua (nhin )?thay|khong doi\b|van (chua|loi|khong)|khong dc|'
                 r'chua duoc|sai|bi loi|khong thay|ko chay|hay sua|sua lai|bo (compo|compoe|di|feature|yeu cau)|'
                 r'khong phai|nham|xau qua|khong reset|giong (voi|nhu|hoan)|khong can|dung nhu thiet ke|please fix|'
                 r'fix nhe|chinh sua style|tai sao', tay):
        return 'sua'
    # trả lời câu hỏi, đồng ý
    if re.search(r'answering your earlier|^u-\d+|\*\*u-\d+|^\d\. |^- \*\*u', goc):
        return None
    if n < 70 and re.match(r'(co|ok|dong y|dong ys|khong|xong|toi dong y|u |duyet|da xong)\b', tay):
        return None
    if n < 75 and re.search(r'\bt[iu]?e*[ops]*p[s]?\b|tieos|tieps|tieops|tiep|lam not|lam tiep|'
                            r'yeu ca+u code?xc?d? lam|codex lam|tu lam|claude lam|ban lam|tu lam het|chay tiep', tay):
        return 'tiep'
    return None


def chu(c):
    if isinstance(c, str):
        return c
    return '\n'.join(b.get('text', '') for b in c or [] if isinstance(b, dict) and b.get('type') == 'text')


def doc_phien(path):
    s = {'ten': None, 'dau': None, 'luc': None, 'noi': 0, 'sua': 0, 'tiep': 0, 'commit': 0, 'ctx': 0, 'nen': 0,
         'gia': 0.0, 'la': set(), 'chay': collections.Counter(), 'hong': 0}
    da_goi, da_lenh = set(), set()
    with open(path, encoding='utf-8', errors='replace') as f:
        for dong in f:
            try:
                o = json.loads(dong)
                if not isinstance(o, dict):
                    raise ValueError
            except ValueError:
                s['hong'] += 1
                continue
            t = o.get('type')
            if t == 'ai-title':
                s['ten'] = o.get('aiTitle') or s['ten']
                continue
            if t not in ('user', 'assistant'):
                continue
            if o.get('isCompactSummary'):
                s['nen'] += 1
                continue
            if o.get('isSidechain'):
                continue
            m = o.get('message') or {}
            c = m.get('content')
            if t == 'user':
                if o.get('isMeta'):
                    continue
                if isinstance(c, list) and any(isinstance(b, dict) and b.get('type') == 'tool_result' for b in c):
                    continue
                x = re.sub(r'<(ide_opened_file|ide_selection|system-reminder)>.*?</\1>', '', chu(c), flags=re.S).strip()
                if not x or x.startswith('[Request interrupted') or x.startswith(CUA_MAY):
                    continue
                if s['dau'] is None:
                    s['dau'], s['luc'] = loai_mo_dau(x), o.get('timestamp')
                else:
                    s['noi'] += 1
                    k = loai_noi(x)
                    if k:
                        s[k] += 1
                continue
            model = m.get('model')
            if model == '<synthetic>':
                continue
            for b in c if isinstance(c, list) else []:
                if isinstance(b, dict) and b.get('type') == 'tool_use' and b.get('name') == 'Bash' \
                        and b.get('id') not in da_lenh:
                    da_lenh.add(b.get('id'))
                    lenh = (b.get('input') or {}).get('command', '')
                    s['commit'] += bool(LENH_COMMIT.search(lenh))
            if m.get('id') in da_goi:
                continue
            da_goi.add(m.get('id'))
            s['chay'][(model or '?', o.get('effort') or '-')] += 1
            u = m.get('usage') or {}
            vao, ra = u.get('input_tokens') or 0, u.get('output_tokens') or 0
            doc, ghi = u.get('cache_read_input_tokens') or 0, u.get('cache_creation_input_tokens') or 0
            s['ctx'] = max(s['ctx'], vao + doc + ghi)
            if model not in GIA:
                s['la'].add(model or '?')
                continue
            g_vao, g_ra, g_doc = GIA[model]
            tach = u.get('cache_creation') or {}
            nam_phut = tach.get('ephemeral_5m_input_tokens') or 0
            # phần không nói loại thì tính như loại 1 giờ, là loại Claude Code đang ghi
            s['gia'] += (vao * g_vao + ra * g_ra + doc * g_doc
                         + nam_phut * g_vao * 1.25 + max(ghi - nam_phut, 0) * g_vao * 2) / 1e6
    return s


def ngay_gio(ts):
    try:
        return datetime.datetime.fromisoformat(ts.replace('Z', '+00:00')).astimezone()
    except (AttributeError, ValueError):
        return None


days, root, rieng = int(sys.argv[1]), sys.argv[2], sys.argv[3]
if rieng:
    thu_muc = [rieng]
else:
    goc = os.path.expanduser('~/.claude/projects')
    ten = lambda p: re.sub(r'[^A-Za-z0-9]', '-', p)  # cách Claude Code đặt tên thư mục bản ghi
    cay = ten(os.path.join(os.path.dirname(root), 'lean_wt')) + '-'
    thu_muc = [os.path.join(goc, ten(root))] + sorted(glob.glob(os.path.join(goc, cay + '*')))

moc = time.time() - days * 86400
phien, hong = [], 0
for d in thu_muc:
    for f in glob.glob(os.path.join(glob.escape(d), '*.jsonl')):
        if os.path.getmtime(f) < moc:  # phiên mở sau mốc thì file cũng sửa sau mốc: khỏi đọc file cũ
            continue
        s = doc_phien(f)
        luc = ngay_gio(s['luc'])
        if s['dau'] is None or luc is None or luc.timestamp() < moc:
            continue
        s['luc'] = luc
        s['ten'] = ' '.join((s['ten'] or os.path.basename(f)[:8]).split()).replace('|', '/')
        if s['chay']:
            model, effort = s['chay'].most_common(1)[0][0]
            s['may'] = f"{model.removeprefix('claude-')} · {effort}"
        else:
            s['may'] = '-'
        hong += s['hong']
        phien.append(s)

if not phien:
    print(f'Không có phiên nào mở trong {days} ngày gần nhất.')
    sys.exit(0)
phien.sort(key=lambda s: s['luc'])


def bang(dau, hang, trai):
    rong = [max(len(str(r[i])) for r in [dau] + hang) for i in range(len(dau))]
    for r in [dau] + hang:
        print(' | '.join(str(v).ljust(w) if i < trai else str(v).rjust(w)
                         for i, (v, w) in enumerate(zip(r, rong))).rstrip())


co_gia = lambda s: not s['la'] and s['chay']
nghin = lambda n: f'{n / 1000:.0f}k'

print(f'## {len(phien)} phiên mở trong {days} ngày gần nhất\n')
bang(['ngày', 'tên phiên', 'mở đầu', 'model · effort', 'gõ thêm', 'sửa lại', 'tiếp tục', 'commit', 'ctx lớn nhất',
      'nén', '$'],
     [[s['luc'].strftime('%m-%d'), s['ten'][:40], LOAI[s['dau']], s['may'], s['noi'], s['sua'], s['tiep'],
       s['commit'], nghin(s['ctx']), s['nen'], f"{s['gia']:.2f}" if co_gia(s) else '?'] for s in phien], 4)


def gop(tieu_de, khoa):
    nhom = collections.defaultdict(list)
    for s in phien:
        nhom[khoa(s)].append(s)
    hang = []
    for ten, g in sorted(nhom.items(), key=lambda kv: -len(kv[1])):
        n = len(g)
        tinh = [s for s in g if co_gia(s)]
        tien = sum(s['gia'] for s in tinh)
        cm = sum(s['commit'] for s in tinh)
        tb = lambda k: f'{sum(s[k] for s in g) / n:.1f}'
        hang.append([ten, n, tb('noi'), tb('sua'), f"{sum(1 for s in g if s['sua']) / n:.0%}", tb('tiep'),
                     sum(s['commit'] for s in g), nghin(statistics.median(s['ctx'] for s in g)), tb('nen'),
                     f"{statistics.median(s['gia'] for s in tinh):.2f}" if tinh else '?',
                     f'{tien / len(tinh):.2f}' if tinh else '?', f'{tien / cm:.2f}' if cm else '-'])
    print(f'\n## Gộp theo {tieu_de}\n')
    bang([tieu_de, 'phiên', 'gõ thêm TB', 'sửa lại TB', 'có sửa', 'tiếp tục TB', 'commit', 'ctx giữa', 'nén TB',
          '$ giữa', '$ TB', '$/commit'], hang, 1)


gop('loại mở đầu', lambda s: LOAI[s['dau']])
gop('model · effort', lambda s: s['may'])

print(f"\nTổng quy đổi: ${sum(s['gia'] for s in phien if co_gia(s)):.2f}. Nhóm dưới 10 phiên chưa đủ để kết luận.")
la = sorted(set().union(*(s['la'] for s in phien)))
if la:
    print(f"Cột $ là ? vì chưa có giá cho: {', '.join(la)}.")
if hong:
    print(f'Bỏ qua {hong} dòng không đọc được.')
PY
