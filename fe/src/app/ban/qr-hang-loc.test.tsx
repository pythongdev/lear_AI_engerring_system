// QR-16 (work/backlog-qr.md): trang QR có ô tìm kính lúp với chữ gợi ý của bản thiết kế, chip danh mục và nút chuyển dạng
// chỉ biểu tượng (T-474 dời nút xuống dòng tiêu đề menu); tên nút và aria-pressed giữ nguyên; trang web giữ ô tìm cũ. Số đo (ô tìm 48 px, khối dính
// 119 px, chip và nút 44 px) ở ../lean_wt/_claude_logs/QR/do-loc.js.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ChuyenDangXem } from "@/components/shared/chuyen-dang-xem";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, menuMau, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

function mo(qr: boolean) {
  serverBackend();
  const menu = structuredClone(menuMau) as never;
  render(<ApiProvider fetch={clientBackend().fetch}>{qr ? <PhieuKhach ma="ma-loc" nhan="3" initialMenu={menu} /> : <PhieuKhach initialMenu={menu} />}</ApiProvider>);
}

it("QR-16: ô tìm trang QR giữ tên Tìm món nhanh, chữ gợi ý theo bản thiết kế, nằm trong nhãn có kính lúp ẩn", () => {
  mo(true);
  const o = screen.getByRole("searchbox", { name: "Tìm món nhanh" }) as HTMLInputElement;
  expect(o.placeholder).toBe("Tìm món, gõ không dấu cũng được");
  expect(o.closest("label")?.className).toBe("qr-tim");
  expect(o.closest("label")?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  // T-474: nút đổi dạng rời hàng chip, xuống dòng tiêu đề "Thực đơn · N món" ngoài khối dính.
  const hang = screen.getByRole("group", { name: "Dạng xem menu" }).parentElement!;
  expect(hang.className).toBe("qr-tieu-de-menu");
});

it("QR-16: trang web giữ ô tìm cũ, không có hàng lọc QR", () => {
  mo(false);
  expect((screen.getByRole("searchbox", { name: "Tìm món nhanh" }) as HTMLInputElement).placeholder).toBe("🔍   Tìm món nhanh...");
  expect(document.querySelector(".qr-loc-hang")).toBeNull();
});

it("QR-16: ChuyenDangXem chỉ biểu tượng — tên nút vẫn Thẻ · Danh sách · Gọn, có title, aria-pressed đổi khi chọn", () => {
  const chon = vi.fn();
  render(<ChuyenDangXem nhan="Dạng xem menu" dangChon="danh-sach" chon={chon} chiBieuTuong />);
  const nhom = within(screen.getByRole("group", { name: "Dạng xem menu" }));
  for (const ten of ["Thẻ", "Danh sách", "Gọn"]) {
    const nut = nhom.getByRole("button", { name: ten });
    expect(nut.getAttribute("title")).toBe(ten);
    expect(nut.querySelector(".sr-only")?.textContent).toBe(ten);
  }
  expect(nhom.getByRole("button", { name: "Danh sách" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(nhom.getByRole("button", { name: "Gọn" }));
  expect(chon).toHaveBeenCalledWith("gon");
});
