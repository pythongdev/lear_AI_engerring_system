// QR-14 (work/backlog-qr.md): trang QR bỏ dải đếm "N món" và khối "Tóm tắt đơn hàng" (thanh giỏ dính và ngăn Xem lại làm
// hai việc ấy); trang web giữ nguyên; lỗi tính tổng không mất mà hiện ở thanh giỏ và trong ngăn Xem lại có nút Tính lại.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { type Ghi, clientBackend, menuMau, serverBackend, tinhTheoGio } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

function mo(qr: boolean, tinhThu?: Ghi) {
  serverBackend();
  const b = clientBackend(tinhThu);
  render(<ApiProvider fetch={b.fetch}>{qr ? <PhieuKhach ma="ma-tt" nhan="3" initialMenu={structuredClone(menuMau) as never} /> : <PhieuKhach initialMenu={structuredClone(menuMau) as never} />}</ApiProvider>);
  return b;
}
const them = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  const ngan = screen.queryByRole("dialog");
  if (ngan?.getAttribute("data-component") === "NganChonMon") fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
};
const thanhGio = () => document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!;

it("QR-14: trang QR không có dải đếm và khối Tóm tắt đơn hàng; thanh giỏ đếm thay", async () => {
  mo(true);
  them("Thêm Bánh cuốn");
  expect(document.querySelector('[data-component="MiniCartStrip"]')).toBeNull();
  expect(document.querySelector('[data-component="OrderSummary"]')).toBeNull();
  expect(screen.queryByRole("heading", { name: "Tóm tắt đơn hàng" })).toBeNull();
  expect(thanhGio().querySelector("b")?.textContent).toBe("1 món");
});

it("QR-14: trang web giữ dải đếm và khối Tóm tắt đơn hàng", () => {
  mo(false);
  expect(document.querySelector('[data-component="MiniCartStrip"]')).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Tóm tắt đơn hàng" })).toBeTruthy();
});

it("QR-14: tính tổng lỗi — thanh giỏ báo, ngăn Xem lại có lời lỗi và Tính lại; tính lại được thì hiện tổng", async () => {
  let loi = true;
  const tinhThu: Ghi = (g, lan) => (g.body?.lines as unknown[]).length === 2 && loi
    ? { status: 500, body: { code: "internal_error", message: "Chưa tính được giá." } } : tinhTheoGio(g, lan);
  mo(true, tinhThu);
  them("Thêm Bánh cuốn"); them("Thêm Canh");
  await waitFor(() => expect(thanhGio().querySelector("small")?.textContent).toBe("Chưa tính được tổng"));
  fireEvent.click(within(thanhGio()).getByRole("button", { name: "Xem lại" }));
  const hop = within(screen.getByRole("dialog", { name: /^Xem lại/ }));
  expect(hop.getByRole("alert").textContent).toContain("Tính lại");
  expect(hop.getByText("Tổng tạm tính").nextElementSibling?.textContent).toBe("Chưa tính được");
  loi = false;
  fireEvent.click(hop.getByRole("button", { name: "Tính lại" }));
  await waitFor(() => expect(hop.getByText("Tổng tạm tính").nextElementSibling?.textContent).toMatch(/^[\d.]+đ$/));
  expect(hop.queryByRole("alert")).toBeNull();
});
