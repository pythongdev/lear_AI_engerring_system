// @vitest-environment node
import { readFileSync } from "node:fs";
import { transform } from "lightningcss";
import { expect, it } from "vitest";

it("CSS dựng đĩa sau Lightning CSS giữ translate: none để bỏ căn giữa DialogContent", () => {
  const code = readFileSync(new URL("../../../components/khach/yeu-thich/yeu-thich.css", import.meta.url));
  const output = transform({
    filename: "yeu-thich.css",
    code,
    targets: { chrome: 111 << 16, safari: (16 << 16) | (4 << 8), firefox: 128 << 16 },
  }).code.toString();
  const builder = output.match(/\.yt-theme\.yt-builder\s*\{([^}]*)\}/)?.[1];
  expect(builder).toBeDefined();
  expect(builder).toMatch(/(?:^|;)\s*translate:\s*none\s*;/);
});
