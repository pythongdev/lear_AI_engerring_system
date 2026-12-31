import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { voiBackend } from "@/components/tai-khoan/test-utils";
import { useNhapKhach } from "@/lib/nhap-khach";
import { baoGia, menuMau } from "../ban/mau-khach";
import { DatMonKhach } from "./dat-mon-khach";
import { moNhanHang } from "./mo-nhan-hang";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/dat-mon", useSearchParams: () => new URLSearchParams() }));
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); });
// TKK-05 (2026-12-21): nguồn điền sẵn đổi từ ba trường delivery_* của hồ sơ sang địa chỉ mặc định của sổ (ADR-156 điểm 8);
// ý kiểm giữ nguyên — điền sẵn, sửa form không ghi ngược bộ đã nhớ.
it("T-265 có phiên điền sẵn; sửa form không ghi bộ đã nhớ", async () => {
  const calls = voiBackend(<DatMonKhach initialMenu={menuMau} />, (g) => g.path === "/customer-sessions/current" ? { status: 200, body: {
    customer_account_id: 1, display_name: "Tên tài khoản", phone: null, email: "lan@gmail.com", pending_email: null, has_password: true,
  } } : g.path === "/customer-accounts/current/delivery-addresses" ? { status: 200, body: { addresses: [{ delivery_address_id: 1, label: "Nhà",
    recipient_name: "Lan nhận", recipient_phone: "0912345678", address: "5 Lò Sũ", is_default: true, created_at: "2031-01-10T01:00:00Z" }] } }
    : g.path === "/customer-accounts/current/favourites" ? { status: 200, body: { lines: [], sets: [] } } : g.path === "/price-quotes" ? baoGia(41000) as { status: number; body: unknown } : { status: 200, body: menuMau });
  await moNhanHang();
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  expect((screen.getByLabelText("Tên") as HTMLInputElement).value).toBe("Lan nhận");
  expect((screen.getByLabelText("Số điện thoại") as HTMLInputElement).value).toBe("0912345678");
  expect((screen.getByLabelText("Địa chỉ giao") as HTMLInputElement).value).toBe("5 Lò Sũ");
  fireEvent.change(screen.getByLabelText("Tên"), { target: { value: "Tên cho đơn này" } });
  fireEvent.change(screen.getByLabelText("Địa chỉ giao"), { target: { value: "7 Lò Sũ" } });
  expect(calls.some((g) => g.method !== "GET" && g.path.startsWith("/customer-accounts/"))).toBe(false);
  expect(screen.getByRole("link", { name: "Tài khoản", hidden: true }).getAttribute("href")).toBe("/khach/tai-khoan");
});
it("T-265 không phiên vẫn đặt món với form trống", async () => {
  voiBackend(<DatMonKhach initialMenu={menuMau} />, (g) => g.path === "/customer-sessions/current" ? { status: 401, body: { code: "unauthenticated" } } : g.path === "/customer-accounts/current/favourites" ? { status: 200, body: { lines: [], sets: [] } } : g.path === "/price-quotes" ? baoGia(41000) as { status: number; body: unknown } : { status: 200, body: menuMau });
  await moNhanHang(); fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  for (const label of ["Tên", "Số điện thoại", "Địa chỉ giao"]) expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe("");
  expect(screen.getByRole("link", { name: "Tài khoản", hidden: true }).getAttribute("href")).toBe("/khach/tai-khoan");
});
