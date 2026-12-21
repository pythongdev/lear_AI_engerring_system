// @vitest-environment node
// YEUTHICHMOI-01 A1: chữ thân của trang Yêu thích ≥ 14 px (bản thiết kế v2 dùng 15 px) và không cỡ chữ nào dưới 12 px
// ở phần trang (trước khối màn dựng bộ món — màn dựng đổi ở YEUTHICHMOI-06).
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync(new URL("../../../components/khach/yeu-thich/yeu-thich.css", import.meta.url), "utf8");
const trang = css.slice(0, css.indexOf("/* T-386: màn dựng bộ món"));

it("chữ thân .yt-theme ≥ 14 px", () => {
  const goc = css.match(/\n\.yt-theme \{([^}]*)\}/)?.[1] ?? "";
  const px = Number(goc.match(/font-size:\s*(\d+)px/)?.[1]);
  expect(px).toBeGreaterThanOrEqual(14);
});

it("phần trang không có cỡ chữ dưới 12 px", () => {
  expect(trang.length).toBeGreaterThan(1000);
  const nho = [...trang.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1])).filter((v) => v < 12);
  expect(nho).toEqual([]);
});
