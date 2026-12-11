import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, menuMau } from "./mau-khach";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/ban/ma-4", useSearchParams: () => new URLSearchParams() }));
beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); });
const mo = (ma?: string) => render(<ApiProvider fetch={clientBackend().fetch}><PhieuKhach ma={ma} nhan="4" initialMenu={menuMau} /></ApiProvider>);

it("T-469: mở trang bàn là máy nhớ mã bàn, chưa cần gửi lượt", () => {
  mo("ma-4");
  expect(window.localStorage.getItem("ban-tren-may")).toBe("ma-4");
});
it("T-469: trang đặt món web không ghi mã bàn", () => {
  mo();
  expect(window.localStorage.getItem("ban-tren-may")).toBeNull();
});
