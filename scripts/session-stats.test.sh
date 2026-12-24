#!/usr/bin/env bash
# Test cho scripts/session-stats.sh (T-544). Chạy tay: ./scripts/session-stats.test.sh
# Mọi bản ghi phiên ở đây là giả, dựng trong thư mục tạm với giờ tính từ lúc chạy.

set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/session-stats.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
fails=0

eq() { # eq <tên ca> <mong đợi> <nhận>
  if [ "$2" = "$3" ]; then
    echo "  ok   $1"
  else
    echo "  FAIL $1 — mong đợi [$2], nhận [$3]"
    fails=$((fails + 1))
  fi
}
has() { # has <tên ca> <chuỗi phải có> <output>
  case "$3" in
    *"$2"*) echo "  ok   $1" ;;
    *) echo "  FAIL $1 — thiếu [$2] trong [$3]"; fails=$((fails + 1)) ;;
  esac
}
hasnt() { # hasnt <tên ca> <chuỗi không được có> <output>
  case "$3" in
    *"$2"*) echo "  FAIL $1 — không được có [$2]"; fails=$((fails + 1)) ;;
    *) echo "  ok   $1" ;;
  esac
}
# cell <đầu dòng> <cột, đếm từ 1> [bảng]: ô của dòng đầu tiên có một cột đúng bằng <đầu dòng>, trong bảng đã nêu
cell() {
  printf '%s\n' "$OUT" | awk -F'|' -v k="$1" -v c="$2" -v b="${3:-}" '
    function t(s) { gsub(/^ +| +$/, "", s); return s }
    /^## / { trong = (b == "" ? /phiên mở trong/ : index($0, b)) }
    trong && (t($1) == k || t($2) == k) { print t($c); exit }'
}

echo "[test] session-stats.sh"

cat > "$TMP/gia.py" <<'PY'
import datetime, json, os, sys

def gio(ngay_truoc=1):
    return (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=ngay_truoc)).strftime('%Y-%m-%dT%H:%M:%S.000Z')

def nguoi(chu, **them):
    return dict({'type': 'user', 'timestamp': gio(them.pop('cu', 1)), 'message': {'role': 'user', 'content': chu}}, **them)

def may(mid, model='claude-opus-5-6', effort='medium', lenh=None, usage=None, **them):
    nd = [{'type': 'tool_use', 'id': 'tu-' + mid, 'name': 'Bash', 'input': {'command': lenh}}] if lenh else []
    return dict({'type': 'assistant', 'timestamp': gio(), 'effort': effort,
                 'message': {'id': mid, 'model': model, 'content': nd, 'usage': usage or {}}}, **them)

def ghi(path, dong):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        for d in dong:
            f.write(d if isinstance(d, str) else json.dumps(d, ensure_ascii=False))
            f.write('\n')

d = sys.argv[1]
# Một triệu token mỗi loại ở Opus 5.6: vào 4 + ra 20 + đọc 0,20 + ghi 5 phút 5 + ghi 1 giờ 8 = 37,20 đô.
to = {'input_tokens': 1000000, 'output_tokens': 1000000, 'cache_read_input_tokens': 1000000,
      'cache_creation_input_tokens': 2000000,
      'cache_creation': {'ephemeral_5m_input_tokens': 1000000, 'ephemeral_1h_input_tokens': 1000000}}
# Mọi tin không phải của chủ repo đều mang chữ "sai": lọt qua luật nào là cột gõ thêm và sửa lại đổi ngay.
ghi(d + '/aaaaaaaa.jsonl', [
    {'type': 'ai-title', 'aiTitle': 'Phiên A'},
    nguoi('<task-notification>sai</task-notification>'),
    nguoi('làm T-540 BI-MAT-MO-DAU'),
    may('m1', usage=to, lenh='git add x && git commit -m a'),
    may('m1', usage=to, lenh=None),
    may('m2', lenh='git -C "/a b" commit -m b'),
    may('m3', lenh='git log --grep commit; git merge --no-commit x'),
    may('m4', model='<synthetic>'),
    nguoi('chỗ này sai rồi BI-MAT-NOI'),
    nguoi([{'type': 'text', 'text': '<ide_opened_file>sai</ide_opened_file>'}, {'type': 'text', 'text': 'tiếp tục'}]),
    nguoi('tiếp'),
    nguoi('<system-reminder>sai</system-reminder>'),
    nguoi('tin của máy, sai', isMeta=True),
    nguoi('lời giao phiên phụ, sai', isSidechain=True),
    may('s1', model='claude-lạ', isSidechain=True, lenh='git commit -m phụ'),
    nguoi([{'type': 'tool_result', 'tool_use_id': 'x', 'content': 'ok'}, {'type': 'text', 'text': 'sai'}]),
    nguoi('tóm tắt: sai', isCompactSummary=True),
    nguoi('tóm tắt lần hai', isCompactSummary=True),
    nguoi('[Request interrupted by user] sai'),
    nguoi('<local-command-stdout>sai</local-command-stdout>'),
    nguoi('<command-name>/model</command-name> sai'),
    nguoi('<cross-session-message>sai</cross-session-message>'),
    nguoi('Stop hook feedback:\nsai'),
    '{"type":"user", hỏng',
    '12',
    nguoi('cảm ơn bạn'),
])
ghi(d + '/aaaaaaaa/subagents/agent-1.jsonl', [nguoi('phiên phụ BI-MAT-PHU'), may('p1')])
ghi(d + '/bbbbbbbb.jsonl', [
    {'type': 'ai-title', 'aiTitle': 'Phiên B'},
    nguoi('/khach/don rối quá'),
    may('b1', model='claude-mới-tinh', effort='high'),
])
ghi(d + '/dddddddd.jsonl', [
    {'type': 'ai-title', 'aiTitle': 'Phiên D'},
    nguoi('có nên sửa docs/prompt-guideline.md không'),
    may('d1', model='claude-sonnet-5-6'),
])
for ten, cau in (('Phiên E', 'làm YEUTHICHMOI-02'), ('Phiên F', 'file này có phải UTF-8 không'),
                 ('Phiên G', 'opus-5 với sonnet khác gì nhau'), ('Phiên H', 'giải thích ADR-179')):
    ghi(d + '/lane/' + ten[-1] + '.jsonl', [{'type': 'ai-title', 'aiTitle': ten}, nguoi(cau), may('l1')])
ghi(d + '/cccccccc.jsonl', [{'type': 'ai-title', 'aiTitle': 'Phiên cũ'}, nguoi('cũ', cu=20), may('c1')])
PY
python3 "$TMP/gia.py" "$TMP/ban-ghi"
run() { OUT="$(SESSION_STATS_DIR="$TMP/ban-ghi" bash "$SCRIPT" "$@" 2>&1)"; }

# cột của bảng phiên: 1 ngày · 2 tên · 3 mở đầu · 4 model·effort · 5 gõ thêm · 6 sửa · 7 tiếp · 8 commit · 9 ctx · 10 nén · 11 $
run; eq "0 thoát 0" "0" "$?"
eq "1 loại mở đầu" "mã/sổ việc" "$(cell 'Phiên A' 3)"
eq "1 model · effort chạy nhiều nhất" "opus-5-6 · medium" "$(cell 'Phiên A' 4)"
eq "1 câu gõ thêm: chỉ câu chủ repo gõ" "4" "$(cell 'Phiên A' 5)"
eq "1 câu sửa lại" "1" "$(cell 'Phiên A' 6)"
eq "1 câu tiếp tục" "2" "$(cell 'Phiên A' 7)"
eq "1 lệnh git commit" "2" "$(cell 'Phiên A' 8)"
eq "1 context lớn nhất" "4000k" "$(cell 'Phiên A' 9)"
eq "1 lần nén" "2" "$(cell 'Phiên A' 10)"
eq "1 tiền: một lượt gọi ghi hai dòng chỉ tính một lần" "37.20" "$(cell 'Phiên A' 11)"
eq "2 loại mở đầu theo địa chỉ trang" "trang + ý muốn" "$(cell 'Phiên B' 3)"
eq "2 model chưa có giá" "?" "$(cell 'Phiên B' 11)"
eq "2 nhắc tên file trong docs/ không phải là đưa phiếu" "câu khác" "$(cell 'Phiên D' 3)"
has "2 nêu tên model chưa có giá" "chưa có giá cho: claude-mới-tinh." "$OUT"
has "3 đếm dòng hỏng" "Bỏ qua 2 dòng" "$OUT"
has "3 phiên phụ không thành phiên" "## 3 phiên" "$OUT"
hasnt "3 không in nội dung prompt" "BI-MAT" "$OUT"
# cột bảng gộp: 1 nhóm · 2 phiên · 4 sửa TB · 7 commit · 11 $ TB · 12 $/commit
eq "4 gộp theo loại: số phiên" "1" "$(cell 'mã/sổ việc' 2 'loại mở đầu')"
eq "4 gộp theo loại: \$/commit" "18.60" "$(cell 'mã/sổ việc' 12 'loại mở đầu')"
eq "4 gộp theo model: sửa lại TB" "1.0" "$(cell 'opus-5-6 · medium' 4 'model · effort')"
eq "4 nhóm không có giá" "?" "$(cell 'mới-tinh · high' 11 'model · effort')"

run --days 30
has "5 --days nới ra thì thấy phiên cũ" "Phiên cũ" "$OUT"
run --days 0; eq "5 --days 0 bị từ chối" "2" "$?"
run --la; eq "5 cờ lạ bị từ chối" "2" "$?"

# 5b — mã của lane chưa biết tên (T-559), để ở thư mục riêng cho các số gộp ở trên không đổi
OUT="$(SESSION_STATS_DIR="$TMP/ban-ghi/lane" bash "$SCRIPT" 2>&1)"
eq "5b mã của lane lạ" "mã/sổ việc" "$(cell 'Phiên E' 3)"
eq "5b UTF-8 không phải mã" "câu khác" "$(cell 'Phiên F' 3)"
eq "5b opus-5 không phải mã" "câu khác" "$(cell 'Phiên G' 3)"
eq "5b mã của tài liệu không phải mã việc" "câu khác" "$(cell 'Phiên H' 3)"

# 6 — không có SESSION_STATS_DIR: thư mục suy từ gốc repo, gọi từ worktree nào cũng vậy
R="$TMP/code/lean_x"
mkdir -p "$R"
git -C "$R" init -q
git -C "$R" -c user.email=t@t -c user.name=t -c commit.gpgsign=false commit -q --allow-empty -m nền
git -C "$R" worktree add -q "$TMP/code/lean_wt/L1" -b l1
slug() { printf '%s' "$1" | sed 's/[^A-Za-z0-9]/-/g'; }
P="$TMP/home/.claude/projects"
mkdir -p "$P/$(slug "$R")" "$P/$(slug "$TMP/code/lean_wt/L1")" "$P/$(slug "$TMP/code/khac")"
cp "$TMP/ban-ghi/aaaaaaaa.jsonl" "$P/$(slug "$R")/"
cp "$TMP/ban-ghi/bbbbbbbb.jsonl" "$P/$(slug "$TMP/code/lean_wt/L1")/"
cp "$TMP/ban-ghi/aaaaaaaa.jsonl" "$P/$(slug "$TMP/code/khac")/"
OUT="$(cd "$TMP/code/lean_wt/L1" && env -u SESSION_STATS_DIR HOME="$TMP/home" bash "$SCRIPT" 2>&1)"
has "6 repo chính và worktree, không lấy repo khác" "## 2 phiên" "$OUT"

if [ "$fails" -ne 0 ]; then
  echo "session-stats.test: FAIL ($fails ca)"
  exit 1
fi
echo "session-stats.test: OK"
