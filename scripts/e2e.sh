#!/usr/bin/env bash
# Ba luồng bán chạy bằng trình duyệt trên backend và database thật (T-540). Chạy tay: ./scripts/e2e.sh
#
# VÌ SAO CÓ: trước 2026-12-24 mỗi lần nghiệm thu một phiên lại viết kịch bản trình duyệt mới rồi để ngoài repo, không
# cái nào chạy lại được; T-517 và T-518 là lỗi chỉ lộ ra khi đi trọn một luồng.
# KHI NÀO CHẠY: trước khi nhập một việc chạm luồng bán. KHÔNG nằm trong ./scripts/gate.sh: nó chạy vài phút.
# CẦN: Docker, Node 24, Go, và mạng ở lần đầu (gói npm, Chromium của bản playwright ghim ở e2e/package.json).
# LUỒNG (e2e/): 1 khách quét QR gọi món tới lúc quầy thu tiền và dọn bàn · 2 đơn web giao tận nơi ·
#   3 bán tại quầy rồi đóng ngày. Số tiền mong đợi tính từ giá trong database vừa mồi, không viết cứng ở đâu.
#   Luồng đỏ thì dừng ở đó, in luồng · bước · mong đợi · thấy · ảnh (e2e/ket-qua/, git bỏ qua).
#
# MÔI TRƯỜNG RIÊNG, chạy được trong lúc make dev đang chạy:
#   database — compose project banhcuon_e2e_<PID>_…, cổng ngẫu nhiên; mọi lệnh docker compose của lượt, kể cả của
#     db/seed/tai-khoan-dev.sh, đi theo COMPOSE_PROJECT_NAME này. Tên không khớp khuôn dọn rác của db-check.
#   backend, frontend — cổng do máy cấp, không bao giờ 3000 · 8080 · 5433. Frontend build ở một BẢN CHÉP của fe/
#     trong thư mục tạm, vì build tại chỗ đè .next của make dev đang chạy.
# DỌN: xanh, đỏ, Ctrl+C hay TERM đều dừng đúng nhóm tiến trình nó tạo (theo PID), gỡ đúng project của nó và xoá
#   thư mục tạm của nó. Bị SIGKILL thì không dọn được: docker compose -p banhcuon_e2e_… down -v (tên in ở đầu lượt).
# Không dùng khoá lượt Docker của verify.sh (F-088): chạy cùng lúc với be-check hay db-check thì máy chậm, có thể đỏ
#   vì hết giờ.
# BIẾN: E2E_GIU=1 — chạy xong (xanh hay đỏ) thì giữ môi trường tới khi Ctrl+C, để viết hay gỡ lỗi một luồng.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 1
cd "$ROOT" || exit 1

PROJECT="banhcuon_e2e_$$_$(date +%s)_${RANDOM}"
export COMPOSE_PROJECT_NAME="$PROJECT"
export DB_PORT=0
# Biến của phiên người gõ (make dev, psql) không được lọt vào môi trường riêng.
unset COMPOSE_FILE COMPOSE_PROFILES PGTZ PGOPTIONS
for name in $(compgen -e); do
  case "$name" in BANHCUON_* | NEXT_PUBLIC_*) unset "$name" ;; esac
done

RUN=''
OUT="$ROOT/e2e/ket-qua/$(date +%Y%m%d-%H%M%S)-$$"
pids=''   # trưởng nhóm của mọi tiến trình nền lượt này còn đang chạy
db_up=0

stop_group() { # stop_group <pid trưởng nhóm> — TERM, chờ tối đa 5 giây, KILL
  local pid="$1" i
  kill -TERM -- "-$pid" 2>/dev/null || return 0
  for i in $(seq 1 50); do
    kill -0 -- "-$pid" 2>/dev/null || return 0
    sleep 0.1
  done
  kill -KILL -- "-$pid" 2>/dev/null || :
}

cleanup_on_exit() {
  local status=$? pid log
  trap - EXIT
  trap '' INT TERM
  # Dừng cái tạo sau cùng trước: bộ chạy luồng không được thấy backend chết dưới chân nó rồi báo luồng hỏng.
  local newest_first=''
  for pid in $pids; do newest_first="$pid $newest_first"; done
  for pid in $newest_first; do stop_group "$pid"; done
  wait 2>/dev/null || :
  if [ "$db_up" = 1 ]; then
    docker compose -p "$PROJECT" down -v --remove-orphans >/dev/null 2>&1 ||
      echo "NOTE e2e — không gỡ được project; dọn tay: docker compose -p $PROJECT down -v"
  fi
  if [ -n "$RUN" ]; then
    if [ "$status" != 0 ] && [ -d "$RUN/log" ] && mkdir -p "$OUT" 2>/dev/null; then
      for log in "$RUN"/log/*.log; do [ -f "$log" ] && cp "$log" "$OUT/"; done
      echo "e2e: log ở $OUT"
    fi
    rm -rf "$RUN"
  fi
  if [ "$status" = 0 ]; then
    echo "e2e: PASS — ba luồng xanh (${SECONDS} giây)"
  else
    echo "e2e: FAIL (${SECONDS} giây)"
  fi
  exit "$status"
}
trap cleanup_on_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

die() { echo "e2e: $*"; exit 1; }

# Mỗi tiến trình nền có nhóm riêng (bash 3.2: bật monitor lúc tạo, tắt trong nhóm để con cùng nhóm), nên dừng được
# cả cây và trap chạy ngay trong lúc đang chờ.
spawn() { # spawn <log|-> <lệnh> [đối số...] — đặt SPAWNED
  local log="$1"; shift
  set -m
  if [ "$log" = - ]; then
    (set +m; "$@") < /dev/null &
  else
    (set +m; "$@") < /dev/null > "$log" 2>&1 &
  fi
  SPAWNED=$!
  set +m
  pids="$pids $SPAWNED"
}
forget() { # forget <pid> — nhóm đã kết thúc thì không gửi tín hiệu tới nó nữa
  local pid rest=''
  for pid in $pids; do [ "$pid" = "$1" ] || rest="$rest $pid"; done
  pids="$rest"
}
step() { # step <tên> <lệnh> [đối số...] — bước chuẩn bị; đỏ thì in đuôi log và thoát
  local name="$1" started=$SECONDS rc=0
  shift
  spawn "$RUN/log/$name.log" "$@"
  wait "$SPAWNED" || rc=$?
  stop_group "$SPAWNED"
  forget "$SPAWNED"
  if [ "$rc" != 0 ]; then
    tail -30 "$RUN/log/$name.log"
    die "bước chuẩn bị '$name' hỏng (mã $rc)"
  fi
  echo "[e2e] $name $((SECONDS - started))s"
}

for tool in docker node npm go curl perl; do
  command -v "$tool" >/dev/null 2>&1 || die "thiếu lệnh $tool"
done
docker info >/dev/null 2>&1 || die "Docker không chạy — bật Docker rồi chạy lại"
SHOP_TZ="$(grep -m1 '^| Múi giờ |' master_plan/shop-facts.md | grep -o '`[^`]*`' | head -1 | tr -d '`')"
[ -n "$SHOP_TZ" ] || die "không đọc được múi giờ ở master_plan/shop-facts.md §1"
RUN="$(mktemp -d "${TMPDIR:-/tmp}/banhcuon-e2e.XXXXXX")" || die "không tạo được thư mục tạm"
mkdir -p "$RUN/log" "$RUN/files"
echo "[e2e] compose project $PROJECT · thư mục tạm $RUN"

# --- trình duyệt -------------------------------------------------------------
install_playwright() {
  local want
  want="$(sed -n 's/.*"playwright": *"\([^"]*\)".*/\1/p' e2e/package.json)"
  grep -q "\"version\": *\"$want\"" e2e/node_modules/playwright/package.json 2>/dev/null ||
    (cd e2e && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund)
}
# SKIP_BROWSER_GC: không để playwright gỡ trình duyệt mà dự án khác trên máy đang dùng.
install_browser() { PLAYWRIGHT_SKIP_BROWSER_GC=1 e2e/node_modules/.bin/playwright install chromium; }
step goi-e2e install_playwright
step trinh-duyet install_browser

# --- database ----------------------------------------------------------------
db_psql() { docker compose -p "$PROJECT" exec -T -e "PGTZ=$SHOP_TZ" db psql -X -q -v ON_ERROR_STOP=1 -U shop_owner -d banhcuon "$@"; }
db_start() {
  docker compose -p "$PROJECT" up -d --wait db || { docker compose -p "$PROJECT" logs db | tail -20; return 1; }
  docker compose -p "$PROJECT" run --rm migrate up
}
db_seed() {
  perl db/seed/seed.pl > "$RUN/seed.sql" || return 1
  db_psql < "$RUN/seed.sql" >/dev/null || return 1
  # Mã QR của mỗi bàn thành số bàn (chỉ database thử): luồng 1 mở /ban/1.
  db_psql < db/seed/ma-qr-so-ban.sql || return 1
  # Database vừa dựng chưa bảng nào có thống kê (autovacuum không đụng bảng nhỏ): câu đọc của Vận hành chậm gấp hơn
  # mười lần và, máy đang bận, vượt hạn 5 giây của backend.
  printf 'ANALYZE;\n' | db_psql
}
db_up=1   # từ đây up có thể đã tạo mạng hay container dù hỏng
step database db_start
step du-lieu-moi db_seed
address="$(docker compose -p "$PROJECT" port db 5432)" || die "không đọc được cổng database"
db_port="${address##*:}"
[[ "$db_port" =~ ^[0-9]+$ ]] || die "cổng database không hợp lệ: $address"
# Giá để kịch bản tự tính tiền mong đợi, đọc thẳng từ bảng — không hỏi hàm giá của backend đang được kiểm.
gia="$(db_psql -t -A -c "SELECT json_build_object(
  'banh_cuon', (SELECT base_price_vnd FROM menu_component WHERE name = 'Bánh cuốn'),
  'gio', (SELECT base_price_vnd FROM menu_component WHERE name = 'Giò'),
  'thit', (SELECT o.surcharge_vnd FROM menu_option o JOIN option_group g ON g.id = o.option_group_id
           WHERE g.name = 'Nhân' AND o.name = 'Thịt'))" </dev/null)" || die "không đọc được giá trong database"

# --- backend -----------------------------------------------------------------
fe_port="$(node -e 'const s=require("net").createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')"
[[ "$fe_port" =~ ^[0-9]+$ ]] || die "không xin được cổng cho frontend"
export BANHCUON_DATABASE_URL="postgres://shop_app:shop_app_dev@127.0.0.1:$db_port/banhcuon?sslmode=disable"
export BANHCUON_SHOP_TZ="$SHOP_TZ"
export BANHCUON_ORIGIN="http://localhost:$fe_port"
export BANHCUON_FILE_DIR="$RUN/files"
export BANHCUON_ADDR="127.0.0.1:0"
# Luồng chạy được ở mọi giờ trong ngày, không chỉ trong giờ bán.
export BANHCUON_DEV_BO_GIO_BAN=1
export CHAT_MODEL_PROVIDER=gia

build_be() { (cd be && go build -o "$RUN/server" ./cmd/server); }
step build-backend build_be
spawn "$RUN/log/backend.log" "$RUN/server"
be_pid=$SPAWNED
be_address=''
for _ in $(seq 1 150); do
  be_address="$(sed -n 's/.*server chạy ở \([0-9.]*:[0-9]*\).*/\1/p' "$RUN/log/backend.log" | head -1)"
  [ -n "$be_address" ] && break
  kill -0 "$be_pid" 2>/dev/null || break
  sleep 0.2
done
[ -n "$be_address" ] || { tail -20 "$RUN/log/backend.log"; die "backend không lên"; }
export BANHCUON_BE_URL="http://$be_address"

accounts() { bash db/seed/tai-khoan-dev.sh; }
step tai-khoan accounts

# --- frontend ----------------------------------------------------------------
export NEXT_TELEMETRY_DISABLED=1
packages_match_lock() { # gói đã cài ở fe/ đúng bản ghi trong package-lock.json; gói optional được phép vắng
  (cd "$ROOT/fe" && node -e '
    const read = (f) => JSON.parse(require("fs").readFileSync(f, "utf8")).packages;
    const want = read("package-lock.json"), have = read("node_modules/.package-lock.json");
    const bad = Object.keys(want).filter((k) => k && (have[k] ? have[k].version !== want[k].version : !want[k].optional));
    if (bad.length) { console.log("gói lệch bản khoá: " + bad.slice(0, 5).join(", ")); process.exit(1); }')
}
build_fe() {
  mkdir -p "$RUN/fe" || return 1
  (cd fe && tar --exclude=./node_modules --exclude=./.next -cf - .) | (cd "$RUN/fe" && tar -xf -) || return 1
  cd "$RUN/fe" || return 1
  # node_modules của cây này: clone APFS (không tốn đĩa), không được thì chép; chưa cài, hay cài theo bản khoá cũ,
  # thì npm ci trong bản chép.
  if [ -x "$ROOT/fe/node_modules/.bin/next" ] && packages_match_lock; then
    cp -cR "$ROOT/fe/node_modules" node_modules 2>/dev/null ||
      { rm -rf node_modules && cp -R "$ROOT/fe/node_modules" node_modules; } || return 1
  else
    npm ci --no-audit --no-fund || return 1
  fi
  npm run build > "$RUN/next-build.log" 2>&1 && { cat "$RUN/next-build.log"; return 0; }
  cat "$RUN/next-build.log"
  # F-076: next build có thể dừng đúng một lần vì khuyến cáo bảo mật; fe-check.sh cũng chạy lại một lần.
  grep -q 'Retry the same command' "$RUN/next-build.log" && npm run build
}
step build-frontend build_fe
serve_fe() { cd "$RUN/fe" && exec node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$fe_port"; }
spawn "$RUN/log/frontend.log" serve_fe
fe_pid=$SPAWNED
ready=0
for _ in $(seq 1 150); do
  curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:$fe_port/nhan-vien/dang-nhap" 2>/dev/null && { ready=1; break; }
  kill -0 "$fe_pid" 2>/dev/null || break
  sleep 0.2
done
[ "$ready" = 1 ] || { tail -20 "$RUN/log/frontend.log"; die "frontend không lên ở cổng $fe_port"; }

# --- ba luồng ----------------------------------------------------------------
echo "[e2e] frontend http://localhost:$fe_port · backend $BANHCUON_BE_URL · database cổng $db_port"
run_flows() { E2E_URL="http://localhost:$fe_port" E2E_GIA="$gia" E2E_OUT="$OUT" exec node e2e/chay.mjs; }
status=0
spawn - run_flows
wait "$SPAWNED" || status=$?
stop_group "$SPAWNED"
forget "$SPAWNED"
if [ "${E2E_GIU:-}" = 1 ]; then
  echo "[e2e] E2E_GIU=1 — giữ môi trường ở http://localhost:$fe_port; Ctrl+C để dọn"
  spawn - sleep 86400
  wait "$SPAWNED" || :
fi
exit "$status"
