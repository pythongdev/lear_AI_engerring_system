// TQ-10, bày lại ở TQ3-05: tiền, kênh, đối soát, món bán chạy, người làm và ngăn Số người từng ngày chỉ bày số backend trả. Phép duy nhất trên tiền
// là phanTramDoi (ADR-149 điểm 3); chữ *đã đối soát* chỉ khi unreconciled_dates rỗng (ADR-149 điểm 4).
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { KhoiDoanhThuKy, KhoiDoiSoatKy, KhoiKenhKy, KhoiMonKy } from "./_components/khoi-doanh-thu-ky";
import { KhoiNguoiLamKy, NganSoNguoiKy } from "./_components/khoi-nguoi-lam-ky";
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
    current: so(), previous: so(), unreconciled_dates: [], uncounted_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [], ...p,
  };
}

function bay(data: TongKet) {
  render(<><KhoiDoanhThuKy data={data} /><KhoiKenhKy data={data} /><KhoiMonKy data={data} /><KhoiNguoiLamKy data={data} moSoNguoi={() => {}} /><KhoiDoiSoatKy data={data} /></>);
}
function bayNgan(data: TongKet) {
  render(<NganSoNguoiKy data={data} khoang="05/02/2024 – 07/02/2024" dong={() => {}} />);
  return within(screen.getByRole("dialog", { name: "Số người từng ngày" }));
}
const chuCacDong = (ds: HTMLElement) => within(ds).getAllByRole("listitem").map((li) => li.textContent);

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
    const doanhThu = within(screen.getByRole("region", { name: "Tiền bán trong kỳ" }));
    expect(doanhThu.getByText("1.234.000 đ")).toBeTruthy();
    expect(doanhThu.getByText("Tiền tăng 23% so với kỳ trước (1.000.000 đ).")).toBeTruthy();
    expect(chuCacDong(screen.getByRole("list", { name: "Đơn và ngày công trong kỳ" }))[0]).toBe("Đơn7kỳ trước 5");
    expect(chuCacDong(screen.getByRole("list", { name: "Theo kênh bán trong kỳ" }))).toEqual([
      "Tại bàn (quét QR và nhân viên đặt hộ)Kỳ trước 500.000 đ, tăng 80%900.000 đ",
      "Web giao hàngKỳ trước 100.000 đ, giảm 120%-20.000 đ",
      "Web đến lấyKỳ trước 400.000 đ, giảm 12%354.000 đ",
      "Đặt trước qua điện thoạiKỳ trước không có tiền bán để so0 đ",
    ]);
  });

  it("kỳ trước không có doanh thu: không có phần trăm; giờ tính tới chỉ hiện khi màn truyền vào, theo giờ Việt Nam", () => {
    render(<KhoiDoanhThuKy data={tongKet()} />);
    expect(screen.getByText("Kỳ trước không có doanh thu để so.")).toBeTruthy();
    expect(screen.queryByText(/Hôm nay mới tính tới/)).toBeNull();
    cleanup();
    render(<KhoiDoanhThuKy data={tongKet()} tinhToi="2024-02-07T01:40:00Z" />);
    expect(screen.getByText(/Hôm nay mới tính tới 08:40\./)).toBeTruthy();
  });

  // TQ-14 (ADR-149 Sửa đổi 2026-12-04): bảng từng ngày là căn cứ của R4 · R5 — bày nguyên số backend, null có chữ, ngày R4 · R5
  // nêu được đánh dấu theo `proposals` (FE không tự so số khai với số tối thiểu).
  it("ngăn Số người từng ngày: nguyên số backend, null có chữ, đánh dấu ngày R4 · R5 nêu", () => {
    const khoi = bayNgan(tongKet({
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

  it("staffing_days rỗng: ngăn có chữ, không bày bảng", () => {
    expect(bayNgan(tongKet()).getByText("Kỳ này chưa có ngày nào.")).toBeTruthy();
    expect(screen.queryByRole("table", { name: "Số người từng ngày" })).toBeNull();
  });

  it("unreconciled_dates rỗng ⇒ Đã đối soát; có ngày ⇒ không chữ đã đối soát ở đâu, có số ngày và danh sách", () => {
    bay(tongKet());
    expect(within(screen.getByRole("region", { name: "Đối soát" })).getByText("Đã đối soát mọi ngày trong kỳ.")).toBeTruthy();
    cleanup();

    bay(tongKet({ unreconciled_dates: ["2024-02-06", "2024-02-07"] }));
    expect(document.body.textContent?.toLowerCase()).not.toContain("đã đối soát");
    // 07/02 là ngày cuối kỳ backend trả, tức hôm nay của quán: đầu mục nói rõ có tính cả ngày ấy.
    const doiSoat = within(screen.getByRole("region", { name: "Chưa đối soát 2 ngày, tính cả 07/02/2024" }));
    expect(doiSoat.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["06/02/2024", "07/02/2024"]);
    expect(doiSoat.getAllByRole("link").map((a) => a.getAttribute("href")))
      .toEqual(["/chu-quan/tong-ket?ngay=2024-02-06", "/chu-quan/tong-ket?ngay=2024-02-07"]);
    const lienKet = within(screen.getByRole("region", { name: /Tiền bán trong kỳ/ })).getByRole("link", { name: "Doanh thu kỳ chưa chắc: 2 ngày chưa đối soát." });
    expect(lienKet.getAttribute("href")).toBe("#ky-ds");
  });

  it("TKY-18: ngày đóng không đếm két không bao giờ được gọi là đã đối soát, và nêu đúng ngày", () => {
    bay(tongKet({ uncounted_dates: ["2024-02-05"] }));
    expect(document.body.textContent?.toLowerCase()).not.toContain("đã đối soát");
    const p = within(screen.getByRole("region", { name: "Đối soát" }));
    expect(p.getByText("Không còn ngày nào chờ đối soát, 1 ngày không đếm két.")).toBeTruthy();
    expect(p.getByText("Ngày đã đóng mà không đếm két: 05/02/2024.")).toBeTruthy();
  });

  it("mục có cờ backend mang chữ Cần chú ý; R4 nêu ngày ngay đầu phần Người làm", () => {
    bay(tongKet({ unreconciled_dates: ["2024-02-06"], proposals: [{ rule_code: "R4", params: { group_codes: [], supply_item_ids: [], dates: ["2024-02-05"] } }] }));
    expect(screen.getAllByText("Cần chú ý").map((e) => e.closest("section")!.id)).toEqual(["ky-nguoi", "ky-ds"]);
    expect(within(document.getElementById("ky-nguoi")!).getByText("1 ngày số người POS khai ít hơn số tối thiểu: 05/02/2024.")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Chưa đối soát 1 ngày" })).toBeTruthy();
  });

  it("món bán chạy: suất và món lẻ tách theo cờ backend, giữ thứ tự backend; rỗng có chữ", () => {
    bay(tongKet({ current: so({ best_sellers: {
      items: [{ menu_item_id: 2, name: "Suất đầy đủ", quantity: 1940, is_portion: true }, { menu_item_id: 1, name: "Giò", quantity: 9, is_portion: false },
        { menu_item_id: 5, name: "Suất chay", quantity: 4, is_portion: true }],
      combos: [{ menu_combo_id: 3, name: "Combo nhà", quantity: 12 }],
    } }) }));
    expect(chuCacDong(screen.getByRole("list", { name: "Suất bán chạy trong kỳ" }))).toEqual(["Suất đầy đủ1.940", "Suất chay4"]);
    expect(chuCacDong(screen.getByRole("list", { name: "Món lẻ bán chạy trong kỳ" }))).toEqual(["Giò9"]);
    expect(chuCacDong(screen.getByRole("list", { name: "Combo bán chạy trong kỳ" }))).toEqual(["Combo nhà12"]);
    cleanup();
    bay(tongKet());
    expect(screen.getByText("Chưa có món nào bán trong kỳ.")).toBeTruthy();
  });

  it("người làm theo thứ tự backend, không sắp lại; huỷ và hoàn của từng người ở ngăn", () => {
    const data = tongKet({ current: so({
      people: 2, work_days: 5,
      staff: [
        { person_id: 9, display_name: "Người B", worked: true, work_days: 2, counter_orders: 1, deliveries: 0, cancellations: 0, refunds: 0 },
        { person_id: 3, display_name: "Người A", worked: true, work_days: 3, counter_orders: 8, deliveries: 2, cancellations: 1, refunds: 1 },
      ],
    }) });
    bay(data);
    expect(chuCacDong(screen.getByRole("list", { name: "Đơn và ngày công trong kỳ" }))[1]).toBe("Ngày công52 người");
    expect(chuCacDong(screen.getByRole("list", { name: "Người làm trong kỳ" }))).toEqual([
      "Người BĐơn ở quầy 1 · Lần giao 02 công", "Người AĐơn ở quầy 8 · Lần giao 23 công",
    ]);
    cleanup();
    expect(chuCacDong(bayNgan(data).getByRole("list", { name: "Lần huỷ và lần hoàn từng người" }))).toEqual(["Người BHuỷ 0 · Hoàn 0", "Người AHuỷ 1 · Hoàn 1"]);
    cleanup();
    bay(tongKet());
    expect(screen.getByText("Chưa có ai trong kỳ.")).toBeTruthy();
  });

  it("hiệu quả: null ⇒ Chưa tính được, chuỗi 2.5 ⇒ 2,5, tiền mỗi công là số backend", () => {
    const moiCong = () => chuCacDong(screen.getByRole("list", { name: "Đơn và ngày công trong kỳ" }))[2];
    const moiNguoi = (d: TongKet) => bayNgan(d).getByRole("list", { name: "Đơn mỗi người" }).textContent;
    bay(tongKet());
    expect(moiCong()).toContain("Chưa tính được");
    cleanup();
    expect(moiNguoi(tongKet())).toBe("Đơn / ngườiChưa tính được");
    cleanup();
    const co = tongKet({ current: so({ revenue_per_work_day_vnd: 246800, orders_per_person: "2.5" }) });
    bay(co);
    expect(moiCong()).toContain("246.800 đ");
    cleanup();
    expect(moiNguoi(co)).toBe("Đơn / người2,5");
  });
});
