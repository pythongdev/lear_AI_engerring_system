// T-474 (work/backlog.md mục T-473): đầu màn QR theo bản thiết kế ba dạng ban-qr-3-dang-ui-ux-pro-max.html — một hàng ảnh quán,
// tên quán, nhãn Bàn N dạng viên, Theo dõi món thành nút biểu tượng; dải bước mảnh giữ aria-current; chip danh mục một hàng
// riêng trong khối dính, nút đổi dạng xuống dòng tiêu đề "Thực đơn · N món"; dải Yêu thích khi chưa đăng nhập một dải.
// Chip không bị cắt đo bằng Playwright (scrollWidth ≤ clientWidth), ảnh ở ../lean_wt/_claude_logs/T-473/T-474/.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import type { components } from "@/lib/api/schema";

import BanPage from "./[ma]/page";
import { PhieuKhach } from "./_components/phieu-khach";
import { QR_BAN_3, clientBackend, menuMau, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

async function mo(tim401 = false) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-3d" }) });
  const b = clientBackend();
  const fetch = async (req: Request) => tim401 && new URL(req.url).pathname.replace(/^\/api/, "") === "/customer-accounts/current/favourites"
    ? new Response(JSON.stringify({ code: "unauthenticated", message: "x" }), { status: 401, headers: { "content-type": "application/json" } })
    : b.fetch(req);
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
}
// Menu có danh mục như GET /menu thật (Tất cả · Món lẻ · Combo); mẫu chung không xếp danh mục nên không có hàng chip.
function moCoDanhMuc() {
  const [banh, canh] = structuredClone(menuMau.items) as components["schemas"]["Menu"]["items"];
  const menu: components["schemas"]["Menu"] = {
    categories: [{ menu_category_id: 7, name: "Món lẻ" }],
    items: [{ ...banh, menu_category_id: 7 }, { ...canh, menu_category_id: 7 }],
    combos: [{ image_url: null, menu_combo_id: 99, name: "Đầy đặn", price_vnd: 72000, items: [{ ...banh, quantity: 2, surcharges: [] }] }],
  };
  render(<ApiProvider fetch={clientBackend().fetch}><PhieuKhach ma="ma-3d" nhan="3" initialMenu={menu} /></ApiProvider>);
}
const the = () => document.querySelectorAll("[data-component=ProductCard], [data-component=ComboCard]");

it("T-474: đầu màn một hàng — ảnh dẫn Giới thiệu, tên quán, h1 Bàn 3 dạng viên, Theo dõi món là nút biểu tượng có tên", async () => {
  await mo();
  const dau = screen.getByRole("heading", { level: 1, name: "Bàn 3" }).closest("header")!;
  const hang = dau.querySelector(".qr-dau__hang")!;
  expect(within(hang as HTMLElement).getByRole("link", { name: "Xem giới thiệu về quán Bánh cuốn Bà Thanh" }).getAttribute("href")).toBe("/gioi-thieu?ban=ma-3d");
  expect(hang.textContent).toContain("Bánh cuốn Bà Thanh");
  expect(screen.getByRole("heading", { level: 1 }).className).toContain("qr-dau__ban");
  const theoDoi = within(hang as HTMLElement).getByRole("link", { name: "Theo dõi món" });
  expect(theoDoi.getAttribute("href")).toBe("/ban/ma-3d/theo-doi");
  expect(theoDoi.getAttribute("aria-label")).toBe("Theo dõi món");
  expect(theoDoi.textContent).toBe("");
  expect(theoDoi.className).toContain("qr-dau__nut");
  // QR-10 giữ đủ bốn nút thông tin quán.
  expect(within(screen.getByRole("group", { name: "Thông tin quán" })).getAllByRole("button")).toHaveLength(4);
});

it("T-474: dải bước là thanh tiến độ mảnh — ba mục, đúng một mục aria-current=step", async () => {
  await mo();
  const buoc = within(screen.getByRole("list", { name: "Các bước gọi món" })).getAllByRole("listitem");
  expect(buoc).toHaveLength(3);
  expect(buoc.filter((li) => li.getAttribute("aria-current") === "step").map((li) => li.textContent)).toEqual(["1Chọn món"]);
  expect(screen.getByRole("list", { name: "Các bước gọi món" }).className).toContain("qr-buoc--manh");
});

it("T-474: chip danh mục một hàng riêng trong khối dính; nút đổi dạng ở dòng Thực đơn · N món, N đếm thẻ đang bày; đổi dạng vẫn chạy", () => {
  moCoDanhMuc();
  const chip = screen.getByRole("navigation", { name: "Danh mục" });
  expect(chip.closest(".loc-dinh")).not.toBeNull();
  expect(chip.parentElement!.className).toBe("qr-loc-hang");
  expect(chip.parentElement!.children).toHaveLength(1);
  const nhom = screen.getByRole("group", { name: "Dạng xem menu" });
  expect(nhom.closest(".loc-dinh")).toBeNull();
  const tieuDe = nhom.closest(".qr-tieu-de-menu")!.querySelector("p")!;
  expect(tieuDe.textContent).toBe("Thực đơn · 3 món");
  expect(the()).toHaveLength(3);
  fireEvent.change(screen.getByRole("searchbox", { name: "Tìm món nhanh" }), { target: { value: "canh" } });
  expect(the()).toHaveLength(1);
  expect(tieuDe.textContent).toBe(`Thực đơn · ${the().length} món`);
  fireEvent.click(within(nhom).getByRole("button", { name: "Gọn" }));
  expect(within(nhom).getByRole("button", { name: "Gọn" }).getAttribute("aria-pressed")).toBe("true");
  expect([...the()].every((t) => t.classList.contains("dang-gon"))).toBe(true);
});

it("T-474: chưa đăng nhập — dải Yêu thích chỉ còn một dải mời đăng nhập, tên vùng và câu mời giữ nguyên", async () => {
  await mo(true);
  const vung = screen.getByRole("region", { name: "Yêu thích của bạn" });
  const moi = await within(vung).findByText("Đăng nhập để thấy món bạn hay gọi và thêm nhanh một chạm.");
  expect(within(vung).getByRole("heading", { level: 2, name: "Yêu thích của bạn" }).className).toContain("sr-only");
  const dai = moi.closest(".dai-yt__moi")!;
  expect(within(dai as HTMLElement).getByRole("link", { name: "Đăng nhập" }).getAttribute("href")).toBe("/khach/dang-nhap");
  expect(vung.querySelector(".dai-yt__dau")).toBeNull();
});
