#!/usr/bin/env bash
# Hồi quy của scripts/check-fe-rules.sh (P4-03). Claude viết trước khi có script; mỗi luật
# một ca đỏ và một ca xanh gần giống. Fixture chỉ đọc file; không cần Node.
# F-075: có CSS module thì đỏ, CSS thường và module trong thư mục bỏ qua thì xanh.
# T-450 ma-mau: mã màu viết thẳng dưới src/ đỏ; globals.css, test, color-mix của token, file có dòng miễn
# thì xanh; dòng miễn hết khớp thì đỏ. Mặc định mỗi ca dùng danh sách miễn rỗng (IGNORE=/dev/null).
set -euo pipefail
SCRIPT="$(cd "$(dirname "$0")" && pwd)/check-fe-rules.sh"
TEMP_TREE="$(mktemp -d)"
trap 'rm -rf "$TEMP_TREE"' EXIT
check() {
  local name="$1" path="$2" expected="$3" pattern="$4" out rc=0
  mkdir -p "$TEMP_TREE/$name/$(dirname "$path")"
  cat > "$TEMP_TREE/$name/$path"
  out="$(FE_RULES_DIR="$TEMP_TREE/$name" FE_RULES_IGNORE="${IGNORE:-/dev/null}" "$SCRIPT" 2>&1)" || rc=$?
  if [ "$rc" != "$expected" ] || [[ "$out" != *"$pattern"* ]]; then
    printf 'FAIL %s exit %s (muốn %s, chứa: %s)\n%s\n' "$name" "$rc" "$expected" "$pattern" "$out"
    exit 1
  fi
  echo "  ok $name (exit $rc): $pattern"
}

# --- cây rỗng và file sinh --------------------------------------------------------------
check empty src/x.ts 0 'check-fe-rules: PASS' <<'TS'
export const a = 1;
TS
check generated_schema_skipped src/lib/api/schema.ts 0 'check-fe-rules: PASS' <<'TS'
const total = price * qty; setQueryData(k, v); import "@mui/material";
TS
check node_modules_skipped node_modules/x/index.js 0 'check-fe-rules: PASS' <<'TS'
const total = price * qty;
TS

# --- CSS module (F-075) -----------------------------------------------------------------
check css_module src/page.module.css 1 'src/page.module.css: F-075 — dùng file CSS thường có lớp gốc' <<'CSS'
.page { color: var(--brand); }
CSS
check css_plain src/page.css 0 'check-fe-rules: PASS' <<'CSS'
.page .title { color: var(--brand); }
CSS
check css_module_dependency node_modules/pkg/page.module.css 0 'check-fe-rules: PASS' <<'CSS'
.page { color: red; }
CSS
check css_module_build .next/page.module.css 0 'check-fe-rules: PASS' <<'CSS'
.page { color: red; }
CSS

# --- cong-tien ---------------------------------------------------------------------------
check money_mul src/cart.ts 1 'src/cart.ts:2: cong-tien' <<'TS'
export function f(item: { price: number }, qty: number) {
  const total = item.price * qty;
  return total;
}
TS
check money_reduce src/sum.tsx 1 'src/sum.tsx:1: cong-tien' <<'TS'
const sum = lines.reduce((s, l) => s + l.amount_vnd, 0);
TS
check money_plus_assign src/a.ts 1 'src/a.ts:2: cong-tien' <<'TS'
let subtotal = 0;
subtotal += surcharge;
TS
check money_minus src/b.ts 1 'src/b.ts:1: cong-tien' <<'TS'
const due = totalVnd - discountVnd;
TS
check money_ok_index src/c.ts 0 'check-fe-rules: PASS' <<'TS'
const next = index + 1;
const half = width / 2;
TS
# Tên tiền khớp theo đoạn của định danh (camelCase, snake_case), không theo chuỗi con:
# "fee" trong feedback, "tien" trong patient, "gia" trong giaiDoan không phải tiền.
check money_ok_word_parts src/parts.ts 0 'check-fe-rules: PASS' <<'TS'
const a = feedbackCount + 1;
const b = patientIndex - 1;
const c = coffeeSize * 2;
const d = giaiDoan + 1;
TS
check money_segment_snake src/seg.ts 1 'src/seg.ts:1: cong-tien' <<'TS'
const due = line.unit_price_vnd * qty;
TS
check money_ok_display src/d.tsx 0 'check-fe-rules: PASS' <<'TS'
export const Row = ({ line }: P) => <span>{formatVnd(line.amount_vnd)}</span>;
TS
check money_ok_comment src/e.ts 0 'check-fe-rules: PASS' <<'TS'
// total = price * qty — frontend không làm phép này
/* subtotal += surcharge */
const x = 1;
TS
check money_ok_string src/f.ts 0 'check-fe-rules: PASS' <<'TS'
const label = "price + phụ thu";
const path = "/price-quotes";
TS

# --- bo-ui-ngoai (ADR-100) ---------------------------------------------------------------
check ui_mui src/g.tsx 1 'src/g.tsx:1: bo-ui-ngoai' <<'TS'
import Button from "@mui/material/Button";
TS
check ui_antd_require src/h.js 1 'src/h.js:1: bo-ui-ngoai' <<'TS'
const { Table } = require("antd");
TS
check ui_chakra_dynamic src/i.ts 1 'src/i.ts:1: bo-ui-ngoai' <<'TS'
const m = await import("@chakra-ui/react");
TS
check ui_package_json package.json 1 'package.json' <<'JSON'
{
  "dependencies": {
    "next": "16.4.0",
    "@mantine/core": "8.0.0"
  }
}
JSON
check ui_package_json_rule package.json 1 'bo-ui-ngoai' <<'JSON'
{ "devDependencies": { "react-bootstrap": "2.10.0" } }
JSON
check ui_ok_shadcn src/j.tsx 0 'check-fe-rules: PASS' <<'TS'
import { Button } from "@/components/ui/button";
import { Dialog } from "radix-ui";
import { Plus } from "lucide-react";
TS
check ui_ok_package_json package.json 0 'check-fe-rules: PASS' <<'JSON'
{ "dependencies": { "radix-ui": "1.8.1", "lucide-react": "1.56.0", "shadcn": "4.21.4" } }
JSON
check ui_ok_comment src/k.tsx 0 'check-fe-rules: PASS' <<'TS'
// không dùng "@mui/material" — ADR-100
export const k = 1;
TS

# --- cache-next (ADR-102 điểm 3a) --------------------------------------------------------
check cache_use_cache src/app/menu/page.tsx 1 'src/app/menu/page.tsx:1: cache-next' <<'TS'
"use cache";
export default async function Page() { return null; }
TS
check cache_use_cache_single src/l.ts 1 'src/l.ts:2: cache-next' <<'TS'
export async function load() {
  'use cache: remote'
  return 1;
}
TS
check cache_unstable src/m.ts 1 'src/m.ts:1: cache-next' <<'TS'
import { unstable_cache } from "next/cache";
TS
check cache_life src/n.ts 1 'src/n.ts:2: cache-next' <<'TS'
async function f() {
  cacheLife("hours");
}
TS
check cache_revalidate_export src/app/o/page.tsx 1 'src/app/o/page.tsx:1: cache-next' <<'TS'
export const revalidate = 60;
TS
check cache_force_static src/app/p/page.tsx 1 'src/app/p/page.tsx:1: cache-next' <<'TS'
export const dynamic = "force-static";
TS
check cache_force_cache src/q.ts 1 'src/q.ts:1: cache-next' <<'TS'
const r = await fetch(url, { cache: "force-cache" });
TS
check cache_next_revalidate src/r.ts 1 'src/r.ts:1: cache-next' <<'TS'
const r = await fetch(url, { next: { revalidate: 30 } });
TS
check cache_ok_no_store src/s.ts 0 'check-fe-rules: PASS' <<'TS'
const r = await fetch(url, { cache: "no-store" });
export const dynamic = "force-dynamic";
TS
check cache_ok_comment src/t.ts 0 'check-fe-rules: PASS' <<'TS'
// không "use cache" ở đây (ADR-102 điểm 3)
/* export const revalidate = 60; */
export const t = 1;
TS

# --- ghi-tay-cache (ADR-102 điểm 2 · 3b) -------------------------------------------------
check write_set_query_data src/u.ts 1 'src/u.ts:2: ghi-tay-cache' <<'TS'
export function onOk(qc: QueryClient, data: Menu) {
  qc.setQueryData(["menu"], data);
}
TS
check write_set_queries_data src/v.ts 1 'src/v.ts:1: ghi-tay-cache' <<'TS'
queryClient.setQueriesData({ queryKey: ["queue"] }, () => []);
TS
check write_ok_invalidate src/w.ts 0 'check-fe-rules: PASS' <<'TS'
await qc.invalidateQueries({ queryKey: ["menu"] });
qc.clear();
TS
check write_ok_comment src/x.ts 0 'check-fe-rules: PASS' <<'TS'
// không qc.setQueryData — ghi xong thì đọc lại
export const x = 1;
TS

# --- ma-mau (T-450, ADR-102 điểm 5 · ADR-152 điểm 4) -------------------------------------
check color_hex_css src/app/x/x.css 1 'src/app/x/x.css:2: ma-mau: mã màu viết thẳng #C2410C' <<'CSS'
.x { padding: 8px; }
.x .nut { background: #C2410C; }
CSS
check color_rgba_css src/app/x/y.css 1 'src/app/x/y.css:1: ma-mau: mã màu viết thẳng rgba(' <<'CSS'
.y { box-shadow: 0 1px 3px rgba(0, 0, 0, .1); }
CSS
check color_name_css src/app/x/z.css 1 'src/app/x/z.css:1: ma-mau: mã màu viết thẳng white' <<'CSS'
.z { color: white; white-space: nowrap; }
CSS
check color_tailwind_tsx src/app/x/a.tsx 1 'src/app/x/a.tsx:1: ma-mau: mã màu viết thẳng bg-orange-600' <<'TS'
export const A = () => <button className="min-h-11 bg-orange-600 px-3">Đặt</button>;
TS
check color_tailwind_white_alpha src/app/x/b.tsx 1 'mã màu viết thẳng bg-black/65' <<'TS'
export const B = () => <span className="bg-black/65 text-sm">Ảnh</span>;
TS
check color_arbitrary_tsx src/app/x/c.tsx 1 'src/app/x/c.tsx:1: ma-mau: mã màu viết thẳng #ff9a4d' <<'TS'
export const C = () => <span className="bg-[#ff9a4d] text-[15px]">1</span>;
TS
check color_ok_token src/app/x/ok.css 0 'check-fe-rules: PASS' <<'CSS'
/* #C2410C chỉ là chú thích */
.ok { color: var(--brand-foreground); background: color-mix(in oklch, var(--brand) 12%, var(--card)); white-space: nowrap; }
.ok .nen { background: transparent; border-color: currentColor; }
.ok .anh { background: url(//cdn.example/a.png); }
CSS
check color_ok_tailwind_token src/app/x/ok.tsx 0 'check-fe-rules: PASS' <<'TS'
// không viết text-white hay #fff ở đây
export const Ok = () => <a href="#mon-chinh" className="bg-brand text-brand-foreground text-sm">Xem</a>;
TS
check color_ok_globals src/app/globals.css 0 'check-fe-rules: PASS' <<'CSS'
:root { --brand: #C2410C; --brand-foreground: #FFFFFF; }
CSS
check color_ok_test src/app/x/x.test.tsx 0 'check-fe-rules: PASS' <<'TS'
expect(style.color).toBe("#C2410C");
TS
check color_ok_outside_src public/logo.css 0 'check-fe-rules: PASS' <<'CSS'
.logo { fill: #C2410C; }
CSS
IGNORE_FILE="$TEMP_TREE/mien.ignore"
printf '%s\n' '# ví dụ' 'src/app/x/cu.css   # T-999 — lát dọn' > "$IGNORE_FILE"
IGNORE="$IGNORE_FILE" check color_ignored src/app/x/cu.css 0 'check-fe-rules: PASS' <<'CSS'
.cu { background: #FDECDC; }
CSS
IGNORE="$IGNORE_FILE" check color_ignore_stale src/app/x/cu.css 1 'src/app/x/cu.css: ma-mau — dòng miễn hết khớp' <<'CSS'
.cu { background: var(--brand-soft); }
CSS
IGNORE="$IGNORE_FILE" check color_ignore_missing_file src/app/x/khac.css 1 'src/app/x/cu.css: ma-mau — dòng miễn hết khớp' <<'CSS'
.khac { color: var(--foreground); }
CSS
# Miễn riêng luật cong-tien: đúng file ấy, không miễn luật khác, hết dùng thì đỏ.
MIEN_TIEN="$TEMP_TREE/mien-tien.ignore"
echo 'cong-tien:src/app/x/thu.ts   # T-999 — phép thử' > "$MIEN_TIEN"
IGNORE="$MIEN_TIEN" check money_ignored src/app/x/thu.ts 0 'check-fe-rules: PASS' <<'TS'
export const a = d.price_vnd * 2;
TS
IGNORE="$MIEN_TIEN" check money_ignore_other_file src/app/x/khac.ts 1 'src/app/x/khac.ts:1: cong-tien' <<'TS'
export const a = d.price_vnd * 2;
TS
IGNORE="$MIEN_TIEN" check money_ignore_other_rule src/app/x/thu.ts 1 'src/app/x/thu.ts:2: ma-mau' <<'TS'
export const a = d.price_vnd * 2;
export const b = "#C2410C";
TS
IGNORE="$MIEN_TIEN" check money_ignore_stale src/app/x/thu.ts 1 'src/app/x/thu.ts: cong-tien — dòng miễn hết khớp' <<'TS'
export const a = 2;
TS
IGNORE="$IGNORE_FILE" check color_ignore_not_money src/app/x/cu.css.ts 1 'src/app/x/cu.css.ts:1: cong-tien' <<'TS'
export const a = d.price_vnd * 2;
TS
# Miễn theo file: file khác cùng thư mục vẫn bị bắt.
mkdir -p "$TEMP_TREE/color_ignore_other_file/src/app/x"
echo '.cu { background: #FDECDC; }' > "$TEMP_TREE/color_ignore_other_file/src/app/x/cu.css"
IGNORE="$IGNORE_FILE" check color_ignore_other_file src/app/x/moi.css 1 'src/app/x/moi.css:1: ma-mau' <<'CSS'
.moi { color: #111827; }
CSS

# --- file dài toàn chữ Việt (T-535) ------------------------------------------------------
# Đọc file theo ký tự UTF-8 thì mỗi lần lấy vị trí là một lần đếm lại từ đầu file: 3.000 dòng mất
# 11 giây, cả fe/ thật mất 39 giây. Bản đọc theo byte dưới 1 giây. Đo giây CPU để máy bận không làm
# test chập chờn.
dai="$TEMP_TREE/long_vietnamese"
mkdir -p "$dai/src"
awk 'BEGIN {
  for (i = 1; i <= 3000; i++) printf "const nhan%d = \"Bánh cuốn nhân thịt mộc nhĩ\"; // dòng chú thích tiếng Việt\n", i
  print "const tong = mon.price * soLuong;"
}' > "$dai/src/dai.ts"
rc=0
TIMEFORMAT='%U %S'
{ time FE_RULES_DIR="$dai" FE_RULES_IGNORE=/dev/null "$SCRIPT" > "$TEMP_TREE/dai.out" 2>&1; } 2> "$TEMP_TREE/dai.cpu" || rc=$?
out="$(cat "$TEMP_TREE/dai.out")"
cpu="$(awk '{ print int($1 + $2) }' "$TEMP_TREE/dai.cpu")"
if [ "$rc" != 1 ] || [[ "$out" != *'src/dai.ts:3001: cong-tien: số học với mon.price'* ]] || [ "$cpu" -gt 4 ]; then
  printf 'FAIL long_vietnamese exit %s, %s giây CPU (muốn exit 1, đúng dòng 3001, không quá 4 giây)\n%s\n' "$rc" "$cpu" "$out"
  exit 1
fi
echo "  ok long_vietnamese (exit $rc, ${cpu} giây CPU): đúng dòng 3001"

echo 'check-fe-rules.test: OK'
