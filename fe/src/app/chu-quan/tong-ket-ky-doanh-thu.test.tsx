// TQ-10: khối doanh thu, kênh, đối soát, món bán chạy, người làm, hiệu quả chỉ bày số backend trả. Phép duy nhất trên tiền
// là phanTramDoi (ADR-149 điểm 3); chữ *đã đối soát* chỉ khi unreconciled_dates rỗng (ADR-149 điểm 4).
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { KhoiDoanhThuKy } from "./_components/khoi-doanh-thu-ky";
import { KhoiNguoiLamKy } from "./_components/khoi-nguoi-lam-ky";
import { chuPhanTram, phanTramDoi } from "./_components/phan-tram-doi";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type So = TongKet["current"];

afterEach(cleanup);

function so(p: Partial<So> = {}): So {
  return {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 },
    order_count: 0,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 , order_count: 0}, { group_code: "delivery", total_vnd: 0 , order_count: 0},
      { group_code: "pickup", total_vnd: 0 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
    ],
    sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null, ...p,
  };
}

function tongKet(p: Partial<TongKet> = {}): TongKet {
  return {
    period: { code: "week", from: "2024-02-05", to: "2024-02-07", days: 3, previous_from: "2024-01-29", previous_to: "2024-01-31" },
    current: so(), previous: so(), unreconciled_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [], ...p,
  };
}

function bay(data: TongKet) {
  render(<><KhoiDoanhThuKy data={data} /><KhoiNguoiLamKy data={data} /></>);
}

describe("phanTramDoi — ADR-149 điểm 3", () => {
  it("giảm, tăng, nửa xa 0, không đổi, không so khi kỳ trước <= 0", () => {
    expect(phanTramDoi(900, 1000)).toBe(-10);
    expect(phanTramDoi(1005, 1000)).toBe(1);
    expect(phanTramDoi(995, 1000)).toBe(-1);
    expect(phanTramDoi(1000, 1000)).toBe(0);
    expect(phanTramDoi(-500, 1000)).toBe(-150);
    expect(phanTramDoi(1000, 0)).toBeNull();
    expect(phanTramDoi(5, -3)).toBeNull();
    // Rà độc lập TQ-13: số lớn không lệch qua số thực; nửa xa 0 ở cả hai chiều.
    expect(phanTramDoi(460500000000921, 100000000000200)).toBe(361);
    expect(phanTramDoi(-2605, 1000)).toBe(-361);
    expect(phanTramDoi(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER - 1)).toBe(0);
    expect(chuPhanTram(900, 1000)).toBe("giảm 10%");
    expect(chuPhanTram(1005, 1000)).toBe("tăng 1%");
    expect(chuPhanTram(1000, 1000)).toBe("không đổi");
    expect(chuPhanTram(1000, 0)).toBe("Kỳ trước không có doanh thu để so");
  });
});

describe("khối doanh thu và người làm của tổng kết theo kỳ", () => {
  it("tiền là số backend trả, kể cả âm; bốn kênh đúng nhãn và thứ tự, kỳ trước ghép theo group_code", () => {
    bay(tongKet({
      current: so({
        revenue: { table_session_vnd: 1000000, standalone_vnd: 334000, refunds_vnd: 100000, total_vnd: 1234000 },
        order_count: 7,
        by_channel: [
          { group_code: "table_session", total_vnd: 900000 , order_count: 0}, { group_code: "delivery", total_vnd: -20000 , order_count: 0},
          { group_code: "pickup", total_vnd: 354000 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
        ],
      }),
      previous: so({
        revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 1000000 },
        order_count: 5,
        by_channel: [
          { group_code: "phone_preorder", total_vnd: 0 , order_count: 0}, { group_code: "pickup", total_vnd: 400000 , order_count: 0},
          { group_code: "delivery", total_vnd: 100000 , order_count: 0}, { group_code: "table_session", total_vnd: 500000 , order_count: 0},
        ],
      }),
    }));
    const doanhThu = within(screen.getByRole("region", { name: "Doanh thu trong kỳ" }));
    expect(doanhThu.getByText("1.234.000 đ")).toBeTruthy();
    expect(doanhThu.getByText(/Kỳ trước: 1\.000\.000 đ · tăng 23%/)).toBeTruthy();
    expect(doanhThu.getByText("Sau hoàn · 7 đơn (kỳ trước 5 đơn)")).toBeTruthy();

    const kenh = within(screen.getByRole("region", { name: "Theo kênh" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(kenh).toEqual([
      "Tại bàn (quét QR và nhân viên đặt hộ)900.000 đkỳ trước 500.000 đ · tăng 80%",
      "Web giao hàng-20.000 đkỳ trước 100.000 đ · giảm 120%",
      "Web đến lấy354.000 đkỳ trước 400.000 đ · giảm 12%",
      "Đặt trước qua điện thoại0 đkỳ trước 0 đ · Kỳ trước không có doanh thu để so",
    ]);
  });

  // TQ-14 (ADR-149 Sửa đổi 2026-12-04): bảng từng ngày là căn cứ của R4 · R5 — bày nguyên số backend, null có chữ, ngày R4 · R5
  // nêu được đánh dấu theo `proposals` (FE không tự so số khai với số tối thiểu).
  it("bảng số người từng ngày: nguyên số backend, null có chữ, đánh dấu ngày R4 · R5 nêu", () => {
    bay(tongKet({
      staffing_days: [
        { sale_date: "2024-02-05", minimum_workers: 3, declared_workers: 2 },
        // Cố ý: khai < tối thiểu nhưng R4 không nêu ⇒ FE không tự đánh dấu.
        { sale_date: "2024-02-06", minimum_workers: 4, declared_workers: 1 },
        { sale_date: "2024-02-07", minimum_workers: null, declared_workers: null },
      ],
      proposals: [
        { rule_code: "R4", params: { group_codes: [], supply_item_ids: [], dates: ["2024-02-05"] } },
        { rule_code: "R5", params: { group_codes: [], supply_item_ids: [], dates: ["2024-02-07"] } },
      ],
    }));
    const khoi = within(screen.getByRole("region", { name: "Người làm trong kỳ" }));
    const bang = within(khoi.getByRole("table", { name: "Số người từng ngày" }));
    const dong = bang.getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent));
    expect(dong).toEqual([
      ["Ngày", "Số tối thiểu", "Số người POS khai", "Đề xuất"],
      ["05/02/2024", "3", "2", "Khai ít hơn số tối thiểu"],
      ["06/02/2024", "4", "1", ""],
      ["07/02/2024", "Chưa đặt", "Chưa khai", "Chưa đặt số tối thiểu"],
    ]);
    // T-407: mỗi ngày dẫn sang sổ của đúng ngày ấy.
    expect(bang.getByRole("link", { name: "06/02/2024" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2024-02-06");
  });

  it("staffing_days rỗng: không bày bảng từng ngày", () => {
    bay(tongKet());
    expect(screen.queryByRole("table", { name: "Số người từng ngày" })).toBeNull();
  });

  it("unreconciled_dates rỗng ⇒ Đã đối soát; có ngày ⇒ không chữ đã đối soát ở đâu, có số ngày và danh sách", () => {
    bay(tongKet());
    expect(within(screen.getByRole("region", { name: "Đối soát" })).getByText("Đã đối soát mọi ngày trong kỳ.")).toBeTruthy();
    cleanup();

    bay(tongKet({ unreconciled_dates: ["2024-02-06", "2024-02-07"] }));
    expect(document.body.textContent?.toLowerCase()).not.toContain("đã đối soát");
    const doiSoat = within(screen.getByRole("region", { name: "Đối soát" }));
    expect(doiSoat.getByText("Doanh thu kỳ chưa chắc: 2 ngày chưa đối soát.")).toBeTruthy();
    expect(doiSoat.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["06/02/2024", "07/02/2024"]);
    expect(doiSoat.getAllByRole("link").map((a) => a.getAttribute("href")))
      .toEqual(["/chu-quan/tong-ket?ngay=2024-02-06", "/chu-quan/tong-ket?ngay=2024-02-07"]);
    const lienKet = within(screen.getByRole("region", { name: "Doanh thu trong kỳ" })).getByRole("link");
    expect(lienKet.getAttribute("href")).toBe("#ky-doi-soat");
  });

  it("TQG-07: doanh thu, kênh, đối soát, món bán chạy chung một thẻ, mỗi phần giữ id neo; không vẽ thanh so sánh kênh", () => {
    bay(tongKet({ unreconciled_dates: ["2024-02-06"] }));
    const vung = ["Doanh thu trong kỳ", "Theo kênh", "Đối soát", "Món bán chạy"].map((ten) => screen.getByRole("region", { name: ten }));
    expect(vung.map((v) => v.id)).toEqual(["ky-doanh-thu", "ky-kenh", "ky-doi-soat", "ky-ban-chay"]);
    const the = vung[0].parentElement;
    expect(vung.every((v) => v.parentElement === the)).toBe(true);
    expect(within(vung[2]).getByText("Cần chú ý")).toBeTruthy();
    expect(within(vung[1]).queryByRole("img")).toBeNull();
    expect(vung[1].querySelector("[style]")).toBeNull();
  });

  it("món bán chạy theo thứ tự backend; rỗng có chữ", () => {
    bay(tongKet({ current: so({ sold_components: [], best_sellers: {
      items: [{ menu_item_id: 2, name: "Bánh cuốn", quantity: 40, is_portion: false }, { menu_item_id: 1, name: "Giò", quantity: 9, is_portion: false }],
      combos: [{ menu_combo_id: 3, name: "Đầy đủ trứng chín", quantity: 12 }],
    } }) }));
    const banChay = within(screen.getByRole("region", { name: "Món bán chạy" }));
    expect(within(banChay.getByRole("list", { name: "Món lẻ" })).getAllByRole("listitem").map((li) => li.textContent))
      .toEqual(["1Bánh cuốn× 40", "2Giò× 9"]); // T-510: cột hạng đứng trước tên
    expect(within(banChay.getByRole("list", { name: "Combo" })).getAllByRole("listitem").map((li) => li.textContent))
      .toEqual(["1Đầy đủ trứng chín× 12"]);
    cleanup();
    bay(tongKet());
    expect(screen.getByText("Chưa có món nào bán trong kỳ.")).toBeTruthy();
  });

  it("người làm theo thứ tự backend, không sắp lại; hiệu quả null ⇒ Chưa tính được, chuỗi 2.5 ⇒ 2,5", () => {
    bay(tongKet({ current: so({
      people: 2, work_days: 5, revenue_per_work_day_vnd: null, orders_per_person: null,
      staff: [
        { person_id: 9, display_name: "Người B", worked: true, work_days: 2, counter_orders: 1, deliveries: 0, cancellations: 0, refunds: 0 },
        { person_id: 3, display_name: "Người A", worked: true, work_days: 3, counter_orders: 8, deliveries: 2, cancellations: 1, refunds: 1 },
      ],
    }) }));
    const nguoi = within(screen.getByRole("region", { name: "Người làm trong kỳ" }));
    expect(nguoi.getByText("2 người · 5 ngày công")).toBeTruthy();
    expect(within(nguoi.getByRole("list", { name: "Người làm" })).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Người B2 côngĐơn ở quầy 1 · Lần giao 0 · Lần huỷ 0 · Lần hoàn 0",
      "Người A3 côngĐơn ở quầy 8 · Lần giao 2 · Lần huỷ 1 · Lần hoàn 1",
    ]);
    const hieuQua = within(screen.getByRole("region", { name: "Hiệu quả công việc" }));
    // TQG-09: hai dòng nhãn · số bên phải; bỏ câu *chờ chủ quán chốt* (công thức đã chốt ở ADR-149, cách đọc 4).
    expect(hieuQua.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Doanh thu / ngày côngChưa tính được", "Đơn / ngườiChưa tính được"]);
    expect(hieuQua.queryByText(/chờ chủ quán chốt/)).toBeNull();
    cleanup();

    bay(tongKet({ current: so({ revenue_per_work_day_vnd: 246800, orders_per_person: "2.5" }) }));
    expect(within(screen.getByRole("region", { name: "Hiệu quả công việc" })).getAllByRole("listitem").map((li) => li.textContent))
      .toEqual(["Doanh thu / ngày công246.800 đ", "Đơn / người2,5"]);
  });

  it("TQG-09: R4 · R5 trỏ tới thì Người làm mở sẵn và chứa bảng từng ngày; không R4 · R5 thì đóng; đầu khối đếm người", () => {
    const ngay = [{ sale_date: "2024-02-05", minimum_workers: 3, declared_workers: 2 }];
    bay(tongKet({ staffing_days: ngay, proposals: [{ rule_code: "R4", params: { group_codes: [], supply_item_ids: [], dates: ["2024-02-05"] } }] }));
    const khoi = screen.getByRole("region", { name: "Người làm trong kỳ" });
    expect(khoi.id).toBe("ky-nguoi-lam");
    expect((khoi.querySelector("details") as HTMLDetailsElement).open).toBe(true);
    expect(within(khoi).getByRole("table", { name: "Số người từng ngày" })).toBeTruthy();
    expect(within(khoi.querySelector("summary") as HTMLElement).getByText(/\d+ người/)).toBeTruthy();
    cleanup();
    bay(tongKet({ staffing_days: ngay }));
    expect((screen.getByRole("region", { name: "Người làm trong kỳ" }).querySelector("details") as HTMLDetailsElement).open).toBe(false);
  });

  it("sáu khối có id cố định cho liên kết đề xuất", () => {
    bay(tongKet());
    for (const id of ["ky-doanh-thu", "ky-kenh", "ky-doi-soat", "ky-ban-chay", "ky-nguoi-lam", "ky-hieu-qua"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
  });
});
