#!/usr/bin/env bash
# Test cho scripts/next-id.sh (T-538). Chạy tay: ./scripts/next-id.test.sh
# Mọi repo, nhánh và worktree ở đây dựng trong thư mục tạm.

set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/next-id.sh"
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
code() { awk '{ print $1 }'; }        # chỉ lấy cột mã
next() { (cd "$R" && bash "$SCRIPT" "$@" 2>&1); }

echo "[test] next-id.sh"

R="$TMP/repo"
mkdir -p "$R/work" "$R/docs/product"
git -C "$R" init -q
git -C "$R" config user.email t@t
git -C "$R" config user.name t
git -C "$R" config commit.gpgsign false
cat > "$R/work/backlog.md" <<'E'
- [x] T-101 **việc đã xong**
- [ ] T-103 **việc đang mở** — xem khối mẫu `T-999: khối`
<a id="t-103"></a>
### T-103 — mô tả
Ví dụ trong văn bản: T-998, ADR-900, F-900, U-900.
E
printf '<a id="t-090"></a>\n### T-090 — cũ\n' > "$R/work/backlog_archive.md"
printf '## ADR-003 — a\n\n### ADR-005 — tiêu đề bậc ba\n\nnhắc tới ADR-901\n' > "$R/docs/decisions.md"
printf '### F-003 — a\n\nnhắc tới F-901\n' > "$R/work/findings.md"
printf '### Đang mở\n- **U-002** — hỏi\n| ~~U-004 — đã đóng | x |\nnhắc tới U-901\n' > "$R/docs/product/99-unknowns.md"
git -C "$R" add -A && git -C "$R" commit -qm "nền"
git -C "$R" branch -M chung

# 1 — bốn loại, chỉ tính chỗ khai mã
eq "1 bốn mã kế tiếp, câu nhắc tới không tính" "T-104 ADR-006 F-004 U-005" "$(next | code | tr '\n' ' ' | sed 's/ $//')"
has "1 nói nơi thấy mã cao nhất" "sau T-103 (HEAD)" "$(next T)"
eq "1 nêu một loại thì in một dòng" "ADR-006" "$(next ADR | code)"
eq "1 chỉ đọc, không để lại gì" "không" "$([ -e "$R/.git/lean-ai-ids" ] && echo có || echo không)"

# 2 — nhánh chưa nhập
git -C "$R" checkout -q -b lane-a
printf -- '- [ ] T-110 **việc của lane a**\n' >> "$R/work/backlog.md"
git -C "$R" commit -qam "thêm việc"
git -C "$R" checkout -q chung
eq "2 mã khai ở nhánh chưa nhập" "T-111" "$(next T | code)"
has "2 nêu tên nhánh" "nhánh lane-a" "$(next T)"

# 3 — sổ sửa dở ở một worktree khác (vụ ADR-177: hai phiên cùng lấy một số khi chưa ai commit)
git -C "$R" worktree add -q -b lane-b "$TMP/lane b" chung
sleep 1
printf '## ADR-009 — đang viết\n' >> "$TMP/lane b/docs/decisions.md"
eq "3 quyết định chưa commit ở worktree khác" "ADR-010" "$(next ADR | code)"
has "3 nêu worktree ấy" "chưa commit ở $TMP/lane b" "$(next ADR)"

# 4 — đầu worktree không thuộc nhánh nào
git -C "$R" worktree add -q --detach "$TMP/roi" chung
printf '### F-050 — thấy ở worktree rời\n' >> "$TMP/roi/work/findings.md"
git -C "$TMP/roi" commit -qam "thêm finding"
eq "4 commit ở worktree rời, không nhánh nào giữ" "F-051" "$(next F | code)"

# 5 — riêng T: file scope, tên nhánh, subject, tên thư mục
mkdir -p "$TMP/lane b/work/scope"
printf 'be/\n' > "$TMP/lane b/work/scope/T-120.txt"
eq "5 file scope" "T-121" "$(next T | code)"
git -C "$R" branch codex/T-130-thu
eq "5 tên nhánh, kể cả sau dấu /" "T-131" "$(next T | code)"
git -C "$R" branch tam lane-a
git -C "$TMP/roi" commit -q --allow-empty -m "T-140: việc làm thẳng"
git -C "$R" branch giu "$(git -C "$TMP/roi" rev-parse HEAD)"
eq "5 subject của commit" "T-141" "$(next T | code)"
git -C "$R" worktree add -q --detach "$TMP/T-150" chung
eq "5 tên thư mục worktree" "T-151" "$(next T | code)"

# 6 — giữ chỗ
eq "6 giữ chỗ chỉ in mã" "T-151" "$(next --take T)"
eq "6 lần sau nhận mã khác" "T-152" "$(next --take T)"
has "6 bản chỉ đọc thấy chỗ đã giữ" "T-153" "$(next T)"
has "6 nói ai giữ" "đang được giữ chỗ: $R" "$(next T)"
eq "6 gọi từ worktree khác cũng thấy" "T-153" "$(cd "$TMP/lane b" && bash "$SCRIPT" T | code)"

# 7 — tám phiên gọi cùng lúc
for i in 1 2 3 4 5 6 7 8; do next --take U > "$TMP/u.$i" & done
wait
eq "7 tám phiên cùng lúc nhận tám mã khác nhau" "8" "$(cat "$TMP"/u.? | sort -u | grep -c '^U-')"

# 8 — gọi sai
next XYZ >/dev/null; eq "8 loại lạ thì từ chối" "2" "$?"
next --take >/dev/null; eq "8 --take phải nêu loại" "2" "$?"

if [ "$fails" -ne 0 ]; then
  echo "next-id.test: FAIL ($fails ca)"
  exit 1
fi
echo "next-id.test: OK"
