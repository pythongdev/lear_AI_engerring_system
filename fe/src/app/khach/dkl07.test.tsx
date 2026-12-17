// DKL-07 — Claude viết TRƯỚC khi có code (L1). Thông tin đơn (ThongTinDon), các đơn khác (DonKhac: *Đơn đang chờ · N* khi có
// ≥ 2 đơn chưa xong, *Đơn trước* là phần còn lại), *Xem tất cả đơn đã đặt* tải trang sau tại chỗ bằng next_before_id
// (cách đọc 4), chân *Đặt thêm món* · *Đơn đã đặt* khi đơn đang theo dõi đã xong hoặc bị từ chối.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams() }));
beforeEach(() => { window.localStorage.clear(); window.scrollTo = vi.fn(); });
afterEach(() => cleanup());

const don = (id: number, status: string, channel_code = "pickup", created_at = "2026-12-17T01:05:00Z") => ({ sales_order_id: id, created_at, channel_code, status, total_vnd: id * 1000,
  lines: [{ item_name: "Suất giò", quantity: 2, unit_price_vnd: 0, line_total_vnd: id * 1000, options: [], components: [] }, { item_name: "Canh bánh cuốn", quantity: 1, unit_price_vnd: 0, line_total_vnd: 0, options: [], components: [] }],
  orders_ahead: status === "confirmed" ? 2 : null });
type Q = { path: string; query: URLSearchParams };
function mo(reply: (q: Q) => unknown) {
  const goi: Q[] = [];
  render(<ApiProvider fetch={async (req) => {
    const u = new URL(req.url); const q = { path: u.pathname.replace(/^\/api/, ""), query: u.searchParams }; goi.push(q);
    return new Response(JSON.stringify(reply(q)), { status: 200, headers: { "content-type": "application/json" } });
  }}><DonKhach /></ApiProvider>);
  return goi;
}
const dangTheoDoi = () => screen.getAllByRole("region").find((n) => n.getAttribute("aria-current") === "true")!;

describe("DKL-07 thông tin đơn", () => {
  it("ba hàng Mã đơn · Cách nhận · Đặt lúc (giờ Việt Nam)", async () => {
    mo(() => ({ orders: [don(52, "confirmed", "delivery")], next_before_id: null }));
    const tt = await screen.findByRole("region", { name: "Thông tin đơn" });
    expect(within(tt).getByText("Mã đơn").parentElement!.textContent).toContain("#52");
    expect(within(tt).getByText("Cách nhận").parentElement!.textContent).toContain("Giao tận nơi");
    expect(within(tt).getByText("Đặt lúc").parentElement!.textContent).toMatch(/08:05/);
  });
});

describe("DKL-07 đơn đang chờ và đơn trước", () => {
  it("hai đơn chưa xong: mục Đơn đang chờ · 2; chọn đơn thứ hai thì thẻ lượt đổi, báo đang theo dõi", async () => {
    mo(() => ({ orders: [don(53, "pending_confirmation"), don(52, "confirmed"), don(40, "completed")], next_before_id: null }));
    await screen.findByRole("region", { name: "Đơn 53" });
    const cho = screen.getByRole("region", { name: "Đơn đang chờ" });
    expect(within(cho).getByRole("heading", { name: "Đơn đang chờ · 2" })).toBeTruthy();
    const n53 = within(cho).getByRole("button", { name: "Theo dõi đơn #53" });
    const n52 = within(cho).getByRole("button", { name: "Theo dõi đơn #52" });
    expect(n53.getAttribute("aria-pressed")).toBe("true");
    expect(n52.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(n52);
    await waitFor(() => expect(dangTheoDoi().getAttribute("aria-label")).toBe("Đơn 52"));
    expect(within(screen.getByRole("region", { name: "Lượt của bạn" })).getByRole("heading", { name: "Còn 2 lượt trước bạn" })).toBeTruthy();
    expect(within(cho).getByRole("button", { name: "Theo dõi đơn #52" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Đang theo dõi đơn #52.").getAttribute("role")).toBe("status");
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("một đơn chưa xong: không có mục Đơn đang chờ; Đơn trước là các đơn còn lại, dòng có kênh, tóm tắt món, tiền, nhãn", async () => {
    mo(() => ({ orders: [don(53, "confirmed"), don(40, "completed", "delivery")], next_before_id: null }));
    await screen.findByRole("region", { name: "Đơn 53" });
    expect(screen.queryByRole("region", { name: "Đơn đang chờ" })).toBeNull();
    const truoc = screen.getByRole("region", { name: "Đơn trước" });
    const dong = within(truoc).getByRole("button", { name: "Xem đơn #40" });
    expect(dong.textContent).toContain("Đơn #40");
    expect(dong.textContent).toContain("Giao tận nơi");
    expect(dong.textContent).toContain("2 × Suất giò, 1 × Canh bánh cuốn");
    expect(dong.textContent).toContain("40.000đ");
    expect(dong.textContent).toContain("Hoàn tất");
  });

  it("Xem tất cả đơn đã đặt gửi before_id = next_before_id, tải tại chỗ, null thì ẩn", async () => {
    const goi = mo((q) => q.query.has("before_id")
      ? { orders: [don(30, "completed")], next_before_id: null }
      : { orders: [don(53, "confirmed"), don(40, "completed")], next_before_id: 40 });
    await screen.findByRole("region", { name: "Đơn 53" });
    fireEvent.click(screen.getByRole("button", { name: "Xem tất cả đơn đã đặt" }));
    const truoc = screen.getByRole("region", { name: "Đơn trước" });
    await within(truoc).findByRole("button", { name: "Xem đơn #30" });
    expect(goi.find((q) => q.query.has("before_id"))!.query.get("before_id")).toBe("40");
    expect(within(truoc).getAllByRole("button", { name: /^Xem đơn #/ }).map((b) => b.getAttribute("aria-label"))).toEqual(["Xem đơn #40", "Xem đơn #30"]);
    expect(screen.queryByRole("button", { name: "Xem tất cả đơn đã đặt" })).toBeNull();
  });
});

describe("DKL-07 chân trang", () => {
  it("đơn đang theo dõi đã xong: Đặt thêm món → /dat-mon và Đơn đã đặt", async () => {
    mo(() => ({ orders: [don(53, "completed"), don(40, "completed")], next_before_id: null }));
    await screen.findByRole("region", { name: "Đơn 53" });
    expect(screen.getByRole("link", { name: "Đặt thêm món" }).getAttribute("href")).toBe("/dat-mon");
    expect(screen.getByRole("button", { name: "Đơn đã đặt" })).toBeTruthy();
  });

  it("đơn bị từ chối cũng có chân", async () => {
    mo(() => ({ orders: [don(53, "rejected")], next_before_id: null }));
    await screen.findByRole("region", { name: "Đơn 53" });
    expect(screen.getByRole("link", { name: "Đặt thêm món" })).toBeTruthy();
  });

  it("đơn còn đang chờ: không có chân", async () => {
    mo(() => ({ orders: [don(53, "confirmed")], next_before_id: null }));
    await screen.findByRole("region", { name: "Đơn 53" });
    expect(screen.queryByRole("link", { name: "Đặt thêm món" })).toBeNull();
  });
});
