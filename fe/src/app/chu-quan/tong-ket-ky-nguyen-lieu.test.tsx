// TQ-11: nguyên liệu đã nhập, đã dùng trong kỳ. Gợi ý mua và ô số ngày muốn đủ có test ở nguyen-lieu-ngay.test.tsx (TQ3-03).
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { TongKetKy } from "./_components/tong-ket-ky";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type Thu = TongKet["supply"][number];
type TraLoi = { status: number; body?: unknown } | "mat-phan-hoi";
type GoiDen = { method: string; path: string; body: unknown };

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/chu-quan/hom-nay",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

function thu(p: Partial<Thu> = {}): Thu {
  return {
    supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", purchased_in_period: "20", used_in_period: "12.5", balance: "7.5",
    check_reminder: false, usage_estimate: { status: "ready", usage_days: 7, used_in_window: "21", days_left: "2.5" },
    // estimated_cost_vnd cố ý khác lượng × đơn giá: FE phải bày nguyên số backend, không tự nhân.
    target_days: 3, target_days_is_default: true, suggested_quantity: "1.5", unit_price_vnd: 30000, estimated_cost_vnd: 45001, ...p,
  };
}

function tongKet(supply: Thu[], proposals: TongKet["proposals"] = []): TongKet {
  const so: TongKet["current"] = {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 1,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 , order_count: 0}, { group_code: "delivery", total_vnd: 0 , order_count: 0},
      { group_code: "pickup", total_vnd: 0 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
    ],
    sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    period: { code: "day", from: "2024-02-07", to: "2024-02-07", days: 1, previous_from: "2024-02-06", previous_to: "2024-02-06" },
    current: so, previous: so, unreconciled_dates: [], uncounted_dates: [], supply, proposals, purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [],
  };
}

function voiBackend(supply: Thu[], traLoiGhi: () => TraLoi = () => ({ status: 200, body: {} }), proposals: TongKet["proposals"] = []) {
  const goi: GoiDen[] = [];
  const fetch = async (req: Request) => {
    const url = new URL(req.url);
    const text = await req.text();
    const g = { method: req.method, path: url.pathname.replace(/^\/api/, ""), body: text ? JSON.parse(text) : undefined };
    goi.push(g);
    const r: TraLoi = g.path === "/owner-period-summary" ? { status: 200, body: tongKet(supply, proposals) }
      : g.method === "PUT" ? traLoiGhi() : { status: 500, body: { code: "internal_error" } };
    if (r === "mat-phan-hoi") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><TongKetKy /></ApiProvider>);
  return goi;
}
describe("nguyên liệu trong kỳ", () => {
  it("bày nguyên số backend đã nhập, đã dùng, số còn và ước tính", async () => {
    voiBackend([
      thu(),
      thu({ supply_item_id: 2, name: "Rau thơm", check_reminder: true, target_days: 5, target_days_is_default: false,
        usage_estimate: { status: "out_by_ledger", usage_days: 0, used_in_window: "0", days_left: null },
        suggested_quantity: "0.8", unit_price_vnd: null, estimated_cost_vnd: null }),
      thu({ supply_item_id: 3, name: "Trứng", purchase_unit: "quả",
        usage_estimate: { status: "no_usage", usage_days: 0, used_in_window: "0", days_left: null },
        suggested_quantity: null, unit_price_vnd: 3000, estimated_cost_vnd: null }),
    ]);
    fireEvent.click(await screen.findByRole("button", { name: "Mọi thứ đã nhập, đã dùng" }));
    const nguyenLieu = within(screen.getByRole("dialog", { name: "Đã nhập, đã dùng" }));
    const dong = within(nguyenLieu.getByRole("list", { name: "Nguyên liệu đã nhập và đã dùng" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(dong).toEqual([
      "Bột gạoSố còn 7,5 kg · còn ~2,5 ngàyNhập 20 kgDùng 12,5 kg",
      "Rau thơmSố còn 7,5 kg · hết theo sổ Nhắc POS kiểm traNhập 20 kgDùng 12,5 kg",
      "TrứngSố còn 7,5 quả · chưa ghi ngày dùngNhập 20 quảDùng 12,5 quả",
    ]);
  });

  it("HNG-09: phần của kỳ chỉ đếm thứ, không có tiền; bày tối đa tám thứ có nhập hay dùng", async () => {
    voiBackend([...Array.from({ length: 9 }, (_, i) => thu({ supply_item_id: i + 1, name: `Thứ ${i + 1}`, purchased_in_period: i === 0 ? "0" : "5" })),
      thu({ supply_item_id: 20, name: "Không động tới", purchased_in_period: "0", used_in_period: "0.000" })]);
    const phan = await screen.findByRole("region", { name: "Nguyên liệu nhập và dùng" });
    const ds = within(within(phan).getByRole("list", { name: "Nguyên liệu nhập và dùng trong kỳ" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(ds).toHaveLength(8);
    expect(ds[1]).toBe("Thứ 2Đã nhập 5 kg12,5 kgđã dùng");
    expect(phan.textContent).not.toMatch(/[0-9] đ(?!ã)|%|Không động tới/);
  });

  it("đóng ngăn thì focus về đúng nút đã mở; chưa có nguyên liệu thì có chữ", async () => {
    voiBackend([]);
    const nut = await screen.findByRole("button", { name: "Mọi thứ đã nhập, đã dùng" });
    nut.focus();
    fireEvent.click(nut);
    const ngan = screen.getByRole("dialog", { name: "Đã nhập, đã dùng" });
    expect(within(ngan).getByText("Chưa có nguyên liệu nào đang dùng.")).toBeTruthy();
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(nut);
  });
});
