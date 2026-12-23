// TQ-11: nguyên liệu đã nhập, đã dùng trong kỳ. Gợi ý mua và ô số ngày muốn đủ có test ở nguyen-lieu-ngay.test.tsx (TQ3-03).
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type Thu = TongKet["supply"][number];
type TraLoi = { status: number; body?: unknown } | "mat-phan-hoi";
type GoiDen = { method: string; path: string; body: unknown };

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/chu-quan",
  useSearchParams: () => new URLSearchParams(),
}));
// Ca ở đây chỉ kiểm phần tổng kết kỳ; phần Lúc này có test riêng ở tong-quan.test.tsx.
vi.mock("./_components/tong-quan", async () => {
  const { TongKetKy } = await import("./_components/tong-ket-ky");
  return { TrangTongQuan: () => <TongKetKy /> };
});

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
      { group_code: "table_session", total_vnd: 0 }, { group_code: "delivery", total_vnd: 0 },
      { group_code: "pickup", total_vnd: 0 }, { group_code: "phone_preorder", total_vnd: 0 },
    ],
    best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    period: { code: "day", from: "2024-02-07", to: "2024-02-07", days: 1, previous_from: "2024-02-06", previous_to: "2024-02-06" },
    current: so, previous: so, unreconciled_dates: [], supply, proposals, staffing_days: [],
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
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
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
    const nguyenLieu = within(await screen.findByRole("region", { name: "Nguyên liệu trong kỳ" }));
    // TQG-08: bảng sáu cột thành danh sách — dòng: tên · nhập / dùng; chữ phụ: số còn · ước tính; nhãn nhắc kiểm tra.
    const dong = within(nguyenLieu.getByRole("list", { name: "Nguyên liệu đã nhập và đã dùng" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(dong).toEqual([
      "Bột gạo20 kg / 12,5 kgSố còn 7,5 kg · còn ~2,5 ngày",
      "Rau thơm20 kg / 12,5 kgSố còn 7,5 kg · hết theo sổNhắc POS kiểm tra",
      "Trứng20 quả / 12,5 quảSố còn 7,5 quả · chưa ghi ngày dùng",
    ]);
    expect(nguyenLieu.queryByRole("table")).toBeNull();
  });

  it("TQG-08: Nguyên liệu trong kỳ gập đóng sẵn, có id cố định", async () => {
    voiBackend([thu()]);
    const nguyenLieu = await screen.findByRole("region", { name: "Nguyên liệu trong kỳ" });
    expect(nguyenLieu.id).toBe("ky-nguyen-lieu");
    expect((nguyenLieu.querySelector("details") as HTMLDetailsElement).open).toBe(false);
    fireEvent.click(nguyenLieu.querySelector("summary") as HTMLElement);
    expect((nguyenLieu.querySelector("details") as HTMLDetailsElement).open).toBe(true);
  });
});
