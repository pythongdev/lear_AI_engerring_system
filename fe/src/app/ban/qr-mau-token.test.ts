// QR-12 (work/backlog-qr.md): mọi màu của trang QR đi qua token; token nào cũng có giá trị sáng và tối;
// vùng chạm nhỏ được nới tới 44 px; giảm chuyển động thì ngăn không chạy hiệu ứng.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const thuMuc = join(process.cwd(), "src/app/ban/_components");
const css = readFileSync(join(thuMuc, "thuc-don-khach.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const MAU = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(|(?<![-\w])(?:white|black)(?![-\w])/;
const khoi = (chon: string) => {
  const i = css.indexOf(`${chon} {`); expect(i, chon).toBeGreaterThanOrEqual(0);
  return css.slice(i, css.indexOf("}", i));
};
const tenToken = (k: string) => [...k.matchAll(/(--[\w-]+):/g)].map((m) => m[1]).sort();

it("QR-12: màu viết thẳng chỉ nằm ở khai báo token; ngoài đó mọi màu là var(--…)", () => {
  const sai = css.split("\n").flatMap((dong, i) => dong.split(";").filter((kb) => MAU.test(kb) && !/^\s*--[\w-]+:/.test(kb.replace(/^[^{]*\{/, ""))).map((kb) => `${i + 1}: ${kb.trim()}`));
  expect(sai).toEqual([]);
});

it("QR-12: khối sáng và khối tối khai cùng một bộ token", () => {
  const sang = tenToken(khoi(".khach-menu"));
  expect(sang).toEqual(expect.arrayContaining(["--on-accent", "--ok", "--ok-dot", "--scrim", "--shadow"]));
  expect(tenToken(khoi(".khach-menu:where(.dark *)"))).toEqual(sang);
});

it("QR-12: component trang QR không viết màu thẳng trong className hay style", () => {
  const sai = readdirSync(thuMuc).filter((f) => f.endsWith(".tsx")).flatMap((f) =>
    readFileSync(join(thuMuc, f), "utf8").split("\n").flatMap((d, i) => /(?:text|bg|border|fill|stroke)-\[#|color:\s*["']#/.test(d) ? [`${f}:${i + 1}`] : []));
  // Dải giỏ của trang web (CartBottomBar) chưa thuộc lane QR — xem work/backlog-qr.md QR-12.
  expect(sai.filter((x) => !x.startsWith("phieu-khach.tsx:19"))).toEqual([]);
});

it("QR-12: nút nhỏ của bản thiết kế có vùng chạm nới ra 44 px; giảm chuyển động tắt hiệu ứng ngăn", () => {
  expect(css).toMatch(/\.menu-quantity \.stepper button::after \{ content: ""; position: absolute; inset: -6px; \}/); // 32 + 2·6
  expect(css).toMatch(/\.menu-canh-stepper button::after \{ content: ""; position: absolute; inset: -4px; \}/); // 36 + 2·4
  expect(css).toMatch(/\.menu-chip::after \{ content: ""; position: absolute; inset: -6px 0; \}/); // 32 + 2·6
  expect(css).toMatch(/\.tabs button \{ min-height: 44px;/);
  expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.khach-menu\.ngan-chon, \.khach-menu \.choice-trigger \{ animation: none; \}/);
  expect(readFileSync(join(thuMuc, "thuc-don-khach.tsx"), "utf8")).toContain("khach-menu ngan-chon motion-reduce:animate-none");
});

it("QR-12: nút chuyển dạng trong .khach-menu không đọc bg-muted (--muted ở đây là màu chữ xám, không phải nền)", () => {
  const ma = readFileSync(join(thuMuc, "thuc-don-khach.tsx"), "utf8");
  expect(ma).toMatch(/<ChuyenDangXem [^>]*className="[^"]*bg-\[var\(--field\)\]/);
});
