#!/usr/bin/env bash
# Dấu "đã kiểm" theo NỘI DUNG cho bốn bộ kiểm nặng của Gate 1: be · fe · db · test (T-536, ADR-178).
#
# VÌ SAO CÓ: trước 2026-12-23 verify.sh chọn phần phải kiểm theo `git status`, nên commit hay nhập nhánh xong
# là cây sạch, gate xanh mà không test nào chạy (F-092). Dấu ở đây buộc vào mã băm của đúng những file mà
# bộ kiểm đọc: nội dung đã xanh một lần thì ở worktree nào, commit rồi hay chưa, cũng tra ra được; đổi một
# byte là hết hiệu lực.
#
# ĐẦU VÀO của từng phần: hàm inputs() — nơi duy nhất khai; giữ đúng điều kiện cũ của verify.sh, cộng hợp đồng
#   API cho be (test Go đọc nó) và hai file .ignore của db-check. Mỗi scripts/*.test.sh là một phần riêng
#   `test:<file>`: đọc cả scripts/, cộng file thật ngoài scripts/ mà nó dùng.
# DẤU NẰM Ở <git common dir>/gate-stamps/stamps.tsv: dùng chung mọi worktree, không theo git đi đâu. Mỗi dòng:
#   phần · mã băm · lúc xanh · số giây · worktree · HEAD. Chỉ thêm dòng, không xoá dòng nào.
# AI GHI: chỉ verify.sh, sau khi bộ kiểm chạy đủ và thoát 0. Chạy thẳng be-check.sh thì không có dấu; dùng
#   ./scripts/verify.sh --only be. `put` băm lại cây: khác lúc bắt đầu chạy thì không ghi.
# KHÔNG BẮT: thứ nằm ngoài git (bản Go, Node, Docker, node_modules, file bị ignore), test phụ thuộc ngày giờ,
#   và vài file db-check đọc thêm ở be/, master_plan/, docs/product/1-system-design/. Dấu chống quên, không
#   chống gian dối: ai sửa được file dấu thì sửa được mọi cổng.
#
#   gate-stamp.sh state   <worktree|index|head>   phần · mã băm · lúc xanh|- · giây|- · changed|same (so với HEAD)
#   gate-stamp.sh missing <worktree|index|head>   nhóm be · fe · db · test có phần đổi so với HEAD mà chưa có dấu
#   gate-stamp.sh summary <worktree|index|head>   một dòng cho người đọc
#   gate-stamp.sh put                             đọc "phần · mã băm · giây" từ stdin; in phần không ghi được vì nội dung đã đổi
#   gate-stamp.sh remind  <nhóm>...               thoát 0 khi có nội dung chưa kiểm chưa từng được nhắc (và ghi lại), 1 khi nhắc hết rồi
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "gate-stamp: không ở trong repo git" >&2; exit 2; }
cd "$ROOT" || exit 2
DIR="$(git rev-parse --path-format=absolute --git-common-dir)/gate-stamps" || exit 2
STAMPS="$DIR/stamps.tsv"
REMINDED="$DIR/reminded.tsv"
TMP="$(mktemp -d)" || exit 2
trap 'rm -rf "$TMP"' EXIT

list() { # list <phần> <đường dẫn>...
  local part="$1" path; shift
  for path in "$@"; do printf '%s\t%s\n' "$part" "$path"; done
}

inputs() { # inputs <cây git> — "phần · đường dẫn", chỉ những phần có trong cây ấy
  local tree="$1" name
  has() { git cat-file -e "$tree:$1" 2>/dev/null; }
  has be/go.mod && list be be db compose.yaml scripts/be-check.sh docs/product/3-be/openapi.yaml
  has fe/package.json && list fe fe docs/product/3-be/openapi.yaml scripts/fe-check.sh
  has db && list db db compose.yaml scripts/db-check.sh scripts/db-check-down-order.ignore \
    scripts/db-check-fk-index.ignore scripts/reconcile.sh docs/product/2-db
  git ls-tree --name-only "$tree" scripts/ 2>/dev/null | sed -n 's|^scripts/\(.*\.test\.sh\)$|\1|p' |
  while IFS= read -r name; do
    list "test:$name" scripts
    case "$name" in
      fe-check.test.sh)          list "test:$name" fe docs/product/3-be/openapi.yaml ;;  # fe/ thật và hợp đồng thật
      check-write-paths.test.sh) list "test:$name" be db/migrations ;;                   # chạy trên cây be/ và migration thật
      check-sqlcgen.test.sh)     list "test:$name" be/go.mod be/go.sum db/migrations ;;  # chép go.mod, dùng migration thật
      reconcile.test.sh)         list "test:$name" db/reconcile/qd.sql ;;                # chép QD thật vào fixture
      be-check.test.sh)          list "test:$name" docs/product/2-db/10-quy-uoc-code.md quality/invariants.md ;;  # owner QC-17
    esac
  done
}

# Mọi đường dẫn gốc mà inputs() có thể nhắc: `git add` vào index tạm chỉ đụng bấy nhiêu, nên ảnh chưa track ở
# docs/ không bị đọc.
TOPS=(be db fe scripts compose.yaml docs/product/2-db docs/product/3-be/openapi.yaml quality/invariants.md)

tree_of() { # tree_of <worktree|index|head> — đặt TREE và HEAD_TREE; index thật và kho object thật không bị đụng
  local kind="$1" path tops=() count=0
  HEAD_TREE="$(git rev-parse -q --verify 'HEAD^{tree}')" || HEAD_TREE="$(git hash-object -t tree /dev/null)"
  if [ "$kind" = head ]; then TREE="$HEAD_TREE"; return; fi
  # -p giữ giờ của index: git dựa vào nó để nhận ra file sửa trong cùng một giây với lần `git add` trước.
  cp -p "$(git rev-parse --git-path index)" "$TMP/index" 2>/dev/null   # chưa có index (repo mới) thì bắt đầu từ rỗng
  mkdir -p "$TMP/objects"
  local objects; objects="$(git rev-parse --path-format=absolute --git-path objects)"
  export GIT_ALTERNATE_OBJECT_DIRECTORIES="$objects${GIT_ALTERNATE_OBJECT_DIRECTORIES:+:$GIT_ALTERNATE_OBJECT_DIRECTORIES}"
  export GIT_OBJECT_DIRECTORY="$TMP/objects" GIT_INDEX_FILE="$TMP/index"
  if [ "$kind" = worktree ]; then
    for path in "${TOPS[@]}"; do   # đường dẫn không có ở đâu cả làm `git add` dừng hẳn
      if [ -e "$path" ] || [ -n "$(git ls-files -- "$path" | sed -n 1p)" ]; then tops[count]="$path"; count=$((count + 1)); fi
    done
    if [ "$count" -gt 0 ]; then
      git add -A -- "${tops[@]}" 2> "$TMP/err" || { cat "$TMP/err" >&2; return 1; }
    fi
  fi
  TREE="$(git write-tree)"
}

state() { # state <worktree|index|head>
  case "${1:-}" in
    worktree | index | head) ;;
    *) echo "gate-stamp: cần worktree, index hoặc head" >&2; return 2 ;;
  esac
  tree_of "$1" || { echo "gate-stamp: không băm được nội dung ($1)" >&2; return 2; }
  inputs "$TREE" > "$TMP/inputs"
  cut -f2 "$TMP/inputs" | sed "s|^|$TREE:|" | git cat-file --batch-check='%(objectname)' > "$TMP/now"
  cut -f2 "$TMP/inputs" | sed "s|^|$HEAD_TREE:|" | git cat-file --batch-check='%(objectname)' > "$TMP/head"
  paste "$TMP/inputs" "$TMP/now" "$TMP/head" | perl -MDigest::SHA=sha1_hex -e '
    my (%stamp, %now, %old, @order);
    if (open my $h, "<", $ARGV[0]) {
      while (<$h>) { chomp; my @f = split /\t/; $stamp{"$f[0]\t$f[1]"} = "$f[2]\t$f[3]" if @f >= 4 }
    }
    while (<STDIN>) {
      chomp; my ($part, $path, $now, $old) = split /\t/;
      push @order, $part unless exists $now{$part};
      s/.* missing$/-/ for $now, $old;
      $now{$part} .= "$path $now\n"; $old{$part} .= "$path $old\n";
    }
    for my $part (@order) {
      my $hash = sha1_hex($now{$part});
      print join("\t", $part, $hash, $stamp{"$part\t$hash"} // "-\t-", $now{$part} eq $old{$part} ? "same" : "changed"), "\n";
    }' "$STAMPS"
}

case "${1:-}" in
  state) state "${2:-}" ;;
  missing)
    state "${2:-}" > "$TMP/state" || exit 2
    awk -F'\t' '$5 == "changed" && $3 == "-" { sub(/:.*/, "", $1); if (!seen[$1]++) print $1 }' "$TMP/state" ;;
  summary)
    state "${2:-}" > "$TMP/state" || exit 2
    awk -F'\t' '
      { group = $1; sub(/:.*/, "", group); if (!(group in total)) order[++n] = group
        total[group]++; if ($3 != "-") { checked[group]++; if ($3 > latest[group]) latest[group] = $3 } }
      END {
        for (i = 1; i <= n; i++) {
          g = order[i]; line = line (i > 1 ? " · " : "") g " "
          if (checked[g] == total[g]) line = line "đã kiểm " latest[g]
          else line = line "CHƯA KIỂM" (total[g] > 1 ? " " total[g] - checked[g] "/" total[g] " file" : "")
        }
        if (n) print line
      }' "$TMP/state" ;;
  put)
    state worktree > "$TMP/state" || exit 2
    head="$(git rev-parse -q --verify --short HEAD || echo -)"
    now="$(date '+%Y-%m-%d %H:%M')"
    while IFS=$'\t' read -r part hash seconds; do
      if [ "$(awk -F'\t' -v p="$part" '$1 == p { print $2 }' "$TMP/state")" = "$hash" ]; then
        printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$part" "$hash" "$now" "$seconds" "$ROOT" "$head" >> "$TMP/new"
      else
        printf '%s\n' "$part"
      fi
    done
    if [ -s "$TMP/new" ]; then
      { mkdir -p "$DIR" && cat "$TMP/new" >> "$STAMPS"; } 2>/dev/null ||
        { echo "gate-stamp: không ghi được dấu vào $STAMPS" >&2; exit 1; }
    fi ;;
  remind)
    shift
    state worktree > "$TMP/state" || exit 2
    awk -F'\t' -v groups=" $* " '{ g = $1; sub(/:.*/, "", g); if ($3 == "-" && index(groups, " " g " ")) print $1 "\t" $2 }' \
      "$TMP/state" > "$TMP/unchecked"
    [ -f "$REMINDED" ] || { mkdir -p "$DIR" && : > "$REMINDED"; } 2>/dev/null
    grep -vxFf "$REMINDED" "$TMP/unchecked" > "$TMP/new" 2>/dev/null || true
    [ -s "$TMP/new" ] || exit 1
    cat "$TMP/new" >> "$REMINDED" 2>/dev/null
    exit 0 ;;
  *) sed -n '/^#   gate-stamp.sh/s/^# *//p' "$0" >&2; exit 2 ;;
esac
