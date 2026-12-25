// T-565 · ADR-183 điểm 8: hai địa chỉ mặc định là của khách, người làm có địa chỉ riêng, địa chỉ cũ của khách chuyển hướng.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, expect, it, vi } from "vitest";
import nextConfig from "../../../next.config";
import DangKyKhach from "../dang-ky/page";
import DangNhapKhach from "../dang-nhap/page";
import DangKyNhanVien from "./dang-ky/page";
import DangNhapNhanVien from "./dang-nhap/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/dang-nhap" }));
vi.mock("@/lib/api/provider", () => ({ useApi: () => ({ GET: vi.fn(), POST: vi.fn() }) }));
afterEach(cleanup);

const mo = (Trang: ComponentType) => render(<QueryClientProvider client={new QueryClient()}><Trang /></QueryClientProvider>);
const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");

it.each([
  ["/dang-nhap", DangNhapKhach, "Đăng nhập dành cho khách", "Đăng ký tài khoản", "/dang-ky"],
  ["/dang-ky", DangKyKhach, "Đăng ký tài khoản khách", "Đã có tài khoản — đăng nhập", "/dang-nhap"],
])("A1 · A4 %s là trang khách, có lối nhỏ sang trang nhân viên", (_, Trang, h1, nhan, dich) => {
  mo(Trang);
  expect(screen.getByRole("heading", { level: 1, name: h1 })).toBeTruthy();
  expect(href(nhan)).toBe(dich);
  expect(href("Dành cho nhân viên quán")).toBe("/nhan-vien/dang-nhap");
});

it("A1 /nhan-vien/dang-nhap là trang người làm, có ô đứng quầy", () => {
  mo(DangNhapNhanVien);
  expect(screen.getByRole("checkbox", { name: /Đăng nhập tại quầy/ })).toBeTruthy();
  expect(href("Đăng ký tài khoản")).toBe("/nhan-vien/dang-ky");
});

it("A1 /nhan-vien/dang-ky là trang người làm", () => {
  mo(DangKyNhanVien);
  expect(screen.getByLabelText("Tên hiển thị")).toBeTruthy();
  expect(href("Đã có tài khoản — đăng nhập")).toBe("/nhan-vien/dang-nhap");
});

it("A2 địa chỉ cũ của khách chuyển sang địa chỉ mới", async () => {
  expect(await nextConfig.redirects?.()).toEqual([
    { source: "/khach/dang-nhap", destination: "/dang-nhap", permanent: false },
    { source: "/khach/dang-ky", destination: "/dang-ky", permanent: false },
  ]);
});
