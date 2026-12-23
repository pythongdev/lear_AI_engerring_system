#!/usr/bin/env bash
# Mã kế tiếp chưa ai dùng: việc (T), quyết định (ADR), finding (F), câu hỏi mở (U).
#
# Chạy tay:  ./scripts/next-id.sh             in cả bốn, chỉ đọc
#            ./scripts/next-id.sh ADR F       chỉ những loại nêu tên
#            ./scripts/next-id.sh --take T    in mã và GIỮ CHỖ: phiên khác gọi sau sẽ nhận mã khác
#
# VÌ SAO CÓ (T-538): mỗi lane đọc bản sổ của nhánh mình, nên hai phiên lấy cùng một số. Đã xảy ra với ADR-161
# (T-506) và ADR-177 (T-536 · T-541); mỗi lần là một lượt đổi số ở mọi chỗ đã nhắc tới.
#
# NHÌN ĐÂU
#   - Sổ ở HEAD, và ở mọi nhánh, mọi worktree có commit chưa nằm trong HEAD.
#   - Sổ đang sửa dở, chưa commit, của mọi worktree.
#   - Riêng T: thêm subject của mọi commit, tên nhánh, tên thư mục worktree, tên file scope.
#   - Những mã đã giữ chỗ.
# Chỉ tính chỗ KHAI mã (dòng sổ, neo, tiêu đề mục). Câu nhắc tới một mã không tính, nên ví dụ "T-999" trong văn bản
# không đẩy số lên.
#
# GIỮ CHỖ là một file rỗng nghĩa ở <thư mục git chung>/lean-ai-ids/<mã>, tạo kiểu "chỉ khi chưa có" nên hai phiên gọi
# cùng lúc vẫn nhận hai mã. Giữ rồi không dùng thì số ấy bỏ trống; sổ không cần liền số.

set -uo pipefail
export LC_ALL=C

usage() {
  echo 'Cách dùng: ./scripts/next-id.sh [T|ADR|F|U]...   hoặc   ./scripts/next-id.sh --take <loại>...' >&2
  exit 2
}

take=0
kinds=()
for a in "$@"; do
  case "$a" in
    --take) take=1 ;;
    T|ADR|F|U) kinds+=("$a") ;;
    *) usage ;;
  esac
done
if [ ${#kinds[@]} -eq 0 ]; then
  [ "$take" -eq 0 ] || usage
  kinds=(T ADR F U)
fi

root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo 'next-id: không ở trong repo git.' >&2; exit 2; }
cd "$root" || exit 2
common="$(cd "$(git rev-parse --git-common-dir)" && pwd)" || exit 2
taken="$common/lean-ai-ids"

BOOKS=(work/backlog.md work/backlog_archive.md docs/decisions.md work/findings.md docs/product/99-unknowns.md)

# Đọc nội dung sổ ở stdin, in "loại<TAB>số<TAB>nơi thấy" của mã lớn nhất mỗi loại.
declared() { # declared <nơi thấy>
  WHERE="$1" awk '
    function hit(kind, s) { gsub(/[^0-9]/, "", s); if (s + 0 > max[kind]) max[kind] = s + 0 }
    /^- \[[^]]\] \**T-[0-9]/       { match($0, /T-[0-9]+/);   hit("T", substr($0, RSTART, RLENGTH)); next }
    /^<a id="t-[0-9]+"/            { match($0, /t-[0-9]+/);   hit("T", substr($0, RSTART, RLENGTH)); next }
    /^### T-[0-9]/                 { match($0, /T-[0-9]+/);   hit("T", substr($0, RSTART, RLENGTH)); next }
    /^###? ADR-[0-9]/              { match($0, /ADR-[0-9]+/); hit("ADR", substr($0, RSTART, RLENGTH)); next }
    /^### F-[0-9]/                 { match($0, /F-[0-9]+/);   hit("F", substr($0, RSTART, RLENGTH)); next }
    /^(- |\| )[*~]*U-[0-9]/        { match($0, /U-[0-9]+/);   hit("U", substr($0, RSTART, RLENGTH)); next }
    END { for (k in max) printf "%s\t%d\t%s\n", k, max[k], ENVIRON["WHERE"] }
  '
}

# Tên (nhánh, thư mục, file scope, subject) ở stdin, mỗi dòng "tên<TAB>nơi thấy". Mã việc đứng đầu tên, hoặc ngay sau
# một dấu "/".
named() {
  awk -F'\t' '
    match($1, /(^|\/)[tT]-?[0-9][0-9][0-9]+/) {
      s = substr($1, RSTART, RLENGTH); gsub(/[^0-9]/, "", s)
      if (s + 0 > max) { max = s + 0; who = $2 }
    }
    END { if (max) printf "T\t%d\t%s\n", max, who }
  '
}

books_at() { # books_at <commit> — nội dung năm sổ ở commit ấy
  local b
  for b in "${BOOKS[@]}"; do printf '%s:%s\n' "$1" "$b"; done | git cat-file --batch 2>/dev/null
}

scan() {
  local path="" head="" line w b f
  local -a paths=() heads=() dirty=()

  books_at HEAD | declared "HEAD"

  while IFS= read -r line; do
    case "$line" in
      worktree\ *) path="${line#worktree }"; paths+=("$path") ;;
      HEAD\ *) head="${line#HEAD }"; heads+=("$head $path") ;;
    esac
  done < <(git worktree list --porcelain 2>/dev/null)

  # Đầu nhánh hay đầu worktree chưa nằm trong HEAD. Đầu đã nằm trong HEAD thì mã của nó đã ở sổ của HEAD.
  {
    git for-each-ref --format='%(objectname) nhánh %(refname:short)' refs/heads refs/remotes
    for line in ${heads[@]+"${heads[@]}"}; do printf '%s worktree %s\n' "${line%% *}" "${line#* }"; done
  } 2>/dev/null | awk '
    NR == FNR { ahead[$1] = 1; next }
    ($1 in ahead) && !($1 in done) { done[$1] = 1; print }
  ' <({ git for-each-ref --format='%(objectname)' refs/heads refs/remotes
        for line in ${heads[@]+"${heads[@]}"}; do printf '%s\n' "${line%% *}"; done
        printf '^HEAD\n'; } 2>/dev/null | git rev-list --stdin 2>/dev/null; echo) - |
  while IFS= read -r line; do
    books_at "${line%% *}" | declared "${line#* }"
  done

  # Sổ sửa dở: file mới hơn lần cuối HEAD của worktree ấy dịch chuyển. Bằng nhau tính cả, thừa còn hơn sót.
  for w in ${paths[@]+"${paths[@]}"}; do
    [ -d "$w" ] || continue
    if [ -f "$w/.git" ]; then
      IFS= read -r line < "$w/.git"
      f="${line#gitdir: }/logs/HEAD"
    else
      f="$w/.git/logs/HEAD"
    fi
    dirty=()
    for b in "${BOOKS[@]}"; do
      [ -f "$w/$b" ] || continue
      [ "$f" -nt "$w/$b" ] || dirty+=("$w/$b")
    done
    [ ${#dirty[@]} -eq 0 ] || cat "${dirty[@]}" 2>/dev/null | declared "chưa commit ở $w"
  done

  {
    for w in ${paths[@]+"${paths[@]}"}; do
      printf '%s\tworktree %s\n' "${w##*/}" "$w"
      for b in "$w"/work/scope/T-*.txt; do
        [ -f "$b" ] && printf '%s\tfile scope %s\n' "${b##*/}" "$b"
      done
    done
    git for-each-ref --format='%(refname:short)%09nhánh %(refname:short)' refs/heads refs/remotes 2>/dev/null
    git log --all --format='%s%x09commit %h' 2>/dev/null | grep -E '^T-[0-9]+:'
  } | named

  for f in "$taken"/*; do
    [ -f "$f" ] || continue
    b="${f##*/}"
    printf '%s\t%d\tđang được giữ chỗ: %s\n' "${b%-*}" "$((10#${b##*-}))" "$(cat "$f")"
  done
}

all="$(scan)"

for k in "${kinds[@]}"; do
  top="$(printf '%s\n' "$all" | awk -F'\t' -v k="$k" '$1 == k && $2 + 0 > n { n = $2 + 0; w = $3 } END { printf "%d\t%s", n, w }')"
  n="${top%%	*}"
  where="${top#*	}"
  next="$(printf '%s-%03d' "$k" $((n + 1)))"
  if [ "$take" -eq 1 ]; then
    mkdir -p "$taken" || exit 2
    tries=0
    until ( set -o noclobber; printf '%s, %s\n' "$root" "$(date '+%Y-%m-%d %H:%M')" > "$taken/$next" ) 2>/dev/null; do
      tries=$((tries + 1))
      [ "$tries" -lt 200 ] || { echo "next-id: không ghi được vào $taken." >&2; exit 2; }
      n=$((n + 1))
      next="$(printf '%s-%03d' "$k" $((n + 1)))"
    done
    printf '%s\n' "$next"
  elif [ "$n" -eq 0 ]; then
    printf '%-8s chưa có mã nào thuộc loại này\n' "$next"
  else
    printf '%-8s sau %s-%03d (%s)\n' "$next" "$k" "$n" "$where"
  fi
done
