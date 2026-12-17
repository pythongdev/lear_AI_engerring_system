// DKL-03 — Claude viết TRƯỚC khi có code (L1). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// /khach/don?vua-dat=<id>: hiện báo BaoDaGui (role="status") và đơn ấy có trên trang — cả khi có phiên lẫn khi 401
// (đơn trên máy). Không có dấu thì không có báo.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

let thamSo = "vua-dat=9";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = "vua-dat=9"; window.localStorage.clear(); });
afterEach(() => cleanup());

const don = (id: number) => ({ sales_order_id: id, created_at: "2026-12-17T01:00:00Z", channel_code: "pickup", status: "pending_confirmation", total_vnd: 41000,
  lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }], orders_ahead: null });
function mo(ui: ReactElement, reply: (path: string) => { status: number; body: unknown }) {
  render(<ApiProvider fetch={async (req) => {
    const r = reply(new URL(req.url).pathname.replace(/^\/api/, ""));
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{ui}</ApiProvider>);
}
const BAO = "Đã gửi đơn cho quán";
const PHU = "Giữ trang này để theo dõi. Trang tự cập nhật, bạn không cần tải lại.";

describe("DKL-03 /khach/don có dấu vừa đặt", () => {
  it("có phiên: hiện báo Đã gửi đơn cho quán (role=status) và đơn vừa đặt", async () => {
    mo(<DonKhach />, () => ({ status: 200, body: { orders: [don(9), don(8)], next_before_id: null } }));
    expect(await screen.findByRole("region", { name: "Đơn 9" })).toBeTruthy();
    const bao = screen.getByText(BAO).closest('[role="status"]');
    expect(bao).toBeTruthy();
    expect(bao!.textContent).toContain(PHU);
  });

  it("401 đơn trên máy: vẫn hiện báo và đơn vừa đặt", async () => {
    window.localStorage.setItem("don-tren-may", JSON.stringify(["11111111-1111-4111-8111-111111111111"]));
    mo(<DonKhach />, (p) => p === "/online-orders/lookup" ? { status: 200, body: { orders: [don(9)] } } : { status: 401, body: { code: "unauthenticated" } });
    expect(await screen.findByRole("region", { name: "Đơn 9" })).toBeTruthy();
    expect(screen.getByText(BAO).closest('[role="status"]')).toBeTruthy();
  });

  it("không có dấu: không hiện báo", async () => {
    thamSo = "";
    mo(<DonKhach />, () => ({ status: 200, body: { orders: [don(9)], next_before_id: null } }));
    await screen.findByRole("region", { name: "Đơn 9" });
    expect(screen.queryByText(BAO)).toBeNull();
  });
});
