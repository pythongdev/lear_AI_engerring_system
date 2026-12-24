#!/usr/bin/env bash
# Test cho scripts/vuln-check.sh (T-560). Chạy tay: ./scripts/vuln-check.test.sh
# go và npm ở đây là lệnh giả in báo cáo có sẵn: test không cần mạng, và không đổi kết quả theo ngày.

set -uo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/vuln-check.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
fails=0

mkdir -p "$TMP/repo/be" "$TMP/repo/fe" "$TMP/bin" "$TMP/trong"
git -C "$TMP/repo" init -q
printf 'module x\n\ngo 1.99.7\n' > "$TMP/repo/be/go.mod"
echo '{}' > "$TMP/repo/fe/package-lock.json"
cat > "$TMP/bin/go" <<'S'
#!/bin/sh
echo "$GOTOOLCHAIN $*" >> "$FAKE/go.goi"
cat "$FAKE/be.json"; cat "$FAKE/be.loi" >&2
exit "$(cat "$FAKE/be.rc")"
S
cat > "$TMP/bin/npm" <<'S'
#!/bin/sh
case "$*" in *--omit=dev*) f=that ;; *) f=du ;; esac
cat "$FAKE/$f.json"; echo 'npm error audit endpoint returned an error' >&2
exit "$(cat "$FAKE/fe.rc")"
S
chmod +x "$TMP/bin/go" "$TMP/bin/npm"

export FAKE="$TMP/gia"
mkdir -p "$FAKE"
CONFIG='{ "config": { "scanner_name": "govulncheck" } }'
OSV='{ "osv": { "id": "GO-1", "summary": "Đọc quá bộ đệm" } }'
IMPORT='{ "finding": { "osv": "GO-1", "fixed_version": "v0.9.1", "trace": [ { "module": "ex.am/x", "version": "v0.9.0" } ] } }'
CALL='{ "finding": { "osv": "GO-1", "fixed_version": "v0.9.1", "trace": [ { "module": "ex.am/x", "version": "v0.9.0", "package": "ex.am/x", "function": "Read" }, { "module": "x", "function": "main" } ] } }'
audit() { # audit <tên gói>... — báo cáo npm audit có đúng các gói ấy
  local list='' n=0 name
  for name in "$@"; do
    [ -z "$list" ] || list="$list,"
    list="$list\"$name\":{\"severity\":\"moderate\",\"range\":\"<2\",\"via\":[{\"title\":\"Lỗi $name\"}],\"fixAvailable\":true}"
    n=$((n + 1))
  done
  printf '{"auditReportVersion":2,"vulnerabilities":{%s},"metadata":{"vulnerabilities":{"total":%s}}}' "$list" "$n"
}
MAT_MANG='{ "message": "request failed, getaddrinfo ENOTFOUND", "error": { "summary": "", "detail": "" } }'
reset() { # mọi thứ sạch
  printf '%s\n%s\n' "$CONFIG" "$OSV" > "$FAKE/be.json"; : > "$FAKE/be.loi"; echo 0 > "$FAKE/be.rc"
  audit > "$FAKE/that.json"; audit > "$FAKE/du.json"; echo 0 > "$FAKE/fe.rc"
}
run() { OUT="$(cd "$TMP/repo" && PATH="${1:-$TMP/bin:$PATH}" /bin/bash "$SCRIPT" 2>&1)"; RC=$?; }
rc() { if [ "$RC" = "$2" ]; then echo "  ok   $1 (exit $RC)"; else echo "  FAIL $1 — mong exit $2, nhận $RC: $OUT"; fails=$((fails + 1)); fi; }
has() { case "$OUT" in *"$2"*) echo "  ok   $1" ;; *) echo "  FAIL $1 — thiếu [$2]: $OUT"; fails=$((fails + 1)) ;; esac; }
hasnt() { case "$OUT" in *"$2"*) echo "  FAIL $1 — không được có [$2]: $OUT"; fails=$((fails + 1)) ;; *) echo "  ok   $1" ;; esac; }

echo "[test] vuln-check.sh"

reset; run
rc "1 hai phần sạch" 0
has "1 nói đã quét đủ" "PASS  vuln-check  quét đủ be và fe"
OUT="$(cat "$FAKE/go.goi")"
has "1 govulncheck chạy bằng bản Go của be/go.mod, bản ghim" "go1.99.7 run golang.org/x/vuln/cmd/govulncheck@v"

reset; printf '%s\n%s\n%s\n%s\n' "$CONFIG" "$OSV" "$IMPORT" "$CALL" > "$FAKE/be.json"; run
rc "2 code đi tới lỗ hổng: đỏ" 1
has "2 nêu mã, thư viện, bản vá, mô tả" "GO-1 · ex.am/x v0.9.0 · vá ở v0.9.1 · Đọc quá bộ đệm"
hasnt "2 lỗ hổng đã FAIL không lặp lại ở NOTE" "NOTE"

reset; printf '%s\n%s\n%s\n' "$CONFIG" "$OSV" "$IMPORT" > "$FAKE/be.json"; run
rc "3 thư viện có lỗ hổng mà code không gọi tới: không đỏ" 0
has "3 vẫn nói ra" "NOTE  be  1 lỗ hổng"

reset; audit next > "$FAKE/that.json"; audit next eslint > "$FAKE/du.json"; echo 1 > "$FAKE/fe.rc"; run
rc "4 gói chạy thật có lỗ hổng: đỏ" 1
has "4 nêu gói" "next <2 · moderate · có bản vá · Lỗi next"
has "4 gói dev tách riêng" "NOTE  fe  1 gói chỉ dùng lúc phát triển"

reset; audit eslint > "$FAKE/du.json"; echo 1 > "$FAKE/fe.rc"; run
rc "5 chỉ công cụ dev có lỗ hổng: không đỏ" 0
has "5 vẫn nói ra" "eslint <2"

reset; echo "$MAT_MANG" > "$FAKE/that.json"; echo "$MAT_MANG" > "$FAKE/du.json"; echo 1 > "$FAKE/fe.rc"; run
rc "6 npm mất mạng: mã riêng" 3
has "6 nói chưa quét được" "SKIP  fe  CHƯA QUÉT ĐƯỢC"
has "6 in lý do của npm" "    npm error audit endpoint"
hasnt "6 fe không in như đã sạch" "PASS  fe"
hasnt "6 dòng tổng không in như đã sạch" "PASS  vuln-check"

reset; echo "$MAT_MANG" > "$FAKE/du.json"; echo 1 > "$FAKE/fe.rc"; run
rc "7 mất mạng giữa hai lượt npm" 3

reset; : > "$FAKE/be.json"; echo 'dial tcp: no such host' > "$FAKE/be.loi"; echo 1 > "$FAKE/be.rc"; run
rc "8 govulncheck mất mạng: mã riêng" 3
has "8 in lý do" "    dial tcp: no such host"
reset; : > "$FAKE/be.json"; run
rc "8 báo cáo rỗng dù thoát 0" 3
reset; printf '%s\n{ "finding": ' "$CONFIG" > "$FAKE/be.json"; run
rc "8 báo cáo đứt giữa chừng" 3
hasnt "8 không in như đã sạch" "PASS  be"

reset; printf '%s\n%s\n%s\n' "$CONFIG" "$OSV" "$CALL" > "$FAKE/be.json"; echo "$MAT_MANG" > "$FAKE/that.json"; run
rc "9 một phần đỏ, một phần chưa quét: đỏ thắng" 1
has "9 dòng tổng vẫn nói còn phần chưa quét" "FAIL  vuln-check  có lỗ hổng phải xử lý; còn phần CHƯA QUÉT ĐƯỢC"

# 10 — thiếu công cụ: PATH chỉ có những lệnh script cần, trừ thứ đang thử
for t in git awk mktemp rm cat grep tail sed python3; do ln -s "$(command -v "$t")" "$TMP/trong/$t"; done
reset; run "$TMP/trong"
rc "10 thiếu go và npm" 3
has "10 nêu go" "máy không có go"
has "10 nêu npm" "máy không có npm"
rm "$TMP/trong/python3"; ln -s "$TMP/bin/go" "$TMP/trong/go"; ln -s "$TMP/bin/npm" "$TMP/trong/npm"
run "$TMP/trong"
rc "10 thiếu python3" 3
has "10 nêu python3" "máy không có python3"

if [ "$fails" -ne 0 ]; then
  echo "vuln-check.test: FAIL ($fails ca)"
  exit 1
fi
echo "vuln-check.test: OK"
