#!/usr/bin/env bash
# Báo thư viện nào của be/ và fe/ có lỗ hổng đã công bố (T-560). Chỉ báo, không nâng thư viện nào.
#
# Chạy tay:  ./scripts/vuln-check.sh        cần mạng, Go, npm và python3; .github/workflows/vuln.yml cũng gọi nó.
#
# VÌ SAO ĐỨNG RIÊNG, không nằm trong gate.sh hay verify.sh: kết quả đổi theo ngày dù code không đổi, nên không được làm
#   đỏ một lượt sửa code. Trước khi có nó, ba lần lỗ hổng đều tìm ra bằng tay (T-534, T-550, F-076).
# QUÉT GÌ
#   be  govulncheck, bản ghim ở GOVULNCHECK. Lỗ hổng mà code của be/ gọi tới là FAIL; chỉ nằm trong thư viện mà code không
#       gọi tới là NOTE. Chạy bằng đúng bản Go ở be/go.mod: bản khác thì nó không đọc được code (T-534).
#   fe  npm audit trên package-lock.json. Gói của bản chạy thật (--omit=dev) là FAIL ở mọi mức; chỉ ở công cụ dev là NOTE.
#   KHÔNG QUÉT: e2e/ (chỉ là công cụ test), ảnh Docker, GitHub Actions.
# EXIT: 0 = quét đủ hai phần và không có FAIL · 1 = có FAIL · 3 = chưa quét được ít nhất một phần, và phần quét được không
#   có FAIL. npm audit thoát 1 cả khi có lỗ hổng lẫn khi mất mạng, nên kết luận chỉ lấy từ báo cáo JSON: không đọc được
#   báo cáo trọn vẹn là "chưa quét được", không bao giờ là sạch.

set -uo pipefail

GOVULNCHECK=golang.org/x/vuln/cmd/govulncheck@v1.11.0

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo 'vuln-check: không ở trong repo git' >&2; exit 3; }
cd "$ROOT" || exit 3
TMP="$(mktemp -d)" || exit 3
trap 'rm -rf "$TMP"' EXIT

skip() { # skip <phần> <lý do> [file lỗi] — in dòng "chưa quét được", trả 3
  printf 'SKIP  %s  CHƯA QUÉT ĐƯỢC — %s\n' "$1" "$2"
  [ -z "${3:-}" ] || grep -v '^[[:space:]]*$' "$3" 2>/dev/null | tail -n 5 | sed 's/^/    /'
  return 3
}

scan_be() {
  local version
  version="$(awk '$1 == "go" { print $2; exit }' be/go.mod 2>/dev/null)"
  [ -n "$version" ] || { skip be 'không đọc được bản Go ở be/go.mod'; return; }
  command -v go >/dev/null 2>&1 || { skip be 'máy không có go'; return; }
  # Ở chế độ json, có lỗ hổng vẫn thoát 0: thoát khác 0 là không quét được.
  (cd be && GOTOOLCHAIN="go$version" go run "$GOVULNCHECK" -format json ./...) > "$TMP/be.json" 2> "$TMP/be.err" ||
    { skip be 'govulncheck không chạy xong (mất mạng, hay code chưa build được?)' "$TMP/be.err"; return; }
  python3 -I - "$TMP/be.json" <<'PY'
import json, sys

goi, mota, tieu_de = {}, {}, False
try:
    s = open(sys.argv[1], encoding='utf-8').read()
    giai, i = json.JSONDecoder(), 0
    while s[i:].strip():
        while s[i].isspace():
            i += 1
        tin, i = giai.raw_decode(s, i)
        tieu_de = tieu_de or 'config' in tin
        if 'osv' in tin:
            mota[tin['osv']['id']] = tin['osv'].get('summary', '')
        if 'finding' in tin:
            f = tin['finding']
            dau = f['trace'][0]
            ten = f"{dau['module']} {dau.get('version', '')}".strip()
            cu = goi.get(f['osv'], (False, ten, ''))
            goi[f['osv']] = (cu[0] or 'function' in dau, ten, f.get('fixed_version') or cu[2])
except (ValueError, KeyError, IndexError, TypeError):
    tieu_de = False
if not tieu_de:
    print('SKIP  be  CHƯA QUÉT ĐƯỢC — báo cáo của govulncheck không trọn vẹn')
    sys.exit(3)
toi = {k: v for k, v in goi.items() if v[0]}
xa = {k: v for k, v in goi.items() if not v[0]}


def in_ra(nhan, loi, nhom):
    print(f'{nhan}  be  {len(nhom)} {loi}')
    for k, (_, ten, va) in sorted(nhom.items()):
        print(f"    {k} · {ten} · {'vá ở ' + va if va else 'chưa có bản vá'} · {mota.get(k, '')}")


if toi:
    in_ra('FAIL', 'lỗ hổng mà code của be/ gọi tới:', toi)
else:
    print('PASS  be  không có lỗ hổng nào mà code của be/ gọi tới')
if xa:
    in_ra('NOTE', 'lỗ hổng trong thư viện be/ có dùng, nhưng code không gọi tới:', xa)
sys.exit(1 if toi else 0)
PY
}

scan_fe() {
  [ -f fe/package-lock.json ] || { skip fe 'không có fe/package-lock.json'; return; }
  command -v npm >/dev/null 2>&1 || { skip fe 'máy không có npm'; return; }
  local audit=(npm audit --json --fetch-retries=1 --fetch-timeout=60000)
  # Mã thoát 1 có hai nghĩa (xem EXIT ở đầu file), nên không đọc mã thoát.
  (cd fe && "${audit[@]}" --omit=dev) > "$TMP/fe-that.json" 2> "$TMP/fe.err"
  (cd fe && "${audit[@]}") > "$TMP/fe-du.json" 2>> "$TMP/fe.err"
  python3 -I - "$TMP/fe-that.json" "$TMP/fe-du.json" <<'PY'
import json, sys


def doc(path):
    b = json.load(open(path, encoding='utf-8'))
    tong = b['metadata']['vulnerabilities']['total']
    if len(b['vulnerabilities']) != tong:
        raise ValueError
    return b['vulnerabilities']


try:
    that, du = doc(sys.argv[1]), doc(sys.argv[2])
except (ValueError, KeyError, TypeError):
    sys.exit(3)
dev = {k: v for k, v in du.items() if k not in that}


def in_ra(nhan, loi, nhom):
    print(f'{nhan}  fe  {len(nhom)} {loi}')
    for k, v in sorted(nhom.items()):
        vi = [x['title'] if isinstance(x, dict) else 'do ' + x for x in v['via']]
        print(f"    {k} {v['range']} · {v['severity']} · {'có bản vá' if v.get('fixAvailable') else 'chưa có bản vá'} · {'; '.join(vi)}")


if that:
    in_ra('FAIL', 'gói của bản chạy thật có lỗ hổng:', that)
else:
    print('PASS  fe  không gói nào của bản chạy thật có lỗ hổng')
if dev:
    in_ra('NOTE', 'gói chỉ dùng lúc phát triển có lỗ hổng:', dev)
sys.exit(1 if that else 0)
PY
  local rc=$?
  [ "$rc" -gt 1 ] || return "$rc"
  skip fe 'npm audit không trả về báo cáo (mất mạng, hay lockfile hỏng?)' "$TMP/fe.err"
}

if ! command -v python3 >/dev/null 2>&1; then
  skip be 'máy không có python3 để đọc báo cáo'
  skip fe 'máy không có python3 để đọc báo cáo'
  exit 3
fi

scan_be > "$TMP/be.out" 2>&1 & be_pid=$!
scan_fe > "$TMP/fe.out" 2>&1 & fe_pid=$!
wait "$be_pid"; be=$?
wait "$fe_pid"; fe=$?
cat "$TMP/be.out" "$TMP/fe.out"

if [ "$be" -eq 1 ] || [ "$fe" -eq 1 ]; then
  rc=1; tail='có lỗ hổng phải xử lý'
elif [ "$be" -eq 0 ] && [ "$fe" -eq 0 ]; then
  echo 'PASS  vuln-check  quét đủ be và fe, không có lỗ hổng phải xử lý'
  exit 0
else
  rc=3; tail='chưa kết luận được'
fi
[ "$be" -le 1 ] && [ "$fe" -le 1 ] || tail="$tail; còn phần CHƯA QUÉT ĐƯỢC ở trên"
if [ "$rc" -eq 1 ]; then echo "FAIL  vuln-check  $tail"; else echo "SKIP  vuln-check  $tail"; fi
exit "$rc"
