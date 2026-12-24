#!/usr/bin/env bash
# Dấu "đã kiểm" theo NỘI DUNG cho bốn bộ kiểm nặng của Gate 1: be · fe · db · test (T-536, ADR-178).
#
# VÌ SAO CÓ: trước 2026-12-23 verify.sh chọn phần phải kiểm theo `git status`, nên commit hay nhập nhánh xong
# là cây sạch, gate xanh mà không test nào chạy (F-092). Dấu ở đây buộc vào mã băm của đúng những file mà
# bộ kiểm đọc: nội dung đã xanh một lần thì ở worktree nào, commit rồi hay chưa, cũng tra ra được; đổi một
# byte là hết hiệu lực.
#
# ĐẦU VÀO của từng phần: hàm declared() — nơi duy nhất khai, và phải ĐỦ mọi file của repo mà bộ kiểm đọc: thiếu
#   một file thì đổi file ấy cổng vẫn nói "đã kiểm trên đúng nội dung này" (F-093, T-547). Hai thứ canh việc ấy:
#   · Mỗi scripts/*.test.sh là một phần riêng `test:<file>`: đọc cả scripts/, cộng file ngoài scripts/ đã khai.
#     verify.sh chạy nó trong bản chép do `export` dựng, chỉ có những file ấy: đọc file chưa khai là đỏ tại chỗ.
#   · be · fe · db chạy ngay trong cây (db-check dọn database cũ theo dấu nằm ở .git thật), nên `audit` dò đường
#     dẫn của repo nêu trong script và test của chúng, ở mọi lượt verify.sh. Nó không thấy đường dẫn ghép từ biến
#     lúc chạy (kể cả "$HERE/x.sh"), hay nằm ở file Go không phải _test.go: thêm nguồn đọc kiểu ấy thì khai bằng tay.
#   shop-facts.md chỉ băm những mục bộ kiểm đọc, hàm facts(): khoảng hai ngày một lần chủ quán có lời mới ở phần
#   còn lại, băm cả file thì mỗi lời ấy đòi chạy lại be và db.
# DẤU NẰM Ở <git common dir>/gate-stamps/stamps.tsv: dùng chung mọi worktree, không theo git đi đâu. Mỗi dòng:
#   phần · mã băm · lúc xanh · số giây · worktree · HEAD. Chỉ thêm dòng, không xoá dòng nào.
# AI GHI: chỉ verify.sh, sau khi bộ kiểm chạy đủ và thoát 0. Chạy thẳng be-check.sh thì không có dấu; dùng
#   ./scripts/verify.sh --only be. `put` băm lại cây: khác lúc bắt đầu chạy thì không ghi.
# KHÔNG BẮT: thứ nằm ngoài git (bản Go, Node, Docker, node_modules, file bị ignore), test phụ thuộc ngày giờ.
#   CỐ Ý KHÔNG KHAI, vì đã được chấm riêng ở mọi lượt, khai thì mỗi thay đổi ở be/ lại đòi chạy lại db-check:
#   mã I-0xx ở quality/invariants.md và tên test ở be/ mà reconcile.sh so (Gate 1i); be/, fe/ và script mà các khối
#   sh của docs/product/2-db/10-quy-uoc-code.md soi (verify.sh gọi db-check.sh --sh-only).
#   Dấu chống quên, không chống gian dối: ai sửa được file dấu thì sửa được mọi cổng.
#
#   gate-stamp.sh inputs                          danh sách khai: phần · đường dẫn
#   gate-stamp.sh audit                           đỏ khi bộ kiểm be · fe · db nêu một đường dẫn của repo chưa khai
#   gate-stamp.sh export  <phần> <thư mục mới>    chép đúng đầu vào của phần ấy ở cây đang có vào một repo git mới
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

FACTS=master_plan/shop-facts.md
# Ngoài db/seed/seed.pl, chỉ những file này được đọc shop-facts.md, và chỉ đọc mục 1–4. audit đỏ khi có file khác.
FACTS_READERS='scripts/be-check.sh scripts/db-check.sh scripts/reconcile.sh db/seed/du-lieu-thu.pl
  be/internal/combo/combo_test.go be/internal/don/mang_di_test.go be/internal/don/trang_thai_nhan_don_test.go'
# Đường dẫn chỉ được nhắc trong lời in ra, không được đọc: audit bỏ qua. Mỗi mục là <phần>:<đường dẫn>.
# quality/invariants.md thì reconcile.sh có đọc, nhưng Gate 1i so mã của nó ở mọi lượt (xem KHÔNG BẮT ở đầu file).
ONLY_MENTIONED='fe:work/findings.md be:quality/invariants.md db:quality/invariants.md'

declared() { # "phần · đường dẫn" cho mọi phần; dòng test:<file> chỉ ghi đầu vào ngoài scripts/
  # reconcile.sh và những gì nó đọc: test Go, db-check và test của chính nó đều gọi nó.
  local reconcile=(scripts/reconcile.sh "$FACTS" docs/product/2-db docs/product/0-ba/ban-hang/05-vong-doi.md)
  list be be db compose.yaml scripts/be-check.sh scripts/check-write-paths.sh docs/product/3-be/openapi.yaml \
    docs/product/3-be/02-vai-va-quyen.md "${reconcile[@]}"
  list fe fe docs/product/3-be/openapi.yaml scripts/fe-check.sh
  list db db compose.yaml scripts/db-check.sh scripts/db-check-down-order.ignore scripts/db-check-fk-index.ignore \
    docs/product/1-system-design/04-yeu-cau-du-lieu.md "${reconcile[@]}"
  list test:fe-check.test.sh fe docs/product/3-be/openapi.yaml       # fe/ thật và hợp đồng thật
  list test:check-write-paths.test.sh be db/migrations               # chạy trên cây be/ và migration thật
  list test:check-sqlcgen.test.sh be/go.mod be/go.sum db/migrations  # chép go.mod, dùng migration thật
  list test:reconcile.test.sh db/reconcile/qd.sql "${reconcile[@]}"  # chép QD thật vào fixture
  list test:be-check.test.sh docs/product/2-db/10-quy-uoc-code.md quality/invariants.md   # owner QC-17
  list test:db-check.test.sh db/migrations                           # tìm migration mà db-check gọi đích danh
}

inputs() { # inputs <cây git> — "phần · đường dẫn", chỉ những phần có trong cây ấy
  local tree="$1" root name parts=' '
  for root in be/go.mod fe/package.json db; do
    if git cat-file -e "$tree:$root" 2>/dev/null; then parts="$parts${root%%/*} "; fi
  done
  declared > "$TMP/declared"
  awk -F'\t' -v parts="$parts" 'index(parts, " " $1 " ")' "$TMP/declared"
  git ls-tree --name-only "$tree" scripts/ 2>/dev/null | sed -n 's|^scripts/\(.*\.test\.sh\)$|\1|p' |
  while IFS= read -r name; do
    list "test:$name" scripts
    awk -F'\t' -v part="test:$name" '$1 == part' "$TMP/declared"
  done
}

facts() { # facts <cây git> — các mục shop-facts.md được đọc: 1–4 (giờ, kênh, trạm, giá) và mọi section('…') của seed.pl
  git cat-file blob "$1:$FACTS" |
    SEED="$(git cat-file blob "$1:db/seed/seed.pl" 2>/dev/null)" perl -ne '
      BEGIN { %read = map { $_ => 1 } "## 1", "## 2", "## 3", "## 4", $ENV{SEED} =~ /section\(\x27(#+ [\d.]*\d)/g }
      if (/^(#+) /) {
        my $depth = length $1;
        $in = 0 if $in && $depth <= $in;
        $in = $depth if !$in && /^(#+ [\d.]*\d)/ && $read{$1};
      }
      print if $in'
}
facts_id() { # facts_id <cây git>
  if git cat-file -e "$1:$FACTS" 2>/dev/null; then facts "$1" | git hash-object --stdin; else echo -; fi
}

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
    # Chỉ thêm đường dẫn đã khai: ảnh chưa track ở docs/ không bị đọc. Đường dẫn không có ở đâu cả làm `git add` dừng hẳn.
    while IFS= read -r path; do
      if [ -e "$path" ] || [ -n "$(git ls-files -- "$path" | sed -n 1p)" ]; then tops[count]="$path"; count=$((count + 1)); fi
    done < <({ echo scripts; declared | cut -f2; } | sort -u)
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
  paste "$TMP/inputs" "$TMP/now" "$TMP/head" |
  FACTS="$FACTS" FACTS_NOW="$(facts_id "$TREE")" FACTS_HEAD="$(facts_id "$HEAD_TREE")" perl -MDigest::SHA=sha1_hex -e '
    my (%stamp, %now, %old, @order);
    if (open my $h, "<", $ARGV[0]) {
      while (<$h>) { chomp; my @f = split /\t/; $stamp{"$f[0]\t$f[1]"} = "$f[2]\t$f[3]" if @f >= 4 }
    }
    while (<STDIN>) {
      chomp; my ($part, $path, $now, $old) = split /\t/;
      push @order, $part unless exists $now{$part};
      s/.* missing$/-/ for $now, $old;
      ($now, $old) = @ENV{qw(FACTS_NOW FACTS_HEAD)} if $path eq $ENV{FACTS};
      $now{$part} .= "$path $now\n"; $old{$part} .= "$path $old\n";
    }
    for my $part (@order) {
      my $hash = sha1_hex($now{$part});
      print join("\t", $part, $hash, $stamp{"$part\t$hash"} // "-\t-", $now{$part} eq $old{$part} ? "same" : "changed"), "\n";
    }' "$STAMPS"
}

audit() {
  local part
  for part in be fe db; do
    declared | awk -F'\t' -v p="$part" '$1 == p { print $2 }' > "$TMP/declared"
    tr '\n' '\0' < "$TMP/declared" | xargs -0 git ls-files -z --cached --others --exclude-standard -- |
      PART="$part" DECLARED="$TMP/declared" READERS="$FACTS_READERS db/seed/seed.pl" MENTIONED="$ONLY_MENTIONED" \
      TOPS="$(git ls-files -z --cached --others --exclude-standard | tr '\0' '\n' | cut -d/ -f1 | sort -u)" perl -0 -ne '
        BEGIN {
          open my $h, "<", $ENV{DECLARED} or die; local $/ = "\n"; chomp(@declared = <$h>);
          $reader{$_} = 1 for split " ", $ENV{READERS};
          $mentioned{$_} = 1 for split " ", $ENV{MENTIONED};
          # tên ở gốc repo: thư mục thì phải có / theo sau, file thì đứng một mình cũng tính
          $top = join "|", map { -d $_ ? quotemeta($_) . q{/[\w./-]*[\w-]} : quotemeta($_) } split /\n/, $ENV{TOPS};
        }
        chomp; next unless m{(_test\.go|\.sh|\.pl|\.test\.tsx?|\.mjs|\.config\.ts|(^|/)package\.json)$} && -f $_;
        my $file = $_; open my $h, "<", $file or next;
        my $text = do { local $/; <$h> };
        if ($file =~ /\.(go|tsx?|mjs)$/) {
          # "../*/sql/*/*.sql" là một đường dẫn, không phải chú thích: chú thích phải đứng đầu dòng hay sau khoảng trắng
          $text =~ s{(^|\s)/\*.*?\*/}{$1}gs; $text =~ s{(^|\s)//[^\n]*}{$1}g;
          1 while $text =~ s{"([^"\n]*)"\s*,\s*"([^"\n]*)"}{"$1/$2"};   # filepath.Join("..", "docs", "a.md")
        } else { $text =~ s{^\s*#[^\n]*}{}gm; $text =~ s{\s#\s[^\n]*}{}g }
        $text .= " compose.yaml " if $text =~ /docker compose/;   # docker compose tự đọc file này
        print "$ENV{PART}\tshop-facts.md mà chưa có tên ở FACTS_READERS\t$file\n" if $text =~ /shop-facts\.md/ && !$reader{$file};
        while ($text =~ m{(?:(?<![\w-])|(?<=:-))($top)(?![\w-])}g) {
          my $path = $1;
          next if !-e $path || $mentioned{"$ENV{PART}:$path"} || grep { index("$path/", "$_/") == 0 } @declared;
          print "$ENV{PART}\t$path\t$file\n" unless $seen{$path}++;
        }' >> "$TMP/missing"
  done
  [ -s "$TMP/missing" ] || { echo "gate-stamp audit: PASS — mọi đường dẫn mà bộ kiểm be · fe · db nêu đều đã khai"; return 0; }
  echo "gate-stamp audit: FAIL — bộ kiểm đọc file chưa khai ở scripts/gate-stamp.sh, nên đổi file ấy cổng vẫn nói \"đã kiểm\":"
  awk -F'\t' '{ printf "     %s đọc %s  ← %s\n", $1, $2, $3 }' "$TMP/missing"
  return 1
}

export_part() { # export_part <phần> <thư mục mới>
  local part="$1" dest="$2" path paths=() count=0
  tree_of worktree || return 2
  while IFS= read -r path; do
    if git cat-file -e "$TREE:$path" 2>/dev/null; then paths[count]="$path"; count=$((count + 1)); fi
  done < <(inputs "$TREE" | awk -F'\t' -v p="$part" '$1 == p { print $2 }')
  [ "$count" -gt 0 ] || { echo "gate-stamp: không có phần $part" >&2; return 2; }
  mkdir -p "$dest" && git archive "$TREE" -- "${paths[@]}" | tar -xf - -C "$dest" || return 2
  if [ -f "$dest/$FACTS" ]; then facts "$TREE" > "$dest/$FACTS"; fi
  # node_modules ở ngoài git, nhưng fe-check.test.sh dùng CLI thật khi đã cài: nối sang, không chép.
  if [ -d "$dest/fe" ] && [ -d fe/node_modules ]; then ln -s "$ROOT/fe/node_modules" "$dest/fe/node_modules"; fi
  # Repo git thật, vì có test hỏi git gốc repo ở đâu.
  (unset GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES; cd "$dest" && git init -q && git add -A)
}

case "${1:-}" in
  state) state "${2:-}" ;;
  inputs) declared ;;
  audit) audit ;;
  export) export_part "${2:?thiếu tên phần}" "${3:?thiếu thư mục}" ;;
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
