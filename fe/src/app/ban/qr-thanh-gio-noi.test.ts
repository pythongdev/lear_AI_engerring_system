// QR-15 (work/backlog-qr.md): nút chat và nút đổi giao diện (cố định) không đè thanh giỏ dính của trang QR; thanh giỏ có món
// theo bản thiết kế (nền đảo màu chữ, biểu tượng giỏ). jsdom không áp CSS nên kiểm lớp ở mã nguồn; số đo chồng thật ở
// ../lean_wt/_claude_logs/QR/do-noi.js (Playwright 390 px).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const doc = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const KHI_CO_GIO = "[body:has([data-component=ThanhTabKhach]):has([data-component=ThanhGio])_&]";

it("QR-15/T-502: bảng chat và nút đổi giao diện lên trên thanh giỏ khi trang có ThanhGio", () => {
  const chat = doc("src/components/shared/o-chat-khach.tsx");
  // T-502: trang có thanh tab không còn nút chat nổi (chat là mục của thanh) — chỉ bảng chat đứng trên thanh giỏ.
  expect(chat).toContain(`${KHI_CO_GIO}:bottom-[calc(8.75rem+env(safe-area-inset-bottom))]`);
  expect(chat).toContain(`${KHI_CO_GIO}:max-h-[calc(100dvh-10.25rem)]`);
  expect(chat).not.toContain("13.25rem");
  expect(doc("src/components/shared/chuyen-giao-dien.tsx")).toContain(`${KHI_CO_GIO}:bottom-[calc(8.75rem+env(safe-area-inset-bottom))]`);
});

it("QR-15: thanh giỏ có món nền var(--text) chữ var(--bg); T-613: cùng nút tròn, giỏ trống nền thẻ; biểu tượng ẩn với trình đọc màn hình", () => {
  const css = doc("src/app/ban/_components/thuc-don-khach.css");
  expect(css).toMatch(/\.khach-menu \.thanh-gio \{[^}]*background: var\(--text\); color: var\(--bg\);/);
  expect(css).toMatch(/\.khach-menu \.thanh-gio--trong \{[^}]*background: var\(--card\);/);
  // T-606: sát phải. T-613: tròn 56 px, chạm giữ không bôi đen số, giảm chuyển động thì huy hiệu đứng yên.
  expect(css).toMatch(/\.khach-menu \.thanh-gio \{[^}]*width: fit-content;[^}]*margin: 12px 0 0 auto;/);
  expect(css).toMatch(/\.khach-menu \.thanh-gio \{[^}]*min-width: 56px;[^}]*height: 56px;[^}]*border-radius: 999px;[^}]*[^-]user-select: none;/);
  expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.khach-menu \.thanh-gio \{ transition: none; \}[^@]*\.thanh-gio__dem \{ animation: none; \}/);
  const ma = doc("src/app/ban/_components/phieu-khach.tsx");
  expect(ma).toContain('<ShoppingCart className="thanh-gio__ic" size={22} aria-hidden="true" />');
  expect(ma).toContain('"Xem lại"}</span></button>');
  // T-602: cả thanh là vùng chạm nhờ ::after của nút; filter lúc hover sẽ làm vùng ấy co lại nên phải tắt.
  expect(css).toMatch(/\.khach-menu \.thanh-gio__nut::after \{[^}]*position: absolute;/);
  expect(css).toMatch(/\.thanh-gio__nut:hover:not\(:disabled\) \{ filter: none; \}/);
});
