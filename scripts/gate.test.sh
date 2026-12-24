#!/usr/bin/env bash
# Test cho nhãn của scripts/gate.sh (T-084).
#
# Chạy tay:  ./scripts/gate.test.sh
# verify.sh tự chạy mọi scripts/*.test.sh.
#
# Mỗi ca dựng một repo git tạm, chép gate.sh THẬT vào, và thay các script con
# bằng bản giả in đúng chữ và thoát đúng mã mà ca cần. Nhờ vậy test không bao
# giờ gọi lại gate.sh hay verify.sh thật (không đệ quy), và chứng minh điều T-084
# hứa: nhãn chỉ ĐỌC output của cổng con — exit code và điều kiện đạt/đỏ giữ
# nguyên.
# Riêng F-080 dùng reconcile.sh thật với dữ liệu mẫu: thêm bất biến không có
# câu/dòng §2.1 trong lượt chỉ đổi .md phải đỏ ở Gate 1i, không cần Docker.

set -uo pipefail

GATE="$(cd "$(dirname "$0")" && pwd)/gate.sh"
TMPROOT="$(mktemp -d)"
trap 'rm -rf "$TMPROOT"' EXIT
fails=0

# Repo mẫu dựng một lần rồi chép cho từng ca: dựng lại từ đầu tốn vài chục tiến trình mỗi ca (T-536).
template() { # template <thư mục mẫu> <hàm dựng> <thư mục đích>
  [ -d "$1" ] || "$2" "$1"
  cp -R "$1" "$3"
}
newrepo() { # newrepo <tên> [codes] → repo tạm, mọi cổng giả đều xanh và im như thật
  local d="$TMPROOT/$1"
  template "$TMPROOT/_mau" build_repo "$d"
  if [ "${2:-}" = codes ]; then
    cp "$(dirname "$GATE")/reconcile.sh" "$d/scripts/reconcile.sh"
    mkdir -p "$d/quality" "$d/db/reconcile" "$d/master_plan" "$d/docs/product/2-db"
    printf '### I-001\n' > "$d/quality/invariants.md"
    printf '%s\n' '-- @@ I-001/1 — mẫu' 'SELECT 1;' > "$d/db/reconcile/i001.sql"
    : > "$d/db/reconcile/qd.sql"
    printf '%s\n' '| Múi giờ | `Asia/Ho_Chi_Minh` |' '| Giờ bán | 06:00–18:00 |' > "$d/master_plan/shop-facts.md"
    printf '%s\n' '### QD-01' '```sql' 'SELECT 1;' '```' > "$d/docs/product/2-db/01-quy-uoc-du-lieu.md"
    printf '### 2.1 Mệnh đề chưa có câu\n' > "$d/docs/product/2-db/09-doi-chieu-bat-bien.md"
    git -C "$d" add -A >/dev/null 2>&1 && git -C "$d" commit -qm codes >/dev/null 2>&1
  fi
  printf '%s' "$d"
}
build_repo() { # build_repo <thư mục>
  local d="$1"
  mkdir -p "$d/scripts" "$d/docs"
  git -C "$d" init -q
  git -C "$d" config user.email t@t
  git -C "$d" config user.name t
  echo "# a" > "$d/docs/a.md"
  echo "x" > "$d/code.txt"
  cp "$GATE" "$d/scripts/gate.sh"
  stub "$d" check-scope.sh 0 "check-scope: work/scope.txt has no patterns — scope not declared, skipping"
  stub "$d" check-links.sh 0 "check-links: OK — mọi đường dẫn trong tài liệu chỉ đường đều mở được."
  stub "$d" check-doc-status.sh 0 "check-doc-status: xanh — 10 khối, 2 mã U-XXX, 1 chuyển tiếp hợp lệ."
  stub "$d" check-phase-boundary.sh 0 "check-phase-boundary: không file .md nào đổi ở a hay b, skipping"
  stub "$d" check-schema-names.sh 0 "check-schema-names: PASS — 2 bảng ở migration, 2 bảng tài liệu nhắc, comm -3 rỗng"
  stub "$d" check-write-paths.sh 0 "check-write-paths: PASS — 0 ô ghi, 0 cửa, 0 file đã soát"
  stub "$d" check-api-contract.sh 0 "check-api-contract: PASS — hợp đồng 0.1.0; 0 đường gọi ở hợp đồng, 0 ở code"
  stub "$d" check-gin-imports.sh 0 "check-gin-imports: PASS"
  stub "$d" reconcile.sh 0 "reconcile: PASS"
  stub "$d" verify.sh 0 "=== Lean AI Engineering Verification ===
[db] skipped — nothing under db/ changed
[time] be-static 2s
[test] /abs/scripts/x.test.sh
[test] x.sh
  ok   ca 1
x.test: OK
[time] test:x.test.sh 3s
Verification passed."
  stub "$d" check-commit-block.sh 0 ""
  git -C "$d" add -A >/dev/null 2>&1 && git -C "$d" commit -qm init >/dev/null 2>&1
}

stub() { # stub <repo> <script> <exit> <output> — verify.sh --stamps của bản giả luôn im: không phần nào thiếu dấu
  printf '#!/usr/bin/env bash\n[ "${1:-}" != --stamps ] || exit 0\ncat <<'"'"'__OUT__'"'"'\n%s\n__OUT__\nexit %s\n' "$4" "$3" > "$1/scripts/$2"
  chmod +x "$1/scripts/$2"
}

OUT="" ERR="" RC=0
run() { # run <repo> [--hook|--full] — gom stdout+stderr vào $OUT, exit vào $RC
  local r="$1" stdout="$TMPROOT/stdout" stderr="$TMPROOT/stderr"; shift
  if [ "${1:-}" = "--hook" ]; then
    (cd "$r" && printf '{"transcript_path":"x"}' | bash ./scripts/gate.sh --hook >"$stdout" 2>"$stderr")
  else
    (cd "$r" && bash ./scripts/gate.sh "$@" </dev/null >"$stdout" 2>"$stderr")
  fi
  RC=$?
  OUT="$(cat "$stdout" "$stderr")"
  ERR="$(cat "$stderr")"
}

ok()   { echo "  ok   $1"; }
bad()  { echo "  FAIL $1"; printf '%s\n' "$OUT" | sed 's/^/       | /'; fails=$((fails + 1)); }
has()  { if printf '%s\n' "$OUT" | grep -qF -- "$2"; then ok "$1"; else bad "$1 — thiếu: $2"; fi; }
hasnt(){ if printf '%s\n' "$OUT" | grep -qF -- "$2"; then bad "$1 — không được có: $2"; else ok "$1"; fi; }
haserr(){ if printf '%s\n' "$ERR" | grep -qF -- "$2"; then ok "$1"; else bad "$1 — thiếu trên stderr: $2"; fi; }
matches(){ if printf '%s\n' "$OUT" | grep -Eq -- "$2"; then ok "$1"; else bad "$1 — thiếu mẫu: $2"; fi; }
rc()   { if [ "$RC" = "$2" ]; then ok "$1 (exit $RC)"; else bad "$1 — mong exit $2, nhận $RC"; fi; }

# Mọi dòng ở cột 0 mang ĐÚNG MỘT nhãn; không dòng nào mở đầu bằng chữ trạng
# thái cũ; dòng thụt lề là chi tiết.
labels() { # labels <tên ca>
  local badl
  badl="$(printf '%s\n' "$OUT" | grep -v '^[[:space:]]' | grep -v '^$' |
    grep -Ev '^(PASS|FAIL|SKIP|NOTE)  [^ ]' || true)"
  local twice
  twice="$(printf '%s\n' "$OUT" | grep -E '^(PASS|FAIL|SKIP|NOTE)  +[^ ]+( [0-9a-z]+)? +(PASS|FAIL|SKIP|NOTE)\b' || true)"
  if [ -z "$badl" ] && [ -z "$twice" ]; then ok "$1: mọi dòng cột 0 mang đúng một nhãn"
  else bad "$1: dòng không nhãn hoặc hai nhãn: $badl$twice"; fi
}

echo "[test] gate.sh — nhãn PASS · FAIL · SKIP · NOTE"

# 1 — chỉ tài liệu đổi, mọi cổng xanh: cổng không chạy là SKIP, không là PASS.
r="$(newrepo docs)"
echo "# b" >> "$r/docs/a.md"
run "$r"
rc "1 chỉ tài liệu đổi" 0
labels "1"
has   "1 scope chưa khai là SKIP"       "SKIP  Gate 3   check-scope — work/scope.txt has no patterns — scope not declared"
has   "1 links đạt là PASS"             "PASS  Gate 1b  check-links — mọi đường dẫn"
has   "1 doc-status đạt là PASS"        "PASS  Gate 1c  check-doc-status — 10 khối"
has   "1 Gate 1d không file là SKIP"    "SKIP  Gate 1d  check-phase-boundary"
has   "1 verify bỏ qua là SKIP"         "SKIP  Gate 1   verify — chỉ tài liệu đổi"
has   "1 dòng tổng là PASS"             "PASS  gate     không cổng nào đỏ"
has   "1 so mã chạy cả lượt tài liệu"   "PASS  Gate 1i  reconcile"
matches "1 thời gian đủ chín cổng"      '^    thời gian [0-9]+s — Gate 3 [0-9]+s · Gate 1b [0-9]+s · Gate 1c [0-9]+s · Gate 1d [0-9]+s · Gate 1e [0-9]+s · Gate 1f [0-9]+s · Gate 1g [0-9]+s · Gate 1h [0-9]+s · Gate 1i [0-9]+s$'
hasnt "1 không có thời gian Gate 1"      "    Gate 1:"
hasnt "1 không còn chữ skipping"        "skipping"
hasnt "1 không còn chữ xanh —"          "xanh —"
hasnt "1 không còn chữ OK —"            ": OK —"

# 1b — git bọc ngoặc kép tên file có dấu cách (T-535): vẫn là tài liệu nếu nằm dưới docs/, vẫn là code nếu không.
r="$(newrepo quoted)"
echo x > "$r/docs/ảnh có dấu cách.png"
run "$r"
rc "1b tài liệu có dấu cách" 0
has   "1b dưới docs/ vẫn là tài liệu"   "SKIP  Gate 1   verify — chỉ tài liệu đổi"
git -C "$r" add -A && git -C "$r" commit -qm anh
git -C "$r" mv "docs/ảnh có dấu cách.png" "docs/ảnh đổi tên.png"
run "$r"
has   "1b đổi tên trong docs/ vẫn là tài liệu" "SKIP  Gate 1   verify — chỉ tài liệu đổi"
echo x > "$r/mã có dấu cách.txt"
run "$r"
has   "1b ngoài docs/ vẫn là code"      "PASS  Gate 1   verify —"

# 1i — reconcile thật: chỉ thêm mã vào tài liệu vẫn bị cổng tĩnh bắt.
r="$(newrepo codes codes)"
run "$r"
rc "1i cây mẫu đủ mã" 0
labels "1i cây mẫu đủ mã"
has "1i PASS giữ đúng một nhãn" "PASS  Gate 1i  mã I-0xx — comm -3 rỗng"
printf '### I-047\n' >> "$r/quality/invariants.md"
run "$r"
rc "1i thêm invariant chỉ trong .md" 2
labels "1i thiếu mã"
has "1i đỏ ở cổng mới" "FAIL  Gate 1i  mã I-0xx — I-047 chưa có câu"
has "1i vẫn bỏ qua verify" "SKIP  Gate 1   verify — chỉ tài liệu đổi"

# 2 — code đổi, verify đạt nhưng db-check bỏ qua: hai cổng, hai nhãn khác nhau.
r="$(newrepo code)"
echo "y" >> "$r/code.txt"
run "$r"
rc "2 code đổi, verify đạt" 0
labels "2"
has   "2 db-check bỏ qua là SKIP"       "SKIP  Gate 1   db — nothing under db/ changed"
has   "2 verify đạt là PASS, đếm test"  "PASS  Gate 1   verify — 1 file scripts/*.test.sh chạy, đều qua"
matches "2 thời gian có Gate 1"        '^    thời gian [0-9]+s — .* · Gate 1 [0-9]+s$'
has   "2 bước Gate 1 và test"           "    Gate 1: be-static 2s · test 3s (1 file)"
has   "2 test chậm nhất"                "    test chậm nhất: x.test.sh 3s"
has   "2 chi tiết ẩn có đếm và chỗ xem" "dòng chi tiết ẩn — chạy ./scripts/verify.sh để xem)"
hasnt "2 chi tiết test không lộ"        "ok   ca 1"

# 3 — lời nhắc không chặn: NOTE, chi tiết của nó vẫn hiện, gate vẫn đạt.
r="$(newrepo note)"
stub "$r" check-scope.sh 0 "check-scope: note — file chưa được git theo dõi, nằm ngoài scope (không chặn gate):
  ? tmp/x.md
  Nếu file nào trong số này do chính task vừa tạo ra: đưa vào scope, hoặc xoá đi.
check-scope: OK — all tracked changes within declared scope."
echo "# b" >> "$r/docs/a.md"
run "$r"
rc "3 note không chặn" 0
labels "3"
has   "3 note là NOTE"                  "NOTE  Gate 3   check-scope — file chưa được git theo dõi"
has   "3 chi tiết của NOTE hiện"        "      ? tmp/x.md"
has   "3 cùng cổng vẫn có PASS"         "PASS  Gate 3   check-scope — all tracked changes within declared scope."

# 4 — cổng đỏ tự in FAIL: FAIL, chi tiết đủ, exit 2 như cũ.
r="$(newrepo fail)"
stub "$r" check-scope.sh 1 "check-scope: FAIL — files changed outside the scope declared in work/scope.txt:
  - code.txt
Revert them, or update work/scope.txt if the task scope genuinely changed."
echo "# b" >> "$r/docs/a.md"
run "$r"
rc "4 cổng đỏ giữ exit 2" 2
labels "4"
has   "4 dòng đầu là FAIL tổng"         "FAIL  gate     có cổng đỏ"
has   "4 cổng đỏ là FAIL"               "FAIL  Gate 3   check-scope — files changed outside"
has   "4 chi tiết của FAIL hiện"        "    Revert them, or update work/scope.txt"
has   "4 cổng khác vẫn chạy và in"      "PASS  Gate 1b  check-links"
haserr "4 thời gian gate đỏ trên stderr" "    thời gian "

# 5 — cổng đỏ không in dòng trạng thái nào (dạng của Gate 1d): FAIL chung + chi tiết.
r="$(newrepo pb)"
stub "$r" check-phase-boundary.sh 1 "Gate 1d — một pha đang đặt tên thứ pha sau sở hữu:
docs/x.md:3:CREATE TABLE t"
echo "# b" >> "$r/docs/a.md"
run "$r"
rc "5 Gate 1d đỏ" 2
labels "5"
has   "5 FAIL chung kèm mã thoát"       "FAIL  Gate 1d  check-phase-boundary.sh — thoát mã 1"
has   "5 chi tiết hiện"                 "    docs/x.md:3:CREATE TABLE t"

# 6 — nhãn theo EXIT, không theo chữ: in "OK" mà thoát 1 vẫn là FAIL.
r="$(newrepo liar)"
stub "$r" check-links.sh 1 "check-links: OK — mọi đường dẫn trong tài liệu chỉ đường đều mở được."
echo "# b" >> "$r/docs/a.md"
run "$r"
rc "6 exit 1 thắng chữ OK" 2
labels "6"
has   "6 là FAIL"                       "FAIL  Gate 1b  check-links — mọi đường dẫn"
hasnt "6 không PASS nào cho cổng ấy"    "PASS  Gate 1b"

# 7 — verify đỏ: FAIL, toàn bộ output hiện (không ẩn gì).
r="$(newrepo vfail)"
stub "$r" verify.sh 1 "=== Lean AI Engineering Verification ===
[test] /abs/scripts/x.test.sh
  FAIL ca 2 — sai
[time] test:x.test.sh 4s"
echo "y" >> "$r/code.txt"
run "$r"
rc "7 verify đỏ" 2
labels "7"
has   "7 FAIL chung"                    "FAIL  Gate 1   verify.sh — thoát mã 1"
has   "7 chi tiết đỏ hiện"              "      FAIL ca 2 — sai"
hasnt "7 không nói ẩn chi tiết"         "chi tiết ẩn"
haserr "7 thời gian Gate 1 trên stderr" "    Gate 1: test 4s (1 file)"
haserr "7 test chậm nhất trên stderr"   "    test chậm nhất: x.test.sh 4s"

# 7b — Gate 1 đỏ vì một phần (T-559): phần tự báo đạt giữ PASS, chỉ phần hỏng là FAIL.
r="$(newrepo vpart)"
stub "$r" verify.sh 1 "fe-check: apigen PASS — schema.ts khớp hợp đồng
fe-check: PASS
be-check: PASS — mọi test backend đều đạt (42/42 gói)
  ca đỏ của db
db-check: FAIL — 2 ca đỏ"
echo "y" >> "$r/code.txt"
run "$r"
rc "7b một phần đỏ thì cả cổng đỏ" 2
labels "7b"
has   "7b be xanh là PASS"              "PASS  Gate 1   be-check — mọi test backend đều đạt"
has   "7b apigen xanh là PASS"          "PASS  Gate 1   fe-check — apigen PASS"
has   "7b db đỏ là FAIL"                "FAIL  Gate 1   db-check — 2 ca đỏ"
has   "7b chi tiết vẫn hiện"            "      ca đỏ của db"
hasnt "7b không FAIL cho phần xanh"     "FAIL  Gate 1   be-check"
stub "$r" verify.sh 1 "fe-check: PASS
[test] /abs/scripts/x.test.sh
  FAIL ca 2 — sai
[test] FAIL — 1/3 file đỏ: x.test.sh"
run "$r"
rc "7b file test đỏ" 2
has   "7b fe xanh, file test đỏ: fe là PASS" "PASS  Gate 1   fe-check"
has   "7b nêu file test đỏ"             "FAIL  Gate 1   test — 1/3 file đỏ: x.test.sh"
stub "$r" verify.sh 1 "be-check: PASS — mọi test backend đều đạt (42/42 gói)"
run "$r"
rc "7b không phần nào báo đỏ mà thoát 1" 2
has   "7b khi ấy chữ PASS không được tin" "FAIL  Gate 1   be-check — mọi test backend"
hasnt "7b không PASS nào cho Gate 1"    "PASS  Gate 1 "

# 8 — Gate 7 (hook) chặn: FAIL trên stderr, exit giữ nguyên.
r="$(newrepo g7)"
stub "$r" check-commit-block.sh 2 "commit-block: turn này chưa giao nội dung commit (CLAUDE.md §6.1).
Đang có thay đổi git theo dõi mà chưa commit:
   M docs/a.md"
echo "# b" >> "$r/docs/a.md"
run "$r" --hook
rc "8 Gate 7 giữ exit 2" 2
labels "8"
has   "8 Gate 7 là FAIL"                "FAIL  Gate 7   commit-block — turn này chưa giao nội dung commit"
has   "8 chi tiết hiện"                 "    Đang có thay đổi git theo dõi mà chưa commit:"

# 9 — Gate 7 im (đã giao khối): gate đạt, không dòng Gate 7 nào.
r="$(newrepo g7ok)"
echo "# b" >> "$r/docs/a.md"
run "$r" --hook
rc "9 Gate 7 im" 0
hasnt "9 không dòng Gate 7"             "Gate 7"

# 10 — chỉ lấy ba file test chậm nhất, cộng đủ thời gian và giữ số file verify đếm.
r="$(newrepo slow)"
stub "$r" verify.sh 0 "[time] be-static 20s
[time] fe-rules 1s
[time] fe-check 150s
[test] /abs/scripts/a.test.sh
[time] test:a.test.sh 9s
[test] /abs/scripts/b.test.sh
[time] test:b.test.sh 20s
[test] /abs/scripts/c.test.sh
[time] test:c.test.sh 1s
[test] /abs/scripts/d.test.sh
[time] test:d.test.sh 10s
Verification passed."
echo "y" >> "$r/code.txt"
run "$r"
rc "10 bốn file test, gate xanh" 0
labels "10"
has "10 số file đếm như trước" "PASS  Gate 1   verify — 4 file scripts/*.test.sh chạy, đều qua"
has "10 tổng bước Gate 1" "    Gate 1: be-static 20s · fe-rules 1s · fe-check 150s · test 40s (4 file)"
has "10 đúng ba test chậm nhất theo thứ tự" "    test chậm nhất: b.test.sh 20s · d.test.sh 10s · a.test.sh 9s"
hasnt "10 test thứ tư không vào top" "c.test.sh 1s"

# 10b — db-check tự đo từng khối; Gate 1 giữ tổng và đếm đúng file test.
r="$(newrepo db_times)"
stub "$r" verify.sh 0 "[db] scripts/db-check.sh
[time] db-check:setup 3s
[time] db-check:migration-up 40s
[time] db-check:reconcile 8s
[time] db-check 51s
[test] /abs/scripts/a.test.sh
[time] test:a.test.sh 2s
[test] /abs/scripts/b.test.sh
[time] test:b.test.sh 4s
Verification passed."
echo "y" >> "$r/code.txt"
run "$r"
rc "10b db-check có thời gian từng khối" 0
labels "10b"
has "10b verify vẫn đếm hai file test" "PASS  Gate 1   verify — 2 file scripts/*.test.sh chạy, đều qua"
has "10b Gate 1 có khối, tổng và test" "    Gate 1: db-check:setup 3s · db-check:migration-up 40s · db-check:reconcile 8s · db-check 51s · test 6s (2 file)"
has "10b chỉ file test nằm trong danh sách chậm nhất" "    test chậm nhất: b.test.sh 4s · a.test.sh 2s"
hasnt "10b không có nhãn riêng cho khối db-check" "PASS  Gate 1   db-check:"

# 11 — phần chưa kiểm là NOTE ở Gate 1 và lên dòng tổng; phần đã có dấu là PASS (T-536, F-092).
r="$(newrepo unchecked)"
stub "$r" verify.sh 0 "[time] be-static 2s
[fe] đã kiểm — fe-check.sh xanh lúc 2026-12-23 10:00 (79 giây) trên đúng nội dung này
[test] CHƯA KIỂM — bản ở HEAD, 6/22 file scripts/*.test.sh
[be] CHƯA KIỂM — nội dung đổi trong lúc chạy, kết quả không tính cho bản đang có
Verification passed."
echo "y" >> "$r/code.txt"
run "$r"
rc "11 gõ tay, còn phần chưa kiểm: không chặn" 0
labels "11"
has "11 phần đã có dấu là PASS" "PASS  Gate 1   fe — đã kiểm — fe-check.sh xanh lúc 2026-12-23 10:00"
has "11 phần chưa kiểm là NOTE" "NOTE  Gate 1   test — CHƯA KIỂM — bản ở HEAD, 6/22 file"
has "11 dòng tổng nêu đủ tên và lý do" "PASS  gate     không cổng nào đỏ, nhưng CHƯA KIỂM: test (bản ở HEAD) · be (nội dung đổi trong lúc chạy) — ./scripts/gate.sh --full chạy nốt"
has "11 PASS verify không đếm test" "PASS  Gate 1   verify — các bước đã chạy đều qua"
hasnt "11 không nói test đã chạy" "file scripts/*.test.sh chạy"
has "11 giữ thời gian bước đã chạy" "    Gate 1: be-static 2s"
hasnt "11 không có test chậm nhất" "test chậm nhất:"

# 11b — file test chạy song song: báo giờ thật của cả nhóm cạnh tổng của từng file.
r="$(newrepo test_wall)"
stub "$r" verify.sh 0 "[test] /abs/scripts/a.test.sh
[time] test:a.test.sh 20s
[test] /abs/scripts/b.test.sh
[time] test:b.test.sh 15s
[time] tests 21s
Verification passed."
echo "y" >> "$r/code.txt"
run "$r"
rc "11b hai file test song song" 0
has "11b giờ thật và tổng" "    Gate 1: test 21s (2 file song song, cộng lại 35s)"
run "$r" --sai
rc "11c lựa chọn lạ bị từ chối" 2
has "11c nói dùng gì" "không có lựa chọn --sai"

# 12 — verify.sh thật trong repo tạm: toàn bộ script, một test riêng, hoặc không test.
newverifyrepo() { # newverifyrepo <tên>
  template "$TMPROOT/_mau_verify" build_verify_repo "$TMPROOT/$1"
  printf '%s' "$TMPROOT/$1"
}
build_verify_repo() { # build_verify_repo <thư mục>
  local d="$1"
  mkdir -p "$d/scripts/hooks" "$d/quality"
  git -C "$d" init -q
  git -C "$d" config user.email t@t
  git -C "$d" config user.name t
  cp "$(dirname "$GATE")/verify.sh" "$(dirname "$GATE")/gate-stamp.sh" "$d/scripts/"
  local test_name
  for test_name in fe-check.test.sh check-write-paths.test.sh check-sqlcgen.test.sh reconcile.test.sh be-check.test.sh probe.test.sh; do
    printf '#!/usr/bin/env bash\necho "[probe] %s ran"\n' "$test_name" > "$d/scripts/$test_name"
    chmod +x "$d/scripts/$test_name"
  done
  echo base > "$d/code.txt"
  echo base > "$d/quality/invariants.md"
  git -C "$d" add -A && git -C "$d" commit -qm init
}
runverify() {
  local d="$1"
  shift
  VOUT="$(cd "$d" && bash ./scripts/verify.sh "$@" 2>&1)"
  VRC=$?
}
r="$(newverifyrepo verify_triggers)"
echo changed >> "$r/code.txt"
runverify "$r"
if [ "$VRC" = 0 ] && [[ "$VOUT" == *'[test] CHƯA KIỂM — bản ở HEAD, 6/6 file'* ]] && [[ "$VOUT" != *'[probe] '* ]]; then
  ok "12 ngoài mọi danh sách: không test nào chạy, và nói cả 6 chưa kiểm"
else bad "12 code ngoài danh sách phải bỏ qua test"; printf '%s\n' "$VOUT" | sed 's/^/       | verify: /'; fi
r="$(newverifyrepo verify_scripts)"
echo '# changed' >> "$r/scripts/verify.sh"
runverify "$r"
count="$(printf '%s\n' "$VOUT" | grep -c '^\[test\] /' || true)"
if [ "$VRC" = 0 ] && [ "$count" = 6 ] && [[ "$VOUT" == *'[probe] probe.test.sh ran'* ]] && [[ "$VOUT" != *'CHƯA KIỂM'* ]]; then
  ok "12 scripts/ đổi: cả 6 test chạy, không phần nào còn thiếu"
else bad "12 scripts/ đổi phải chạy cả 6 test"; fi
r="$(newverifyrepo verify_hook)"
echo hook > "$r/scripts/hooks/new-hook"
runverify "$r"
count="$(printf '%s\n' "$VOUT" | grep -c '^\[test\] /' || true)"
if [ "$VRC" = 0 ] && [ "$count" = 6 ] && [[ "$VOUT" != *'CHƯA KIỂM'* ]]; then
  ok "12 hook mới: cả 6 test chạy"
else bad "12 hook mới phải chạy cả 6 test"; fi
r="$(newverifyrepo verify_fe)"
mkdir -p "$r/fe/src"; echo changed > "$r/fe/src/a.ts"
runverify "$r"
count="$(printf '%s\n' "$VOUT" | grep -c '^\[test\] /' || true)"
if [ "$VRC" = 0 ] && [ "$count" = 1 ] && [[ "$VOUT" == *'[probe] fe-check.test.sh ran'* ]] && [[ "$VOUT" == *'[test] CHƯA KIỂM — bản ở HEAD, 5/6 file'* ]]; then
  ok "12 chỉ fe/: chỉ fe-check chạy, 5 file kia được nêu là chưa kiểm"
else bad "12 chỉ fe/ phải chạy riêng fe-check"; fi
r="$(newverifyrepo verify_owner)"
echo changed >> "$r/quality/invariants.md"
runverify "$r"
count="$(printf '%s\n' "$VOUT" | grep -c '^\[test\] /' || true)"
if [ "$VRC" = 0 ] && [ "$count" = 1 ] && [[ "$VOUT" == *'[probe] be-check.test.sh ran'* ]] && [[ "$VOUT" == *'[test] CHƯA KIỂM — bản ở HEAD, 5/6 file'* ]]; then
  ok "12 chỉ quality/invariants.md: chỉ be-check chạy, 5 file kia được nêu là chưa kiểm"
else bad "12 chỉ quality/invariants.md phải chạy riêng be-check"; fi

# 13 — các file test chạy song song (T-535): hai test chờ nhau chỉ xanh khi cùng chạy, output không xen nhau.
pairtest() { # pairtest <repo> <tên mình> <tên bạn>
  cat > "$1/scripts/$2.test.sh" <<T
#!/usr/bin/env bash
echo "bat-dau $2"
touch "$TMPROOT/$2.dang-chay"
for i in \$(seq 1 100); do [ -e "$TMPROOT/$3.dang-chay" ] && break; sleep 0.1; done
[ -e "$TMPROOT/$3.dang-chay" ] || { echo "$2 chạy một mình"; exit 1; }
sleep 0.3
echo "ket-thuc $2"
T
  chmod +x "$1/scripts/$2.test.sh"
}
r="$(newverifyrepo verify_parallel)"
pairtest "$r" doi-a doi-b
pairtest "$r" doi-b doi-a
runverify "$r"
xen="$(printf '%s\n' "$VOUT" | grep -E '^(bat-dau|ket-thuc) ' | tr '\n' ' ')"
if [ "$VRC" = 0 ] && [ "$xen" = 'bat-dau doi-a ket-thuc doi-a bat-dau doi-b ket-thuc doi-b ' ]; then
  ok "13 hai test chờ nhau cùng xanh, output từng file liền khối"
else bad "13 file test phải chạy song song và không xen output (exit $VRC, thứ tự: $xen)"; fi
# Một file đỏ: các file khác vẫn chạy hết, verify đỏ, nêu đúng file và chỉ in output của file đỏ.
r="$(newverifyrepo verify_one_red)"
printf '#!/usr/bin/env bash\necho "ca hỏng ở đây"\nexit 3\n' > "$r/scripts/hong.test.sh"
chmod +x "$r/scripts/hong.test.sh"
runverify "$r"
count="$(printf '%s\n' "$VOUT" | grep -c '^\[time\] test:' || true)"
if [ "$VRC" != 0 ] && [ "$count" = 7 ] && [[ "$VOUT" == *'ca hỏng ở đây'* ]] && [[ "$VOUT" == *'[test] FAIL — 1/7 file đỏ: hong.test.sh'* ]] \
  && [[ "$VOUT" != *'[probe] '* ]] && [[ "$VOUT" != *'Verification passed.'* ]]; then
  ok "13 một file đỏ: cả 7 file chạy, nêu đúng file, chỉ in output của nó"
else bad "13 một file đỏ phải nêu đúng file (exit $VRC, $count file)"; printf '%s\n' "$VOUT" | sed 's/^/       | verify: /'; fi
# File test đọc một file ngoài đầu vào đã khai của nó: đỏ ngay, không để lại một dấu nói quá (F-093, T-547).
r="$(newverifyrepo verify_undeclared)"
printf '#!/usr/bin/env bash\ngrep -q base "$(dirname "$0")/../code.txt"\n' > "$r/scripts/doc-lau.test.sh"
runverify "$r"
if [ "$VRC" != 0 ] && [[ "$VOUT" == *'code.txt: No such file'* ]] && [[ "$VOUT" == *'1/7 file đỏ: doc-lau.test.sh'* ]]; then
  ok "13 file test đọc file chưa khai thì đỏ, nêu tên file ấy"
else bad "13 file test đọc file chưa khai phải đỏ (exit $VRC)"; printf '%s\n' "$VOUT" | sed 's/^/       | verify: /'; fi

# 14 — gate, verify và gate-stamp THẬT trên một repo có đủ be/ · fe/ · db/; chỉ bốn bộ kiểm nặng là giả và ghi
# lại mỗi lần được gọi. Đây là ca hồi quy của F-092: xanh phải nói đúng thứ đã kiểm (T-536, ADR-178).
mkdir -p "$TMPROOT/bin"
printf '#!/bin/sh\nexit 0\n' > "$TMPROOT/bin/go"; cp "$TMPROOT/bin/go" "$TMPROOT/bin/gofmt"
chmod +x "$TMPROOT/bin/go" "$TMPROOT/bin/gofmt"
PATH="$TMPROOT/bin:$PATH"
CALLS="$TMPROOT/calls"
fullrepo() { # fullrepo <tên> → repo tạm với gate.sh, verify.sh, gate-stamp.sh thật
  local d name
  d="$(newrepo "$1")"
  mkdir -p "$d/be" "$d/fe" "$d/db/migrations"
  echo 'module x' > "$d/be/go.mod"; echo 'package x' > "$d/be/a.go"
  echo '{}' > "$d/fe/package.json"; echo 'select 1;' > "$d/db/migrations/1.up.sql"
  cp "$(dirname "$GATE")/verify.sh" "$(dirname "$GATE")/gate-stamp.sh" "$d/scripts/"
  for name in be fe db; do
    printf '#!/usr/bin/env bash\necho "%s only=${FE_CHECK_ONLY:-}" >> "%s"\n[ ! -x "%s/during" ] || "%s/during"\necho "%s-check: PASS — giả"\n' \
      "$name" "$CALLS" "$d/.git" "$d/.git" "$name" > "$d/scripts/$name-check.sh"
  done
  printf '#!/usr/bin/env bash\necho test >> "%s"\n' "$CALLS" > "$d/scripts/khac.test.sh"
  stub "$d" check-sqlcgen.sh 0 "check-sqlcgen: PASS"
  stub "$d" check-fe-rules.sh 0 "check-fe-rules: PASS"
  chmod +x "$d"/scripts/*.sh
  git -C "$d" add -A && git -C "$d" commit -qm 'du phan'
  : > "$CALLS"
  printf '%s' "$d"
}
calls() { # calls <tên ca> <danh sách mong đợi> — bộ kiểm nặng nào đã chạy từ lần xem trước
  local got; got="$(cut -d' ' -f1 "$CALLS" | tr '\n' ' ' | sed 's/ $//')"
  if [ "$got" = "$2" ]; then ok "$1: đã chạy [${2:-không gì}]"; else bad "$1: mong chạy [$2], thật [$got]"; fi
  : > "$CALLS"
}
r="$(fullrepo stamps)"
run "$r"
rc "14 cây sạch chưa từng kiểm" 0
labels "14"
calls "14 cây sạch, gõ tay" ""
has "14 cây sạch chưa kiểm thì dòng tổng nói ra" "không cổng nào đỏ, nhưng CHƯA KIỂM: fe (bản ở HEAD) · test (bản ở HEAD) · be (bản ở HEAD) · db (bản ở HEAD)"
FE_CHECK_ONLY=apigen run "$r" --full
rc "14 --full" 0
[ "$(grep -c 'only=$' "$CALLS")" = 3 ] && ok "14 biến thu hẹp phép kiểm không lọt vào" || bad "14 FE_CHECK_ONLY lọt vào bộ kiểm: $(cat "$CALLS")"
calls "14 --full chạy đủ, phần rẻ trước" "fe test be db"
hasnt "14 --full xong không còn phần nào thiếu" "CHƯA KIỂM"
run "$r" --full
calls "14 --full lần hai, nội dung không đổi" ""
has "14 nói lúc đã kiểm" "PASS  Gate 1   be — đã kiểm — be-check.sh xanh lúc 20"
echo '// sua' >> "$r/be/a.go"
run "$r"
rc "14 sửa be/" 0
calls "14 sửa be/ chỉ kiểm be" "be"
git -C "$r" commit -qam 'sua be'
run "$r"
calls "14 commit xong bản đã kiểm" ""
hasnt "14 commit xong bản đã kiểm thì không thiếu gì" "CHƯA KIỂM"
echo '// chua kiem' >> "$r/be/a.go"; git -C "$r" commit -qam 'chua kiem'
run "$r"
has "14 commit bản chưa kiểm: cây sạch mà vẫn bị nêu (F-092)" "nhưng CHƯA KIỂM: be (bản ở HEAD)"
echo '# ghi chú' >> "$r/docs/a.md"
run "$r"
has "14 lượt chỉ đổi tài liệu cũng nêu" "nhưng CHƯA KIỂM: be (bản ở HEAD)"
has "14 và không chạy bước tĩnh" "SKIP  Gate 1   verify — chỉ tài liệu đổi"
calls "14 lượt chỉ đổi tài liệu" ""
(cd "$r" && bash ./scripts/verify.sh --only be > /dev/null 2>&1)
calls "14 --only be" "be"
only="$(fullrepo only)"
(cd "$only" && bash ./scripts/verify.sh --only fe,db > /dev/null 2>&1)
calls "14 --only bỏ qua phần không được gọi tên, dù nó cũng chưa kiểm" "fe db"
runverify "$only" --only be,la
[ "$VRC" = 2 ] && [[ "$VOUT" == *'--only be,test'* ]] && ok "14 --only với tên lạ: từ chối và in cách dùng" || bad "14 --only tên lạ phải bị từ chối (exit $VRC)"
calls "14 --only với tên lạ" ""
# Bộ kiểm đỏ thì không có dấu; sửa cây trong lúc chạy cũng thế.
printf '#!/usr/bin/env bash\necho "ca đỏ"; exit 1\n' > "$r/.git/during"; chmod +x "$r/.git/during"
sed 's/^\[ ! -x/set -e; &/' "$r/scripts/fe-check.sh" > "$r/x" && cat "$r/x" > "$r/scripts/fe-check.sh" && rm "$r/x"
echo '{ }' > "$r/fe/package.json"
run "$r"
rc "14 bộ kiểm đỏ" 2
rm "$r/.git/during"; : > "$CALLS"
run "$r"
rc "14 chạy lại sau khi hết đỏ" 0
calls "14 lượt đỏ không để lại dấu: fe chạy lại, các phần sau nó cũng chưa có dấu" "fe test"
printf '#!/usr/bin/env bash\necho "// ai do sua" >> "%s/be/a.go"\n' "$r" > "$r/.git/during"; chmod +x "$r/.git/during"
echo '// lan nua' >> "$r/be/a.go"
run "$r"
rm "$r/.git/during"
has "14 cây đổi trong lúc chạy thì không đóng dấu" "CHƯA KIỂM: be (nội dung đổi trong lúc chạy)"
: > "$CALLS"; run "$r"
calls "14 và lượt sau phải kiểm lại" "be"
# Sửa phần khác trong lúc một phần đang chạy: không được nói theo ảnh chụp lúc đầu (F-093). `during` chạy ở mọi bộ
# kiểm giả, nên nó tự xoá mình sau lần đầu.
during_once() { printf '#!/usr/bin/env bash\nrm "$0"\n%s\n' "$1" > "$r/.git/during"; chmod +x "$r/.git/during"; }
r="$(fullrepo while_running)"
run "$r" --full; : > "$CALLS"
mkdir -p "$r/docs/product/1-system-design"; echo '# YC' > "$r/docs/product/1-system-design/04-yeu-cau-du-lieu.md"   # chỉ db đọc
during_once "echo '// xen vao' >> '$r/be/a.go'"
run "$r" --full
calls "14 sửa be/ trong lúc db đang chạy" "db"
has "14 be đã nói là đã kiểm thì phải rút lại" "nhưng CHƯA KIỂM: be (nội dung đổi trong lúc chạy)"
echo '{ "a": 1 }' > "$r/fe/package.json"
during_once "echo '// xen nua' >> '$r/be/a.go'"
run "$r"
calls "14 sửa be/ trong lúc fe đang chạy: be chạy trên bản mới" "fe be"
hasnt "14 và không còn gì thiếu" "CHƯA KIỂM"
echo '// sua be' >> "$r/be/a.go"
during_once "echo '- YC-01' >> '$r/docs/product/1-system-design/04-yeu-cau-du-lieu.md'"
run "$r"
calls "14 sửa đầu vào của db trong lúc be đang chạy: db chạy trên bản mới" "be db"
# Hai bước tĩnh canh đầu vào (F-093): bộ kiểm đọc file chưa khai, và quy ước code soi be/ mà không cần database.
printf 'package x\nvar a = "../docs/a.md"\n' > "$r/be/a_test.go"
run "$r"
rc "14 bộ kiểm đọc file chưa khai" 2
haserr "14 nêu file ấy" "be đọc docs/a.md  ← be/a_test.go"
printf 'package x\n' > "$r/be/a_test.go"
mkdir -p "$r/docs/product/2-db"; echo '# quy ước' > "$r/docs/product/2-db/a.md"
sed 's/^echo "db only/[ "${1:-}" != --sh-only ] || { echo "FAIL QC-16 (sh):"; exit 1; }\n&/' "$r/scripts/db-check.sh" > "$r/x" \
  && cat "$r/x" > "$r/scripts/db-check.sh" && rm "$r/x"
: > "$CALLS"
run "$r"
rc "14 quy ước code hỏng ở be/" 2
haserr "14 nêu quy ước ấy" "FAIL  Gate 1   QC-16"
calls "14 mà không cần dựng database" ""
(cd "$r" && bash ./scripts/verify.sh --only be > "$TMPROOT/only.out" 2>&1); rc=$?
[ "$rc" != 0 ] && grep -q 'FAIL QC-16' "$TMPROOT/only.out" && ok "14 --only cũng chấm quy ước code" || bad "14 --only bỏ qua quy ước code (exit $rc)"
git -C "$r" add -A; git -C "$r" commit -qm 'quy uoc hong'
run "$r"
rc "14 commit rồi, cây sạch: quy ước code hỏng vẫn đỏ" 2
haserr "14 cây sạch vẫn nêu quy ước ấy" "QC-16"

# 14b — hai phiên cùng cần be-check (F-088): chạy lần lượt; phiên chờ mà nội dung vừa được kiểm thì không chạy lại.
r="$(fullrepo turns)"
git -C "$r" worktree add -q "$TMPROOT/turns-hai" HEAD
printf '#!/usr/bin/env bash\necho bat-dau >> "%s"; sleep 1; echo ket-thuc >> "%s"\n' "$CALLS" "$CALLS" > "$r/.git/during"
chmod +x "$r/.git/during"
two() { # hai worktree chạy --only be cùng lúc; output ở $TMPROOT/two.a, two.b
  : > "$CALLS"
  (cd "$r" && bash ./scripts/verify.sh --only be > "$TMPROOT/two.a" 2>&1) &
  (cd "$TMPROOT/turns-hai" && bash ./scripts/verify.sh --only be > "$TMPROOT/two.b" 2>&1) &
  wait
}
two
[ "$(grep -c bat-dau "$CALLS")" = 1 ] && ok "14b cùng nội dung: chỉ một phiên chạy" || bad "14b cùng nội dung mà chạy $(grep -c bat-dau "$CALLS") lần"
grep -q '^\[be\] đã kiểm' "$TMPROOT/two.a" "$TMPROOT/two.b" && ok "14b phiên chờ nhận dấu của phiên kia" || bad "14b phiên chờ không nhận dấu"
grep -q '^\[be\] chờ .*be · ' "$TMPROOT/two.a" "$TMPROOT/two.b" && ok "14b phiên chờ nói đang chờ ai" || bad "14b phiên chờ im lặng"
echo '// a' >> "$r/be/a.go"; echo '// b' >> "$TMPROOT/turns-hai/be/a.go"
two
[ "$(grep -vE '^be ' "$CALLS" | tr '\n' ' ')" = 'bat-dau ket-thuc bat-dau ket-thuc ' ] \
  && ok "14b khác nội dung: hai lần chạy không chồng nhau" || bad "14b hai lần chạy chồng nhau: $(tr '\n' ' ' < "$CALLS")"
# Phiên giữ lượt bị giết mà bộ kiểm con còn chạy: lượt vẫn của nó. Con chết nốt thì phiên sau vào được ngay.
printf '#!/usr/bin/env bash\necho $$ > "%s"; exec sleep 60\n' "$TMPROOT/giu.pid" > "$r/.git/during"
echo '// c' >> "$r/be/a.go"
(cd "$r" && exec bash ./scripts/verify.sh --only be > /dev/null 2>&1) & holder=$!
for i in $(seq 1 100); do [ -s "$TMPROOT/giu.pid" ] && break; sleep 0.1; done
kill -9 "$holder" 2>/dev/null; wait "$holder" 2>/dev/null
echo '// d' >> "$TMPROOT/turns-hai/be/a.go"; started=$SECONDS
(cd "$TMPROOT/turns-hai" && GATE_LOCK_WAIT=30 bash ./scripts/verify.sh --only be > "$TMPROOT/two.b" 2>&1) & waiter=$!
for i in $(seq 1 100); do grep -q '^\[be\] chờ' "$TMPROOT/two.b" 2>/dev/null && break; sleep 0.1; done
grep -q '^\[be\] chờ' "$TMPROOT/two.b" && ok "14b bộ kiểm con còn chạy thì vẫn giữ lượt" || bad "14b mất lượt khi bộ kiểm con còn chạy"
printf '#!/usr/bin/env bash\n' > "$r/.git/during"
kill "$(cat "$TMPROOT/giu.pid")" 2>/dev/null
wait "$waiter"
[ $((SECONDS - started)) -lt 25 ] && ! grep -q 'chạy luôn' "$TMPROOT/two.b" && grep -q 'be-check: PASS' "$TMPROOT/two.b" \
  && ok "14b tiến trình cuối kết thúc là nhả lượt, không có khoá cũ" || bad "14b khoá còn lại: $(cat "$TMPROOT/two.b")"
: > "$CALLS"

# 15 — chế độ hook (F-091): không chạy bộ kiểm nặng, chặn đúng một lần cho mỗi nội dung, tự dừng trước hạn.
r="$(fullrepo hook)"
run "$r" --full; : > "$CALLS"
echo '// sua' >> "$r/be/a.go"
run "$r" --hook
rc "15 nội dung chưa kiểm chặn lượt" 2
labels "15"
calls "15 hook không chạy bộ kiểm nặng" ""
haserr "15 nêu phần và lý do" "chưa được kiểm: be (đang đổi so với HEAD)"
haserr "15 nêu đúng lệnh phải chạy" "./scripts/verify.sh --only be rồi đọc kết quả"
run "$r" --hook
rc "15 cùng nội dung thì không chặn lần hai" 0
has "15 nhưng vẫn nói chưa kiểm" "nhưng CHƯA KIỂM: be (đang đổi so với HEAD)"
echo '// sua tiep' >> "$r/be/a.go"
stub "$r" check-commit-block.sh 2 "commit-block: turn này chưa giao nội dung commit (CLAUDE.md §6.1)."
run "$r" --hook
rc "15 nội dung mới lại chặn" 2
haserr "15 Gate 7 và lời chưa kiểm nói cùng lượt (Gate 7)" "FAIL  Gate 7   commit-block"
haserr "15 Gate 7 và lời chưa kiểm nói cùng lượt (dấu)" "chưa được kiểm: test (đang đổi so với HEAD) · be (đang đổi so với HEAD)"
git -C "$r" checkout -q -- scripts
(cd "$r" && bash ./scripts/verify.sh --only be > /dev/null 2>&1)
run "$r" --hook
rc "15 kiểm xong thì hook qua" 0
hasnt "15 kiểm xong thì không nêu gì" "CHƯA KIỂM"
echo '// vao thang' >> "$r/be/a.go"; git -C "$r" commit -qam 'chua kiem'
run "$r" --hook
rc "15 bản ở HEAD chưa kiểm cũng chặn một lần" 2
haserr "15 nói rõ là bản ở HEAD" "chưa được kiểm: be (bản ở HEAD)"
OUT="$(cd "$r" && printf '{"stop_hook_active": true}' | bash ./scripts/gate.sh --hook 2>&1)"; RC=$?
rc "15 lượt đang tiếp tục vì hook thì thôi" 0
[ -z "$OUT" ] && ok "15 và im" || bad "15 lượt đang tiếp tục vẫn in"
# Một script con treo: hook tự dừng, nói ra, và không để lại tiến trình.
printf '#!/usr/bin/env bash\necho $$ > "%s"\nsleep 60\n' "$TMPROOT/treo.pid" > "$r/scripts/check-links.sh"
started=$SECONDS
GATE_HOOK_LIMIT=2 run "$r" --hook
rc "15 quá hạn thì chặn, không im" 2
haserr "15 quá hạn nói chưa kiểm xong" "FAIL  gate     CHƯA KIỂM XONG — hook tự dừng ở giây 2"
[ $((SECONDS - started)) -lt 30 ] && ok "15 dừng ngay, không chờ script treo" || bad "15 dừng quá chậm: $((SECONDS - started)) giây"
if kill -0 "$(cat "$TMPROOT/treo.pid")" 2>/dev/null; then bad "15 script treo còn sống"; else ok "15 script treo đã bị dừng theo"; fi

echo
if [ "$fails" -eq 0 ]; then
  echo "gate.test: tất cả ca đều qua."
else
  echo "gate.test: $fails ca FAIL."
  exit 1
fi
