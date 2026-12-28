#!/usr/bin/env bash
# Test hàm chọn project rác, dấu giữ, chia file, chấm dấu xanh (F-082), so khoá ngoại thiếu chỉ mục (QC-19) và
# ngoại lệ thứ tự cột khi lùi (TKK-04, ADR-170) của db-check, không cần Docker; dấu sau tiền tố NOTICE vẫn được nhận.
# Nạp đúng định nghĩa từ db-check.sh để phép kiểm không trôi khỏi code chạy thật. Cuối file: chế độ --sh-only (T-547).
set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/db-check.sh"
eval "$(sed -n '/^db_check_stale_pid() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_kept() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_proof_assign() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_test_green() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_fk_index_compare() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_down_order_tables() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_down_order_lint() {$/,/^}$/p' "$SCRIPT")"
eval "$(sed -n '/^db_check_relax_order() {$/,/^}$/p' "$SCRIPT")"
if ! declare -F db_check_stale_pid >/dev/null || ! declare -F db_check_kept >/dev/null ||
   ! declare -F db_check_proof_assign >/dev/null || ! declare -F db_check_test_green >/dev/null ||
   ! declare -F db_check_fk_index_compare >/dev/null || ! declare -F db_check_down_order_tables >/dev/null ||
   ! declare -F db_check_down_order_lint >/dev/null || ! declare -F db_check_relax_order >/dev/null; then
  echo "db-check: FAIL — không nạp được hàm chọn project, dấu giữ, chia file và chấm dấu xanh"
  exit 1
fi

fails=0
check_pid() { # check_pid <tên project> <PID mong đợi>
  local name="$1" expected="$2" actual
  if actual="$(db_check_stale_pid "$name")" && [ "$actual" = "$expected" ]; then
    echo "  ok   $name → PID $actual"
  else
    echo "  FAIL $name — mong PID $expected, nhận '$actual'"
    fails=$((fails + 1))
  fi
}
check_reject() { # check_reject <tên project>
  local name="$1" actual
  if actual="$(db_check_stale_pid "$name")"; then
    echo "  FAIL $name — không được nhận PID '$actual'"
    fails=$((fails + 1))
  else
    echo "  ok   $name → từ chối"
  fi
}
check_kept() { # check_kept <tên ca> <project> <thư mục dấu> <exit mong đợi>
  local name="$1" project="$2" dir="$3" expected="$4" actual
  if db_check_kept "$project" "$dir"; then actual=0; else actual=1; fi
  if [ "$actual" = "$expected" ]; then
    echo "  ok   $name (exit $actual)"
  else
    echo "  FAIL $name — mong exit $expected, nhận $actual"
    fails=$((fails + 1))
  fi
}

echo "=== db-check.sh: chọn project rác ==="
check_pid banhcuon_check_123_be_1700000000_42 123
check_pid banhcuon_check_123_1700000000_42 123
check_pid banhcuon_check_123 123
check_reject banhcuon
check_reject banhcuon_check
check_reject banhcuon_check_0_1_2
check_reject banhcuon_check_abc

echo "=== db-check.sh: dấu giữ ==="
TMPROOT="$(mktemp -d)"
trap 'rm -rf "$TMPROOT"' EXIT
kept_dir="$TMPROOT/lean-ai-kept-db"
mkdir -p "$kept_dir"
project=banhcuon_check_123_be_1700000000_42
check_kept "chưa có dấu" "$project" "$kept_dir" 1
: > "$kept_dir/${project}_khac"
check_kept "tên khác có cùng tiền tố" "$project" "$kept_dir" 1
: > "$kept_dir/$project"
check_kept "đúng tên có dấu" "$project" "$kept_dir" 0
check_kept "tên khác không có dấu" "${project}_nua" "$kept_dir" 1

echo "=== db-check.sh: chia file lỗi theo phiên ==="
files=(f1 f2 f3 f4 f5 f6 f7 f8 f9 f10)
check_assignment() { # check_assignment <tên ca> <số phiên> <kết quả mong đợi> <file>...
  local name="$1" jobs="$2" expected="$3" actual
  shift 3
  actual="$(db_check_proof_assign "$jobs" "$@")"
  if [ "$actual" = "$expected" ]; then
    echo "  ok   $name"
  else
    echo "  FAIL $name — phân chia sai"
    diff -u <(printf '%s\n' "$expected") <(printf '%s\n' "$actual") || :
    fails=$((fails + 1))
  fi
}
four_jobs="$(printf '1\tf1\n2\tf2\n3\tf3\n4\tf4\n1\tf5\n2\tf6\n3\tf7\n4\tf8\n1\tf9\n2\tf10\n')"
one_job="$(printf '1\t%s\n' "${files[@]}")"
check_assignment "10 file × 4 phiên: đủ, không trùng, lệch tối đa 1 (3/3/2/2)" 4 "$four_jobs" "${files[@]}"
check_assignment "N=1: mọi file ở phiên 1" 1 "$one_job" "${files[@]}"
check_assignment "N=9 > 3 file: chỉ dùng phiên 1–3" 9 "$(printf '1\tf1\n2\tf2\n3\tf3\n')" "${files[@]:0:3}"
for invalid in 0 abc ''; do
  check_assignment "N='$invalid' không hợp lệ: dùng phiên 1" "$invalid" "$one_job" "${files[@]}"
done

echo "=== db-check.sh: dấu xanh bị NOTICE chen (F-082) ==="
check_green() {
  local name="$1" marker="$2" output="$3" expected="$4" actual=0
  db_check_test_green "$marker" "$output" || actual=$?
  if [ "$actual" = "$expected" ]; then
    echo "  ok   $name (exit $actual)"
  else
    echo "  FAIL $name — mong exit $expected, nhận $actual"
    fails=$((fails + 1))
  fi
}
check_green "NOTICE chen trước dấu" CHAT12 $'psql:<stdin>:CHAT12_TEST_GREEN\n238: NOTICE: mẫu' 0
check_green "không có dấu" CHAT12 'psql:<stdin>:238: NOTICE: mẫu' 1
check_green "dấu là đuôi chữ khác" CHAT12 'XCHAT12_TEST_GREEN' 1
for marker in CHAT12 CHAT30 CHAT35 T146 T175 T267 T270 T566 T583; do
  check_green "$marker đứng riêng một dòng" "$marker" "${marker}_TEST_GREEN" 0
done
check_green "sai dấu của bước khác" CHAT12 'CHAT30_TEST_GREEN' 1
check_green "dấu không ở cuối dòng" CHAT12 'CHAT12_TEST_GREEN_extra' 1
check_green "NOTICE có số dòng và dấu cách (F-085)" CHAT35 'psql:<stdin>:333: CHAT35_TEST_GREEN' 0
check_green "chữ thường rồi dấu cách trước dấu" CHAT12 'foo CHAT12_TEST_GREEN' 1
check_green "dấu cách nhưng không phải tiền tố psql" CHAT12 'x: CHAT12_TEST_GREEN' 1

echo "=== db-check.sh: khoá ngoại thiếu chỉ mục so với file miễn (QC-19, T-423) ==="
check_fk() { # check_fk <tên ca> <danh sách thiếu> <nội dung file miễn> <đầu ra mong đợi>
  local name="$1" actual
  printf '%s' "$2" > "$TMPROOT/fk-missing"; printf '%s' "$3" > "$TMPROOT/fk-ignore"
  actual="$(db_check_fk_index_compare "$TMPROOT/fk-missing" "$TMPROOT/fk-ignore")"
  if [ "$actual" = "$4" ]; then
    echo "  ok   $name"
  else
    echo "  FAIL $name"; diff -u <(printf '%s\n' "$4") <(printf '%s\n' "$actual") || :
    fails=$((fails + 1))
  fi
}
ign=$'# đầu file\n\na_fkey   # lý do a\nb_fkey # lý do b\n'
check_fk "khớp: rỗng" $'a_fkey\nb_fkey\n' "$ign" ""
check_fk "khoá mới thiếu dòng miễn" $'a_fkey\nb_fkey\nc_fkey\n' "$ign" \
  "khoá ngoại thiếu chỉ mục, không có dòng miễn: c_fkey"
check_fk "dòng miễn hết khớp" $'a_fkey\n' "$ign" \
  "dòng miễn hết khớp (khoá đã có chỉ mục hay không còn) — xoá dòng: b_fkey"
check_fk "dòng miễn không lý do" $'a_fkey\nb_fkey\n' $'a_fkey   # lý do a\nb_fkey\n' \
  "dòng miễn thiếu lý do sau #: b_fkey"
check_fk "dòng miễn có # mà lý do trắng" $'a_fkey\nb_fkey\n' $'a_fkey   # lý do a\nb_fkey   #   \n' \
  "dòng miễn thiếu lý do sau #: b_fkey"
check_fk "dòng miễn lặp" $'a_fkey\nb_fkey\n' "$ign"$'a_fkey # lần hai\n' "dòng miễn lặp: a_fkey"
check_fk "danh sách thiếu rỗng, file miễn rỗng" "" "" ""
# File miễn thật: mọi dòng có lý do, không dòng lặp (so với chính các tên của nó).
real="$(dirname "$SCRIPT")/db-check-fk-index.ignore"
check_fk "file miễn thật tự khớp" "$(grep -vE '^[[:space:]]*(#|$)' "$real" | awk '{print $1}')"$'\n' "$(cat "$real")" ""

echo "=== db-check.sh: ngoại lệ thứ tự cột khi lùi (TKK-04, ADR-170) ==="
same() { # same <tên ca> <mong đợi: 0 giống · 1 khác> <ảnh trước> <ảnh sau> [bảng…]
  local name="$1" want="$2" a="$3" b="$4" got=1; shift 4
  diff -q <(printf '%s\n' "$a" | db_check_relax_order "$@") <(printf '%s\n' "$b" | db_check_relax_order "$@") >/dev/null && got=0
  if [ "$got" = "$want" ]; then echo "  ok   $name"; else echo "  FAIL $name — mong $want, nhận $got"; fails=$((fails + 1)); fi
}
truoc=$'CREATE TABLE shop.k (\n    id bigint NOT NULL,\n    d text,\n    e text\n);\nGRANT SELECT ON TABLE shop.k TO r;\nGRANT UPDATE(d) ON TABLE shop.k TO r;\nGRANT UPDATE(e) ON TABLE shop.k TO r;\nCREATE TABLE shop.o (\n    a int,\n    b int\n);'
sau=$'CREATE TABLE shop.k (\n    id bigint NOT NULL,\n    e text,\n    d text\n);\nGRANT SELECT ON TABLE shop.k TO r;\nGRANT UPDATE(e) ON TABLE shop.k TO r;\nGRANT UPDATE(d) ON TABLE shop.k TO r;\nCREATE TABLE shop.o (\n    a int,\n    b int\n);'
same "chỉ lệch thứ tự cột và GRANT của bảng miễn: giống" 0 "$truoc" "$sau" k
same "không miễn bảng nào: khác" 1 "$truoc" "$sau"
same "miễn bảng khác: khác" 1 "$truoc" "$sau" o
same "bảng miễn lệch kiểu cột: vẫn khác" 1 "$truoc" "${sau/e text/e integer}" k
same "bảng miễn thiếu một GRANT: vẫn khác" 1 "$truoc" "${sau/GRANT UPDATE(d) ON TABLE shop.k TO r;$'\n'/}" k
same "bảng khác đổi thứ tự cột: vẫn khác" 1 "$truoc" "${sau/    a int,$'\n'    b int/    b int,$'\n'    a int}" k
check_out() { # check_out <tên ca> <mong đợi> <thực tế>
  if [ "$3" = "$2" ]; then echo "  ok   $1"; else echo "  FAIL $1"; diff -u <(printf '%s\n' "$2") <(printf '%s\n' "$3") || :; fails=$((fails + 1)); fi
}
mkdir -p "$TMPROOT/mig"; : > "$TMPROOT/mig/20990101000000_bo.up.sql"
printf '# đầu\n\n20990101000000_bo  k  # bỏ cột\n' > "$TMPROOT/down-ign"
check_out "bảng miễn của đúng bước" "k" "$(db_check_down_order_tables 20990101000000_bo "$TMPROOT/down-ign")"
check_out "bước khác không miễn" "" "$(db_check_down_order_tables 20990101000001_khac "$TMPROOT/down-ign")"
check_out "file miễn đúng khuôn: rỗng" "" "$(db_check_down_order_lint "$TMPROOT/down-ign" "$TMPROOT/mig")"
printf '20990101000000_bo  k\n20990101000009_mat  k  # không còn bước\n20990101000000_bo  # thiếu bảng\n' > "$TMPROOT/down-bad"
check_out "dòng thiếu lý do, bước không còn, thiếu bảng" $'dòng miễn thiếu lý do sau #: 20990101000000_bo k\ndòng miễn hết khớp (không còn bước) — xoá dòng: 20990101000009_mat k\ndòng miễn thiếu bảng: 20990101000000_bo' \
  "$(db_check_down_order_lint "$TMPROOT/down-bad" "$TMPROOT/mig")"
check_out "file miễn thật đúng khuôn với migration thật" "" \
  "$(db_check_down_order_lint "$(dirname "$SCRIPT")/db-check-down-order.ignore" "$(dirname "$SCRIPT")/../db/migrations")"

# --sh-only (F-093, T-547): khối sh của tài liệu chạy riêng; khối sql bị bỏ qua, và không đụng tới docker.
sh_only() { # sh_only <tên ca> <exit> <output mong đợi> <khối sh>
  local d="$TMPROOT/sh-only" out rc
  mkdir -p "$d/docs/product/2-db" "$d/bin"
  printf '#!/bin/sh\necho docker bị gọi; exit 1\n' > "$d/bin/docker"; chmod +x "$d/bin/docker"
  printf '%s\n' '### QC-01 — có sql' '```sql' 'SELECT 1;' '```' '### QC-16 — có sh' '```sh' "$4" '```' '### QD-01' '```sh' 'echo sai' '```' \
    > "$d/docs/product/2-db/10.md"
  git -C "$d" init -q 2>/dev/null
  out="$(cd "$d" && PATH="$d/bin:$PATH" bash "$SCRIPT" --sh-only 2>&1)"; rc=$?
  check_out "$1" "$2: $3" "$rc: $out"
}
sh_only "--sh-only: khối in rỗng thì qua" 0 "PASS QC-16 (sh) — rỗng" 'true'
sh_only "--sh-only: khối in ra gì thì đỏ" 1 $'FAIL QC-16 (sh):\n     t.Skip' 'echo t.Skip'

if [ "$fails" -ne 0 ]; then
  echo "db-check: $fails ca FAIL"
  exit 1
fi
echo "db-check: tất cả ca đều qua."
