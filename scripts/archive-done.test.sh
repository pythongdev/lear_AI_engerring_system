#!/usr/bin/env bash
# T-320: fixture và lịch sử git thật đều ở repo tạm; không áp dụng vào backlog thật.
set -uo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)" || exit 1
trap 'rm -rf -- "$tmp"' EXIT
repo="$tmp/repo"
mkdir -p "$repo/scripts" "$repo/work"
cp "$here/archive-done.sh" "$repo/scripts/"
cd "$repo" || exit 1
git init -q
git config user.name Test
git config user.email test@example.test
echo base > marker
git add marker
git -c core.hooksPath=/dev/null commit -qm 'nền cho archive-done'
for id in T-1 CHAT-17 T-4 T-5; do
  echo "$id" >> marker
  git add marker
  git -c core.hooksPath=/dev/null commit -qm "$id: ghi thay đổi của task"
done
cat > work/backlog.md <<'EOF'
<a id="ready"></a>
## Ready

- [ ] T-9 còn chờ

## In Progress

- [x] T-1 đã xong · [chi tiết](#t-1)
- [x] T-2 chưa commit
- [ ] T-3 chưa tick
- [x] CHAT-17 chỉ có dòng · [mô tả](#chat-17)
- [x] T-4 trùng Done
- [x] T-5 trùng khối
ghi chú In Progress: [khối chuyển](#t-8), [neo chết cũ](#khong-co)

## Done

- [x] T-4 dòng Done thứ nhất
- [x] T-4 dòng Done thứ hai
- [x] T-6 neo trùng · [chi tiết](#t-6)
- [x] T-8 khối lạc · [chi tiết](#t-8)

## Chi tiết — việc cần làm

<a id="t-1"></a>
### T-1 — Khối chính

Đến [khối cũ](backlog_archive.md#arc), [khối mới](#t-8), [khối giữ](#t-7).

<a id="t-5"></a>
### T-5 — Khối thứ nhất

Không chuyển: [khối chuyển](#t-1), [neo chết cũ](#khong-co).

<a id="t-5-b"></a>
### T-5 — Khối thứ hai

Không chuyển.

<a id="t-6"></a>
### T-6 — Neo đã ở archive

Không chuyển.

<a id="t-7"></a>
### T-7 — Không có dòng Done

Không chuyển.

## Task Detail Template

Khuôn giữ từng byte.

<a id="t-8"></a>
### T-8 — Khối nằm lạc

Chuyển cả khi nằm dưới template.

EOF
cat > work/backlog_archive.md <<'EOF'
# Archive cũ

<a id="chi-tiet-da-xong"></a>
## Chi tiết — việc đã xong

<a id="arc"></a>
### ARC — Giữ nguyên

Một dòng cũ.

<a id="t-6"></a>
### T-6 — Neo có sẵn

Một dòng cũ nữa.
EOF
cp work/backlog.md "$tmp/backlog.before"
cp work/backlog_archive.md "$tmp/archive.before"
fails=0
check() {
  local name="$1"; shift
  if "$@"; then printf '  ok   %s\n' "$name"
  else printf '  FAIL %s\n' "$name"; fails=$((fails + 1)); fi
}
has() { printf '%s\n' "$output" | grep -Fq -- "$1"; }

output="$(./scripts/archive-done.sh)"; rc=$?
check 'dry-run: thoát 0' test "$rc" -eq 0
check 'dry-run: danh sách sẽ chuyển nêu dòng và khối' has 'T-1 — dòng, khối mô tả'
check 'dry-run: mã chỉ có dòng' has 'CHAT-17 — dòng'
check 'dry-run: khối lạc vẫn được liệt kê' has 'T-8 — khối mô tả'
check 'dry-run: danh sách bị giữ nêu chưa commit' has 'T-2 — chưa có commit mang mã'
check 'dry-run: danh sách bị giữ nêu trùng Done' has 'T-4 — mã có hai dòng Done'
check 'dry-run: danh sách bị giữ nêu trùng khối' has 'T-5 — mã có hai khối mô tả'
check 'dry-run: danh sách bị giữ nêu neo trùng' has 'T-6 — neo đã tồn tại trong archive'
check 'dry-run: danh sách bị giữ nêu không có Done' has 'T-7 — khối không có dòng của mã ở Done'
check 'dry-run: backlog không đổi byte' cmp -s work/backlog.md "$tmp/backlog.before"
check 'dry-run: archive không đổi byte' cmp -s work/backlog_archive.md "$tmp/archive.before"

cat > "$tmp/backlog.want" <<'EOF'
<a id="ready"></a>
## Ready

- [ ] T-9 còn chờ

## In Progress

- [x] T-2 chưa commit
- [ ] T-3 chưa tick
- [x] T-4 trùng Done
- [x] T-5 trùng khối
ghi chú In Progress: [khối chuyển](backlog_archive.md#t-8), [neo chết cũ](#khong-co)

## Done

- [x] T-1 đã xong · [chi tiết](backlog_archive.md#t-1)
- [x] CHAT-17 chỉ có dòng · [mô tả](#chat-17)
- [x] T-4 dòng Done thứ nhất
- [x] T-4 dòng Done thứ hai
- [x] T-6 neo trùng · [chi tiết](#t-6)
- [x] T-8 khối lạc · [chi tiết](backlog_archive.md#t-8)

## Chi tiết — việc cần làm

<a id="t-5"></a>
### T-5 — Khối thứ nhất

Không chuyển: [khối chuyển](backlog_archive.md#t-1), [neo chết cũ](#khong-co).

<a id="t-5-b"></a>
### T-5 — Khối thứ hai

Không chuyển.

<a id="t-6"></a>
### T-6 — Neo đã ở archive

Không chuyển.

<a id="t-7"></a>
### T-7 — Không có dòng Done

Không chuyển.

## Task Detail Template

Khuôn giữ từng byte.

EOF
cat > "$tmp/archive.want" <<'EOF'
# Archive cũ

<a id="chi-tiet-da-xong"></a>
<a id="t-1"></a>
### T-1 — Khối chính

Đến [khối cũ](#arc), [khối mới](#t-8), [khối giữ](backlog.md#t-7).

<a id="t-8"></a>
### T-8 — Khối nằm lạc

Chuyển cả khi nằm dưới template.

## Chi tiết — việc đã xong

<a id="arc"></a>
### ARC — Giữ nguyên

Một dòng cũ.

<a id="t-6"></a>
### T-6 — Neo có sẵn

Một dòng cũ nữa.
EOF
output="$(./scripts/archive-done.sh --apply)"; rc=$?
check 'apply: thoát 0 và tóm tắt hai dòng, hai khối, byte trước sau' \
  sh -c 'test "$1" -eq 0 && printf "%s" "$2" | grep -Eq "2 dòng, 2 khối đã chuyển; work/backlog.md: [0-9]+ → [0-9]+ byte"' sh "$rc" "$output"
check 'phép 1: thứ tự dòng, dòng chưa commit và chưa tick, Done cũ không rút ngắn' \
  cmp -s work/backlog.md "$tmp/backlog.want"
check 'phép 2: khối lạc, nguyên văn và viết lại ba kiểu link, archive cũ giữ nguyên' \
  cmp -s work/backlog_archive.md "$tmp/archive.want"
check 'link trong khối ở lại trỏ archive, link chết cũ giữ nguyên' \
  grep -Fq 'Không chuyển: [khối chuyển](backlog_archive.md#t-1), [neo chết cũ](#khong-co).' work/backlog.md
check 'link ngoài khối ở lại trỏ archive, link chết cũ giữ nguyên' \
  grep -Fq 'ghi chú In Progress: [khối chuyển](backlog_archive.md#t-8), [neo chết cũ](#khong-co)' work/backlog.md
if ! cmp -s work/backlog.md "$tmp/backlog.want"; then diff -u "$tmp/backlog.want" work/backlog.md || true; fi
if ! cmp -s work/backlog_archive.md "$tmp/archive.want"; then diff -u "$tmp/archive.want" work/backlog_archive.md || true; fi
cp work/backlog.md "$tmp/backlog.once"
cp work/backlog_archive.md "$tmp/archive.once"
output="$(./scripts/archive-done.sh --apply)"; rc=$?
check 'apply lần hai: thoát 0 và không chuyển gì' \
  sh -c 'test "$1" -eq 0 && printf "%s" "$2" | grep -Fq "0 dòng, 0 khối đã chuyển"' sh "$rc" "$output"
check 'apply lần hai: hai file không đổi byte' \
  sh -c 'cmp -s work/backlog.md "$1" && cmp -s work/backlog_archive.md "$2"' sh "$tmp/backlog.once" "$tmp/archive.once"

for missing in progress done anchor; do
  cp "$tmp/backlog.once" work/backlog.md
  cp "$tmp/archive.once" work/backlog_archive.md
  case "$missing" in
    progress) sed 's/^## In Progress$/## Đã thiếu In Progress/' work/backlog.md > "$tmp/invalid"; mv "$tmp/invalid" work/backlog.md ;;
    done) sed 's/^## Done$/## Đã thiếu Done/' work/backlog.md > "$tmp/invalid"; mv "$tmp/invalid" work/backlog.md ;;
    anchor) sed 's/^<a id="chi-tiet-da-xong"><\/a>$/<a id="đã-thiếu"><\/a>/' work/backlog_archive.md > "$tmp/invalid"; mv "$tmp/invalid" work/backlog_archive.md ;;
  esac
  cp work/backlog.md "$tmp/bad.backlog"
  cp work/backlog_archive.md "$tmp/bad.archive"
  output="$(./scripts/archive-done.sh --apply 2>&1)"; rc=$?
  check "thiếu $missing: thoát khác 0 và báo lỗi" \
    sh -c 'test "$1" -ne 0 && printf "%s" "$2" | grep -Fq "archive-done: thiếu mục"' sh "$rc" "$output"
  check "thiếu $missing: không ghi file nào" \
    sh -c 'cmp -s work/backlog.md "$1" && cmp -s work/backlog_archive.md "$2"' sh "$tmp/bad.backlog" "$tmp/bad.archive"
done

# Ranh giới thật: neo của mục ## kế tiếp đứng sau link ↑ và một dòng trống.
boundary="$tmp/boundary"
mkdir -p "$boundary/work" "$boundary/scripts"
cp "$here/archive-done.sh" "$boundary/scripts/"
cd "$boundary" || exit 1
git init -q
git config user.name Test
git config user.email test@example.test
echo commit > marker
git add marker
git -c core.hooksPath=/dev/null commit -qm 'T-1: hoàn tất khối trước mục kế tiếp'
cat > work/backlog.md <<'EOF'
<a id="top"></a>
## In Progress

- [x] T-1 xong · [chi tiết](#t-1)

## Done

## Chi tiết — việc cần làm

[Xem vòng chạy](#vong-chay)

<a id="t-1"></a>
### T-1 — Khối cuối mục

Nội dung khối.

[↑ đầu file](#top)

<a id="vong-chay"></a>
## Vòng chạy một task L1 — mười bước

[Đọc lại vòng chạy](#vong-chay)
EOF
cat > work/backlog_archive.md <<'EOF'
<a id="chi-tiet-da-xong"></a>
## Chi tiết — việc đã xong
EOF
output="$(./scripts/archive-done.sh --apply)"; rc=$?
check 'ranh giới neo mục kế tiếp: apply thoát 0' test "$rc" -eq 0
check 'ranh giới neo mục kế tiếp: neo còn nguyên trong backlog' \
  grep -Fxq '<a id="vong-chay"></a>' work/backlog.md
check 'ranh giới neo mục kế tiếp: hai link nội bộ còn mở được' \
  sh -c 'test "$(grep -Fc "](#vong-chay)" work/backlog.md)" -eq 2'
check 'ranh giới neo mục kế tiếp: neo không bị chuyển sang archive' \
  sh -c '! grep -Fq '\''<a id="vong-chay"></a>'\'' work/backlog_archive.md'

# Neo lệch mã và tiêu đề task thiếu neo (hình thật ở work/backlog.md 2026-11-11: neo t-259 đứng
# trước `### T-260`, còn `### T-259` — việc đang mở — không có neo). Khối T-260 phải bị giữ lại, và
# khối của việc đang mở không bao giờ bị cuốn theo khối đứng trước nó.
echo neo-lech >> marker
git add marker
git -c core.hooksPath=/dev/null commit -qm 'T-260: xong việc có neo đặt lệch'
git -c core.hooksPath=/dev/null commit -q --allow-empty -m 'T-261: xong việc đứng trước khối thiếu neo'
cat > work/backlog.md <<'EOF'
## In Progress

- [ ] T-259 đang mở · [chi tiết](#t-259)

## Done

- [x] T-260 đã xong · [chi tiết](#t-260)
- [x] T-261 đã xong · [chi tiết](#t-261)

## Chi tiết — việc cần làm

<a id="t-261"></a>
### T-261 — Khối chuyển được, đứng trước khối thiếu neo

Nội dung T-261.

### T-262 — Khối thiếu neo của việc không có dòng

Nội dung T-262.

<a id="t-259"></a>
### T-260 — Khối mang neo của mã khác

Nội dung T-260.

### T-259 — Khối của việc đang mở, thiếu neo

Nội dung T-259.
EOF
cat > work/backlog_archive.md <<'EOF'
<a id="chi-tiet-da-xong"></a>
## Chi tiết — việc đã xong
EOF
output="$(./scripts/archive-done.sh)"
check 'neo lệch mã: chạy thử nêu lý do giữ T-260' \
  sh -c 'printf "%s\n" "$1" | grep -Fq "T-260 — neo t-259 không khớp mã"' sh "$output"
output="$(./scripts/archive-done.sh --apply)"; rc=$?
check 'neo lệch mã: apply thoát 0' test "$rc" -eq 0
check 'neo lệch mã: khối T-260 ở lại backlog' grep -Fxq 'Nội dung T-260.' work/backlog.md
check 'neo lệch mã: khối của việc đang mở T-259 ở lại backlog' grep -Fxq 'Nội dung T-259.' work/backlog.md
check 'neo lệch mã: link của dòng T-259 không đổi' grep -Fq '](#t-259)' work/backlog.md
check 'tiêu đề thiếu neo: khối T-261 đã sang archive' grep -Fxq 'Nội dung T-261.' work/backlog_archive.md
check 'tiêu đề thiếu neo: khối T-262 không bị cuốn theo' grep -Fxq 'Nội dung T-262.' work/backlog.md
check 'tiêu đề thiếu neo: archive không có T-262 hay T-259' \
  sh -c '! grep -Eq "Nội dung T-(262|259)\\." work/backlog_archive.md'

# T-552: Done chỉ giữ 30 dòng mới nhất; bằng chứng xong là commit mang mã hoặc dòng tick đã ở HEAD.
long="$tmp/long"
mkdir -p "$long/work" "$long/scripts"
cp "$here/archive-done.sh" "$long/scripts/"
cd "$long" || exit 1
git init -q
git config user.name Test
git config user.email test@example.test
{
  printf '%s\n' '## Ready' '' '- [ ] T-900 còn chờ' '' '## In Progress' '' \
    '- [x] T-501 không commit nào mang mã · [chi tiết](#t-501)' '- [ ] T-502 đang làm' '- [x] T-101 lượt hai' '' '## Done' ''
  for i in $(seq 1 32); do
    printf -- '- [x] T-%d xong\n' "$((200 - i))"
    [ "$i" -ne 31 ] || printf '  dòng nối của T-169\n'
    [ "$((i % 8))" -ne 0 ] || printf '\n\n'
  done
  printf '%s\n' '- [x] T-100 xong · [chi tiết](backlog_archive.md#arc) · [khối](#t-100) · [đang làm](#t-502)' \
    '- [x] DOC-3b mã lạ' '- [x] T-101 lượt một' '' 'Chân mục.' '' '## Chi tiết — việc cần làm' '' \
    '<a id="t-501"></a>' '### T-501 — Khối' '' 'Nội dung T-501.' '' \
    '<a id="t-100"></a>' '### T-100 — Khối' '' 'Nội dung T-100.' '' \
    '<a id="t-502"></a>' '### T-502 — Khối' '' 'Nội dung T-502, xem [cũ](#t-100).'
} > work/backlog.md
printf '%s\n' '# Archive' '' '<a id="chi-tiet-da-xong"></a>' '## Chi tiết — việc đã xong' '' \
  '<a id="arc"></a>' '### ARC — Cũ' '' 'Xem [T-100](backlog.md#t-100).' > work/backlog_archive.md
cp work/backlog.md "$tmp/long.b"; cp work/backlog_archive.md "$tmp/long.a"
output="$(./scripts/archive-done.sh)"
check 'Done dài, chưa commit: không dòng nào được chuyển, nêu số bị giữ' \
  has 'Dòng Done cũ sang archive: 0 dòng, giữ 30 dòng mới nhất; 5 dòng quá mức nhưng chưa commit nên ở lại'
check 'dòng tick chưa commit: giữ kèm lý do' has 'T-501 — chưa có commit mang mã, dòng tick cũng chưa commit'
git add -A
git -c core.hooksPath=/dev/null commit -qm 'nền: sổ có dòng tick, subject không mang mã'
output="$(./scripts/archive-done.sh)"
check 'Done dài: chạy thử nêu số dòng' has 'Dòng Done cũ sang archive: 5 dòng, giữ 30 dòng mới nhất'
check 'Done dài: chạy thử không đổi file nào' \
  sh -c 'cmp -s work/backlog.md "$1" && cmp -s work/backlog_archive.md "$2"' sh "$tmp/long.b" "$tmp/long.a"
output="$(./scripts/archive-done.sh --apply)"
check 'Done dài: tóm tắt' has '1 dòng, 2 khối đã chuyển'
done_rows="$(awk '/^## /{d=($0=="## Done")} d && /^- /{print $3}' work/backlog.md)"
want_rows="$(echo T-501; for i in $(seq 1 29); do echo "T-$((200 - i))"; done)"
check 'Done dài: 30 dòng mới nhất, việc vừa xong đứng đầu, cùng dòng T-101 bị giữ' test "$done_rows" = "$want_rows"$'\n'T-101
cat > "$tmp/long.want" <<'EOF'
# Archive

<a id="done-roi-so"></a>
## Dòng *Done* đã rời sổ việc, từ 2026-12-24

- [x] T-170 xong
- [x] T-169 xong
  dòng nối của T-169
- [x] T-168 xong
- [x] T-100 xong · [chi tiết](#arc) · [khối](#t-100) · [đang làm](backlog.md#t-502)
- [x] DOC-3b mã lạ

<a id="chi-tiet-da-xong"></a>
EOF
check 'mã còn dòng tick bị giữ ở In Progress: dòng Done của nó cũng ở lại' \
  test "$(grep -c '^- \[x\] T-101 ' work/backlog.md)" -eq 2
check 'Done dài: phần cũ sang archive đúng thứ tự, đúng link' \
  sh -c 'head -n 13 work/backlog_archive.md | cmp -s - "$1"' sh "$tmp/long.want"
head -n 13 work/backlog_archive.md | diff -u "$tmp/long.want" - || true
check 'link cũ của archive tới khối vừa sang thì trỏ tại chỗ' grep -Fq 'Xem [T-100](#t-100).' work/backlog_archive.md
check 'link ở lại tới khối vừa đi' grep -Fq 'xem [cũ](backlog_archive.md#t-100)' work/backlog.md
check 'Done dài: không còn hai dòng trống liền nhau trong Done' \
awk '/^## /{d=($0=="## Done")} d && $0=="" && p {bad=1} {p=($0=="")} END{exit bad}' work/backlog.md
cp work/backlog.md "$tmp/long.b"; cp work/backlog_archive.md "$tmp/long.a"
output="$(./scripts/archive-done.sh --apply)"
check 'Done dài: lần hai không chuyển gì' has '0 dòng, 0 khối đã chuyển'
check 'Done dài: lần hai không đổi byte' \
  sh -c 'cmp -s work/backlog.md "$1" && cmp -s work/backlog_archive.md "$2"' sh "$tmp/long.b" "$tmp/long.a"
git add -A
git -c core.hooksPath=/dev/null commit -qm 'nền: sau lượt một'
sed 's/^- \[x\] T-501/- [x] T-600 vừa xong\n&/' work/backlog.md | awk '{gsub(/\\n/,"\n")}1' > "$tmp/x" && mv "$tmp/x" work/backlog.md
output="$(./scripts/archive-done.sh --apply)"
check 'lượt sau: dòng mới rời sổ đứng trên các dòng rời trước' \
  test "$(awk '/^## /{d=/rời sổ/} d && /^- /{print $3}' work/backlog_archive.md | head -2 | tr '\n' ' ')" = 'T-171 T-170 '
check 'lượt sau: chỉ có một mục dòng rời sổ' test "$(grep -c 'id="done-roi-so"' work/backlog_archive.md)" -eq 1

# T-556: việc tick thẳng ở Ready (T-420 ở sổ thật) cũng là việc đã xong.
cat > work/backlog.md <<'EOF'
## Ready

- [ ] T-700 còn chờ · [chi tiết](#t-700)
- [x] T-701 tick ở Ready · [chi tiết](#t-701)
- [x] T-702 tick ở Ready, còn lát khác đang mở · [chi tiết](#t-702)

## In Progress

- [ ] T-702 lát hai
- [x] T-703 tick ở In Progress

## Done

- [x] T-704 xong từ trước

## Chi tiết — việc cần làm

<a id="t-700"></a>
### T-700 — Khối

Nội dung T-700.

<a id="t-701"></a>
### T-701 — Khối

Nội dung T-701.

<a id="t-702"></a>
### T-702 — Khối

Nội dung T-702.
EOF
output="$(./scripts/archive-done.sh)"
check 'tick ở Ready, chưa commit: giữ kèm lý do' has 'T-701 — chưa có commit mang mã, dòng tick cũng chưa commit'
git add -A
git -c core.hooksPath=/dev/null commit -qm 'nền: sổ có dòng tick ở Ready'
output="$(./scripts/archive-done.sh --apply)"
check 'tick ở Ready: dòng lên Done' \
  test "$(awk '/^## /{d=($0=="## Done")} d && /^- /{print $3}' work/backlog.md | tr '\n' ' ')" = 'T-701 T-702 T-703 T-704 '
check 'tick ở Ready: khối sang archive' grep -Fxq 'Nội dung T-701.' work/backlog_archive.md
check 'tick ở Ready: việc chờ và việc còn lát mở giữ khối' \
  sh -c 'grep -Fxq "Nội dung T-700." work/backlog.md && grep -Fxq "Nội dung T-702." work/backlog.md'
check 'tick ở Ready: dòng chờ còn ở Ready' \
  test "$(awk '/^## /{d=($0=="## Ready")} d && /^- /{print $3, $4}' work/backlog.md)" = '] T-700'

if [ "$fails" -eq 0 ]; then echo 'archive-done.test: PASS'; exit 0; fi
echo "archive-done.test: FAIL — $fails ca"; exit 1
