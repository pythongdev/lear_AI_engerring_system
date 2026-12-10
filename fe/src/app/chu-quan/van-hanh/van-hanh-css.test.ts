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
it("VH-10: không mã màu viết thẳng; ô đem ra cao 44 px", () => {
  expect(css.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
  expect(css).toMatch(/\.o-so \{[^}]*min-height:44px/);
});
