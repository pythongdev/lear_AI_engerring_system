#!/usr/bin/env bash
# Test cho Gate 8 (scripts/hooks/commit-msg) và scripts/install-hooks.sh.
#
# Chạy tay:  ./scripts/commit-msg.test.sh
# verify.sh tự chạy mọi scripts/*.test.sh, nên gate cũng chạy nó khi scripts/ đổi.
#
# Hai tầng:
#   A. gọi hook trực tiếp với một file nội dung — chấm đúng luật của nó;
#   B. dựng một repo git tạm, cài hook bằng install-hooks.sh, rồi `git commit`
#      thật — chấm rằng nó thật sự đứng giữa người gõ tay và git (F-011).

set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
HOOK="$HERE/hooks/commit-msg"
INSTALL="$HERE/install-hooks.sh"
TMPROOT="$(mktemp -d)"
trap 'rm -rf "$TMPROOT"' EXIT
fails=0
n=0
not_checked=0

# Ba bản ps chỉ sống trong thư mục tạm: lỗi ngay, đọc được cả hai lệnh,
# và chỉ lỗi ở lệnh đọc PPID thứ hai của vòng dò amend.
mkdir -p "$TMPROOT/ps-fail" "$TMPROOT/ps-ok" "$TMPROOT/ps-ppid-fail"
cat > "$TMPROOT/ps-fail/ps" <<'EOF'
#!/bin/sh
exit 1
EOF
cat > "$TMPROOT/ps-ok/ps" <<'EOF'
#!/bin/sh
case "$2" in
  args=) printf '%s\n' 'git commit -m subject';;
  ppid=) printf '\n';;
  *) exit 1;;
esac
EOF
cat > "$TMPROOT/ps-ppid-fail/ps" <<'EOF'
#!/bin/sh
case "$2" in
  args=) printf '%s\n' 'git commit -m subject';;
  *) exit 1;;
esac
EOF
chmod +x "$TMPROOT/ps-fail/ps" "$TMPROOT/ps-ok/ps" "$TMPROOT/ps-ppid-fail/ps"

# Tầng A chạy NGOÀI mọi repo git: luật 4 (F-031) so subject với lịch sử của repo
# ở thư mục hiện tại, và ca của tầng A không được đỏ chỉ vì lịch sử thật của repo
# này tình cờ có cùng một subject.
cd "$TMPROOT" || exit 1
DIR="$TMPROOT"

# --- tầng A — gọi hook trực tiếp --------------------------------------------
msg() { # msg <exit mong đợi> <tên ca> <nội dung commit…>   (chạy trong $DIR)
  local want="$1" name="$2"; shift 2
  n=$((n + 1))
  local f="$TMPROOT/msg.$n"
  printf '%s\n' "$@" > "$f"
  local out rc
  out="$(cd "$DIR" && "$HOOK" "$f" 2>&1)"; rc=$?
  if [ "$rc" = "$want" ]; then
    echo "  ok   $name (exit $rc)"
  else
    echo "  FAIL $name — mong đợi exit $want, nhận $rc: $(printf '%s' "$out" | tr '\n' ' ')"
    fails=$((fails + 1))
  fi
}

duplicate_hint() { # duplicate_hint <tên ca> <thư mục ps giả> <subject> <có đoạn bổ sung: 0/1>
  local name="$1" ps_dir="$2" subject="$3" want_hint="$4"
  n=$((n + 1))
  local f="$TMPROOT/msg.hint.$n" out rc good=0
  printf '%s\n' "$subject" > "$f"
  out="$(cd "$hist" && PATH="$ps_dir:$PATH" "$HOOK" "$f" 2>&1)"; rc=$?
  if [ "$rc" = 1 ] && [[ "$out" == *F-031* ]]; then
    if [ "$want_hint" = 1 ]; then
      [[ "$out" == *"không đọc được dòng lệnh tiến trình"* ]] \
        && [[ "$out" == *"git commit --amend --no-verify"* ]] && good=1
    else
      [[ "$out" != *"không đọc được dòng lệnh tiến trình"* ]] \
        && [[ "$out" != *"git commit --amend --no-verify"* ]] && good=1
    fi
  fi
  if [ "$good" = 1 ]; then
    echo "  ok   $name"
  else
    echo "  FAIL $name — mong đợi exit 1, đoạn bổ sung=$want_hint; nhận exit $rc: $(printf '%s' "$out" | tr '\n' ' ')"
    fails=$((fails + 1))
  fi
}

echo "[test] hooks/commit-msg"

# Năm subject thật đã vào repo này (work/findings.md F-011) — tất cả phải chết.
msg 1 "F-011: dsfg"  "dsfg"
msg 1 "F-011: adg"   "adg"
msg 1 "ADR-004: ádg" "ádg"
msg 1 "ADR-004: sdgf" "sdgf"
msg 1 "ADR-004: sdfg" "sdfg"

# Rỗng nghĩa ở các hình dạng khác.
msg 1 "một từ dài"        "asdfghjklqwerty"
msg 1 "mã task + một từ"  "T-025: adg"
msg 1 "chỉ có mã task"    "T-025:"

# Subject hợp lệ.
msg 0 "L1 có mã task"     "T-025: chặn subject rỗng nghĩa bằng commit-msg hook"
msg 0 "L0 hai từ tối thiểu" "Fix typo"
msg 0 "L0 không mã task"  "Sửa chính tả trong README"
msg 0 "mã task hai chữ số" "T-25: sửa chính tả"
msg 1 "mã của lane khác + một từ (T-559)" "QLN-07: sua"
msg 1 "mã lane có chữ số + một từ"        "TQ3-05: sửa-hết-cả"
msg 0 "mã của lane khác, mô tả đủ"        "QLN-07: sửa nút thu tiền"

# Nội dung git tự sinh — không chấm.
msg 0 "merge commit"  "Merge branch 'main' into merge_first_time"
msg 0 "revert commit" "Revert \"T-025: chặn subject rỗng nghĩa\""
msg 0 "fixup!"        "fixup! T-025: chặn subject"

# Comment và dòng trống ở đầu không được nhận nhầm là subject.
msg 0 "bỏ qua comment ở đầu" "# lời nhắc của git" "" "T-025: chặn subject rỗng nghĩa"
msg 1 "subject nằm sau comment vẫn bị chấm" "# lời nhắc của git" "adg"

# Nội dung toàn comment: git tự huỷ commit, hook không nói thêm.
msg 0 "toàn comment" "# nothing here"

# Subject > 72 ký tự: NHẮC, không chặn (ADR-003 — không đỏ vì lý do sai).
long="T-025: chặn subject rỗng nghĩa bằng một commit-msg hook của git, cài qua core.hooksPath"
n=$((n + 1)); f="$TMPROOT/msg.long"; printf '%s\n' "$long" > "$f"
out="$("$HOOK" "$f" 2>&1)"; rc=$?
if [ "$rc" = 0 ] && grep -q 'nhắc, KHÔNG chặn' <<<"$out"; then
  echo "  ok   subject dài chỉ bị nhắc (exit 0)"
else
  echo "  FAIL subject dài — mong đợi exit 0 + lời nhắc, nhận exit $rc: $out"
  fails=$((fails + 1))
fi

# Thông báo lỗi PHẢI nói ra đường thoát, nếu không hook bị gỡ chứ không được sửa.
n=$((n + 1)); f="$TMPROOT/msg.esc"; printf 'adg\n' > "$f"
out="$("$HOOK" "$f" 2>&1)"
if grep -q -- '--no-verify' <<<"$out" && grep -q 'F-011' <<<"$out"; then
  echo "  ok   thông báo lỗi nêu --no-verify và F-011"
else
  echo "  FAIL thông báo lỗi thiếu --no-verify hoặc F-011: $out"
  fails=$((fails + 1))
fi

# File nội dung không đọc được ⇒ không chặn.
out="$("$HOOK" "$TMPROOT/khong-ton-tai" 2>&1)"; rc=$?
if [ "$rc" = 0 ]; then echo "  ok   thiếu file nội dung ⇒ không chặn"
else echo "  FAIL thiếu file nội dung — mong đợi exit 0, nhận $rc"; fails=$((fails + 1)); fi

# Luật 4 — subject trùng một commit đã có (work/findings.md F-031, ADR-062).
# Dựng một repo tạm có ba commit, rồi gọi hook trong đó.
hist="$TMPROOT/hist"
mkdir -p "$hist"
git -C "$hist" init -q
git -C "$hist" config user.email t@t
git -C "$hist" config user.name t
DIR="$hist"
msg 0 "repo chưa có commit nào ⇒ không so" "T-020: đơn mang đi được trả trước"
for s in "T-020: đơn mang đi được trả trước" "BA-09: chốt phạm vi MVP" "T-030: thêm một dòng nữa"; do
  git -C "$hist" commit -q --allow-empty --no-verify -m "$s"
done
msg 1 "F-031: trùng subject của HEAD"          "T-030: thêm một dòng nữa"
msg 1 "F-031: trùng subject của commit cũ"     "T-020: đơn mang đi được trả trước"
msg 1 "F-031: subject không mã task cũng so"   "BA-09: chốt phạm vi MVP"
msg 1 "F-031: khoảng trắng ở hai đầu không cứu" "  T-030: thêm một dòng nữa  "
msg 0 "chỉ trùng một phần ⇒ qua"               "T-030: thêm một dòng nữa, lần này khác"
msg 0 "cùng mã task, khác mô tả ⇒ qua"         "T-020: sửa lời nhắc trả trước"
msg 0 "revert của chính commit ấy ⇒ không so"  "Revert \"T-030: thêm một dòng nữa\""
n=$((n + 1)); f="$TMPROOT/msg.dup"; printf 'T-020: đơn mang đi được trả trước\n' > "$f"
out="$(cd "$hist" && "$HOOK" "$f" 2>&1)"
want_hash="$(git -C "$hist" log --format=%h --reverse | head -1)"
if grep -q "$want_hash" <<<"$out" && grep -q 'F-031' <<<"$out" \
   && grep -q -- '--no-verify' <<<"$out"; then
  echo "  ok   lời từ chối nêu hash commit cũ, F-031 và --no-verify"
else
  echo "  FAIL lời từ chối thiếu hash cũ ($want_hash), F-031 hoặc --no-verify: $out"
  fails=$((fails + 1))
fi
duplicate_hint "ps lỗi ở args, trùng HEAD: lời từ chối giải thích amend" "$TMPROOT/ps-fail" \
  "T-030: thêm một dòng nữa" 1
duplicate_hint "ps lỗi ở ppid, trùng HEAD: lời từ chối giải thích amend" "$TMPROOT/ps-ppid-fail" \
  "T-030: thêm một dòng nữa" 1
duplicate_hint "ps đọc được, trùng HEAD: lời từ chối giữ nguyên" "$TMPROOT/ps-ok" \
  "T-030: thêm một dòng nữa" 0
duplicate_hint "ps lỗi, trùng commit cũ: lời từ chối giữ nguyên" "$TMPROOT/ps-fail" \
  "T-020: đơn mang đi được trả trước" 0
DIR="$TMPROOT"

# --- tầng B — commit thật qua install-hooks.sh -------------------------------
echo "[test] install-hooks.sh + git commit thật"

repo="$TMPROOT/repo"
mkdir -p "$repo"
git -C "$repo" init -q
git -C "$repo" config user.email t@t
git -C "$repo" config user.name t
mkdir -p "$repo/scripts/hooks"
cp "$HOOK" "$repo/scripts/hooks/commit-msg"
cp "$INSTALL" "$repo/scripts/install-hooks.sh"
# Gate 9 (T-208): --check đòi cả pre-commit; repo tạm không có file scope nên hook không chặn ca nào ở đây.
cp "$HERE/hooks/pre-commit" "$repo/scripts/hooks/pre-commit"
chmod +x "$repo/scripts/hooks/pre-commit"
chmod +x "$repo/scripts/hooks/commit-msg" "$repo/scripts/install-hooks.sh"

# Chưa cài: --check phải đỏ.
( cd "$repo" && ./scripts/install-hooks.sh --check >/dev/null 2>&1 )
if [ $? -ne 0 ]; then echo "  ok   --check đỏ khi chưa cài"
else echo "  FAIL --check xanh khi chưa cài"; fails=$((fails + 1)); fi

( cd "$repo" && ./scripts/install-hooks.sh >/dev/null 2>&1 ) || {
  echo "  FAIL install-hooks.sh chạy lỗi"; fails=$((fails + 1)); }

( cd "$repo" && ./scripts/install-hooks.sh --check >/dev/null 2>&1 )
if [ $? -eq 0 ]; then echo "  ok   --check xanh sau khi cài"
else echo "  FAIL --check vẫn đỏ sau khi cài"; fails=$((fails + 1)); fi

echo hi > "$repo/a.txt"
git -C "$repo" add a.txt

# Đây là ca thật sự của F-011: người gõ tay, không đi qua lượt nào của phiên.
if git -C "$repo" commit -m "dsfg" >/dev/null 2>&1; then
  echo "  FAIL 'git commit -m dsfg' vẫn vào được repo"
  fails=$((fails + 1))
else
  echo "  ok   'git commit -m dsfg' bị git từ chối"
fi

if git -C "$repo" commit -m "T-025: thêm file a.txt để thử cổng" >/dev/null 2>&1; then
  echo "  ok   subject hợp lệ commit được"
else
  echo "  FAIL subject hợp lệ vẫn bị chặn"
  fails=$((fails + 1))
fi

# `core.hooksPath` là đường dẫn TƯƠNG ĐỐI. Nếu git giải nó theo thư mục hiện tại
# thay vì theo gốc cây làm việc thì hook im lặng biến mất khi ai đó commit từ một
# thư mục con — đúng kiểu hỏng không ai phát hiện cho tới lần thứ sáu.
mkdir -p "$repo/sub"
echo hi > "$repo/sub/c.txt"
git -C "$repo" add sub/c.txt
if ( cd "$repo/sub" && git commit -m "adg" >/dev/null 2>&1 ); then
  echo "  FAIL commit 'adg' từ thư mục con vẫn vào được"
  fails=$((fails + 1))
else
  echo "  ok   commit 'adg' từ thư mục con cũng bị chặn"
fi
if ( cd "$repo/sub" && git commit -m "T-025: thêm c.txt từ thư mục con" >/dev/null 2>&1 ); then
  echo "  ok   subject hợp lệ commit được từ thư mục con"
else
  echo "  FAIL subject hợp lệ bị chặn khi commit từ thư mục con"
  fails=$((fails + 1))
fi

# F-031 bằng commit thật: chép subject của commit vừa làm là ca phổ biến nhất
# (bốn trong năm nhóm trùng của repo này nằm sát nhau, cách vài phút).
echo hi3 > "$repo/d.txt"
git -C "$repo" add d.txt
if git -C "$repo" commit -m "T-025: thêm c.txt từ thư mục con" >/dev/null 2>&1; then
  echo "  FAIL commit chép subject của HEAD vẫn vào được"
  fails=$((fails + 1))
else
  echo "  ok   commit chép subject của HEAD bị git từ chối"
fi
if git -C "$repo" commit -m "T-025: thêm d.txt để thử luật trùng" >/dev/null 2>&1; then
  echo "  ok   subject mới commit được"
else
  echo "  FAIL subject mới vẫn bị chặn"
  fails=$((fails + 1))
fi

# --amend THAY HEAD chứ không thêm commit đứng cạnh nó: giữ subject phải qua.
echo hi4 >> "$repo/d.txt"
git -C "$repo" add d.txt
amend_same_subject_cases() {
  local ps_args
  # Cùng lệnh hook dùng để đọc tiến trình; cần cả exit 0 lẫn output khác rỗng.
  if ps_args="$(ps -o args= -p "$$" 2>/dev/null)" && [ -n "$ps_args" ]; then
    if git -C "$repo" commit --amend -m "T-025: thêm d.txt để thử luật trùng" >/dev/null 2>&1; then
      echo "  ok   --amend giữ nguyên subject của HEAD vẫn qua"
    else
      echo "  FAIL --amend giữ nguyên subject của HEAD bị chặn"
      fails=$((fails + 1))
    fi
    if ( cd "$repo" && git commit --amend --no-edit >/dev/null 2>&1 ); then
      echo "  ok   --amend --no-edit vẫn qua"
    else
      echo "  FAIL --amend --no-edit bị chặn"
      fails=$((fails + 1))
    fi
  else
    echo "  NOTE --amend giữ nguyên subject của HEAD vẫn qua — không kiểm được ở môi trường này: ps bị chặn nên hook không nhận ra --amend (work/findings.md F-079)"
    echo "  NOTE --amend --no-edit vẫn qua — không kiểm được ở môi trường này: ps bị chặn nên hook không nhận ra --amend (work/findings.md F-079)"
    not_checked=$((not_checked + 2))
  fi
}
amend_same_subject_cases

# Tự kiểm nhánh môi trường chặn ps. Hàm chạy trong subshell nên không sửa repo
# hoặc bộ đếm của lượt thật; hai NOTE phải đúng nguyên văn và không tăng fails.
fake_out="$(
  before_fails=$fails
  before_not_checked=$not_checked
  PATH="$TMPROOT/ps-fail:$PATH" amend_same_subject_cases
  [ "$fails" -eq "$before_fails" ] && [ "$not_checked" -eq $((before_not_checked + 2)) ]
)"; fake_rc=$?
expected_fake_out="$(printf '%s\n' \
  '  NOTE --amend giữ nguyên subject của HEAD vẫn qua — không kiểm được ở môi trường này: ps bị chặn nên hook không nhận ra --amend (work/findings.md F-079)' \
  '  NOTE --amend --no-edit vẫn qua — không kiểm được ở môi trường này: ps bị chặn nên hook không nhận ra --amend (work/findings.md F-079)')"
if [ "$fake_rc" -eq 0 ] && [ "$fake_out" = "$expected_fake_out" ]; then
  echo "  ok   ps giả luôn lỗi: hai NOTE, không tính ca hỏng"
else
  echo "  FAIL ps giả luôn lỗi: mong hai NOTE, không tính ca hỏng; nhận exit $fake_rc: $fake_out"
  fails=$((fails + 1))
fi
# …nhưng amend thành subject của một commit CŨ HƠN vẫn là trùng.
if git -C "$repo" commit --amend -m "T-025: thêm file a.txt để thử cổng" >/dev/null 2>&1; then
  echo "  FAIL --amend thành subject của commit cũ hơn vẫn vào được"
  fails=$((fails + 1))
else
  echo "  ok   --amend thành subject của commit cũ hơn bị chặn"
fi

echo hi2 > "$repo/b.txt"
git -C "$repo" add b.txt
if git -C "$repo" commit --no-verify -m "dsfg" >/dev/null 2>&1; then
  echo "  ok   --no-verify vẫn là đường thoát"
else
  echo "  FAIL --no-verify không đi qua được"
  fails=$((fails + 1))
fi

# --- tầng C — luật 5: mã ở tiêu đề so với scope của file đã stage (F-089, T-465) ---
echo "[test] luật 5 — mã ở tiêu đề khớp scope của file đã stage"
r5="$TMPROOT/repo5"
mkdir -p "$r5/scripts/hooks" "$r5/work/scope" "$r5/fe" "$r5/docs"
cp "$HERE/check-scope.sh" "$r5/scripts/"
cp "$HOOK" "$r5/scripts/hooks/commit-msg"
cp "$HERE/hooks/pre-commit" "$r5/scripts/hooks/pre-commit"
cp "$INSTALL" "$r5/scripts/install-hooks.sh"
chmod +x "$r5/scripts/"*.sh "$r5/scripts/hooks/"*
git -C "$r5" init -q && git -C "$r5" config user.email t@t && git -C "$r5" config user.name t
printf 'work/scope/\n' > "$r5/.gitignore"
echo 1 > "$r5/fe/van-hanh.tsx"; echo 1 > "$r5/docs/decisions.md"; echo 1 > "$r5/ghi.txt"
git -C "$r5" add -A && git -C "$r5" commit -q --no-verify -m "nền của test luật 5"
printf 'fe/\n' > "$r5/work/scope/VH-20.txt"
printf 'docs/\n' > "$r5/work/scope/T-436.txt"
printf '# chỉ chú thích\n' > "$r5/work/scope/T-3.txt"
l5() { # l5 <exit mong đợi> <tên ca> <subject> <file stage…>
  local want="$1" name="$2" subj="$3"; shift 3
  git -C "$r5" reset -q
  local f; for f in "$@"; do echo "$RANDOM" >> "$r5/$f"; git -C "$r5" add "$f"; done
  n=$((n + 1)); printf '%s\n' "$subj" > "$TMPROOT/msg5.$n"
  local out rc; out="$(cd "$r5" && scripts/hooks/commit-msg "$TMPROOT/msg5.$n" 2>&1)"; rc=$?
  if [ "$rc" = "$want" ]; then echo "  ok   $name (exit $rc)"
  else echo "  FAIL $name — mong đợi exit $want, nhận $rc: $(printf '%s' "$out" | tr '\n' ' ')"; fails=$((fails + 1)); fi
  git -C "$r5" checkout -q -- .; git -C "$r5" reset -q
}
l5 1 "F-089: tiêu đề T-436 mà file đã stage là của VH-20" "T-436: ADR-156 tài khoản khách đổi, xoá" fe/van-hanh.tsx
l5 0 "tiêu đề đúng mã của file đã stage" "VH-20: nút hiện món rộng hết thẻ" fe/van-hanh.tsx
l5 1 "một file ngoài scope của mã ở tiêu đề" "T-436: ghi ADR và sửa trang" docs/decisions.md fe/van-hanh.tsx
l5 0 "mã không có file scope ⇒ không chặn" "T-999: việc không khai scope" ghi.txt
l5 0 "file scope chỉ có chú thích ⇒ không chặn" "T-3: việc chỉ có chú thích" ghi.txt
l5 0 "tiêu đề không mã (L0) ⇒ không chặn" "Sửa lỗi chính tả trong ghi chú" ghi.txt
l5 0 "amend! do autosquash ⇒ không chặn" "amend! T-436: ADR cũ" fe/van-hanh.tsx
out="$(git -C "$r5" reset -q; echo z >> "$r5/fe/van-hanh.tsx"; git -C "$r5" add fe/van-hanh.tsx
  printf 'T-436: ghi ADR mới\n' > "$TMPROOT/msg5.loi"; cd "$r5" && scripts/hooks/commit-msg "$TMPROOT/msg5.loi" 2>&1)"
if [[ "$out" == *"fe/van-hanh.tsx"* ]] && [[ "$out" == *F-089* ]] && [[ "$out" == *"VH-20"* ]]; then
  echo "  ok   lời từ chối nêu file thừa, task của nó và F-089"
else echo "  FAIL lời từ chối không nêu file thừa / task / F-089: $out"; fails=$((fails + 1)); fi
git -C "$r5" checkout -q -- .; git -C "$r5" reset -q
( cd "$r5" && ./scripts/install-hooks.sh >/dev/null 2>&1 )
echo w >> "$r5/fe/van-hanh.tsx"; git -C "$r5" add fe/van-hanh.tsx
if git -C "$r5" commit -q -m "T-436: ADR-156 tài khoản khách" >/dev/null 2>&1; then
  echo "  FAIL git commit thật mang mã T-436 nhặt file VH-20 mà không bị chặn"; fails=$((fails + 1))
else echo "  ok   git commit thật mang mã sai bị chặn"; fi
if git -C "$r5" commit -q --no-verify -m "T-436: đi qua lối thoát có chủ ý" >/dev/null 2>&1; then
  echo "  ok   --no-verify vẫn đi qua luật 5"
else echo "  FAIL --no-verify không đi qua luật 5"; fails=$((fails + 1)); fi

# --- tầng D — luật 6: code sắp commit phải đã kiểm xanh (F-092, T-536, ADR-178) ---
echo "[test] luật 6 — nội dung code đang stage phải có dấu đã kiểm"
r6="$TMPROOT/repo6"
mkdir -p "$r6/scripts/hooks" "$r6/be/sub" "$r6/db" "$r6/docs/product/2-db"
cp "$HERE/gate-stamp.sh" "$INSTALL" "$r6/scripts/"
cp "$HOOK" "$HERE/hooks/pre-commit" "$r6/scripts/hooks/"
git -C "$r6" init -q && git -C "$r6" config user.email t@t && git -C "$r6" config user.name t
echo 'module x' > "$r6/be/go.mod"; echo 'package x' > "$r6/be/a.go"; echo 'package x' > "$r6/be/b.go"
echo 'select 1;' > "$r6/db/a.sql"; echo '# lược đồ' > "$r6/docs/product/2-db/a.md"; echo 'dev:' > "$r6/Makefile"
git -C "$r6" add -A && git -C "$r6" commit -q --no-verify -m "nền của test luật 6"
( cd "$r6" && bash ./scripts/install-hooks.sh >/dev/null 2>&1 )
checked6() { # đóng dấu mọi phần của cây hiện tại, như verify.sh làm sau khi xanh
  (cd "$r6" && bash scripts/gate-stamp.sh state worktree | awk -F'\t' '{ print $1 "\t" $2 "\t1" }' | bash scripts/gate-stamp.sh put)
}
c6() { # c6 <exit mong đợi> <tên ca> <đối số của git commit…> — output ở $OUT6
  local want="$1" name="$2" rc; shift 2
  OUT6="$(cd "$r6" && git commit -q "$@" 2>&1)"; rc=$?
  if [ "$rc" = "$want" ]; then echo "  ok   $name (exit $rc)"
  else echo "  FAIL $name — mong đợi exit $want, nhận $rc: $(printf '%s' "$OUT6" | tr '\n' ' ')"; fails=$((fails + 1)); fi
}
says6() { # says6 <tên ca> <chuỗi phải có trong $OUT6>
  if [[ "$OUT6" == *"$2"* ]]; then echo "  ok   $1"
  else echo "  FAIL $1 — thiếu: $2 — trong: $(printf '%s' "$OUT6" | tr '\n' ' ')"; fails=$((fails + 1)); fi
}
echo '// một' >> "$r6/be/a.go"; git -C "$r6" add -A
c6 1 "F-092: code ở be/ chưa kiểm" -m "Sửa cách tính tiền ở quầy"
says6 "lời từ chối nêu phần thiếu" "chưa được kiểm: be"
says6 "lời từ chối nêu đúng lệnh" "./scripts/verify.sh --only be"
says6 "lời từ chối nêu lối ghi lý do" "Chưa kiểm: <lý do>"
checked6
c6 0 "kiểm xanh rồi thì commit được" -m "Sửa cách tính tiền ở quầy"
echo '// hai' >> "$r6/be/a.go"; echo 'select 2;' >> "$r6/db/a.sql"; git -C "$r6" add -A
c6 1 "hai phần cùng thiếu" -m "Sửa cửa ghi và lược đồ"
says6 "nêu cả hai trong một lệnh" "./scripts/verify.sh --only be,db"
c6 1 "lý do bỏ trống thì không qua" -m "Sửa cửa ghi và lược đồ" -m "Chưa kiểm:"
c6 0 "có lý do thì qua" -m "Sửa cửa ghi và lược đồ" -m "Chưa kiểm: nửa đầu của hai commit, bản cuối đã kiểm"
says6 "và vẫn nhắc phần chưa kiểm" "be, db"
echo '// ba' >> "$r6/be/a.go"; echo '// ba' >> "$r6/be/b.go"; checked6
c6 1 "commit một nửa thứ đã kiểm (git commit <file>)" -m "Chỉ sửa một file trong hai" be/a.go
git -C "$r6" add be/a.go
c6 1 "stage một nửa thứ đã kiểm" -m "Chỉ sửa một file trong hai"
git -C "$r6" add -A
if ( cd "$r6/be/sub" && git commit -q -m "Sửa cả hai file một lượt" >/dev/null 2>&1 ); then
  echo "  ok   stage đủ thứ đã kiểm thì qua, kể cả khi đứng ở thư mục con"
else echo "  FAIL stage đủ thứ đã kiểm mà bị chặn ở thư mục con"; fails=$((fails + 1)); fi
echo '# thêm' >> "$r6/docs/product/2-db/a.md"; git -C "$r6" add -A
c6 0 "chỉ đổi tài liệu thì không hỏi, dù db-check đọc nó" -m "Ghi rõ lược đồ bán hàng"
echo 'x:' >> "$r6/Makefile"; git -C "$r6" add -A
c6 0 "code không thuộc phần nào thì không hỏi" -m "Thêm một lệnh vào Makefile"
c6 0 "amend chỉ sửa lời commit thì không hỏi" --amend -m "Thêm lệnh x vào Makefile"
git -C "$r6" checkout -q -b nhanh-hai HEAD~1
echo '// nhánh hai' >> "$r6/be/b.go"; git -C "$r6" commit -qa --no-verify -m "việc ở nhánh hai"
git -C "$r6" checkout -q -
if ( cd "$r6" && git merge -q --no-ff -m "Gộp nhánh hai vào nhánh này" nhanh-hai >/dev/null 2>&1 ); then
  echo "  ok   merge không bị hỏi (gate ở lượt sau nêu bản ở HEAD chưa kiểm)"
else echo "  FAIL merge bị chặn"; fails=$((fails + 1)); fi
# Rebase dừng vì xung đột, gỡ xong gõ `git commit`: commit cũ chưa kiểm thì không bị hỏi lại (gate --full sau rebase
# mới kiểm). `git rebase --continue` thì git không gọi hook này.
git -C "$r6" checkout -q -b nhanh-ba HEAD~1
echo '// nhánh ba' >> "$r6/be/a.go"; git -C "$r6" commit -qa --no-verify -m "việc ở nhánh ba"
git -C "$r6" checkout -q -b nen-moi HEAD~1
echo '// nền mới' >> "$r6/be/a.go"; git -C "$r6" commit -qa --no-verify -m "việc ở nền mới"
git -C "$r6" checkout -q nhanh-ba
git -C "$r6" rebase -q nen-moi >/dev/null 2>&1
if [ -d "$r6/.git/rebase-merge" ]; then
  echo 'package x // gộp hai bản' > "$r6/be/a.go"; git -C "$r6" add be/a.go
  c6 0 "git commit giữa lúc rebase không bị hỏi" -m "việc ở nhánh ba"
  GIT_EDITOR=true git -C "$r6" rebase --continue >/dev/null 2>&1 || git -C "$r6" rebase --abort
else echo "  FAIL ca rebase không dựng được xung đột"; fails=$((fails + 1)); fi
# T-569 (F-095): danh sách file dài hơn bộ đệm của ống lệnh. Hook cũ hỏi bằng `git diff | grep -q` dưới pipefail: ống gãy
# thì đọc thành "không có code" và cho qua.
mkdir -p "$r6/be/nhieu"
( cd "$r6/be/nhieu" && for i in $(seq 1 3000); do : > "mot_ten_file_kha_dai_de_day_ong_lenh_$i.go"; done )
git -C "$r6" add -A
c6 1 "3000 file code chưa kiểm vẫn bị chặn" -m "Thêm rất nhiều file code một lượt"
git -C "$r6" reset -q --hard
printf '#!/usr/bin/env bash\necho hong >&2; exit 2\n' > "$r6/scripts/gate-stamp.sh"
echo '// bốn' >> "$r6/be/a.go"; git -C "$r6" add be/a.go
c6 0 "script dấu hỏng thì không khoá mọi commit" -m "Sửa tiếp cửa ghi ở quầy"
says6 "nhưng nói là không tra được" "không tra được dấu"

if [ "$fails" -eq 0 ]; then
  if [ "$not_checked" -eq 0 ]; then
    echo "[test] commit-msg: tất cả ca đều đạt"
  else
    echo "[test] commit-msg: tất cả ca được kiểm đều đạt; $not_checked ca không kiểm được ở môi trường này (F-079)"
  fi
  exit 0
fi
if [ "$not_checked" -eq 0 ]; then
  echo "[test] commit-msg: $fails ca hỏng"
else
  echo "[test] commit-msg: $fails ca hỏng; $not_checked ca không kiểm được ở môi trường này (F-079)"
fi
exit 1
