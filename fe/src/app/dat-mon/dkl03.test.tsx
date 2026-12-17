// DKL-03 — Claude viết TRƯỚC khi có code (L1). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Đặt đơn web xong (POST /online-orders trả ok) thì chuyển đúng một lần tới /khach/don?vua-dat=<sales_order_id>;
// mất phản hồi không chuyển (Gửi lại giữ dấu); lượt gọi QR không chuyển.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { PhieuKhach } from "../ban/_components/phieu-khach";
import { clientBackend, guiDi, menuMau, type Ghi } from "../ban/mau-khach";

const push = vi.fn();
const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => "/dat-mon",
  useSearchParams: () => new URLSearchParams(),
}));
beforeEach(() => { push.mockReset(); replace.mockReset(); });
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

const donXong = { status: 201, body: { sales_order_id: 88, channel_code: "pickup", handover_code: "shop_pickup", status: "pending_confirmation",
  total_vnd: 46000, lines: [], customer_phone: "0907777777", delivery_address: null, customer_needed_at: null, customer_name: null, contact_note: null } };

function mo(gui: Ghi, ma?: string) {
  const b = clientBackend(undefined, gui);
  render(<ApiProvider fetch={b.fetch}><PhieuKhach ma={ma} nhan="4" initialMenu={menuMau} /></ApiProvider>);
  return b.goi;
}
const chuyen = () => [...push.mock.calls, ...replace.mock.calls].map((c) => String(c[0]));

async function datDonWeb() {
  fireEvent.click(screen.getByRole("radio", { name: "Đến lấy" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Số điện thoại" }), { target: { value: "0907777777" } });
  fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-12-18T08:15" } });
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  const nut = screen.getByRole("button", { name: "Đặt đơn" }) as HTMLButtonElement;
  await waitFor(() => expect(nut.disabled).toBe(false));
  fireEvent.click(nut);
}

describe("DKL-03 đặt đơn web xong chuyển sang /khach/don", () => {
  it("gửi ok ⇒ chuyển đúng một lần tới /khach/don?vua-dat=<sales_order_id>", async () => {
    const goi = mo(() => donXong);
    await datDonWeb();
    await waitFor(() => expect(chuyen()).toEqual(["/khach/don?vua-dat=88"]));
    expect(guiDi(goi)).toHaveLength(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(chuyen()).toHaveLength(1);
  });

  it("mất phản hồi ⇒ không chuyển, còn nút Gửi lại", async () => {
    mo(() => "mat-mang");
    await datDonWeb();
    expect(await screen.findByRole("button", { name: "Gửi lại" })).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));
    expect(chuyen()).toEqual([]);
  });

  it("bị từ chối ⇒ không chuyển", async () => {
    mo(() => ({ status: 409, body: { code: "order_intake_paused", message: "x" } }));
    await datDonWeb();
    expect(await screen.findByRole("alert")).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));
    expect(chuyen()).toEqual([]);
  });

  it("lượt gọi QR gửi ok ⇒ không chuyển trang", async () => {
    mo(() => ({ status: 201, body: { total_vnd: 71000, sales_order_id: 70 } }), "ma-4");
    fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
    const ngan = screen.queryByRole("dialog");
    if (ngan) fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
    const xem = screen.getByRole("button", { name: "Xem lại" }) as HTMLButtonElement;
    await waitFor(() => expect(xem.disabled).toBe(false));
    fireEvent.click(xem);
    fireEvent.click(screen.getByRole("button", { name: "Gửi bếp" }));
    await screen.findByText("Đã gửi lượt gọi · tổng 71.000đ");
    expect(chuyen()).toEqual([]);
  });
});
