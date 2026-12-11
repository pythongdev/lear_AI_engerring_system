#!/usr/bin/env bash
# Test cho Gate 7 (scripts/check-commit-block.sh) — CLAUDE.md §6.1.
#
# Chạy tay:  ./scripts/check-commit-block.test.sh
# verify.sh tự chạy mọi scripts/*.test.sh, nên gate cũng chạy nó khi scripts/ đổi.
#
# Mỗi ca dựng một repo git tạm để không đụng cây thật.
# F-084 kiểm hai dòng chặn trước cacheinfo/apply --cached, cả thứ tự và ranh giới
# khối; khối thường và khối đã commit vẫn giữ hành vi cũ.

set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/check-commit-block.sh"
TMPROOT="$(mktemp -d)"
trap 'rm -rf "$TMPROOT"' EXIT
fails=0

# transcript <file> <case>  — case: none | block | prev-turn
transcript() {
  python3 - "$1" "$2" <<'PY'
import json, sys
path, case = sys.argv[1], sys.argv[2]
BLOCK = 'Xong.\n```bash\ngit add a.txt\ngit commit -m "T-999: x" -m "vì sao"\n```'
def user(t="làm đi"): return {"type": "user", "message": {"role": "user", "content": t}}
def tool(): return {"type": "user", "message": {"role": "user",
        "content": [{"type": "tool_result", "content": "ok"}]}}
def asst(t): return {"type": "assistant", "message": {"role": "assistant",
        "content": [{"type": "text", "text": t}]}}
rows = []
if case == "prev-turn":
    rows += [user(), asst(BLOCK), user("giờ đổi tiếp")]
else:
    rows += [user()]
rows += [asst("đang làm"), tool()]
rows += [asst(BLOCK if case == "block" else "Xong rồi nhé.")]
with open(path, "w", encoding="utf-8") as fh:
    for r in rows:
        fh.write(json.dumps(r, ensure_ascii=False) + "\n")
PY
}

# transcript_add <file> <dòng "git add …"> [mã task, mặc định T-999]  — khối
# commit với add line tự chọn; mã đứng đầu subject (Gate 7b chọn scope theo nó)
transcript_add() {
  python3 - "$1" "$2" "${3:-T-999}" <<'PY'
import json, sys
path, addline, task = sys.argv[1], sys.argv[2], sys.argv[3]
BLOCK = 'Xong.\n```bash\n%s\ngit commit -m "%s: x" -m "vì sao"\n```' % (addline, task)
def user(t="làm đi"): return {"type": "user", "message": {"role": "user", "content": t}}
def asst(t): return {"type": "assistant", "message": {"role": "assistant",
        "content": [{"type": "text", "text": t}]}}
with open(path, "w", encoding="utf-8") as fh:
    for r in [user(), asst(BLOCK)]:
        fh.write(json.dumps(r, ensure_ascii=False) + "\n")
PY
}

# transcript_blocks <file> <nội dung khối bash> — giữ nhiều khối trong một lượt.
transcript_blocks() {
  python3 - "$1" "$2" <<'PY'
import json, sys
path, commands = sys.argv[1], sys.argv[2]
rows = [
    {"type": "user", "message": {"role": "user", "content": "làm đi"}},
    {"type": "assistant", "message": {"role": "assistant", "content": [
        {"type": "text", "text": "Xong.\n```bash\n" + commands + "\n```"}]}}
]
with open(path, "w", encoding="utf-8") as fh:
    for row in rows:
        fh.write(json.dumps(row, ensure_ascii=False) + "\n")
PY
}

# setscope <repo> <pattern>...  — ghi file scope của T-999 (mã mặc định của
# transcript_add) trong repo tạm; SCOPE_ID=<mã> để ghi cho task khác
setscope() {
  local d="$1"; shift
  { echo "# scope"; printf '%s\n' "$@"; } > "$d/work/scope/${SCOPE_ID:-T-999}.txt"
}

# run <repo> <transcript> → in ra exit code
run() {
  ( cd "$1" && printf '{"transcript_path":"%s","stop_hook_active":false}' "$2" \
      | "$SCRIPT" --hook >/dev/null 2>&1; echo $? )
}

# run_err <repo> <transcript> → in ra stderr
run_err() {
  ( cd "$1" && printf '{"transcript_path":"%s","stop_hook_active":false}' "$2" \
      | "$SCRIPT" --hook 2>&1 >/dev/null )
}

# run_capture <repo> <transcript> <stderr-file> → exit code của lần chạy ấy.
# Dùng cho ca cần kiểm cả exit lẫn tên file khi dấu nhắc chỉ cho kêu một lần.
run_capture() {
  ( cd "$1" && printf '{"transcript_path":"%s","stop_hook_active":false}' "$2" \
      | "$SCRIPT" --hook >/dev/null 2>"$3"; echo $? )
}

newrepo() {
  local d="$TMPROOT/$1"
  mkdir -p "$d" && git -C "$d" init -q
  git -C "$d" config user.email t@t && git -C "$d" config user.name t
  mkdir -p "$d/work/scope"
  echo one > "$d/a.txt"; echo "# stub" > "$d/work/scope.txt"
  printf '*\n!.gitignore\n' > "$d/work/scope/.gitignore"
  git -C "$d" add -A && git -C "$d" commit -qm init
  printf '%s' "$d"
}

check() { # check <tên ca> <mong đợi> <thực tế>
  if [ "$2" = "$3" ]; then
    echo "  ok   $1 (exit $3)"
  else
    echo "  FAIL $1 — mong đợi exit $2, nhận $3"; fails=$((fails + 1))
  fi
}

echo "=== check-commit-block.sh ==="

# 1. cây sạch → không nhắc
r="$(newrepo clean)"; t="$r/tr.jsonl"; transcript "$t" none
check "cây sạch" 0 "$(run "$r" "$t")"

# 2. file tracked đổi, turn không có khối → chặn
r="$(newrepo dirty)"; t="$r/tr.jsonl"; transcript "$t" none
echo two > "$r/a.txt"
check "thiếu khối commit" 2 "$(run "$r" "$t")"

# 3. turn có khối → cho qua, và ghi dấu
r="$(newrepo withblock)"; t="$r/tr.jsonl"; transcript "$t" block
echo two > "$r/a.txt"
check "có khối commit" 0 "$(run "$r" "$t")"
if [ -f "$r/.git/lean-ai-commit-block" ]; then
  echo "  ok   dấu vết nằm trong .git/"
else
  echo "  FAIL không ghi .git/lean-ai-commit-block"; fails=$((fails + 1))
fi

# 4. chỉ khai file scope → không nhắc (file scope bị git bỏ qua, T-085)
r="$(newrepo scopeonly)"; t="$r/tr.jsonl"; transcript "$t" none
setscope "$r" "docs/x.md"
check "chỉ khai file scope" 0 "$(run "$r" "$t")"

# 5. chỉ file chưa track → không nhắc (ADR-003)
r="$(newrepo untracked)"; t="$r/tr.jsonl"; transcript "$t" none
echo x > "$r/nhap.txt"
check "chỉ file chưa track" 0 "$(run "$r" "$t")"

# 6. cùng trạng thái, lần thứ hai → không nhắc lại
r="$(newrepo twice)"; t="$r/tr.jsonl"; transcript "$t" none
echo two > "$r/a.txt"
check "nhắc lần 1" 2 "$(run "$r" "$t")"
check "nhắc lần 2 cùng trạng thái" 0 "$(run "$r" "$t")"
echo three > "$r/a.txt"
check "trạng thái mới thì nhắc lại" 2 "$(run "$r" "$t")"

# 7. khối nằm ở turn TRƯỚC thì không tính cho turn này
r="$(newrepo prevturn)"; t="$r/tr.jsonl"; transcript "$t" prev-turn
echo two > "$r/a.txt"
check "khối ở turn trước" 2 "$(run "$r" "$t")"

# 8. mọi đường lỗi đều exit 0
r="$(newrepo errors)"; t="$r/tr.jsonl"; transcript "$t" none
echo two > "$r/a.txt"
check "transcript không tồn tại" 0 "$(run "$r" "$r/khong-co.jsonl")"
check "không phải hook mode" 0 \
  "$( cd "$r" && printf '{}' | "$SCRIPT" >/dev/null 2>&1; echo $? )"
check "stdin rỗng" 0 \
  "$( cd "$r" && printf '' | "$SCRIPT" --hook >/dev/null 2>&1; echo $? )"

# --- Gate 7b — trong khối commit có gì? (T-016 · F-009 · ADR-006) -----------
# Bảng ca A1–A8 là Acceptance viết trong work/backlog.md → Chi tiết T-016.
echo "--- Gate 7b: nội dung khối commit ---"

contains() { # contains <tên ca> <chuỗi mong đợi> <văn bản>
  case "$3" in
    *"$2"*) echo "  ok   $1" ;;
    *) echo "  FAIL $1 — không thấy '$2' trong stderr"; fails=$((fails + 1)) ;;
  esac
}

omits() { # omits <tên ca> <chuỗi không được thấy> <văn bản>
  case "$3" in
    *"$2"*) echo "  FAIL $1 — còn thấy '$2' trong stderr"; fails=$((fails + 1)) ;;
    *) echo "  ok   $1" ;;
  esac
}

# A1. khối liệt kê file NGOÀI scope → kêu, và nêu đích danh
r="$(newrepo a1)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt docs/x.md"
echo two > "$r/a.txt"
check "A1 file ngoài scope" 2 "$(run "$r" "$t")"
rm -f "$r/.git/lean-ai-commit-block"
contains "A1 nêu đích danh docs/x.md" "docs/x.md" "$(run_err "$r" "$t")"

# A2. khối chỉ liệt kê file TRONG scope → im
r="$(newrepo a2)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt"
echo two > "$r/a.txt"
check "A2 file trong scope" 0 "$(run "$r" "$t")"

# A3. `git add -A` / `git add .` → kêu (CLAUDE.md §6.1 cấm đích danh hai dạng này)
r="$(newrepo a3)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add -A"
echo two > "$r/a.txt"
check "A3 git add -A" 2 "$(run "$r" "$t")"
r="$(newrepo a3b)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add ."
echo two > "$r/a.txt"
check "A3 git add ." 2 "$(run "$r" "$t")"

# A4. khối liệt kê một file scope → kêu, kể cả khi scope phủ nó (§6: file scope
#     là trạng thái phiên, không đi vào commit — F-020)
r="$(newrepo a4)"; t="$r/tr.jsonl"; setscope "$r" "a.txt" "work/"
transcript_add "$t" "git add a.txt work/scope/T-999.txt"
echo two > "$r/a.txt"
check "A4 file scope trong khối" 2 "$(run "$r" "$t")"

# A5. scope CHƯA khai → im, dù khối nhặt gì: không có gì để đối chiếu, và đoán
#     thì tệ hơn im (newrepo để scope chỉ có một dòng comment)
r="$(newrepo a5)"; t="$r/tr.jsonl"
transcript_add "$t" "git add a.txt docs/x.md"
echo two > "$r/a.txt"
check "A5 scope chưa khai" 0 "$(run "$r" "$t")"

# A6. cùng trạng thái cây → chỉ kêu một lần, nên không khoá được phiên
r="$(newrepo a6)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt docs/x.md"
echo two > "$r/a.txt"
check "A6 kêu lần 1" 2 "$(run "$r" "$t")"
check "A6 lần 2 cùng trạng thái thì im" 0 "$(run "$r" "$t")"

# A7. index thật (git diff --cached) có file ngoài scope → cũng bị nêu
r="$(newrepo a7)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt"
echo two > "$r/a.txt"
mkdir -p "$r/docs"; echo x > "$r/docs/y.md"; git -C "$r" add docs/y.md
check "A7 index ngoài scope" 2 "$(run "$r" "$t")"
rm -f "$r/.git/lean-ai-commit-block"
contains "A7 nêu đích danh docs/y.md" "docs/y.md" "$(run_err "$r" "$t")"

# A7b. index có file TÊN CÓ DẤU nằm TRONG scope → im. Ca hồi quy của F-035:
#      `git diff --cached --name-only` KHÔNG kèm core.quotepath=false trả tên
#      phi-ASCII về dạng escaped có ngoặc kép (`"a/ph\303\241e.sh"`), không khớp
#      pattern nào, nên cổng kêu một file scope ĐÃ phủ. Đọc porcelain ở đầu file
#      cùng script vốn đã kèm cờ ấy — hai chỗ đọc, hai encoding.
r="$(newrepo a7b)"; t="$r/tr.jsonl"; setscope "$r" "a.txt" "dau/"
transcript_add "$t" "git add a.txt"
echo two > "$r/a.txt"
mkdir -p "$r/dau"; echo x > "$r/dau/pháe.sh"; git -C "$r" add "dau/pháe.sh"
check "A7b tên có dấu, trong scope → im" 0 "$(run "$r" "$t")"

# A7c. khối `git add` NỐI DÒNG bằng `\`, mọi file đều trong scope → im.
#      Ca hồi quy của F-039, hai lỗi trong một: dấu `\` cuối dòng bị đọc thành
#      một path tên `\` (cổng kêu một file không tồn tại), và các dòng tiếp theo
#      không bắt đầu bằng `git add ` nên KHÔNG được chấm — khối càng dài, cổng
#      càng mù. CLAUDE.md §6.1 đòi liệt kê từng file, nên nối dòng là dạng viết
#      thường gặp nhất của một khối thật.
r="$(newrepo a7c)"; t="$r/tr.jsonl"; setscope "$r" "a.txt" "b.txt" "c.txt"
transcript_add "$t" "git add a.txt \\
        b.txt c.txt"
echo two > "$r/a.txt"
check "A7c khối nối dòng, trong scope → im" 0 "$(run "$r" "$t")"

# A7d. cùng dạng nối dòng, nhưng một file ở DÒNG THỨ HAI nằm NGOÀI scope → kêu.
#      Nửa còn lại của F-039: sửa xong thì cổng phải thật sự chấm dòng thứ hai,
#      không phải chỉ hết kêu nhầm.
r="$(newrepo a7d)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt \\
        ngoai/kia.md"
echo two > "$r/a.txt"
check "A7d file ở dòng hai ngoài scope → kêu" 2 "$(run "$r" "$t")"
# repo mới cho phép đo nội dung: cổng chỉ nói MỘT lần mỗi trạng thái cây, nên
# lần chạy thứ hai trên cùng repo im theo thiết kế (ca A6).
r="$(newrepo a7d2)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt \\
        ngoai/kia.md"
echo two > "$r/a.txt"
contains "A7d nêu đích danh file ở dòng thứ hai" "ngoai/kia.md" "$(run_err "$r" "$t")"

# A8. file CHƯA TRACK nhưng nằm trong scope → im. ADR-003 không bị lật: căn cứ
#     ở đây là scope, trạng thái track không tham gia vào kết luận.
r="$(newrepo a8)"; t="$r/tr.jsonl"; setscope "$r" "a.txt" "nhap.txt"
transcript_add "$t" "git add a.txt nhap.txt"
echo two > "$r/a.txt"; echo x > "$r/nhap.txt"
check "A8 file chưa track nhưng trong scope" 0 "$(run "$r" "$t")"

# A9. hai task song song, mỗi task một file scope; khối của T-999 nhặt file chỉ
#     T-888 được phép → kêu. Mã trong subject chọn file scope để chấm (T-085,
#     ADR-063) — đây là chỗ scope chung cũ không phân biệt được.
r="$(newrepo a9)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
echo one > "$r/b.txt"; git -C "$r" add b.txt; git -C "$r" commit -qm b
SCOPE_ID=T-888 setscope "$r" "b.txt"
transcript_add "$t" "git add a.txt b.txt"
echo two > "$r/a.txt"; echo two > "$r/b.txt"
check "A9 khối T-999 nhặt file của T-888 → kêu" 2 "$(run "$r" "$t")"
rm -f "$r/.git/lean-ai-commit-block"
contains "A9 nêu đích danh b.txt" "b.txt" "$(run_err "$r" "$t")"

# A10. đối chứng của A9: cùng hai file scope, khối cho T-888 chỉ nhặt b.txt → im
r="$(newrepo a10)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
echo one > "$r/b.txt"; git -C "$r" add b.txt; git -C "$r" commit -qm b
SCOPE_ID=T-888 setscope "$r" "b.txt"
transcript_add "$t" "git add b.txt" T-888
echo two > "$r/b.txt"
check "A10 khối T-888 chỉ nhặt file của T-888 → im" 0 "$(run "$r" "$t")"

# A11. mã trong subject KHÔNG có file scope → chấm theo hợp mọi file scope
r="$(newrepo a11)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt" T-404
echo two > "$r/a.txt"
check "A11 mã không có file scope, file trong hợp → im" 0 "$(run "$r" "$t")"
r="$(newrepo a11b)"; t="$r/tr.jsonl"; setscope "$r" "a.txt"
transcript_add "$t" "git add a.txt docs/x.md" T-404
echo two > "$r/a.txt"
check "A11 mã không có file scope, file ngoài hợp → kêu" 2 "$(run "$r" "$t")"

# T-332 A1: subject đã ở HEAD, post-commit đã xoá scope của mã ấy. Cây còn
# thay đổi tracked khác nên Gate 7b vẫn chạy; file của khối cũ không được nêu.
r="$(newrepo t332a1)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"'
echo two > "$r/a.txt"
check "T-332 A1 khối đã commit, scope đã xoá → im" 0 "$(run_capture "$r" "$t" "$r/err")"
omits "T-332 A1 không nêu a/x.txt" "a/x.txt" "$(cat "$r/err")"

# T-332 A2: cùng cây và scope, nhưng subject trong khối chưa ở lịch sử.
r="$(newrepo t332a2)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc khác"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"'
echo two > "$r/a.txt"
check "T-332 A2 subject chưa commit → kêu" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "T-332 A2 nêu a/x.txt" "a/x.txt" "$(cat "$r/err")"

# T-332 A3: hai khối cùng lượt; chỉ khối thứ hai chưa ở lịch sử.
r="$(newrepo t332a3)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"\ngit add docs/y.md\ngit commit -m "T-901: việc chưa commit"'
echo two > "$r/a.txt"
check "T-332 A3 chỉ khối thứ hai bị chấm" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "T-332 A3 nêu docs/y.md" "docs/y.md" "$(cat "$r/err")"
omits "T-332 A3 không nêu a/x.txt" "a/x.txt" "$(cat "$r/err")"

# Mã của khối đã commit cũng phải rời --task: nếu còn T-900 trong danh sách,
# scope của nó sẽ che file ngoài scope của khối T-901.
r="$(newrepo t332_tasks)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-900 setscope "$r" "docs/y.md"
SCOPE_ID=T-901 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"\ngit add docs/y.md\ngit commit -m "T-901: việc chưa commit"'
echo two > "$r/a.txt"
check "T-332 mã khối đã commit không vào --task" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "T-332 chỉ scope T-901 chấm docs/y.md" "docs/y.md" "$(cat "$r/err")"

# T-332 A4: subject là tiền tố hoặc khác hoa thường không phải khớp chính xác.
for variant in prefix case; do
  r="$(newrepo "t332a4_$variant")"; t="$r/tr.jsonl"
  mkdir -p "$r/a"; echo one > "$r/a/x.txt"
  if [ "$variant" = prefix ]; then
    history="T-900: việc đã commit xong"
  else
    history="T-900: Việc đã commit"
  fi
  git -C "$r" add a/x.txt && git -C "$r" commit -qm "$history"
  SCOPE_ID=T-888 setscope "$r" "a.txt"
  transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"'
  echo two > "$r/a.txt"
  check "T-332 A4 $variant vẫn chấm" 2 "$(run_capture "$r" "$t" "$r/err")"
  contains "T-332 A4 $variant nêu a/x.txt" "a/x.txt" "$(cat "$r/err")"
done

# Nháy đơn và -m thứ hai: subject là đối số -m đầu tiên, thân không định danh.
r="$(newrepo t332_quote)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" "git add a/x.txt
git commit -m 'T-900: việc đã commit' -m 'T-901: thân khác'"
echo two > "$r/a.txt"
check "T-332 nháy đơn, chỉ subject đầu → im" 0 "$(run_capture "$r" "$t" "$r/err")"

# ADD sau commit cuối chưa có commit theo sau vẫn phải chấm; index thật cũng vậy.
r="$(newrepo t332_tail)"; t="$r/tr.jsonl"
mkdir -p "$r/a"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"\ngit add docs/tail.md'
echo two > "$r/a.txt"
check "T-332 ADD sau commit cuối vẫn chấm" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "T-332 ADD cuối nêu docs/tail.md" "docs/tail.md" "$(cat "$r/err")"

r="$(newrepo t332_index)"; t="$r/tr.jsonl"
mkdir -p "$r/a" "$r/docs"; echo one > "$r/a/x.txt"
git -C "$r" add a/x.txt && git -C "$r" commit -qm "T-900: việc đã commit"
SCOPE_ID=T-888 setscope "$r" "a.txt"
transcript_blocks "$t" $'git add a/x.txt\ngit commit -m "T-900: việc đã commit"'
echo two > "$r/a.txt"; echo one > "$r/docs/staged.md"; git -C "$r" add docs/staged.md
check "T-332 index thật vẫn chấm" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "T-332 index nêu docs/staged.md" "docs/staged.md" "$(cat "$r/err")"
omits "T-332 index không nêu a/x.txt" "a/x.txt" "$(cat "$r/err")"

# F-084: thiếu từng dòng phải nhắc đúng tên; đủ cả hai và khối thường thì im.
guard='test "$(git rev-parse HEAD)" = abcdef0123456789 || exit 1'
for mutation in 'git update-index --cacheinfo 100644,abcdef0,a.txt' 'git apply --cached /tmp/task.patch'; do
  for variant in missing_set missing_head complete late_set late_head; do
    r="$(newrepo "f084_${variant}_${mutation// /_}")"; t="$r/tr.jsonl"
    setscope "$r" a.txt
    case "$variant" in
      missing_set) commands="$guard"$'\n'"$mutation"; missing='thiếu set -e' ;;
      missing_head) commands=$'set -e\n'"$mutation"; missing='thiếu dòng chặn HEAD' ;;
      complete) commands=$'set -e\n'"$guard"$'\n'"$mutation" ;;
      late_set) commands="$guard"$'\n'"$mutation"$'\nset -e'; missing='thiếu set -e' ;;
      late_head) commands=$'set -e\n'"$mutation"$'\n'"$guard"; missing='thiếu dòng chặn HEAD' ;;
    esac
    transcript_blocks "$t" "$commands"$'\ngit commit -m "T-999: tách blob"'
    echo two > "$r/a.txt"
    if [ "$variant" = complete ]; then
      check "F-084 $mutation đủ cả hai" 0 "$(run_capture "$r" "$t" "$r/err")"
      omits "F-084 đủ dòng chặn không nhắc" F-084 "$(cat "$r/err")"
    else
      check "F-084 $mutation $variant" 2 "$(run_capture "$r" "$t" "$r/err")"
      contains "F-084 nêu dòng thiếu" "$missing" "$(cat "$r/err")"
      contains "F-084 chỉ owner" 'CLAUDE.md §6.1, F-084' "$(cat "$r/err")"
    fi
  done
done
r="$(newrepo f084_plain)"; t="$r/tr.jsonl"; setscope "$r" a.txt
transcript_blocks "$t" $'git reset -q\ngit add a.txt\ngit commit -m "T-999: khối thường"'
echo two > "$r/a.txt"
check "F-084 khối thường không cần chặn mới" 0 "$(run_capture "$r" "$t" "$r/err")"
omits "F-084 khối thường không nhắc" F-084 "$(cat "$r/err")"

r="$(newrepo f084_previous)"; t="$r/tr.jsonl"; setscope "$r" a.txt
transcript_blocks "$t" $'set -e\n'"$guard"$'\ngit add a.txt\ngit commit -m "T-999: khối trước"\ngit update-index --cacheinfo 100644,abcdef0,a.txt\ngit commit -m "T-999: khối sau"'
echo two > "$r/a.txt"
check "F-084 không mượn chặn từ commit trước" 2 "$(run_capture "$r" "$t" "$r/err")"
contains "F-084 khối sau thiếu set -e" 'thiếu set -e' "$(cat "$r/err")"
contains "F-084 khối sau thiếu chặn HEAD" 'thiếu dòng chặn HEAD' "$(cat "$r/err")"

for sha in abcdef 012345678901234567890123456789012345678901g abcdef0 abcdef0123456789012345678901234567890123; do
  r="$(newrepo "f084_sha_$sha")"; t="$r/tr.jsonl"; setscope "$r" a.txt
  transcript_blocks "$t" $'set -e\ntest "$(git rev-parse HEAD)" = '"$sha"$' || exit 1\ngit update-index --add --cacheinfo 100644,abcdef0,a.txt\ngit commit -m "T-999: kiểm SHA"'
  echo two > "$r/a.txt"
  expected=0
  [[ "$sha" =~ ^[0-9a-fA-F]{7,40}$ ]] || expected=2
  check "F-084 SHA $sha" "$expected" "$(run_capture "$r" "$t" "$r/err")"
done

if [ "$fails" -ne 0 ]; then
  echo "check-commit-block: $fails ca FAIL"; exit 1
fi
echo "check-commit-block: tất cả ca đều qua."
