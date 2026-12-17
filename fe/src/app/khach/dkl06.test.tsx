// DKL-06 — Claude viết TRƯỚC khi có code (L1). Khối *Món bạn đã đặt* (MonDaDat) của đơn đang theo dõi, cùng khuôn *Xem lại*
// của trang QR: mục gập đếm bánh · trứng · giò từ components (demGio, cách đọc 5), dòng món chỉ xem, canh gộp một dòng,
// *Tổng* là total_vnd nguyên (không cộng ở FE — 01-khung-fe.md §6 *Số tiền*).
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams() }));
beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

const opt = (option_name: string, i = 0) => ({ menu_option_id: i, option_group_name: "Nhóm", option_name, surcharge_vnd: 0 });
const comp = (component_name: string, quantity: number) => ({ component_name, quantity });
const line = (item_name: string, quantity: number, line_total_vnd: number, extra: Record<string, unknown> = {}) =>
  ({ item_name, quantity, unit_price_vnd: 0, line_total_vnd, options: [], components: [], ...extra });
const donMau = {
  sales_order_id: 52, created_at: "2026-12-17T01:00:00Z", channel_code: "delivery", status: "confirmed", orders_ahead: 3,
  // total_vnd cố ý khác tổng các dòng: màn phải hiện số backend, không tự cộng.
  total_vnd: 81000,
  lines: [
    line("Suất trứng tái", 2, 50000, { options: [opt("Thịt + mộc nhĩ", 1), opt("Nhân thường", 2)], components: [comp("Bánh cuốn", 4), comp("Trứng tái", 1)] }),
    line("Combo Đầy đủ chín", 1, 30000, { portions: [
      line("Bánh cuốn", 3, 0, { options: [opt("Thịt"), opt("Nhân thường")], components: [comp("Bánh cuốn", 1)] }),
      line("Bánh trứng chín", 1, 0, { components: [comp("Bánh cuốn", 1), comp("Trứng chín", 1)] }),
      line("Giò", 1, 0, { components: [comp("Giò", 1)] }),
    ] }),
    line("Canh bánh cuốn", 1, 0, { options: [opt("Ít rau")], components: [comp("Canh bánh cuốn", 1)] }),
    line("Canh bánh cuốn", 1, 0, { options: [opt("Nhiều rau")], components: [comp("Canh bánh cuốn", 1)] }),
  ],
};
async function mo() {
  render(<ApiProvider fetch={async () => new Response(JSON.stringify({ orders: [donMau], next_before_id: null }), { status: 200, headers: { "content-type": "application/json" } })}><DonKhach /></ApiProvider>);
  return screen.findByRole("region", { name: "Món bạn đã đặt" });
}

describe("DKL-06 Món bạn đã đặt", () => {
  it("mục gập đóng sẵn, dòng phụ đếm từ components; bấm thì mở ba ô số, trứng theo loại, canh", async () => {
    const khoi = await mo();
    const gap = khoi.querySelector("details")!;
    expect(gap.open).toBe(false);
    const tom = within(khoi).getByText("Xem tổng số bánh, giò, trứng").closest("summary")!;
    expect(tom.textContent).toContain("12 bánh cuốn · 3 trứng · 1 giò");
    fireEvent.click(tom);
    expect(gap.open).toBe(true);
    expect(within(gap).getByLabelText("Bánh cuốn: 12")).toBeTruthy();
    expect(within(gap).getByLabelText("Trứng: 3")).toBeTruthy();
    expect(within(gap).getByLabelText("Giò: 1")).toBeTruthy();
    expect(within(gap).getByText(/^Trứng: (2 tái · 1 chín|1 chín · 2 tái)$/)).toBeTruthy();
    expect(within(gap).getByText("Canh: 2 bát")).toBeTruthy();
    expect(within(gap).getByLabelText("Quy đổi dòng 1").textContent).toContain("8 bánh cuốn · 2 trứng");
  });

  it("dòng món: tên, lựa chọn nối ' · ', tiền dòng, Số lượng chỉ xem (không nút); combo có phần ↳", async () => {
    const khoi = await mo();
    const dong = within(khoi).getByRole("heading", { name: "Suất trứng tái" }).closest('[data-component="DongMonDaDat"]') as HTMLElement;
    expect(within(dong).getByText("Thịt + mộc nhĩ · Nhân thường")).toBeTruthy();
    expect(within(dong).getByText("50.000đ")).toBeTruthy();
    expect(within(dong).getByText("Số lượng").parentElement!.textContent).toContain("2");
    expect(within(khoi).queryAllByRole("button")).toHaveLength(0);
    const phan = within(khoi).getByRole("list", { name: "Phần trong Combo Đầy đủ chín" });
    expect(within(phan).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["3 Bánh cuốn · Thịt, Nhân thường", "1 Bánh trứng chín", "1 Giò"]);
  });

  it("canh gộp một dòng theo mức rau, tiền 0đ của backend", async () => {
    const khoi = await mo();
    const canh = within(khoi).getAllByRole("heading", { name: "Canh bánh cuốn" });
    expect(canh).toHaveLength(1);
    const dong = canh[0].closest('[data-component="DongMonDaDat"]') as HTMLElement;
    expect(within(dong).getByText("1 ít rau · 1 nhiều rau")).toBeTruthy();
    expect(within(dong).getByText("0đ")).toBeTruthy();
  });

  it("Tổng là total_vnd nguyên, kèm câu Tổng do quán tính khi nhận đơn.", async () => {
    const khoi = await mo();
    const tong = within(khoi).getByText("Tổng").parentElement!;
    expect(tong.textContent).toContain("81.000đ");
    expect(within(khoi).getByText("Tổng do quán tính khi nhận đơn.")).toBeTruthy();
  });
});
