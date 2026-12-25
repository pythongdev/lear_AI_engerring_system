#!/usr/bin/env bash
# Test cho scripts/clean-up.sh (T-538, T-561). Chạy tay: ./scripts/clean-up.test.sh
# Mọi repo, nhánh, worktree và file scope bị dọn ở đây đều do chính test dựng trong thư mục tạm.

set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/clean-up.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
fails=0
R="$TMP/repo"
OLD="$(date -v-3d +%Y%m%d%H%M 2>/dev/null || date -d '3 days ago' +%Y%m%d%H%M)"

ok() { echo "  ok   $1"; }
bad() { echo "  FAIL $1 — $2"; fails=$((fails + 1)); }
has() { case "$3" in *"$2"*) ok "$1" ;; *) bad "$1" "thiếu [$2]" ;; esac; }
hasnt() { case "$3" in *"$2"*) bad "$1" "không được có [$2]" ;; *) ok "$1" ;; esac; }
eq() { if [ "$2" = "$3" ]; then ok "$1"; else bad "$1" "mong đợi [$2], nhận [$3]"; fi; }
block() { # block <tiêu đề> — các dòng dưới một tiêu đề của $out
  printf '%s\n' "$out" | awk -v t="$1" 'index($0, t) == 1 { p = 1; next } /^$/ { p = 0 } p'
}
state() { # mọi thứ script có thể đụng tới
  git -C "$R" worktree list --porcelain
  git -C "$R" for-each-ref refs/heads
  ls "$R/work/scope"
}

wt() { # wt <tên> — worktree mới trên nhánh cùng tên
  git -C "$R" worktree add -q -b "$1" "$TMP/wt/$1" chung
}
age() { # age <tên> — coi như ba ngày không ai động tới
  local gd
  gd="$(git -C "$TMP/wt/$1" rev-parse --absolute-git-dir)"
  touch -t "$OLD" "$gd/logs/HEAD" "$gd/HEAD" "$gd/index" "$TMP/wt/$1"
  [ ! -e "$TMP/wt/$1/fe/.next" ] || touch -t "$OLD" "$TMP/wt/$1/fe/.next"
  age_branch "$1"
}
age_branch() {
  touch -t "$OLD" "$R/.git/logs/refs/heads/$1" "$R/.git/refs/heads/$1"
}
apply() { # apply <chữ gõ vào> [lựa chọn] [lệnh chạy sau khi danh sách in xong, trước khi gõ] — trong một terminal giả
  (cd "$R" && ANSWER="$1" HOOK="${3:-}" python3 - "$SCRIPT" "${2:---apply}" <<'PY'
import os, pty, subprocess, sys
pid, fd = pty.fork()
if pid == 0:
    os.execvp("bash", ["bash", sys.argv[1], sys.argv[2]])
out = b""
asked = False
while True:
    try:
        chunk = os.read(fd, 4096)
    except OSError:
        break
    if not chunk:
        break
    out += chunk
    if not asked and "rồi Enter".encode() in out:
        asked = True
        if os.environ["HOOK"]:
            subprocess.run(["bash", "-c", os.environ["HOOK"]], check=True)
        os.write(fd, (os.environ["ANSWER"] + "\n").encode())
_, status = os.waitpid(pid, 0)
sys.stdout.write(out.decode("utf-8", "replace").replace("\r", ""))
sys.exit(os.WEXITSTATUS(status))
PY
  )
}
nhap() { # nhap <tên>... — worktree còn sửa dở, nhưng nội dung ấy đã có trong lịch sử nhánh chung; ba ngày không ai động tới
  local w
  for w in "$@"; do
    wt "$w"
    echo nền > "$TMP/wt/$w/a.txt"
    touch -t "$OLD" "$TMP/wt/$w/a.txt"
    age "$w"
  done
}
con() { # con <tên>... — những tên còn worktree
  local w
  for w in "$@"; do [ ! -d "$TMP/wt/$w" ] || printf '%s ' "$w"; done | sed 's/ $//'
}

echo "[test] clean-up.sh"

mkdir -p "$R/work/scope" "$R/fe" "$TMP/wt"
git -C "$R" init -q
git -C "$R" config user.email t@t
git -C "$R" config user.name t
git -C "$R" config commit.gpgsign false
cat > "$R/work/backlog.md" <<'E'
- [x] T-001 **xong, đã commit**
- [ ] T-002 **đang làm**
- [ ] T-003 **tick sau commit nền**
- [x] T-004 **xong, nhưng còn file đang đổi khớp pattern**
- [x] T-005 **xong, scope vừa sửa**
- [ ] T-007 **mở lại sau khi đã lưu**
- [x] T-008 **dòng tick đã commit, không commit nào mang mã**
E
printf -- '- [x] T-006 **đã chuyển sang sổ lưu**\n- [x] T-007 **bản lưu cũ**\n' > "$R/work/backlog_archive.md"
printf '*.txt\n' > "$R/work/scope/.gitignore"
printf '.env\nnode_modules/\n.next/\n.DS_Store\n' > "$R/.gitignore"
echo nền > "$R/a.txt"; echo nền > "$R/b.txt"; echo nền > "$R/fe/trang.txt"
git -C "$R" add -A && git -C "$R" commit -qm "nền"
git -C "$R" branch -M chung
for t in T-001 T-004 T-005 T-006 T-007; do git -C "$R" commit -q --allow-empty -m "$t: làm xong"; done
git -C "$R" branch main

for w in sach sach-sua chuatrack chuanhap moi rieng khoa dev dalay staged; do wt "$w"; done
echo bản-đã-nhập > "$R/a.txt"; git -C "$R" commit -qam "nhập bằng patch"
git -C "$R" branch -f main chung
mkdir -p "$TMP/wt/sach/fe/node_modules" "$TMP/wt/sach/fe/.next" "$TMP/wt/dev/fe/.next"
touch "$TMP/wt/sach/fe/node_modules/x" "$TMP/wt/sach/fe/.next/x" "$TMP/wt/dev/fe/.next/x" "$TMP/wt/sach/.DS_Store"
echo sửa >> "$TMP/wt/sach-sua/a.txt"
echo mới > "$TMP/wt/chuatrack/moi.txt"
echo bản-đã-nhập > "$TMP/wt/dalay/a.txt"                  # cùng nội dung với commit đã nhập
touch -t "$OLD" "$TMP/wt/dalay/a.txt"
echo chỉ-có-trong-index > "$TMP/wt/staged/b.txt"; git -C "$TMP/wt/staged" add b.txt
echo nền > "$TMP/wt/staged/b.txt"                         # trên đĩa đã trả về bản cũ, index thì chưa
git -C "$TMP/wt/chuanhap" commit -q --allow-empty -m "việc chưa nhập"
echo khoá-bí-mật > "$TMP/wt/rieng/.env"
git -C "$R" worktree lock "$TMP/wt/khoa"
for w in sach sach-sua chuatrack chuanhap rieng khoa dev dalay staged; do age "$w"; done
touch "$TMP/wt/dev/fe/.next"                              # server dev còn chạy ở đó

git -C "$R" branch cu-da-nhap chung;     age_branch cu-da-nhap
git -C "$R" branch moi-da-nhap chung
git -C "$R" branch cu-chua-nhap chuanhap; age_branch cu-chua-nhap
age_branch chung; age_branch main

for t in T-001 T-002 T-003 T-004 T-005 T-006 T-007 T-008 L0-cu chuanhap; do printf '%s/\n' "thumuc-$t" > "$R/work/scope/$t.txt"; done
printf 'b.txt\n' > "$R/work/scope/T-004.txt"
for t in T-001 T-002 T-003 T-004 T-006 T-007 T-008 L0-cu chuanhap; do touch -t "$OLD" "$R/work/scope/$t.txt"; done
echo đang-sửa >> "$R/b.txt"
sed 's/^- \[ \] T-003 .*/- [x] T-003 **đã tick, chưa commit**/' "$R/work/backlog.md" > "$TMP/so.md"
cat "$TMP/so.md" > "$R/work/backlog.md"

before="$(state)"
out="$(cd "$R" && bash "$SCRIPT" 2>&1)"; rc=$?
eq "1 bản mặc định thoát 0" 0 "$rc"
eq "1 bản mặc định không đổi gì" "$before" "$(state)"

w="$(block 'WORKTREE dọn được')"
has "2 worktree sạch, đã nhập, để yên thì dọn được" "wt/sach  (nhánh sach)" "$(printf '%s\n' "$w" | grep -v giữ)"
eq "2 đúng một worktree dọn được" 1 "$(printf '%s\n' "$w" | grep -c '(nhánh ')"
has "3 còn sửa dở, file chưa track, hay bản chỉ có trong index thì giữ" \
  "giữ 3 — còn thay đổi chưa commit, có nội dung chưa ở đâu khác: wt/chuatrack, wt/sach-sua, wt/staged" "$w"
has "3 còn sửa dở mà nội dung đã nhập: vẫn giữ, nhưng nói rõ" \
  "giữ 1 — còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử: wt/dalay" "$w"
has "3 chưa nhập thì giữ" "giữ 1 — chưa nhập vào nhánh chung: wt/chuanhap" "$w"
has "3 file riêng git bỏ qua thì giữ và nêu tên file" "giữ 1 — có file riêng git bỏ qua: wt/rieng [.env]" "$w"
has "3 đang khoá thì giữ" "đang khoá: wt/khoa" "$w"
has "3 mới dùng, hoặc còn server dev chạy ở đó, thì giữ" "giữ 2 — mới dùng trong 24 giờ" "$w"

b="$(block 'NHÁNH dọn được')"
eq "4 nhánh đã nhập và để yên, cộng nhánh của worktree dọn được" "cu-da-nhap sach" \
  "$(printf '%s\n' "$b" | grep -v giữ | awk '{ print $1 }' | tr '\n' ' ' | sed 's/ $//')"
has "4 nhánh mới đổi thì giữ" "mới đổi trong 24 giờ: moi-da-nhap" "$b"
has "4 nhánh chưa nhập thì giữ" "chưa nhập vào nhánh chung: cu-chua-nhap" "$b"
hasnt "4 không bao giờ nhắc main" "main" "$b"

s="$(block 'FILE SCOPE dọn được')"
eq "5 scope của việc đã commit, kể cả đã sang sổ lưu, và scope mồ côi" "L0-cu T-001 T-006 T-008" \
  "$(printf '%s\n' "$s" | grep -v giữ | awk '{ print $1 }' | tr '\n' ' ' | sed 's/ $//')"
has "5 việc chưa xong, kể cả vừa mở lại, thì giữ" "việc chưa xong: T-002, T-007" "$s"
has "5 không có dòng trong sổ nhưng lane còn mở thì giữ" "còn nhánh hay worktree cùng tên: chuanhap" "$s"
has "5 dòng tick chưa commit, không commit nào mang mã thì giữ" "chưa thấy commit nào mang mã ấy: T-003" "$s"
has "5 còn file đang đổi khớp pattern thì giữ" "còn file đang đổi khớp pattern: T-004" "$s"
has "5 vừa sửa thì giữ" "mới sửa trong 24 giờ: T-005" "$s"

# 6 — không có người ở terminal thì --apply không làm gì
out="$(cd "$R" && printf 'XOA\n' | bash "$SCRIPT" --apply 2>&1)"; rc=$?
eq "6 --apply không có terminal: thoát 2" 2 "$rc"
eq "6 --apply không có terminal: không đổi gì" "$before" "$(state)"
bash "$SCRIPT" --xoa-het >/dev/null 2>&1; eq "6 lựa chọn lạ thì từ chối" 2 "$?"

# 7 — có terminal nhưng gõ khác XOA
out="$(apply 'co')"
has "7 gõ khác XOA thì thôi" "Không xoá gì." "$out"
eq "7 gõ khác XOA: không đổi gì" "$before" "$(state)"

# 8 — gọi từ một worktree khác: worktree đang đứng không vào danh sách
out="$(cd "$TMP/wt/sach" && bash "$SCRIPT" 2>&1)"
hasnt "8 không đề nghị dọn chỗ đang đứng" "wt/sach  (nhánh sach)" "$(block 'WORKTREE dọn được')"
has "8 nói vì sao giữ nó" "đang đứng ở đây: wt/sach" "$(block 'WORKTREE dọn được')"
has "8 worktree trùng đầu tên với chỗ đang đứng vẫn được xét" "wt/sach-sua" "$(block 'WORKTREE dọn được')"

# 9 — dọn thật
out="$(apply XOA)"; rc=$?
eq "9 dọn xong thoát 0" 0 "$rc"
has "9 báo số mục" "đã dọn 7 mục, 0 mục git từ chối" "$out"
eq "9 worktree còn lại" "chuanhap chuatrack dalay dev khoa moi rieng sach-sua staged" "$(ls "$TMP/wt" | tr '\n' ' ' | sed 's/ $//')"
eq "9 nhánh còn lại" "chuanhap chuatrack chung cu-chua-nhap dalay dev khoa main moi moi-da-nhap rieng sach-sua staged" \
  "$(git -C "$R" for-each-ref --format='%(refname:short)' refs/heads | tr '\n' ' ' | sed 's/ $//')"
eq "9 file scope còn lại" "T-002 T-003 T-004 T-005 T-007 chuanhap" "$(LC_ALL=C ls "$R/work/scope" | sed 's/\.txt$//' | tr '\n' ' ' | sed 's/ $//')"
eq "9 file riêng còn nguyên" "khoá-bí-mật" "$(cat "$TMP/wt/rieng/.env")"

# 10 — mục mất thư mục: bỏ được khi commit của nó đã nhập, giữ khi chưa
wt matsach
mv "$TMP/wt/matsach" "$TMP/da-doi-cho"
out="$(cd "$R" && bash "$SCRIPT" 2>&1)"
has "10 mất thư mục, đã nhập: dọn được" "và 1 mục trỏ tới thư mục không còn tồn tại (git worktree prune)" "$out"
has "10 nhánh của mục ấy đi cùng" "matsach" "$(block 'NHÁNH dọn được' | grep -v giữ)"
out="$(apply XOA)"
has "10 dọn cả mục lẫn nhánh" "đã dọn 2 mục, 0 mục git từ chối" "$out"
hasnt "10 không còn dấu vết" "matsach" "$(state)"

wt matnhanh
git -C "$R" worktree add -q --detach "$TMP/wt/matle" chung
git -C "$TMP/wt/matle" commit -q --allow-empty -m "commit chỉ nằm ở đây"
sha="$(git -C "$TMP/wt/matle" rev-parse --short HEAD)"
mv "$TMP/wt/matle" "$TMP/da-doi-cho-2"; mv "$TMP/wt/matnhanh" "$TMP/da-doi-cho-3"
before="$(state)"
out="$(cd "$R" && bash "$SCRIPT" 2>&1)"
has "11 có mục mất thư mục mà chưa nhập: không prune" "chưa dọn được vì có mục chưa nhập đi cùng" "$out"
has "11 nêu mục ấy và commit nó giữ" "mất thư mục nhưng commit chưa nhập: wt/matle [$sha commit chỉ nằm ở đây]" "$out"
has "11 nhánh do mục mất thư mục giữ thì chưa hứa dọn" "do một mục mất thư mục giữ, mục ấy chưa bỏ được: matnhanh" "$out"
out="$(apply XOA)"
has "11 không còn gì dọn được thì nói thế" "Không có gì để dọn." "$out"
eq "11 không đổi gì" "$before" "$(state)"

# 12 — bản nháp đã có đủ trong lịch sử: chỉ --apply-drafts gỡ, và chỉ những cái không vướng điều nào khác (T-561)
VUONG="nhap-xoa nhap-an nhap-rebase nhap-module nhap-long"
# shellcheck disable=SC2086
nhap nhap-a nhap-b nhap-khoa nhap-rieng nhap-moi nhap-moi-file nhap-chuanhap nhap-lien-ket $VUONG
git -C "$R" worktree lock "$TMP/wt/nhap-khoa"
echo khoá-bí-mật > "$TMP/wt/nhap-rieng/.env"
git -C "$TMP/wt/nhap-chuanhap" commit -q --allow-empty -m "việc chưa nhập, còn bản nháp"
ln -s a.txt "$TMP/wt/nhap-lien-ket/lien-ket"              # hash-object đọc file đích, không đọc chính liên kết
touch -h -t "$OLD" "$TMP/wt/nhap-lien-ket/lien-ket"
gd() { git -C "$TMP/wt/$1" rev-parse --absolute-git-dir; }
rm "$TMP/wt/nhap-xoa/fe/trang.txt"                        # vừa xoá: chỉ thư mục fe đổi giờ
git -C "$TMP/wt/nhap-an" update-index --skip-worktree b.txt; echo chỉ-ở-đây > "$TMP/wt/nhap-an/b.txt"
mkdir "$(gd nhap-rebase)/rebase-merge" "$(gd nhap-module)/modules"
git -C "$R" worktree add -q --detach "$TMP/wt/nhap-long/node_modules/con" chung
# shellcheck disable=SC2086
for w in nhap-chuanhap nhap-lien-ket nhap-rieng $VUONG; do age "$w"; done
touch "$(git -C "$TMP/wt/nhap-moi" rev-parse --absolute-git-dir)/index"
touch "$TMP/wt/nhap-moi-file/a.txt"                       # chỉ file ấy vừa đổi, thư mục và index thì cũ
listed() { printf '%s\n' "$out" | sed -n 's/^  \(.*wt\/[^ ]*\)  (nhánh .*/\1/p' | sed 's/.*wt\///' | tr '\n' ' ' | sed 's/ $//'; }

before="$(state)"
out="$(cd "$R" && printf 'NHAP\n' | bash "$SCRIPT" --apply-drafts 2>&1)"; rc=$?
eq "12 --apply-drafts không có terminal: thoát 2" 2 "$rc"
has "12 --apply-drafts không có terminal: nói vì sao" "chỉ chạy khi có người ngồi ở terminal" "$out"
eq "12 --apply-drafts không có terminal: không đổi gì" "$before" "$(state)"

out="$(cd "$R" && bash "$SCRIPT" 2>&1)"
w="$(block 'WORKTREE dọn được')"
has "12 bản liệt kê nêu đúng nhóm" "giữ 3 — còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử: wt/dalay, wt/nhap-a, wt/nhap-b" "$w"
has "12 bản liệt kê chỉ sang --apply-drafts" "./scripts/clean-up.sh --apply-drafts" "$w"
has "12 bản nháp có file riêng: nói rõ" "có file riêng git bỏ qua" "$(printf '%s\n' "$w" | grep 'wt/nhap-rieng \[.env\]')"
has "12 vừa xoá file: nêu file" "wt/nhap-xoa [fe/trang.txt]" "$w"
has "12 file mang cờ giấu thay đổi: coi như chưa lưu" "wt/nhap-an" "$(printf '%s\n' "$w" | grep 'chưa ở đâu khác')"
has "12 rebase dở" "đang dở một lệnh git: wt/nhap-rebase [rebase-merge]" "$w"
has "12 submodule" "có submodule: wt/nhap-module" "$w"
has "12 worktree lồng" "có worktree khác nằm bên trong: wt/nhap-long" "$w"
out="$(apply XOA)"
has "12 --apply không coi nhóm này là dọn được" "Không có gì để dọn." "$out"
eq "12 --apply không đổi gì" "$before" "$(state)"

out="$(apply XOA --apply-drafts)"
eq "12 danh sách chỉ có worktree được phép gỡ, đủ tên" "dalay nhap-a nhap-b" "$(listed)"
has "12 nêu số lượng" "để gỡ 3 worktree" "$out"
has "12 gõ XOA không phải chữ xác nhận của lựa chọn này" "Không xoá gì." "$out"
eq "12 gõ XOA: không đổi gì" "$before" "$(state)"

# 13 — mỗi worktree đổi một kiểu sau khi danh sách đã in, trước khi người ta gõ xác nhận
DOI="doi-noidung doi-file doi-khoa doi-rieng doi-commit doi-sach doi-xoa doi-ten doi-quyen"
# shellcheck disable=SC2086
nhap $DOI
out="$(apply NHAP --apply-drafts "
  cd '$TMP/wt' && echo vừa-gõ-thêm >> doi-noidung/a.txt && touch doi-file/a.txt &&
  git -C '$R' worktree lock '$TMP/wt/doi-khoa' && echo bí-mật > doi-rieng/.env &&
  git -C doi-commit commit -q --allow-empty -m 'vừa commit thêm' && git -C doi-sach checkout -q -- a.txt &&
  rm doi-xoa/fe/trang.txt && mv doi-ten/fe/trang.txt doi-ten/fe/moi.txt && chmod +x doi-quyen/a.txt &&
  touch -t $OLD doi-xoa/fe doi-ten/fe doi-ten/fe/moi.txt")"; rc=$?
has "13 lúc in thì cả mười hai cái còn được phép" "để gỡ 12 worktree" "$out"
# shellcheck disable=SC2086
eq "13 đổi sau khi in thì giữ" "$DOI" "$(con $DOI)"
for t in xoa ten quyen; do has "13 vừa đổi kiểu $t, giờ của file và thư mục vẫn cũ" "wt/doi-$t — vừa đổi sau khi in danh sách" "$out"; done
has "13 nội dung vừa đổi: nêu tên và lý do" "wt/doi-noidung — còn thay đổi chưa commit, có nội dung chưa ở đâu khác" "$out"
has "13 file vừa đổi" "wt/doi-file — mới dùng trong 24 giờ" "$out"
has "13 vừa bị khoá" "wt/doi-khoa — đang khoá" "$out"
has "13 vừa có file riêng" "wt/doi-rieng — có file riêng git bỏ qua [.env]" "$out"
has "13 vừa có commit mới" "wt/doi-commit — còn thay đổi chưa commit, có nội dung chưa ở đâu khác" "$out"
has "13 không còn là bản nháp" "wt/doi-sach — " "$out"
eq "13 nội dung vừa gõ còn nguyên" "vừa-gõ-thêm" "$(tail -1 "$TMP/wt/doi-noidung/a.txt")"
has "13 báo số gỡ và số giữ" "đã gỡ 3 worktree, giữ lại 9" "$out"
eq "13 có cái bị giữ thì thoát 1" 1 "$rc"
eq "13 gỡ đúng ba cái đã in và không đổi" "" "$(con dalay nhap-a nhap-b)"
KHAC="nhap-khoa nhap-rieng nhap-moi nhap-moi-file nhap-chuanhap nhap-lien-ket $VUONG chuatrack sach-sua staged"
# shellcheck disable=SC2086
eq "13 không đụng cái không có trong danh sách" "$KHAC" "$(con $KHAC)"
eq "13 nhánh của worktree vừa gỡ còn nguyên" "dalay nhap-a nhap-b" \
  "$(git -C "$R" for-each-ref --format='%(refname:short)' refs/heads/dalay refs/heads/nhap-a refs/heads/nhap-b | tr '\n' ' ' | sed 's/ $//')"

# 14 — không chứng minh được nội dung đã lưu thì coi như chưa lưu
nhap hong
judge() { CLEAN_UP_BLOBS="$1" bash "$SCRIPT" --xet-worktree "1	$2	-	$(git -C "$TMP/wt/$2" rev-parse HEAD)	$TMP/wt/$2" 2>/dev/null | cut -f5; }
git -C "$R" rev-list --objects chung | cut -d' ' -f1 | LC_ALL=C sort -u > "$TMP/blobs"
eq "14 có danh sách object: nhận ra bản nháp đã lưu" "còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử" "$(judge "$TMP/blobs" hong)"
eq "14 mất danh sách object: coi như chưa lưu" "còn thay đổi chưa commit, có nội dung chưa ở đâu khác" "$(judge "$TMP/khong-co" hong)"

git -C "$R" worktree lock "$TMP/wt/hong"

# Nhánh chung lùi lại trong lúc câu hỏi còn nằm đó: nội dung chỉ có ở commit vừa bỏ thì không còn là đã lưu
wt lui
echo chỉ-có-ở-commit-cuối > "$R/a.txt"; git -C "$R" commit -qm "sắp bị bỏ" a.txt
echo chỉ-có-ở-commit-cuối > "$TMP/wt/lui/a.txt"; touch -t "$OLD" "$TMP/wt/lui/a.txt"; age lui
out="$(apply NHAP --apply-drafts "git -C '$R' reset -q --soft HEAD~1")"
has "14 lịch sử lùi lại giữa chừng thì giữ" "wt/lui — còn thay đổi chưa commit, có nội dung chưa ở đâu khác" "$out"
git -C "$R" worktree unlock "$TMP/wt/hong"

out="$(apply NHAP --apply-drafts)"
has "15 gỡ hết thì báo đủ" "đã gỡ 1 worktree, giữ lại 0" "$out"
out="$(apply NHAP --apply-drafts)"; rc=$?
has "15 không còn cái nào thì nói thế" "Không có worktree nào thuộc nhóm này." "$out"
eq "15 không còn cái nào: thoát 0" 0 "$rc"

# 16 — repo cỡ thật: danh sách file dài hơn bộ đệm của đường ống, file mang cờ đứng đầu danh sách
mkdir "$R/nhieu"
(cd "$R/nhieu" && seq -f 'ten-file-du-dai-de-danh-sach-vuot-bo-dem-%05g' 1 4000 | xargs touch)
git -C "$R" add nhieu; git -C "$R" commit -qm "nhiều file" -- nhieu
nhap lon lon-sach lon-cu lon-rieng lon-module
git -C "$R" rev-list --objects chung | cut -d' ' -f1 | LC_ALL=C sort -u > "$TMP/blobs"
git -C "$TMP/wt/lon" update-index --skip-worktree .gitignore; echo chỉ-ở-đây >> "$TMP/wt/lon/.gitignore"
touch -t "$OLD" "$TMP/wt/lon-cu/b.txt"                    # cùng nội dung, khác giờ: git diff thường tự ghi lại index
echo bí-mật > "$TMP/wt/lon-rieng/.env"
git -C "$TMP/wt/lon-module" update-index --add --cacheinfo "160000,$(git -C "$R" rev-parse chung),mo-dun"
for w in lon lon-cu lon-rieng lon-module; do age "$w"; done
CHUA='còn thay đổi chưa commit, có nội dung chưa ở đâu khác'; DA='còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử'
eq "16 không cờ nào: vẫn là bản nháp đã lưu" "$DA" "$(judge "$TMP/blobs" lon-sach)"
eq "16 file mang cờ đứng đầu danh sách dài: coi như chưa lưu" "$CHUA" "$(judge "$TMP/blobs" lon)"
eq "16 không ghi được file tạm: vẫn không cho qua" "$CHUA" "$(trap '' XFSZ; ulimit -f 200; judge "$TMP/blobs" lon)"
eq "16 xét không ghi lại index" "$DA" "$(judge "$TMP/blobs" lon-cu)"
eq "16 submodule chỉ có trong index: giữ" "$CHUA" "$(judge "$TMP/blobs" lon-module)"
git -C "$R" config status.showUntrackedFiles no
eq "16 git được đặt không nêu file chưa track: vẫn thấy .env" "có file riêng git bỏ qua" "$(judge "$TMP/blobs" lon-rieng)"

if [ "$fails" -ne 0 ]; then
  echo "clean-up.test: FAIL ($fails ca)"
  exit 1
fi
echo "clean-up.test: OK"
