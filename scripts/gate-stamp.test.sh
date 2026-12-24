#!/usr/bin/env bash
# Test cho scripts/gate-stamp.sh (T-536, T-547, ADR-178). Chạy tay: ./scripts/gate-stamp.test.sh
#
# Mỗi ca dựng một repo git tạm có đủ be/ · db/ · fe/ · scripts/ giả. Điều phải giữ: dấu đi theo NỘI DUNG,
# không theo worktree, commit hay `git status`; và băm không đụng index hay kho object của repo thật.
set -uo pipefail

STAMP="$(cd "$(dirname "$0")" && pwd)/gate-stamp.sh"
TMPROOT="$(mktemp -d)"
trap 'rm -rf "$TMPROOT"' EXIT
fails=0

ok()  { echo "  ok   $1"; }
bad() { echo "  FAIL $1"; fails=$((fails + 1)); }
same() { if [ "$2" = "$3" ]; then ok "$1"; else bad "$1 — mong [$2], nhận [$3]"; fi; }

newrepo() { # newrepo <tên>
  local d="$TMPROOT/$1"
  mkdir -p "$d/be" "$d/db/migrations" "$d/fe/src" "$d/scripts" "$d/docs/product/2-db" "$d/docs/product/3-be"
  git -C "$d" init -q
  git -C "$d" config user.email t@t
  git -C "$d" config user.name t
  echo 'module x' > "$d/be/go.mod"
  echo 'package x' > "$d/be/a.go"
  echo 'select 1;' > "$d/db/migrations/1.up.sql"
  echo '{}' > "$d/fe/package.json"
  echo 'node_modules' > "$d/fe/.gitignore"
  echo 'openapi: 1' > "$d/docs/product/3-be/openapi.yaml"
  echo '# quy ước' > "$d/docs/product/2-db/10-quy-uoc-code.md"
  echo '# ghi chú' > "$d/docs/ghi-chu.md"
  echo 'exit 0' > "$d/scripts/fe-check.test.sh"
  echo 'exit 0' > "$d/scripts/khac.test.sh"
  git -C "$d" add -A && git -C "$d" commit -qm init
  printf '%s' "$d"
}
st() { (cd "$1" && shift && "$STAMP" "$@"); }             # st <repo> <lệnh>...
col() { st "$1" state "$2" | awk -F'\t' -v p="$3" -v c="$4" '$1 == p { print $c }'; }   # col <repo> <trạng thái> <phần> <cột>
mark() { # mark <repo> <phần>... — đóng dấu nội dung đang có trong cây
  local d="$1" part; shift
  for part in "$@"; do printf '%s\t%s\t7\n' "$part" "$(col "$d" worktree "$part" 2)"; done | st "$d" put
}

echo "[test] gate-stamp.sh — dấu theo nội dung"

# 1 — liệt kê đủ phần; cây sạch thì mọi phần là same và chưa có dấu.
r="$(newrepo parts)"
same "1 đủ bốn nhóm, mỗi file test một phần" "be fe db test:fe-check.test.sh test:khac.test.sh" \
  "$(st "$r" state worktree | cut -f1 | tr '\n' ' ' | sed 's/ $//')"
same "1 cây sạch: không phần nào changed" "same" "$(st "$r" state worktree | cut -f5 | sort -u)"
same "1 chưa có dấu" "-" "$(st "$r" state worktree | cut -f3 | sort -u)"
same "1 ba cách đọc cho cùng mã băm khi cây sạch" "1" \
  "$({ st "$r" state worktree; st "$r" state index; st "$r" state head; } | grep '^be' | cut -f2 | sort -u | wc -l | tr -d ' ')"

# 2 — dấu theo nội dung: đổi là hết, trả lại y cũ thì dấu còn hiệu lực.
mark "$r" be
[[ "$(col "$r" worktree be 3)" =~ ^20[0-9]{2}-[0-9]{2}-[0-9]{2}\ [0-9]{2}:[0-9]{2}$ ]] \
  && ok "2 đã đóng dấu be, có ngày giờ" || bad "2 dấu be thiếu ngày giờ"
same "2 giữ số giây" "7" "$(col "$r" worktree be 4)"
same "2 phần khác không được dấu theo" "-" "$(col "$r" worktree fe 3)"
echo '// thêm' >> "$r/be/a.go"
same "2 đổi một dòng ở be/ là hết dấu" "-" "$(col "$r" worktree be 3)"
same "2 và là changed" "changed" "$(col "$r" worktree be 5)"
same "2 fe không bị kéo theo" "same" "$(col "$r" worktree fe 5)"
git -C "$r" checkout -q -- be/a.go
[ "$(col "$r" worktree be 3)" != - ] && ok "2 trả lại nội dung cũ thì dấu còn" || bad "2 trả lại nội dung cũ mà mất dấu"

# 3 — kiểm lúc chưa commit, rồi commit: bản ở HEAD và worktree khác đều thấy dấu.
echo '// chưa commit' >> "$r/be/a.go"
echo 'package x // file mới' > "$r/be/tên có dấu cách.go"
mark "$r" be
same "3 index còn bản cũ nên chưa đổi" "same" "$(col "$r" index be 5)"
git -C "$r" add -A && git -C "$r" commit -qm 'thay doi'
[ "$(col "$r" head be 3)" != - ] && ok "3 commit xong vẫn còn dấu" || bad "3 commit xong mất dấu"
git -C "$r" worktree add -q "$TMPROOT/cay-hai" HEAD
[ "$(col "$TMPROOT/cay-hai" worktree be 3)" != - ] && ok "3 worktree khác cùng nội dung thấy dấu" || bad "3 worktree khác không thấy dấu"
mark "$TMPROOT/cay-hai" db
[ "$(col "$r" worktree db 3)" != - ] && ok "3 dấu đóng ở worktree phụ dùng được ở cây chính" || bad "3 dấu ở worktree phụ không về cây chính"

# 4 — file mới, file xoá, file bị ignore.
r="$(newrepo files)"
mark "$r" be fe
echo x > "$r/be/moi.go"
same "4 file mới chưa track ở be/ làm hết dấu" "-" "$(col "$r" worktree be 3)"
rm "$r/be/moi.go" "$r/be/a.go"
same "4 xoá file ở be/ làm hết dấu" "-" "$(col "$r" worktree be 3)"
mkdir "$r/fe/node_modules"; echo x > "$r/fe/node_modules/x.js"
[ "$(col "$r" worktree fe 3)" != - ] && ok "4 file bị ignore không tính" || bad "4 file bị ignore làm hết dấu"

# 5 — đầu vào ngoài thư mục chính của phần; tài liệu không liên quan thì không tính.
r="$(newrepo inputs)"
mark "$r" be fe db test:fe-check.test.sh test:khac.test.sh
echo '# thêm' >> "$r/docs/ghi-chu.md"
same "5 tài liệu thường không làm phần nào changed" "same" "$(st "$r" state worktree | cut -f5 | sort -u)"
echo 'paths: {}' >> "$r/docs/product/3-be/openapi.yaml"
same "5 hợp đồng API đổi: be, fe và test đọc nó" "be fe test:fe-check.test.sh" \
  "$(st "$r" state worktree | awk -F'\t' '$3 == "-" { print $1 }' | tr '\n' ' ' | sed 's/ $//')"
git -C "$r" checkout -q -- .
echo 'insert' >> "$r/db/migrations/1.up.sql"
same "5 migration đổi: be và db" "be db" "$(st "$r" missing worktree | tr '\n' ' ' | sed 's/ $//')"
git -C "$r" checkout -q -- .
echo '# x' >> "$r/scripts/khac.test.sh"
same "5 scripts/ đổi: mọi file test, gọi chung là test" "test" "$(st "$r" missing worktree)"
mark "$r" test:fe-check.test.sh test:khac.test.sh
for part in be fe db; do
  echo 'exit 0' > "$r/scripts/$part-check.sh"
  same "5 script $part-check.sh đổi: $part và các file test" "$part test" "$(st "$r" missing worktree | tr '\n' ' ' | sed 's/ $//')"
  rm "$r/scripts/$part-check.sh"
done

# 6 — index khác cây: thứ sắp commit chưa kiểm thì phải thấy.
r="$(newrepo index)"
echo '// bản một' >> "$r/be/a.go"; git -C "$r" add be/a.go
echo '// bản hai' >> "$r/be/a.go"
mark "$r" be
same "6 dấu của cây không che index lệch" "be" "$(st "$r" missing index)"
git -C "$r" add be/a.go
same "6 stage đúng bản đã kiểm thì hết thiếu" "" "$(st "$r" missing index)"

# 7 — nội dung đổi giữa lúc chạy: không ghi, và nói phần nào.
r="$(newrepo race)"
before="$(col "$r" worktree be 2)"
echo '// ai đó sửa' >> "$r/be/a.go"
same "7 put trả tên phần không ghi được" "be" "$(printf 'be\t%s\t9\n' "$before" | st "$r" put)"
git -C "$r" checkout -q -- be/a.go
same "7 không có dấu nào được ghi" "-" "$(col "$r" worktree be 3)"

# 8 — nhắc đúng một lần cho mỗi nội dung.
r="$(newrepo remind)"
st "$r" remind be fe; same "8 lần đầu phải nhắc" 0 "$?"
st "$r" remind be fe; same "8 lần hai thì thôi" 1 "$?"
echo '// khác' >> "$r/be/a.go"
st "$r" remind be; same "8 nội dung mới lại nhắc" 0 "$?"
mark "$r" be
st "$r" remind be; same "8 đã có dấu thì không nhắc" 1 "$?"

# 9 — băm không đụng index, không để lại object trong repo thật.
r="$(newrepo clean)"
echo '// chưa stage' >> "$r/be/a.go"; echo x > "$r/be/moi.go"
index_before="$(git -C "$r" ls-files -s | git hash-object --stdin)"
objects_before="$(git -C "$r" count-objects)"
st "$r" state worktree > /dev/null; st "$r" state index > /dev/null
same "9 index giữ nguyên" "$index_before" "$(git -C "$r" ls-files -s | git hash-object --stdin)"
same "9 không thêm object" "$objects_before" "$(git -C "$r" count-objects)"
same "9 git status giữ nguyên" " M be/a.go ?? be/moi.go" "$(git -C "$r" status --porcelain | tr '\n' ' ' | sed 's/ $//')"

# 9b — file sửa trong cùng một giây với lần `git add` trước, cùng số byte: git nhận ra nhờ giờ của file index,
# nên bản chép index phải giữ giờ ấy (cp -p). Ở đây ép cả ba mốc về cùng một giây cho ca này không phụ thuộc may rủi.
r="$(newrepo racy)"
git -C "$r" config core.trustctime false
echo 'AAAA' > "$r/be/a.go"; touch -t 202601010000.00 "$r/be/a.go"
git -C "$r" add be/a.go; touch -t 202601010000.00 "$r/.git/index"
racy_before="$(col "$r" worktree be 2)"
echo 'BBBB' > "$r/be/a.go"; touch -t 202601010000.00 "$r/be/a.go"
[ "$(col "$r" worktree be 2)" != "$racy_before" ] \
  && ok "9b sửa cùng giây, cùng số byte vẫn bị thấy" || bad "9b sửa cùng giây, cùng số byte mà mã băm giữ nguyên"

# 10 — một dòng cho người đọc; repo thiếu phần nào thì không nhắc phần ấy.
r="$(newrepo summary)"
mark "$r" be test:khac.test.sh
out="$(st "$r" summary head)"
[[ "$out" == "be đã kiểm 20"*" · fe CHƯA KIỂM · db CHƯA KIỂM · test CHƯA KIỂM 1/2 file" ]] \
  && ok "10 summary đủ bốn nhóm" || bad "10 summary: $out"
r="$TMPROOT/trong"; mkdir -p "$r"; git -C "$r" init -q
same "10 repo trống: không phần nào, không lỗi" "0:" "$(out="$(st "$r" state worktree 2>&1)"; echo "$?:$out")"

# 11 — shop-facts.md: chỉ những mục bộ kiểm đọc mới làm hết dấu (F-093). Mục nào thì đọc ở chính seed.pl.
gone() { st "$1" state worktree | awk -F'\t' '$3 == "-" { print $1 }' | tr '\n' ' ' | sed 's/ $//'; }   # phần hết dấu
factsrepo() { # factsrepo <tên> — đóng dấu mọi phần của một repo có shop-facts.md và seed.pl
  local d; d="$(newrepo "$1")"
  mkdir -p "$d/master_plan" "$d/db/seed"
  printf '%s\n' '# Quán' 'mở đầu' '## 1. Quán' '| Giờ bán | 06:00 |' '## 4. Menu' '### 4.2 Giá' '| Bánh | 5 |' '## 5. Luồng' \
    'lời chung' '### 5.1 Tại bàn' 'lời 5.1' '### 5.3 Xuống bếp' 'việc bếp' '#### nhỏ hơn' 'vẫn 5.3' '### 5.4 Theo mẻ' \
    'lời 5.4' '## 7. Nhật ký' 'lời 7' > "$d/master_plan/shop-facts.md"
  printf '%s\n' "my @a = section('### 4.2 ');" "my @b = section('### 5.3 ');" > "$d/db/seed/seed.pl"
  echo 'exit 0' > "$d/scripts/reconcile.test.sh"
  git -C "$d" add -A && git -C "$d" commit -qm facts
  mark "$d" $(st "$d" state worktree | cut -f1)
  printf '%s' "$d"
}
r="$(factsrepo facts)"
facts_line() { sed -i.bak "s/$1/$1 đổi/" "$r/master_plan/shop-facts.md" && rm "$r/master_plan/shop-facts.md.bak"; }   # thêm chữ vào một dòng
for line in 'mở đầu' 'lời chung' 'lời 5.1' 'lời 5.4' 'lời 7'; do facts_line "$line"; done
same "11 lời mới ở các mục không ai đọc: không phần nào hết dấu" "" "$(gone "$r")"
for line in '06:00' 'Bánh' 'việc bếp' 'vẫn 5.3'; do
  facts_line "$line"
  same "11 đổi dòng '$line': be, db và test của reconcile" "be db test:reconcile.test.sh" "$(gone "$r")"
  mark "$r" be db test:reconcile.test.sh
done
echo "my @c = section('### 5.4 ');" >> "$r/db/seed/seed.pl"; mark "$r" be db test:reconcile.test.sh
facts_line 'lời 5.4'
same "11 seed.pl đọc thêm mục nào thì mục ấy được tính" "be db test:reconcile.test.sh" "$(gone "$r")"

# 12 — audit: bộ kiểm nêu một đường dẫn chưa khai thì đỏ, nêu tên cả hai file.
audit() { # audit <tên ca> <exit> [chuỗi phải có]...
  local name="$1" want="$2" out rc text; shift 2
  out="$(st "$r" audit 2>&1)"; rc=$?
  for text in "$@"; do [[ "$out" == *"$text"* ]] || { bad "$name — thiếu: $text — trong: $out"; return; }; done
  same "$name" "$want" "$rc"
}
mkdir -p "$r/be/internal/x"
gotest() { printf 'package x\n%s\n' "$1" > "$r/be/internal/x/x_test.go"; }
audit "12 mọi thứ đã khai" 0 "gate-stamp audit: PASS"
echo x > "$r/docs/ảnh món.md"   # git bọc ngoặc kép tên có dấu: không được làm lạc tên thư mục gốc
gotest 'var a = "../../../docs/ghi-chu.md"'
audit "12 đường dẫn viết liền" 1 "be đọc docs/ghi-chu.md  ← be/internal/x/x_test.go"
gotest 'var a = filepath.Join(goc, "docs", "ghi-chu.md")'
audit "12 đường dẫn ghép bằng filepath.Join" 1 "be đọc docs/ghi-chu.md"
gotest '// xem docs/ghi-chu.md
var a = 1 // như docs/ghi-chu.md
/* docs/ghi-chu.md */'
audit "12 chỉ nhắc trong chú thích" 0
gotest 'var a = "../*/sql/*.sql"
var b = "docs/ghi-chu.md"
var c = "../*/sql/*.sql"'
audit "12 mẫu glob có /* không nuốt phần code ở giữa" 1 "be đọc docs/ghi-chu.md"
gotest 'var a = "docs/khong-co-that.md"'
audit "12 đường dẫn không có thật" 0
gotest 'var a = "db/migrations/1.up.sql"'
audit "12 nằm dưới một thư mục đã khai" 0
gotest 'var a = "master_plan/shop-facts.md"'
audit "12 thêm một file đọc shop-facts.md" 1 "FACTS_READERS" "be/internal/x/x_test.go"
gotest ''
printf '%s\n' '# docs/ghi-chu.md' 'cat docs/ghi-chu.md  # đọc' > "$r/scripts/db-check.sh"
audit "12 script shell" 1 "db đọc docs/ghi-chu.md  ← scripts/db-check.sh"
echo 'cat "${X:-docs/ghi-chu.md}"' > "$r/scripts/db-check.sh"
audit "12 giá trị mặc định của biến shell" 1 "db đọc docs/ghi-chu.md  ← scripts/db-check.sh"
echo 'docker compose up' > "$r/scripts/db-check.sh"; echo 'services: {}' > "$r/compose.yaml"
audit "12 docker compose tự đọc compose.yaml, và file ấy đã khai" 0
sed 's/ db compose.yaml / db /' "$STAMP" > "$TMPROOT/thieu.sh"; chmod +x "$TMPROOT/thieu.sh"
STAMP="$TMPROOT/thieu.sh" audit "12 bỏ compose.yaml khỏi danh sách" 1 "db đọc compose.yaml"

# 13 — export: đúng những file đã khai, shop-facts.md chỉ còn mục được đọc, và là một repo git.
out="$TMPROOT/ban-chep"
echo '// chưa commit' >> "$r/be/a.go"
st "$r" export test:reconcile.test.sh "$out"; same "13 export chạy được" 0 "$?"
same "13 chỉ có đầu vào đã khai" "docs/product/2-db/10-quy-uoc-code.md master_plan/shop-facts.md scripts" \
  "$(git -C "$out" ls-files | sed 's|^scripts/.*|scripts|' | sort -u | tr '\n' ' ' | sed 's/ $//')"
same "13 shop-facts.md mất các mục không ai đọc" "## 1.|## 4.|### 4.2|### 5.3|#### nhỏ|### 5.4" \
  "$(grep '^#' "$out/master_plan/shop-facts.md" | cut -d' ' -f1,2 | paste -sd'|' -)"
same "13 gốc repo là chính bản chép" "$(cd "$out" && pwd -P)" "$(cd "$out/scripts" && cd "$(git rev-parse --show-toplevel)" && pwd -P)"
st "$r" export be "$out-be" && grep -q 'chưa commit' "$out-be/be/a.go" && ok "13 lấy bản đang có trong cây, chưa cần commit" \
  || bad "13 export phải lấy bản đang có trong cây"
mkdir -p "$r/fe/node_modules"; echo x > "$r/fe/node_modules/cli"
st "$r" export test:fe-check.test.sh "$out-fe" && [ -f "$out-fe/fe/node_modules/cli" ] \
  && ok "13 node_modules đã cài thì dùng được trong bản chép" || bad "13 bản chép có fe/ mà thiếu node_modules đã cài"
st "$r" export test:khong-co.test.sh "$out-khong" 2> /dev/null; same "13 phần không có thì đỏ" 2 "$?"

echo
if [ "$fails" -eq 0 ]; then echo "gate-stamp.test: tất cả ca đều qua."
else echo "gate-stamp.test: $fails ca FAIL."; exit 1; fi
