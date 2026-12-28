import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

// VH-10 (ADR-152 điểm 2, 3, 4, 6): CSS riêng của trang Vận hành chỉ dùng thang chữ và thang lề chung, không mã màu viết thẳng,
// nút ô đem ra cao ≥ 44 px. Đọc file nguồn, không phải CSS đã dựng — đủ để chặn số lẻ thêm mới.
const css = readFileSync(join(__dirname, "../_components/van-hanh.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

it("VH-10: cỡ chữ chỉ 14/16/20/24/30 px", () => {
  const co = [...css.matchAll(/font-size:\s*(\d+)px/g)].map((m) => Number(m[1]));
  expect(co.length).toBeGreaterThan(10);
  expect(co.filter((n) => ![14, 16, 20, 24, 30].includes(n))).toEqual([]);
});
it("VH-10: padding, gap, margin chỉ 0/4/8/12/16/24 px (trừ calc)", () => {
  const le = [...css.matchAll(/(?:padding|gap|margin)(?:-[a-z]+)?:\s*([^;}]*)/g)].map((m) => m[1]).filter((v) => !v.includes("calc"))
    .flatMap((v) => [...v.matchAll(/(-?\d+)px/g)].map((m) => Math.abs(Number(m[1]))));
  expect(le.filter((n) => ![0, 4, 8, 12, 16, 24].includes(n))).toEqual([]);
});
// VH3-04: ô đem ra của thẻ bàn bỏ cùng chế độ Báo đem ra; nút số của ngăn Chọn số giữ cao 44 px.
it("VH-10: không mã màu viết thẳng; nút số đem ra cao 44 px", () => {
  expect(css.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
  expect(css).toMatch(/\.vh-so-chon button \{[^}]*min-height:44px/);
  expect(css).not.toMatch(/\.o-so\b/);
});
// VH-12 (01-khung-fe §6 *Bề rộng điện thoại*): khung chủ quán dưới sm không lề ngang, nên gốc trang không được lề âm ngang
// ở điện thoại (từng tràn 12 px mỗi bên ở 390 px), và thẻ khối sát hai mép dưới sm.
it("VH-12: gốc trang chỉ lề âm ngang từ sm; thẻ sát mép dưới sm", () => {
  const tsx = readFileSync(join(__dirname, "../_components/van-hanh.tsx"), "utf8");
  const goc = tsx.match(/className="(trang-van-hanh [^"]*)"/)?.[1] ?? "";
  expect(goc).not.toBe("");
  expect(goc.split(/\s+/).filter((c) => /^-?m[xlr]-/.test(c))).toEqual([]);
  expect(css).toMatch(/@media \(max-width: 639px\) \{\s*\.trang-van-hanh \.vh-card \{[^}]*border-radius:0/);
});
// VH-22 (bản thiết kế .map): một luật số cột ở mọi bề rộng, không còn luật ba cột cho điện thoại.
// VH3-08: bốn cột như bản v3 (VH3-01 câu 7, chủ repo 2026-12-22), thay năm cột của VH-22.
it("VH-22 · VH3-08: sơ đồ bàn bốn cột, không có luật đổi số cột", () => {
  expect(css).toMatch(/\.table-map \{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  expect(css.match(/\.table-map \{[^}]*grid-template-columns/g)).toHaveLength(1);
});
// T-577 (chủ repo 2026-12-26): kéo xuống chỉ còn thanh còn thiếu dính ở mép trên, đầu trang cuộn đi.
it("T-577: đầu trang không dính, thanh còn thiếu dính ở mép trên", () => {
  const luat = (lop: string) => css.match(new RegExp(`\\.trang-van-hanh \\.${lop} \\{([^}]*)\\}`))?.[1] ?? "";
  expect(luat("vh-dau")).toMatch(/display:flex/);
  expect(luat("vh-dau")).not.toMatch(/position:/);
  expect(luat("vh-thanh-thieu")).toMatch(/position:sticky; top:0;/);
});
// VDB-03: ảnh 2026-12-29 cho thấy nền trạng thái (st-ra…) đè mất nền vàng, đỏ của ô đợi lâu. Luật đợi lâu phải nặng hơn một lớp.
it("VDB-03: nền vàng, đỏ của ô sơ đồ thắng nền trạng thái", () => {
  for (const muc of ["vang", "do"]) expect(css).toMatch(new RegExp(`\\.trang-van-hanh \\.vh-so-do \\.table-tile\\.${muc} \\{[^}]*background:var\\(--wait-`));
  expect(css).not.toMatch(/\.vh-so-do \.table-tile\.st-/);
});
