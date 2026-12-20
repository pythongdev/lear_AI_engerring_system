// DKL-08 — Claude viết TRƯỚC khi có code (L1). Không sửa điều kiện kiểm để cho xanh.
// Trạng thái của /khach/don theo bản thiết kế don-khach-luot-ui-ux-pro-max.html: báo DonTrenMay (không mục Đơn trước),
// LoiDocKhach giữ bản cũ (phần thân mờ, *Đọc lại ngay*), rỗng (*Bạn chưa có đơn nào* + *Xem menu*), khung xương lúc tải
// lần đầu; màu qua token, điều khiển ≥ 44 px, chuyển động tắt khi prefers-reduced-motion.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

let thamSo = "";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = ""; window.localStorage.clear(); });
afterEach(() => cleanup());

type TraLoi = { status: number; body: unknown } | "mat-mang" | Promise<{ status: number; body: unknown }>;
const don = (id: number, status = "confirmed") => ({ sales_order_id: id, created_at: "2026-12-17T01:00:00Z", channel_code: "pickup", status, total_vnd: 41000,
  lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }], orders_ahead: null });
function mo(ui: ReactElement, reply: (path: string) => TraLoi) {
  const goi: string[] = [];
  render(<ApiProvider fetch={async (req) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    goi.push(path);
    const r = await reply(path);
    if (r === "mat-mang") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{ui}</ApiProvider>);
  return goi;
}
const trang = (...ds: ReturnType<typeof don>[]) => ({ status: 200, body: { orders: ds, next_before_id: null } });
const het = { status: 401, body: { code: "unauthenticated" } };
const MA = "11111111-1111-4111-8111-111111111111";

describe("DKL-08 đơn trên máy", () => {
  it("báo Đơn đặt trên máy này + nút Đăng nhập 44 px, không mục Đơn trước", async () => {
    window.localStorage.setItem("don-tren-may", JSON.stringify([MA]));
    mo(<DonKhach />, (p) => p === "/online-orders/lookup" ? { status: 200, body: { orders: [don(9, "completed"), don(8, "completed")] } } : het);
    await screen.findByRole("region", { name: "Đơn 9" });
    const bao = document.querySelector('[data-component="DonTrenMay"]') as HTMLElement;
    expect(within(bao).getByText("Đơn đặt trên máy này")).toBeTruthy();
    expect(within(bao).getByText("Đăng nhập để theo dõi đơn ở mọi máy và xem lại các đơn trước.")).toBeTruthy();
    const nut = within(bao).getByRole("link", { name: "Đăng nhập" });
    expect(nut.getAttribute("href")).toBe("/khach/dang-nhap");
    expect(nut.className).toContain("min-h-11");
    expect(screen.queryByRole("heading", { name: "Đơn trước" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Xem đơn #8" })).toBeNull();
  });
  it("máy chưa có mã: báo đơn trên máy và trạng thái rỗng", async () => {
    mo(<DonKhach />, () => het);
    expect(await screen.findByRole("heading", { name: "Bạn chưa có đơn nào" })).toBeTruthy();
    expect(document.querySelector('[data-component="DonTrenMay"]')).toBeTruthy();
  });
});

describe("DKL-08 lỗi đọc", () => {
  it("mất mạng sau khi đã có bản: báo role=alert, mốc đọc, thân mờ, Đọc lại ngay đọc lại", async () => {
    let lan = 0;
    const goi = mo(<DonKhach />, () => (++lan === 2 ? "mat-mang" : trang(don(9, "completed"))));
    await screen.findByRole("region", { name: "Đơn 9" });
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại đơn" }));
    const bao = await screen.findByRole("alert");
    expect(within(bao).getByText("Mất kết nối — số dưới đây có thể đã cũ")).toBeTruthy();
    expect(bao.textContent).toMatch(/Đang hiện bản đọc lúc \d{2}:\d{2}\. Trang sẽ tự đọc lại khi có mạng\./);
    expect(bao.className).toContain("destructive");
    const than = screen.getByRole("region", { name: "Đơn 9" }).closest('[data-cu="true"]') as HTMLElement;
    expect(than.className).toContain("opacity-60");
    const lai = within(bao).getByRole("button", { name: "Đọc lại ngay" });
    expect(lai.className).toContain("min-h-11");
    fireEvent.click(lai);
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(goi.filter((p) => p === "/customer-accounts/current/orders")).toHaveLength(3);
    expect(screen.getByRole("region", { name: "Đơn 9" }).closest('[data-cu="true"]')).toBeNull();
  });
  it("backend lỗi (không phải mất mạng): đầu báo nói chưa đọc lại được, không nói mất kết nối", async () => {
    let lan = 0;
    mo(<DonKhach />, () => (++lan === 2 ? { status: 500, body: { code: "internal" } } : trang(don(9, "completed"))));
    await screen.findByRole("region", { name: "Đơn 9" });
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại đơn" }));
    const bao = await screen.findByRole("alert");
    expect(within(bao).getByText("Chưa đọc lại được — số dưới đây có thể đã cũ")).toBeTruthy();
    expect(within(bao).queryByText(/Mất kết nối/)).toBeNull();
  });
  it("lỗi ngay lần đầu, chưa có bản: báo Chưa đọc được đơn kèm Đọc lại ngay, không khung xương, không rỗng", async () => {
    mo(<DonKhach />, () => "mat-mang");
    const bao = await screen.findByRole("alert");
    expect(within(bao).getByText("Chưa đọc được đơn")).toBeTruthy();
    expect(within(bao).getByRole("button", { name: "Đọc lại ngay" })).toBeTruthy();
    expect(document.querySelector('[data-component="KhungXuong"]')).toBeNull();
    expect(screen.queryByRole("heading", { name: "Bạn chưa có đơn nào" })).toBeNull();
  });
});

describe("DKL-08 rỗng và tải lần đầu", () => {
  it("tài khoản chưa có đơn: biểu tượng, Bạn chưa có đơn nào, Xem menu tới /dat-mon cao ≥ 44 px", async () => {
    mo(<DonKhach />, () => trang());
    const h = await screen.findByRole("heading", { name: "Bạn chưa có đơn nào" });
    const khoi = h.closest('[data-component="DonRong"]') as HTMLElement;
    expect(within(khoi).getByText("Đặt món giao tận nơi hoặc đến lấy, đơn sẽ hiện ở đây để bạn theo dõi.")).toBeTruthy();
    const xem = within(khoi).getByRole("link", { name: "Xem menu" });
    expect(xem.getAttribute("href")).toBe("/dat-mon");
    expect(xem.className).toMatch(/min-h-1[12]/);
  });
  it("tải lần đầu: khung xương aria-hidden, chuyển động tắt khi giảm chuyển động, báo đọc cho trình đọc màn hình", async () => {
    mo(<DonKhach />, () => new Promise(() => {}));
    const xuong = await waitFor(() => { const n = document.querySelector('[data-component="KhungXuong"]'); expect(n).toBeTruthy(); return n as HTMLElement; });
    expect(xuong.getAttribute("aria-hidden")).toBe("true");
    expect(xuong.innerHTML).toContain("motion-reduce:animate-none");
    expect(screen.getByText("Đang tải đơn…").getAttribute("role")).toBe("status");
    expect(screen.queryByRole("heading", { name: "Bạn chưa có đơn nào" })).toBeNull();
  });
  it("báo Đã gửi đơn dùng token success, không nền cam", async () => {
    thamSo = "vua-dat=9";
    mo(<DonKhach />, () => trang(don(9)));
    await screen.findByRole("region", { name: "Đơn 9" });
    const bao = document.querySelector('[data-component="BaoDaGui"]') as HTMLElement;
    expect(bao.className).toContain("success");
    expect(bao.className).not.toContain("brand-soft");
  });
});
