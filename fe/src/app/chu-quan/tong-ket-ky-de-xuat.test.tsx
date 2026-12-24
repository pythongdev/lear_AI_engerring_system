// TQ-12: tóm tắt kỳ chỉ ghép số backend đã trả; đề xuất R1–R6 ghép câu từ rule_code + params, không mang người, mỗi câu
// bấm được tới khối chứa con số căn cứ (ADR-149 điểm 9 và Sửa đổi 2026-12-03).
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { KhoiDeXuatKy, TomTatKy } from "./_components/khoi-de-xuat-ky";
import { KhoiDoanhThuKy } from "./_components/khoi-doanh-thu-ky";
import { KhoiNguoiLamKy } from "./_components/khoi-nguoi-lam-ky";
import { NguyenLieuNgay } from "./_components/nguyen-lieu-ngay";
import { ApiProvider } from "@/lib/api/provider";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type So = TongKet["current"];
type DeXuat = TongKet["proposals"][number];

afterEach(cleanup);

function so(p: Partial<So> = {}): So {
  return {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 , order_count: 0}, { group_code: "delivery", total_vnd: 0 , order_count: 0},
      { group_code: "pickup", total_vnd: 0 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
    ],
    sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null, ...p,
  };
}
const rong = { group_codes: [], supply_item_ids: [], dates: [] };
const dx = (rule_code: DeXuat["rule_code"], p: Partial<DeXuat["params"]> = {}): DeXuat => ({ rule_code, params: { ...rong, ...p } });

function tongKet(p: Partial<TongKet> = {}): TongKet {
  return {
    period: { code: "week", from: "2024-02-05", to: "2024-02-07", days: 3, previous_from: "2024-01-29", previous_to: "2024-01-31" },
    current: so({
      revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 900000 }, order_count: 30, people: 3, work_days: 8,
      staff: [{ person_id: 4, display_name: "Chị Hoa", worked: true, work_days: 3, counter_orders: 9, deliveries: 1, cancellations: 0, refunds: 0 }],
    }),
    previous: so({ revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 1000000 } }),
    unreconciled_dates: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [],
    supply: [{
      supply_item_id: 7, name: "Thịt heo", purchase_unit: "kg", purchased_in_period: "0", used_in_period: "0", balance: "1",
      check_reminder: false, usage_estimate: { status: "ready", usage_days: 7, used_in_window: "7", days_left: "1.0" },
      target_days: 3, target_days_is_default: true, suggested_quantity: "2", unit_price_vnd: 100000, estimated_cost_vnd: 200000,
    }],
    ...p,
  };
}

function bayCaTrang(data: TongKet) {
  render(<ApiProvider fetch={async () => new Response(JSON.stringify(data), { status: 200, headers: { "content-type": "application/json" } })}>
    <TomTatKy data={data} /><KhoiDoanhThuKy data={data} /><NguyenLieuNgay />
    <KhoiNguoiLamKy data={data} /><KhoiDeXuatKy data={data} />
  </ApiProvider>);
}

describe("tóm tắt kỳ", () => {
  // TQG-06 (lời chủ repo 2026-12-15 số 3): ba ô số thay bốn câu của TQ-12; tiền đủ đồng, % đổi dùng phan-tram-doi.ts.
  const o = (ten: string) => screen.getByText(ten, { selector: "span" }).parentElement as HTMLElement;
  it("ba ô số chỉ bày số backend trả: tiền + % đổi, người làm + ngày công, số ngày chưa đối soát", () => {
    render(<TomTatKy data={tongKet()} />);
    const tomTat = screen.getByRole("region", { name: "Tóm tắt kỳ" });
    expect(tomTat.className).toContain("grid-cols-3");
    expect(within(o("Tiền bán")).getByText("900.000 đ")).toBeTruthy();
    expect(within(o("Tiền bán")).getByLabelText("Giảm 10% so với kỳ trước")).toBeTruthy();
    expect(within(o("Người làm")).getByText("3")).toBeTruthy();
    expect(within(o("Người làm")).getByText("8 ngày công")).toBeTruthy();
    expect(within(o("Chưa đối soát")).getByText("0")).toBeTruthy();
    cleanup();
    render(<TomTatKy data={tongKet({ unreconciled_dates: ["2024-02-07"] })} />);
    expect(within(o("Chưa đối soát")).getByText("1")).toBeTruthy();
    expect(within(o("Chưa đối soát")).getByText("ngày")).toBeTruthy();
  });

  it("% đổi đúng dấu; kỳ trước không doanh thu thì không có %", () => {
    render(<TomTatKy data={tongKet({ previous: so() })} />);
    expect(within(o("Tiền bán")).getByText("Kỳ trước không có doanh thu để so")).toBeTruthy();
    expect(within(o("Tiền bán")).queryByText(/%/)).toBeNull();
    cleanup();
    const goc = tongKet();
    render(<TomTatKy data={tongKet({ previous: { ...goc.previous, revenue: { ...goc.previous.revenue, total_vnd: 600000 } } })} />);
    expect(within(o("Tiền bán")).getByLabelText("Tăng 50% so với kỳ trước")).toBeTruthy();
    cleanup();
    render(<TomTatKy data={tongKet({ previous: { ...goc.previous, revenue: { ...goc.previous.revenue, total_vnd: 900000 } } })} />);
    expect(within(o("Tiền bán")).getByLabelText("Không đổi so với kỳ trước")).toBeTruthy();
  });
});

describe("đề xuất cải thiện", () => {
  it("không luật nào bật ⇒ có chữ, vẫn có nhãn gợi ý", () => {
    render(<KhoiDeXuatKy data={tongKet()} />);
    const khoi = within(screen.getByRole("region", { name: "Đề xuất cải thiện" }));
    expect(khoi.getByText("Không có đề xuất nào trong kỳ này.")).toBeTruthy();
    expect(khoi.getByText("Gợi ý, chủ quán quyết.")).toBeTruthy();
  });

  it("sáu luật: câu ghép từ params theo thứ tự backend, mỗi câu trỏ tới khối căn cứ có thật, không nhắc người", () => {
    bayCaTrang(tongKet({ proposals: [
      dx("R1"),
      dx("R2", { group_codes: ["table_session", "pickup"] }),
      dx("R3", { supply_item_ids: [7, 99] }),
      dx("R4", { dates: ["2024-02-05"] }),
      dx("R5", { dates: ["2024-02-06", "2024-02-07"] }),
      dx("R6", { dates: ["2024-02-05", "2024-02-06"] }),
    ] }));
    const khoi = screen.getByRole("region", { name: "Đề xuất cải thiện" });
    const muc = within(khoi).getAllByRole("listitem");
    expect(muc.map((li) => li.textContent)).toEqual([
      "R1 Doanh thu kỳ này giảm 10% so với kỳ trước. Xem doanh thu",
      "R2 Doanh thu giảm từ 20% trở lên ở: Tại bàn (quét QR và nhân viên đặt hộ), Web đến lấy. Xem theo kênh",
      "R3 Còn dùng ít hơn số ngày muốn đủ: Thịt heo, nguyên liệu số 99. Xem nguyên liệu",
      "R4 1 ngày số người POS khai ít hơn số tối thiểu: 05/02/2024. Xem người làm",
      "R5 2 ngày chưa nhập số tối thiểu: 06/02/2024, 07/02/2024. Xem người làm",
      "R6 2 ngày trước hôm nay chưa đối soát: 05/02/2024, 06/02/2024. Xem đối soát",
    ]);
    for (const li of muc) {
      const href = within(li).getByRole("link").getAttribute("href") ?? "";
      expect(href.startsWith("#")).toBe(true);
      expect(document.getElementById(href.slice(1))).not.toBeNull();
    }
    expect(khoi.textContent).not.toContain("Chị Hoa");
  });

  it("khối đích của liên kết chứa con số căn cứ (R1, R2, R3, R6); cả trang không nói đã đối soát khi còn ngày", async () => {
    bayCaTrang(tongKet({
      unreconciled_dates: ["2024-02-05", "2024-02-06"],
      current: so({ revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 900000 },
        by_channel: [
          { group_code: "table_session", total_vnd: 100 , order_count: 0}, { group_code: "delivery", total_vnd: 0 , order_count: 0},
          { group_code: "pickup", total_vnd: 0 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
        ] }),
      proposals: [dx("R1"), dx("R2", { group_codes: ["table_session"] }), dx("R3", { supply_item_ids: [7] }),
        dx("R6", { dates: ["2024-02-05", "2024-02-06"] })],
    }));
    const dich = (rule: string) => {
      const li = within(screen.getByRole("region", { name: "Đề xuất cải thiện" })).getAllByRole("listitem")
        .find((x) => x.textContent?.startsWith(rule));
      const href = within(li as HTMLElement).getByRole("link").getAttribute("href") ?? "";
      return document.getElementById(href.slice(1))?.textContent ?? "";
    };
    expect(dich("R1")).toContain("900.000 đ");
    expect(dich("R1")).toContain("Kỳ trước: 1.000.000 đ");
    expect(dich("R2")).toContain("Tại bàn (quét QR và nhân viên đặt hộ)");
    await waitFor(() => expect(dich("R3")).toContain("Mua thêm1 thứ"));
    expect(dich("R6")).toContain("05/02/2024");
    expect(dich("R6")).toContain("06/02/2024");
    expect(document.body.textContent?.toLowerCase()).not.toContain("đã đối soát");
  });
});
