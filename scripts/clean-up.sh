#!/usr/bin/env bash
# Worktree, nhánh và file scope đã xong việc: liệt kê, và dọn khi chủ repo gõ lệnh (T-538). Mặc định CHỈ IN.
#
# Chạy tay:  ./scripts/clean-up.sh            in cái dọn được, cái giữ lại và vì sao giữ
#            ./scripts/clean-up.sh --all      như trên, nêu đủ tên thay vì tám ví dụ mỗi lý do
#            ./scripts/clean-up.sh --apply    in lại danh sách, hỏi một câu ở terminal, gõ XOA thì mới dọn
#
# VÌ SAO CÓ: ngày 2026-12-23 repo có 303 worktree, 266 nhánh, 304 file scope, gần hết của việc đã nhập. Không phiên AI
# nào được xoá (CLAUDE.md §6); hook post-commit chỉ in lệnh gỡ cho từng việc, và không ai gõ hết từng ấy lệnh.
#
# DỌN ĐƯỢC KHI NÀO — phải đủ mọi điều; thiếu một điều thì giữ và nêu lý do
#   Worktree    không còn thay đổi nào (kể cả file chưa track) · HEAD đã nằm trong nhánh chung · không bị khoá · không
#               có file riêng git bỏ qua, trừ thứ sinh lại được (node_modules, .next, file scope…) · để yên đủ 24 giờ.
#   Nhánh       đã nằm trong nhánh chung · không worktree nào giữ, hoặc worktree giữ nó cũng dọn được · để yên đủ 24 giờ.
#   File scope  ở thư mục chính · việc đã tick và đã commit (có commit mang mã, hoặc dòng tick đã nằm trong
#               nhánh chung — cùng luật với archive-done.sh, T-552), hoặc không có dòng nào trong hai sổ việc và không còn nhánh
#               hay worktree cùng tên · không file nào đang đổi khớp pattern của nó · để yên đủ 24 giờ.
#   "Nhánh chung" là nhánh đang mở ở thư mục chính của repo. Nhánh ấy, main và master không bao giờ vào danh sách.
#   Số giờ đổi được bằng CLEAN_UP_HOURS.
#   Worktree còn thay đổi thì không bao giờ vào danh sách dọn, nhưng được chia hai: mọi nội dung của nó đã có trong lịch
#   sử nhánh chung (bản nháp của việc đã nhập bằng patch, bỏ đi không mất gì), hoặc còn thứ chưa có ở đâu khác.
#
# HAI LỚP CHẶN KHI DỌN
#   - --apply đòi có người ở terminal. Phiên AI không có terminal, nên nó chỉ xem được danh sách.
#   - Lệnh dọn không bao giờ kèm --force, nên git tự từ chối worktree hay nhánh vừa đổi sau khi danh sách được in.

set -uo pipefail

SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
HOURS="${CLEAN_UP_HOURS:-24}"
JOBS="${CLEAN_UP_JOBS:-6}"
LOST='mất thư mục nhưng commit chưa nhập'
SAVED='còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử'
# Thứ git bỏ qua mà dựng lại được bằng một lệnh. Mọi thứ khác git bỏ qua (.env, chứng chỉ, bản ghi tay) là file riêng.
REGEN='^((fe/)?(node_modules|\.next|out|build|coverage)/?|fe/next-env\.d\.ts|fe/.*\.tsbuildinfo|work/scope/.*|(.*/)?\.DS_Store)$'

recent() { # recent <đường dẫn>... — có cái nào đổi trong HOURS giờ qua không
  local p
  for p in "$@"; do
    [ -e "$p" ] || continue
    [ -z "$(find "$p" -maxdepth 0 -mmin "-$((HOURS * 60))" 2>/dev/null)" ] || return 0
  done
  return 1
}

# Mọi nội dung chưa commit ở worktree $1 (file trên đĩa và bản trong index) đã có trong lịch sử nhánh chung chưa.
# $CLEAN_UP_BLOBS là danh sách object đã xếp thứ tự. File nào git không băm được thì coi như chưa có.
in_history() {
  local g=(git --no-optional-locks -c core.quotePath=false -C "$1") files hashes staged
  files="$({ "${g[@]}" diff --name-only --diff-filter=d HEAD; "${g[@]}" ls-files --others --exclude-standard; } 2>/dev/null | sort -u | grep .)"
  hashes="$(printf '%s\n' "$files" | grep . | "${g[@]}" hash-object --stdin-paths 2>/dev/null)"
  [ "$(printf '%s\n' "$hashes" | grep -c .)" -eq "$(printf '%s\n' "$files" | grep -c .)" ] || return 1
  staged="$("${g[@]}" diff-index --cached --diff-filter=d HEAD 2>/dev/null | awk '{ print $4 }')"
  [ -z "$(printf '%s\n%s\n' "$hashes" "$staged" | grep . | LC_ALL=C sort -u | LC_ALL=C comm -23 - "$CLEAN_UP_BLOBS")" ]
}

# --- Xét một mục; xargs gọi song song. Mỗi mục in một dòng: loại · nhóm · tên · nhánh · lý do · chi tiết ---------------
case "${1:-}" in --xet-*) [ -n "${2:-}" ] || exit 0 ;; esac   # xargs của GNU gọi một lần cả khi không có mục nào
if [ "${1:-}" = "--xet-worktree" ]; then
  IFS=$'\t' read -r merged branch locked sha path <<< "$2"
  say() { printf 'W\t%s\t%s\t%s\t%s\t%s\n' "$1" "$path" "$branch" "${2:-}" "${3:-}"; exit 0; }
  # Mất thư mục thì mục này chỉ còn giữ commit. Commit đã nhập thì bỏ được; chưa nhập thì bỏ là mất commit ấy.
  [ -d "$path" ] || { [ "$merged" = "1" ] && say mat; say giu "$LOST" "$(git log -1 --format='%h %s' "$sha" 2>/dev/null)"; }
  [ "$locked" = "-" ] || say giu "đang khoá"
  out="$(git --no-optional-locks -C "$path" -c core.quotePath=false status --porcelain --ignored 2>/dev/null)" \
    || say giu "git không đọc được"
  n="$(printf '%s\n' "$out" | grep -v '^!!' | grep -c .)"
  if [ "$n" -gt 0 ]; then
    [ "$merged" = "1" ] && in_history "$path" && say giu "$SAVED"
    say giu "còn thay đổi chưa commit, có nội dung chưa ở đâu khác"
  fi
  [ "$merged" = "1" ] || say giu "chưa nhập vào nhánh chung"
  private="$(printf '%s\n' "$out" | sed -n 's/^!! //p' | tr -d '"' | grep -vE "$REGEN" | head -1)"
  [ -z "$private" ] || say giu "có file riêng git bỏ qua" "$private"
  gd="$(git -C "$path" rev-parse --absolute-git-dir 2>/dev/null)" || say giu "git không đọc được"
  ! recent "$gd/logs/HEAD" "$gd/HEAD" "$gd/index" "$path" "$path/fe/.next" "$path"/work/scope/*.txt \
    || say giu "mới dùng trong $HOURS giờ"
  say don
fi
if [ "${1:-}" = "--xet-scope" ]; then
  # $2 = trạng thái trong sổ, $3 = mã; các file đang đổi ở biến môi trường CHANGED, mỗi dòng một file.
  say() { printf 'S\t%s\t%s\t-\t%s\n' "$1" "$id" "${2:-}"; exit 0; }
  IFS=$'\t' read -r state id <<< "$2"
  case "$state" in
    mo) say giu "việc chưa xong" ;;
    lane) say giu "không có dòng trong sổ, nhưng còn nhánh hay worktree cùng tên" ;;
    chuacommit) say giu "đã tick, dòng tick chưa commit và chưa thấy commit nào mang mã ấy" ;;
  esac
  ! recent "work/scope/$id.txt" || say giu "mới sửa trong $HOURS giờ"
  if [ -n "${CHANGED:-}" ]; then
    files=()
    while IFS= read -r f; do files+=("$f"); done <<< "$CHANGED"
    outside="$(bash "$(dirname "$SELF")/check-scope.sh" --match --task "$id" "${files[@]}" 2>/dev/null | grep -c .)"
    [ "$outside" -eq "${#files[@]}" ] || say giu "còn file đang đổi khớp pattern"
  fi
  [ "$state" = "xong" ] && say don "đã xong và đã commit"
  say don "không có dòng nào trong sổ"
fi

APPLY=0
SHOWN=8
case "${1:-}" in
  "") ;;
  --all) SHOWN=100000 ;;
  --apply) APPLY=1 ;;
  *) echo 'Cách dùng: ./scripts/clean-up.sh [--all | --apply]' >&2; exit 2 ;;
esac
if [ "$APPLY" -eq 1 ] && { [ ! -t 0 ] || [ ! -t 1 ]; }; then
  echo 'clean-up: --apply chỉ chạy khi có người ngồi ở terminal. Chưa xoá gì.' >&2
  exit 2
fi

here="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo 'clean-up: không ở trong repo git.' >&2; exit 2; }
main="$(git worktree list --porcelain | sed -n '1s/^worktree //p')"
cd "$main" || exit 2
target="$(git symbolic-ref --quiet --short HEAD)" || {
  echo "clean-up: thư mục chính $main không mở nhánh nào, nên không biết nhánh chung là nhánh nào. Dừng." >&2
  exit 2
}
common="$(cd "$(git rev-parse --git-common-dir)" && pwd)"

# --- Worktree ---------------------------------------------------------------------------------------------------------
list="$(git worktree list --porcelain | awk '
  /^worktree / { path = substr($0, 10); sha = ""; branch = "-"; locked = "-" }
  /^HEAD /     { sha = $2 }
  /^branch /   { branch = $2; sub(/^refs\/heads\//, "", branch) }
  /^locked/    { locked = "khoa" }
  /^$/ && path != "" { print sha "\t" branch "\t" locked "\t" path; path = "" }
  END { if (path != "") print sha "\t" branch "\t" locked "\t" path }
' | tail -n +2)"
# Commit chưa nằm trong nhánh chung, trong số mọi đầu nhánh và đầu worktree.
ahead="$({ printf '%s\n' "$list" | cut -f1 | grep .; git for-each-ref --format='%(objectname)' refs/heads; printf '^%s\n' "$target"; } |
  git rev-list --stdin 2>/dev/null)"

CLEAN_UP_BLOBS="$(mktemp)" || exit 2
export CLEAN_UP_BLOBS
trap 'rm -f "$CLEAN_UP_BLOBS"' EXIT
git rev-list --objects "$target" | cut -d' ' -f1 | LC_ALL=C sort -u > "$CLEAN_UP_BLOBS"

judged="$(
  printf '%s\n' "$list" | HERE="$here" awk -F'\t' '
    NR == FNR { if ($1 != "") ahead[$1] = 1; next }
    $4 != "" && $4 != ENVIRON["HERE"] { print (($1 in ahead) ? 0 : 1) "\t" $2 "\t" $3 "\t" $1 "\t" $4 }
  ' <(printf '%s\n' "$ahead"; echo) - | tr '\n' '\0' |
    CLEAN_UP_HOURS="$HOURS" xargs -0 -n1 -P "$JOBS" bash "$SELF" --xet-worktree
)"
[ "$here" = "$main" ] || judged="$judged"$'\n'"W	giu	$here	$(git -C "$here" symbolic-ref --quiet --short HEAD || echo -)	đang đứng ở đây"

# `git worktree prune` bỏ mọi mục mất thư mục một lượt, không chọn được. Còn một mục chưa nhập thì không gọi nó, và nhánh
# do các mục ấy giữ cũng chưa xoá được.
lost="$(printf '%s\n' "$judged" | grep -cF "	$LOST	")"

# --- Nhánh ------------------------------------------------------------------------------------------------------------
judge_branches() {
  local how b
  git for-each-ref --format='%(objectname)%09%(refname:short)' refs/heads |
    awk -F'\t' -v lost="$lost" '
      FILENAME == ARGV[1] { if ($1 != "") ahead[$1] = 1; next }
      FILENAME == ARGV[2] { if ($4 != "" && $4 != "-") held[$4] = $2; next }
      held[$2] == "don" || (held[$2] == "mat" && !lost) { print "cung\t" $2; next }
      held[$2] == "mat" { print "mat\t" $2; next }
      held[$2] != "" { next }
      { print (($1 in ahead) ? "chuanhap" : "xet") "\t" $2 }
    ' <(printf '%s\n' "$ahead"; echo) <(printf '%s\n' "$judged"; echo) - |
    while IFS=$'\t' read -r how b; do
      if [ "$b" = "$target" ] || [ "$b" = "main" ] || [ "$b" = "master" ]; then
        continue
      elif [ "$how" = "chuanhap" ]; then
        printf 'B\tgiu\t%s\t-\tchưa nhập vào nhánh chung\n' "$b"
      elif [ "$how" = "mat" ]; then
        printf 'B\tgiu\t%s\t-\tdo một mục mất thư mục giữ, mục ấy chưa bỏ được\n' "$b"
      elif [ "$how" = "xet" ] && recent "$common/logs/refs/heads/$b" "$common/refs/heads/$b"; then
        printf 'B\tgiu\t%s\t-\tmới đổi trong %s giờ\n' "$b" "$HOURS"
      else
        printf 'B\tdon\t%s\t-\t\n' "$b"
      fi
    done
}
branches="$(judge_branches)"

# --- File scope ở thư mục chính ---------------------------------------------------------------------------------------
judge_scopes() {
  local f alive
  alive="$(printf '%s\n%s\n' "$judged" "$branches" |
    awk -F'\t' '$2 == "giu" { n = split($3, a, "/"); print a[n]; if ($4 != "-") { n = split($4, a, "/"); print a[n] } }')"
  for f in work/scope/*.txt; do
    [ -f "$f" ] || continue
    f="${f##*/}"
    printf '%s\n' "${f%.txt}"
  done |
    awk '
      FILENAME == ARGV[1] { if (match($0, /^[A-Z][A-Z0-9]*-[0-9]+:/)) done[substr($0, 1, RLENGTH - 1)] = 1; next }
      FILENAME == ARGV[2] { if ($0 ~ /^- \[x\] /) { split(substr($0, 7), w, /[ \t]/); done[w[1]] = 1 } next }
      FILENAME == ARGV[3] { if ($0 ~ /^- \[[ x]\] /) { split(substr($0, 7), w, /[ \t]/); row[w[1]] = substr($0, 4, 1) } next }
      FILENAME == ARGV[4] { alive[$0] = 1; next }
      !($0 in row)   { print (($0 in alive) ? "lane" : "khong") "\t" $0; next }
      row[$0] != "x" { print "mo\t" $0; next }
      { print (($0 in done) ? "xong" : "chuacommit") "\t" $0 }
    ' <(git log --format=%s "$target") \
      <(for f in work/backlog_archive.md work/backlog.md; do git show "$target:$f" 2>/dev/null; done) <(cat work/backlog_archive.md work/backlog.md 2>/dev/null) <(printf '%s\n' "$alive") - |
    tr '\n' '\0' |
    CLEAN_UP_HOURS="$HOURS" xargs -0 -n1 -P "$JOBS" bash "$SELF" --xet-scope
}
scopes=""
if [ -d work/scope ] && [ -f work/backlog.md ]; then
  CHANGED="$(git --no-optional-locks -c core.quotePath=false status --porcelain -uall 2>/dev/null | cut -c4- | sed 's/.* -> //; s/^"//; s/"$//')"
  export CHANGED
  scopes="$(judge_scopes)"
fi

# --- In danh sách -----------------------------------------------------------------------------------------------------
all="$(printf '%s\n%s\n%s\n' "$judged" "$branches" "$scopes" | grep . | sort -t'	' -k1,1 -k3,3)"
pick() { printf '%s\n' "$all" | awk -F'\t' -v t="$1" -v g="$2" '$1 == t && $2 == g'; }
count() { pick "$1" "$2" | grep -c .; }
short() { sed "s|$(dirname "$main")/||g; s|$HOME/|~/|g"; }

show() { # show <loại> <tiêu đề khi dọn được>
  local n
  n="$(count "$1" don)"
  printf '\n%s: %s\n' "$2" "$n"
  pick "$1" don | awk -F'\t' '{ printf "  %s%s%s\n", $3, ($4 != "-" ? "  (nhánh " $4 ")" : ""), ($5 != "" ? "  — " $5 : "") }' | short
  pick "$1" giu | awk -F'\t' -v shown="$SHOWN" '
    { n[$5]++; if (n[$5] <= shown) ex[$5] = ex[$5] (ex[$5] == "" ? "" : ", ") $3 ($6 != "" ? " [" $6 "]" : "") }
    END { for (w in n) printf "  giữ %d — %s: %s%s\n", n[w], w, ex[w], (n[w] > shown ? " …" : "") }
  ' | sort | short
}

printf 'clean-up: nhánh chung là %s; để yên nghĩa là không đổi trong %s giờ.\n' "$target" "$HOURS"
show W "WORKTREE dọn được"
gone="$(count W mat)"
if [ "$gone" -gt 0 ] && [ "$lost" -gt 0 ]; then
  printf '  %s mục trỏ tới thư mục không còn tồn tại, chưa dọn được vì có mục chưa nhập đi cùng;' "$gone"
  printf ' không cần các commit nêu ở trên nữa thì gõ: git worktree prune\n'
  gone=0
elif [ "$gone" -gt 0 ]; then
  printf '  và %s mục trỏ tới thư mục không còn tồn tại (git worktree prune)\n' "$gone"
fi
if pick W giu | grep -qF "$SAVED"; then
  printf '  (nhóm "mọi nội dung đã có trong lịch sử" bỏ được bằng tay: git worktree remove --force <đường dẫn>; đủ tên: --all)\n'
fi
show B "NHÁNH dọn được"
show S "FILE SCOPE dọn được"

nw="$(count W don)"; nb="$(count B don)"; ns="$(count S don)"
total=$((nw + gone + nb + ns))
if [ "$total" -eq 0 ]; then
  printf '\nKhông có gì để dọn.\n'
  exit 0
fi
if [ "$APPLY" -eq 0 ]; then
  printf '\nChưa xoá gì. Chủ repo dọn đúng danh sách này bằng: ./scripts/clean-up.sh --apply\n'
  exit 0
fi

# --- Dọn: chỉ tới đây khi có người ở terminal --------------------------------------------------------------------------
printf '\nGõ XOA rồi Enter để dọn %s worktree, %s mục mất thư mục, %s nhánh, %s file scope; gõ gì khác thì thôi: ' "$nw" "$gone" "$nb" "$ns"
IFS= read -r answer
if [ "$answer" != "XOA" ]; then
  echo 'Không xoá gì.'
  exit 0
fi
fail=0
while IFS=$'\t' read -r _ _ path _; do
  [ -n "$path" ] || continue
  git worktree remove -- "$path" || fail=$((fail + 1))
done < <(pick W don)
[ "$gone" -eq 0 ] || git worktree prune || fail=$((fail + 1))
while IFS=$'\t' read -r _ _ b _; do
  [ -n "$b" ] || continue
  git branch -q -d -- "$b" || fail=$((fail + 1))
done < <(pick B don)
while IFS=$'\t' read -r _ _ id _; do
  [ -n "$id" ] || continue
  rm -- "work/scope/$id.txt" || fail=$((fail + 1))
done < <(pick S don)
printf 'Xong: đã dọn %s mục, %s mục git từ chối và được giữ nguyên.\n' "$((total - fail))" "$fail"
[ "$fail" -eq 0 ]
