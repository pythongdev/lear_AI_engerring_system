// DKL-04 — Claude viết TRƯỚC khi có code (L1). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Đầu trang *Đơn của bạn* + dòng phụ có chấm; nút *Đọc lại đơn* 44 px, aria-busy khi đang đọc; tự đọc lại mỗi 15 giây
// CHỈ khi còn đơn chưa xong (cả nhánh tài khoản lẫn nhánh đơn trên máy); chọn đơn đang theo dõi theo cách đọc 3 của
// work/backlog_done/backlog-don-khach-luot.md — dấu vua-dat thắng, rồi đơn chưa xong có id lớn nhất, rồi đơn mới nhất.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";
import { metadata } from "./don/page";

let thamSo = "";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = ""; window.localStorage.clear(); vi.useFakeTimers({ shouldAdvanceTime: true }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

type TraLoi = { status: number; body: unknown } | Promise<{ status: number; body: unknown }>;
const don = (id: number, status = "confirmed") => ({ sales_order_id: id, created_at: "2026-12-17T01:00:00Z", channel_code: "pickup", status, total_vnd: 41000,
  lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }], orders_ahead: null });
function mo(ui: ReactElement, reply: (path: string) => TraLoi) {
  const goi: string[] = [];
  render(<ApiProvider fetch={async (req) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    goi.push(path);
    const r = await reply(path);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{ui}</ApiProvider>);
  return goi;
}
const trang = (...ds: ReturnType<typeof don>[]) => ({ status: 200, body: { orders: ds, next_before_id: null } });
const docDon = (goi: string[]) => goi.filter((p) => p === "/customer-accounts/current/orders").length;
const dangTheoDoi = () => screen.getAllByRole("region").filter((n) => n.getAttribute("aria-current") === "true").map((n) => n.getAttribute("aria-label"));

describe("DKL-04 đầu trang và tự đọc lại", () => {
  it("tiêu đề Đơn của bạn, cả metadata", async () => {
    mo(<DonKhach />, () => trang(don(9)));
    expect(await screen.findByRole("heading", { level: 1, name: "Đơn của bạn" })).toBeTruthy();
    expect(metadata.title).toBe("Đơn của bạn");
  });

  it("còn đơn chưa xong: dòng phụ Tự cập nhật, đọc lại sau 15 giây", async () => {
    const goi = mo(<DonKhach />, () => trang(don(9, "confirmed")));
    await screen.findByRole("region", { name: "Đơn 9" });
    expect(await screen.findByText(/^Tự cập nhật · đọc lại sau \d+ giây$/)).toBeTruthy();
    expect(docDon(goi)).toBe(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(15_500); });
    await waitFor(() => expect(docDon(goi)).toBe(2));
  });

  it("chỉ còn đơn đã xong: không đọc lại theo nhịp, dòng phụ Cập nhật lúc HH:MM", async () => {
    const goi = mo(<DonKhach />, () => trang(don(9, "completed"), don(8, "rejected")));
    await screen.findByRole("region", { name: "Đơn 9" });
    expect(await screen.findByText(/^Cập nhật lúc \d{2}:\d{2}$/)).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(31_000); });
    expect(docDon(goi)).toBe(1);
  });

  it("đơn trên máy (401) còn đơn chưa xong cũng đọc lại sau 15 giây", async () => {
    window.localStorage.setItem("don-tren-may", JSON.stringify(["11111111-1111-4111-8111-111111111111"]));
    const goi = mo(<DonKhach />, (p) => p === "/online-orders/lookup" ? { status: 200, body: { orders: [don(7, "pending_confirmation")] } } : { status: 401, body: { code: "unauthenticated" } });
    await screen.findByRole("region", { name: "Đơn 7" });
    const tra = () => goi.filter((p) => p === "/online-orders/lookup").length;
    expect(tra()).toBe(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(15_500); });
    await waitFor(() => expect(tra()).toBe(2));
  });

  it("nút Đọc lại đơn: đọc lại một lần, tắt và aria-busy khi đang đọc", async () => {
    let xong!: (v: { status: number; body: unknown }) => void;
    let lan = 0;
    const goi = mo(<DonKhach />, () => (++lan === 1 ? trang(don(9, "completed")) : new Promise((r) => { xong = r; })));
    await screen.findByRole("region", { name: "Đơn 9" });
    const nut = screen.getByRole("button", { name: "Đọc lại đơn" }) as HTMLButtonElement;
    expect(nut.disabled).toBe(false);
    fireEvent.click(nut);
    await waitFor(() => expect(nut.disabled).toBe(true));
    expect(nut.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(nut);
    expect(docDon(goi)).toBe(2);
    await act(async () => xong(trang(don(9, "completed"))));
    await waitFor(() => expect(nut.disabled).toBe(false));
  });

  it("lỗi đọc: dòng phụ Chưa cập nhật được · lúc HH:MM, giữ bản cũ", async () => {
    let lan = 0;
    mo(<DonKhach />, () => (++lan === 1 ? trang(don(9, "completed")) : { status: 500, body: { code: "internal" } }));
    await screen.findByRole("region", { name: "Đơn 9" });
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại đơn" }));
    expect(await screen.findByText(/^Chưa cập nhật được · lúc \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.getByRole("region", { name: "Đơn 9" })).toBeTruthy();
  });
});

describe("DKL-04 chọn đơn đang theo dõi (cách đọc 3)", () => {
  it("đơn chưa xong có id lớn nhất", async () => {
    mo(<DonKhach />, () => trang(don(10, "completed"), don(9, "confirmed"), don(8, "pending_confirmation")));
    await screen.findByRole("region", { name: "Đơn 9" });
    expect(dangTheoDoi()).toEqual(["Đơn 9"]);
  });

  it("không còn đơn chưa xong: đơn mới nhất", async () => {
    mo(<DonKhach />, () => trang(don(10, "delivered"), don(9, "cancelled")));
    await screen.findByRole("region", { name: "Đơn 10" });
    expect(dangTheoDoi()).toEqual(["Đơn 10"]);
  });

  it("dấu vua-dat thắng", async () => {
    thamSo = "vua-dat=8";
    mo(<DonKhach />, () => trang(don(10, "completed"), don(9, "confirmed"), don(8, "pending_confirmation")));
    await screen.findByRole("region", { name: "Đơn 8" });
    expect(dangTheoDoi()).toEqual(["Đơn 8"]);
  });

  it("giữ thứ tự backend", async () => {
    mo(<DonKhach />, () => trang(don(11, "completed"), don(10, "completed"), don(9, "confirmed")));
    await screen.findByRole("region", { name: "Đơn 9" });
    // DKL-07: các đơn không theo dõi là dòng trong *Đơn trước*, giữ thứ tự backend.
    expect(screen.getAllByRole("button", { name: /^Xem đơn #/ }).map((n) => n.getAttribute("aria-label"))).toEqual(["Xem đơn #11", "Xem đơn #10"]);
  });
});
