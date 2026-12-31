#!/usr/bin/env bash
# Test của scripts/e2e.sh (T-540): môi trường riêng và dọn sạch. Không Docker, không trình duyệt, không Go thật —
# docker · go · node · npm · curl giả ghi lại lời gọi. Ba luồng thật chỉ chạy bằng ./scripts/e2e.sh.
#
# Chạy tay:  ./scripts/e2e.test.sh
# verify.sh tự chạy mọi scripts/*.test.sh.
#
# Điều phải giữ: mọi lệnh docker compose (kể cả của db/seed/tai-khoan-dev.sh) đi vào project riêng của lượt, không
# bao giờ vào `banhcuon`; biến của make dev không lọt vào; cổng do máy cấp; xanh, đỏ, hỏng lúc chuẩn bị, backend
# chết hay bị TERM đều gỡ project, dừng mọi tiến trình đã tạo và xoá thư mục tạm. Gọi kèm một file (T-609) thì chạy file
# ấy thay cho ba luồng, và backend file ấy tự bật lại cũng bị dừng lúc dọn.

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMPROOT="$(mktemp -d)"
TMPROOT="$(cd "$TMPROOT" && pwd -P)"
started_pids() { cat "$TMPROOT"/*/pids 2>/dev/null; }
# Ca đỏ có thể để sót tiến trình giả: chỉ dừng đúng PID mà chính test ghi lại.
trap 'for p in $(started_pids); do kill "$p" 2>/dev/null; done; rm -rf "$TMPROOT"' EXIT
fails=0
ok() { echo "  ok   $1"; }
bad() { echo "  FAIL $1"; fails=$((fails + 1)); }
expect() { local name="$1"; shift; if "$@"; then ok "$name"; else bad "$name"; fi; }

mkcase() { # mkcase <thư mục> — repo giả đủ cho e2e.sh, cùng bin giả
  local d="$1"
  mkdir -p "$d"/{scripts,master_plan,db/seed,be,fe/src,e2e/node_modules/.bin,e2e/node_modules/playwright,bin,tmp}
  cp "$ROOT/scripts/e2e.sh" "$d/scripts/"
  printf '| Múi giờ | `Asia/Ho_Chi_Minh` |\n' > "$d/master_plan/shop-facts.md"
  printf 'print "SELECT 1;\\n";\n' > "$d/db/seed/seed.pl"
  : > "$d/db/seed/ma-qr-so-ban.sql"
  cat > "$d/db/seed/tai-khoan-dev.sh" <<'EOS'
printf 'accounts db=%s be=%s\n' "$BANHCUON_DATABASE_URL" "$BANHCUON_BE_URL" >> "$FAKE/log"
docker compose exec -T db psql -c 'select 1' </dev/null
EOS
  printf '{ "private": true }\n' > "$d/fe/package.json"
  printf '{ "dependencies": { "playwright": "1.60.0" } }\n' > "$d/e2e/package.json"
  printf '{ "version": "1.60.0" }\n' > "$d/e2e/node_modules/playwright/package.json"
  printf '#!/usr/bin/env bash\nexit 0\n' > "$d/e2e/node_modules/.bin/playwright"

  cat > "$d/bin/docker" <<'EOS'
#!/usr/bin/env bash
printf 'docker env=%s dbport=%s args=%s\n' "${COMPOSE_PROJECT_NAME:-}" "${DB_PORT:-}" "$*" >> "$FAKE/log"
if [ -n "${FAIL_AT:-}" ] && [[ "$*" == *"$FAIL_AT"* ]]; then exit 1; fi
case "$*" in
  *"port db 5432"*) echo "127.0.0.1:55432" ;;
  *json_build_object*) echo '{"banh_cuon":1,"gio":2,"thit":3}' ;;
  *" exec "*) cat >/dev/null ;;
esac
exit 0
EOS
  cat > "$d/bin/go" <<'EOS'
#!/usr/bin/env bash
[ "$1" = build ] || exit 1
cat > "$3" <<'SERVER'
#!/usr/bin/env bash
printf 'backend addr=%s origin=%s dev_vao=%s\n' "$BANHCUON_ADDR" "$BANHCUON_ORIGIN" "${NEXT_PUBLIC_DEV_VAO_THANG:-}" >> "$FAKE/log"
[ -n "${BE_DIES:-}" ] && { echo "không nối được database"; exit 1; }
echo "$$" >> "$FAKE/pids"
echo "2026/01/01 00:00:00 server chạy ở 127.0.0.1:41111"
exec sleep 300
SERVER
chmod +x "$3"
EOS
  cat > "$d/bin/node" <<'EOS'
#!/usr/bin/env bash
case "$*" in
  *package-lock.json*) exit "${FE_STALE:-0}" ;;
  -e*) echo 42424 ;;
  *"next start"*) printf 'frontend %s be=%s\n' "$*" "${BANHCUON_BE_URL:-}" >> "$FAKE/log"; echo "$$" >> "$FAKE/pids"; exec sleep 300 ;;
  e2e/chay.mjs)
    printf 'flows url=%s\n' "$E2E_URL" >> "$FAKE/log"
    case "${FLOWS:-pass}" in
      fail) echo "E2E HỎNG"; exit 1 ;;
      hang) trap 'kill -0 "$(head -1 "$FAKE/pids")" 2>/dev/null && : > "$FAKE/luong-dung-truoc"; exit 143' TERM
            sleep 300 & printf '%s\n%s\n' "$$" "$!" >> "$FAKE/pids"; : > "$FAKE/dang-chay"; wait ;;
    esac ;;
  kich-ban.mjs*)
    printf 'file %s url=%s be_pid=%s\n' "$*" "$E2E_URL" "$(cat "$E2E_RUN/be.pid")" >> "$FAKE/log"
    # Như may.mjs: bật một backend ở nhóm tiến trình riêng rồi khai PID để e2e.sh dừng cùng.
    set -m; sleep 300 & echo "$!" >> "$FAKE/pids"; echo "$!" >> "$E2E_RUN/nhom"
    exit "${FILE_RC:-0}" ;;
esac
exit 0
EOS
  cat > "$d/bin/npm" <<'EOS'
#!/usr/bin/env bash
printf 'npm %s cwd=%s public=%s\n' "$*" "$PWD" "${NEXT_PUBLIC_DEV_VAO_THANG:-}" >> "$FAKE/log"
if [ "$*" = "run build" ] && [ -n "${BUILD_HANGS:-}" ]; then
  sleep 300 & echo "$!" >> "$FAKE/pids"; : > "$FAKE/dang-chay"; wait
fi
exit 0
EOS
  printf '#!/usr/bin/env bash\nexit 0\n' > "$d/bin/curl"
  chmod +x "$d/bin/"* "$d/e2e/node_modules/.bin/playwright"
  git -C "$d" init -q
}

doi_so=()   # đối số đưa cho e2e.sh, rỗng là ba luồng
# Chạy e2e.sh giả lập người đang để biến của make dev trong shell. exec: PID của hàm chạy nền chính là e2e.sh.
e2e() { # e2e <thư mục> [BIẾN=giá trị...]
  local d="$1"; shift
  cd "$d" || return 1
  exec env FAKE="$d" PATH="$d/bin:$PATH" TMPDIR="$d/tmp" COMPOSE_PROJECT_NAME=banhcuon DB_PORT=5433 \
    BANHCUON_ADDR=:8080 BANHCUON_ORIGIN=http://localhost:3000 NEXT_PUBLIC_DEV_VAO_THANG=1 "$@" ./scripts/e2e.sh ${doi_so[@]+"${doi_so[@]}"}
}

# Tiến trình giả ngủ 300 giây, lâu hơn hẳn hạn chờ ở đây: e2e.sh không tự dừng chúng thì ca phải đỏ ngay, không
# được đợi chúng tự hết rồi xanh.
finish() { # finish <tên ca> <thư mục> <PID e2e.sh> — chờ tối đa 30 giây, mã thoát để ở $rc
  local pid="$3"
  for _ in $(seq 1 300); do kill -0 "$pid" 2>/dev/null || break; sleep 0.1; done
  if kill -0 "$pid" 2>/dev/null; then
    bad "$1: e2e.sh không tự thoát sau 30 giây"
    kill -KILL "$pid" 2>/dev/null
    for p in $(cat "$2/pids" 2>/dev/null); do kill "$p" 2>/dev/null; done
  fi
  wait "$pid"; rc=$?
}
run() { # run <tên ca> <thư mục> [BIẾN=giá trị...]
  local name="$1" d="$2"; shift 2
  e2e "$d" "$@" > "$d/out" 2>&1 &
  finish "$name" "$d" "$!"
}

project_of() { sed -n 's/.*compose project \(banhcuon_e2e_[0-9_]*\).*/\1/p' "$1/out" | head -1; }
removed() { local p; p="$(project_of "$1")"; [ -n "$p" ] && grep -q "args=compose -p $p down -v --remove-orphans$" "$1/log"; }
all_dead() { local p; for p in $(cat "$1/pids" 2>/dev/null); do ! kill -0 "$p" 2>/dev/null || return 1; done; }
no_temp() { [ -z "$(ls -A "$1/tmp")" ]; }
clean() { # clean <tên ca> <thư mục>
  expect "$1: gỡ đúng project của lượt" removed "$2"
  expect "$1: không còn tiến trình nào lượt ấy tạo" all_dead "$2"
  expect "$1: xoá thư mục tạm" no_temp "$2"
}

d="$TMPROOT/xanh"; mkcase "$d"
run xanh "$d"
p="$(project_of "$d")"
expect "xanh: thoát 0 và báo PASS" test "$rc:$(grep -c '^e2e: PASS' "$d/out")" = "0:1"
expect "xanh: ba luồng được gọi với frontend ở cổng máy cấp" grep -q '^flows url=http://localhost:42424$' "$d/log"
outside="$(grep '^docker .*args=compose' "$d/log" | grep -v "args=compose -p $p " | grep -v "^docker env=$p " )"
expect "xanh: mọi lệnh compose vào project riêng" test -n "$p" -a -z "$outside"
expect "xanh: không lệnh nào mang project banhcuon" test -z "$(grep -E 'env=banhcuon |-p banhcuon ' "$d/log")"
expect "xanh: lệnh compose của tai-khoan-dev.sh cũng theo project riêng" grep -q "^docker env=$p dbport=0 args=compose exec -T db psql -c select 1$" "$d/log"
# Cùng khuôn db_check_stale_pid của scripts/db-check.sh: khớp là db-check có thể gỡ nhầm database đang chạy.
expect "xanh: tên project không khớp khuôn dọn rác của db-check" bash -c '! [[ "$1" =~ ^banhcuon_check_([1-9][0-9]*)(_[a-z0-9_-]+)?$ ]] && [ -n "$1" ]' _ "$p"
expect "xanh: database xin cổng ngẫu nhiên, không 5433" test -z "$(grep '^docker ' "$d/log" | grep -v ' dbport=0 ' | grep 'args=compose')"
expect "xanh: backend nghe cổng máy cấp, không nhận biến của make dev" grep -q '^backend addr=127.0.0.1:0 origin=http://localhost:42424 dev_vao=$' "$d/log"
expect "xanh: tài khoản thử vào database và backend riêng" grep -q '^accounts db=postgres://shop_app:shop_app_dev@127.0.0.1:55432/banhcuon?sslmode=disable be=http://127.0.0.1:41111$' "$d/log"
expect "xanh: frontend build ở bản chép, không trong fe/ của repo" grep -q "^npm run build cwd=$d/tmp/banhcuon-e2e\..*/fe public=$" "$d/log"
expect "xanh: fe/ của repo không bị ghi" test "$(ls "$d/fe")" = "package.json
src"
clean xanh "$d"

d="$TMPROOT/do"; mkcase "$d"
run "luồng đỏ" "$d" FLOWS=fail
expect "luồng đỏ: thoát khác 0 và báo FAIL" test "$rc:$(grep -c '^e2e: FAIL' "$d/out")" = "1:1"
expect "luồng đỏ: log backend còn lại ở e2e/ket-qua" bash -c 'grep -q "server chạy" "$1"/e2e/ket-qua/*/backend.log' _ "$d"
clean "luồng đỏ" "$d"

doi_so=(kich-ban.mjs KTQ-1 KTQ-2)
for file_rc in 0 1; do
  d="$TMPROOT/file$file_rc"; mkcase "$d"
  run "gọi kèm file thoát $file_rc" "$d" FILE_RC="$file_rc"
  expect "gọi kèm file thoát $file_rc: mã thoát theo file" test "$rc" = "$file_rc"
  expect "gọi kèm file thoát $file_rc: file nhận đủ đối số, địa chỉ và PID backend" grep -Eq '^file kich-ban.mjs KTQ-1 KTQ-2 url=http://localhost:42424 be_pid=[0-9]+$' "$d/log"
  expect "gọi kèm file thoát $file_rc: không chạy ba luồng" test -z "$(grep '^flows' "$d/log")"
  clean "gọi kèm file thoát $file_rc" "$d"
done
doi_so=()

d="$TMPROOT/migrate"; mkcase "$d"
run "migrate hỏng" "$d" FAIL_AT="migrate up"
expect "migrate hỏng: đỏ, nêu bước, không chạy luồng" test "$rc:$(grep -c "bước chuẩn bị 'database' hỏng" "$d/out"):$(grep -c '^flows' "$d/log")" = "1:1:0"
clean "migrate hỏng" "$d"

d="$TMPROOT/backend"; mkcase "$d"
run "backend chết" "$d" BE_DIES=1
expect "backend chết: đỏ và in log của nó" test "$rc:$(grep -c 'không nối được database' "$d/out")" = "1:1"
clean "backend chết" "$d"

# fe/node_modules có sẵn chỉ được dùng khi khớp bản khoá: không thì ba luồng chạy trên thư viện cũ (T-540 gặp sau T-550).
for stale in 0 1; do
  d="$TMPROOT/goi$stale"; mkcase "$d"
  mkdir -p "$d/fe/node_modules/.bin"; printf '#!/usr/bin/env bash\n' > "$d/fe/node_modules/.bin/next"; chmod +x "$d/fe/node_modules/.bin/next"
  run "gói frontend lệch=$stale" "$d" FE_STALE="$stale"
  expect "gói frontend lệch=$stale: số lần npm ci trong bản chép" test "$rc:$(grep -c '^npm ci .*/fe public=$' "$d/log")" = "0:$stale"
done

term_case() { # term_case <tên> <thư mục> <biến làm một bước đứng lại>
  local name="$1" d="$2" pid
  mkcase "$d"
  e2e "$d" "$3" > "$d/out" 2>&1 &
  pid=$!
  for _ in $(seq 1 100); do [ -f "$d/dang-chay" ] && break; sleep 0.1; done
  expect "$name: đã tới bước đang đứng" test -f "$d/dang-chay"
  kill -TERM "$pid" 2>/dev/null
  finish "$name" "$d" "$pid"
  expect "$name: thoát 143" test "$rc" = 143
  clean "$name" "$d"
}
term_case "TERM giữa luồng" "$TMPROOT/term-luong" FLOWS=hang
expect "TERM giữa luồng: dừng bộ chạy luồng khi backend còn sống" test -f "$TMPROOT/term-luong/luong-dung-truoc"
term_case "TERM giữa bước chuẩn bị" "$TMPROOT/term-build" BUILD_HANGS=1

descendants() { local c; for c in $(pgrep -P "$1"); do echo "$c"; descendants "$c"; done; }
d="$TMPROOT/giu"; mkcase "$d"
e2e "$d" E2E_GIU=1 > "$d/out" 2>&1 &
pid=$!
for _ in $(seq 1 100); do grep -q "giữ môi trường" "$d/out" && break; sleep 0.1; done
sleep 0.3
expect "E2E_GIU: chạy xong luồng thì đứng lại, chưa gỡ gì" bash -c 'kill -0 "$1" && grep -q "^flows" "$2" && ! grep -q " down -v " "$2"' _ "$pid" "$d/log"
expect "E2E_GIU: ghi lại địa chỉ và project cho cửa sổ khác" test "$(grep -cE '^declare -x (E2E_URL="http://localhost:42424"|COMPOSE_PROJECT_NAME="banhcuon_e2e_[0-9_]+")$' "$d/e2e/ket-qua/may-dang-bat.env")" = 2
# Cả lệnh ngủ giữ môi trường cũng phải bị dừng: ghi PID con cháu trước khi TERM.
descendants "$pid" >> "$d/pids"
kill -TERM "$pid" 2>/dev/null
finish E2E_GIU "$d" "$pid"
expect "E2E_GIU: tắt lúc đang giữ thì báo theo kết quả của lượt chạy" test "$rc:$(grep -c '^e2e: PASS' "$d/out")" = "0:1"
clean E2E_GIU "$d"

if [ "$fails" -eq 0 ]; then
  echo "e2e.test: PASS"
else
  echo "e2e.test: FAIL — $fails ca"
  exit 1
fi
