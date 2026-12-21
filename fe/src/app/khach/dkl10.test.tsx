// DKL-10 — Claude viết TRƯỚC khi sửa code (L1), từ nghiệm thu DKL-09: trang không bọc cả trang trong một thẻ viền; *Món bạn
// đã đặt* là thẻ riêng, ô *Số lượng* có viền; mỗi mục của DonKhac là một thẻ chia vạch, tiêu đề chữ hoa nhỏ; dòng phụ
// *kênh · ngày giờ*; nhãn *Hoàn tất* nền nhạt.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams() }));
beforeEach(() => { window.localStorage.clear(); window.scrollTo = vi.fn(); });
afterEach(() => cleanup());

const don = (id: number, status: string, created_at: string) => ({ sales_order_id: id, created_at, channel_code: "pickup", status, total_vnd: 25000,
  lines: [{ item_name: "Suất giò", quantity: 2, unit_price_vnd: 0, line_total_vnd: 25000, options: [], components: [] }], orders_ahead: null });
function mo() {
  render(<ApiProvider fetch={async () => new Response(JSON.stringify({ orders: [don(53, "confirmed", "2026-12-21T04:55:00Z"), don(52, "pending_confirmation", "2026-12-21T04:42:00Z"),
    don(37, "completed", "2026-12-07T11:05:00Z")], next_before_id: null }), { status: 200, headers: { "content-type": "application/json" } })}><DonKhach /></ApiProvider>);
}

describe("DKL-10 khung và danh sách theo bản thiết kế", () => {
  it("không thẻ viền bao cả trang; Món bạn đã đặt là thẻ riêng, Số lượng là ô viền", async () => {
    mo();
    const mon = await screen.findByRole("region", { name: "Món bạn đã đặt" });
    expect(document.querySelector('[data-slot="card"]')).toBeNull();
    expect(mon.className).toMatch(/rounded-2xl/);
    expect(mon.className).toMatch(/border/);
    const so = within(mon).getByText("Số lượng").parentElement!;
    expect(so.className).toMatch(/border/);
  });
  it("mỗi mục DonKhac là một danh sách chia vạch; tiêu đề chữ hoa nhỏ; dòng phụ kênh · ngày giờ; nhãn xong nền nhạt", async () => {
    mo();
    for (const ten of ["Đơn đang chờ", "Đơn trước"]) {
      const muc = await screen.findByRole("region", { name: ten });
      expect(within(muc).getByRole("list").className).toMatch(/divide-y/);
      expect(within(muc).getByRole("heading").className).toMatch(/uppercase/);
    }
    const truoc = screen.getByRole("region", { name: "Đơn trước" });
    expect(within(truoc).getByText("Đến lấy · 07/12/2026 18:05")).toBeTruthy();
    expect(within(truoc).getByText("Hoàn tất").className).not.toMatch(/bg-success(\s|$)/);
  });
});
