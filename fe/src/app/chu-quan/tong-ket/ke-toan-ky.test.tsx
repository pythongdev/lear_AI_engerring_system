// TKY-24: khối *Kế toán*. Số của mẫu cố ý không khớp phép cộng, để màn nào tự tính thì đỏ.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { tepKeToan } from "../_components/tep-ke-toan";
import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type KT = K["OwnerPeriodAccounting"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan&ngay=2026-10-16") }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const khoan = (code: K["OwnerPeriodExpense"]["code"], status: K["OwnerPeriodExpense"]["status"], name: string | null = null): K["OwnerPeriodExpense"] => ({ code, status, name, expense_category_id: name ? 7 : null, amount_vnd: 1, revenue_percent: 1 });
const LAI: K["OwnerPeriodProfit"] = { from: "2026-10-12", to: "2026-10-16", revenue_vnd: 9, expense_total_vnd: 5, profit_vnd: 4, profit_percent: 24, status: "missing", missing_days: 2, provisional_days: 1, items: [khoan("supplies", "missing"), khoan("wages", "provisional"), khoan("monthly_expenses", "provisional", "Điện")], missing: [{ code: "supplies", name: "Gạo", days: 2 }] };
const KET: KT["till"] = { days: 5, matched_days: 1, off_days: 1, uncounted_days: 1, open_days: 2, attention_days: 3, gap_vnd: -5000, off: [{ sale_date: "2026-10-13", gap_vnd: -5000 }], uncounted_on: ["2026-10-14"], open_on: ["2026-10-15"] };
const THU: KT["received"] = { sales_vnd: 6_290_000, cash_vnd: 3_790_000, transfer_vnd: 2_400_000, debt_vnd: 111_000, cash_percent: 60, transfer_percent: 38, refunds_vnd: 30_000, bank_in_vnd: 2_530_000, bank_out_vnd: 80_000 };
const CHI: KT["spent"] = { items: [{ code: "wages", expense_category_id: null, name: null, from_till: false, amount_vnd: 700_000 }, { code: "category", expense_category_id: 3, name: "Điện", from_till: true, amount_vnd: 620_000 }, { code: "advance", expense_category_id: null, name: null, from_till: true, amount_vnd: 200_000 }], till_vnd: 1_220_000, own_vnd: 1_070_000, total_vnd: 2_299_000 };
const NO: KT["open"] = { as_of: "2026-10-16", customer_debt_vnd: 40_000, customer_debts: 1, oldest_debt_date: "2026-10-01", prepaid_vnd: 70_000, prepaid_orders: 1, supplier_debt_vnd: 220_000, advances_vnd: 200_000 };
const quy = (p: Partial<K["OwnerPeriodAccountingQuarter"]>): K["OwnerPeriodAccountingQuarter"] => ({ quarter: 3, from: "2026-08-01", to: "2026-09-30", late_start: true, running: false, revenue_vnd: 40_000_000, months: [{ month: "2026-08", revenue_vnd: 1_000_000 }, { month: "2026-09", revenue_vnd: 2_000_000 }], ...p });
const NGAY: K["OwnerPeriodAccountingDay"] = { sale_date: "2026-10-12", order_count: 12, sales_vnd: 900, refunds_vnd: 30, revenue_vnd: 870, cash_vnd: 500, transfer_vnd: 300, debt_vnd: 100, till_vnd: 50, own_vnd: 60, till_status: "reconciled", gap_vnd: 0 };
const mau = (p: Partial<KT> = {}): KT => ({ period: dauKy(), angle: "watch", read_at: MOC, profit: LAI, till: KET, received: THU, spent: CHI, open: NO, year: { year: 2026, revenue_vnd: 51_000_000, quarters: [quy({}), quy({ quarter: 4, from: "2026-10-01", to: "2026-10-16", late_start: false, running: true, revenue_vnd: 12_000_000, months: [{ month: "2026-10", revenue_vnd: 12_000_000 }] })] },
  days: [NGAY, { ...NGAY, sale_date: "2026-10-13", till_status: "open", gap_vnd: null }], ...p });
const mo = (p?: Partial<KT>) => moKy({ accounting: mau(p) });
async function moKhoi() { const k = await vungKhoi("Kế toán"); fireEvent.click(k.getByRole("button", { name: "Hiện Kế toán" })); return k; }
async function moPhan(ten: string) { const k = await moKhoi(); fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` })); return within(await k.findByRole("region", { name: ten })); }
const ds = (p: Awaited<ReturnType<typeof moPhan>>, name: string) => dongCuaDs(p.getByRole("list", { name })).map((x) => x!.replace(/\s/g, " "));

describe("Kế toán", () => {
  it("lãi đã chắc chưa: két chưa đối soát, khoản thiếu, khoản tạm tính đều có dòng; đủ hết thì nói số thật", async () => {
    const goi = mo(); let p = await moPhan("Lãi này đã chắc chưa");
    expect(ds(p, "Chỗ chưa chắc")).toEqual(["Két chưa đối soátTiền bán của ngày ấy chưa được kiểm2 ngày", "Két đóng mà không đếmKhông biết tiền bán của ngày ấy có đủ trong két không1 ngày", "Thiếu giá hoặc lượng dùng của GạoChưa trừ vào lãi2 ngày", "Tiền côngMáy đang tạm tínhTạm tính", "ĐiệnMáy đang tạm tínhTạm tính"]);
    expect(goi).toContain("/owner-periods/accounting?period=week&date=2026-10-16");
    const xong = { ...LAI, status: "final" as const, items: [khoan("supplies", "final")], missing: [] }, dong = { ...KET, open_days: 0, open_on: [], attention_days: 1 };
    // Ngày đóng mà không đếm thì không ai biết tiền bán ngày ấy đúng hay sai: chỉ còn một ngày như vậy cũng chưa gọi là chắc (ADR-187 điểm 3).
    cleanup(); mo({ profit: xong, till: dong }); p = await moPhan("Lãi này đã chắc chưa"); expect(dongCuaDs(p.getByRole("list"))).toHaveLength(1); expect(p.queryByText(/Két đã đối soát/)).toBeNull();
    cleanup(); mo({ profit: xong, till: { ...dong, uncounted_days: 0, uncounted_on: [] } }); p = await moPhan("Lãi này đã chắc chưa"); expect(p.queryByRole("list")).toBeNull(); expect(p.getByText(/^Két đã đối soát/)).toBeTruthy();
  });
  it("A1: ngày đóng không đếm đứng riêng, không nằm trong khớp hay lệch; ngày nào cũng mở được sổ", async () => {
    mo(); const k = await vungKhoi("Kế toán"); expect(await k.findByText("3 ngày két cần xem")).toBeTruthy(); const p = await moPhan("Két khớp hay lệch");
    expect(ds(p, "Két của các ngày bán")).toEqual(["Đếm khớp1 trên 5 ngày", "Đếm lệchCộng lại −5.000 đ1 ngày", "Đóng mà không đếmKhông biết khớp hay lệch1 ngày", "Chưa đối soát2 ngày"]);
    expect(p.getByRole("link", { name: "Thứ Tư 14/10" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-14"); expect(p.getByText("Đây là 1 ngày gần nhất trong 2 ngày.")).toBeTruthy();
  });
  it("A1: ba cách trả và tiền bán đúng số backend; sao kê nói số chuyển vào và trả lại", async () => {
    mo(); const p = await moPhan("Khách trả bằng gì");
    expect(ds(p, "Khách trả bằng gì")).toEqual(["Tiền mặt3.790.000 đ", "Chuyển khoản2.400.000 đ", "Khách nợ lại111.000 đ", "Tiền bán chưa trừ hoànĐã trừ giảm giá6.290.000 đ", "Đã hoàn lại kháchTrừ khỏi tiền bán khi tính lãi−30.000 đ"]);
    expect(p.getByText(/^Sao kê ngân hàng phải có 2\.530\.000.*chuyển vào, 80\.000.*trả lại khách\.$/)).toBeTruthy();
  });
  it("A2: tiền đã chi ra nói nguồn từng khoản và lời coi như đã trả công; còn phải thu, phải trả không tên ai", async () => {
    mo(); let p = await moPhan("Tiền đã chi ra"); expect(ds(p, "Tiền đã chi ra")).toEqual(["Tiền côngTiền riêng của bạn, đã trừ tạm ứng700.000 đ", "ĐiệnTừ két620.000 đ", "Tạm ứng cho người làmTừ két, trừ vào tiền công sau200.000 đ", "Cộng2.299.000 đ"]); expect(p.getByText(/coi như công của kỳ đã trả đủ\.$/)).toBeTruthy();
    cleanup(); mo(); p = await moPhan("Còn phải thu, phải trả"); expect(ds(p, "Còn phải thu, phải trả")).toEqual(["Khách còn nợ1 hoá đơn, cũ nhất 01/10/202640.000 đ", "Khách đã trả trước1 đơn quán còn phải giao70.000 đ", "Quán còn nợ mối220.000 đ", "Đã tạm ứng trong kỳTrừ vào tiền công sau200.000 đ"]);
  });
  it("A3: quý dùng số backend, nói quý thiếu đầu và quý chưa hết; không nói quán phải mở sổ nào, không số thuế", async () => {
    mo(); const p = await moPhan("Số đưa cho kế toán"), q = ds(p, "Tiền bán theo quý");
    expect(q[0]).toMatch(/^Quý 3Máy chỉ có số từ 01\/0840\.000\.000 đ/); expect(p.getByText("Tính tới 16/10, chưa hết quý")).toBeTruthy(); expect(q.at(-1)).toBe("Từ đầu năm 202651.000.000 đ");
    expect(ds(p, "Mẫu sổ kế toán").map((x) => x.match(/mẫu S2\w-HKD/)![0])).toEqual(["mẫu S2b-HKD", "mẫu S2c-HKD", "mẫu S2d-HKD", "mẫu S2e-HKD"]);
    const chu = document.body.textContent!; expect(chu).not.toMatch(/phải mở sổ|bắt buộc|thuế suất|\d+% doanh thu/); expect(chu).toContain("trang này không tính thuế");
  });
  it("A3: tải một tệp có từng ngày; ngày chưa đối soát để trống ô lệch, không ghi 0", async () => {
    const tep = tepKeToan(mau()), dong = tep.chu.split("\r\n"); expect(tep.ten).toBe("ke-toan-2026-10-12-2026-10-16.csv"); expect(tep.chu.startsWith("\uFEFFNgày bán;Số đơn;")).toBe(true);
    expect(dong.slice(1)).toEqual(["2026-10-12;12;900;30;870;500;300;100;50;60;Đã đối soát;0", "2026-10-13;12;900;30;870;500;300;100;50;60;Chưa đối soát;", ""]); expect(new Set(dong.slice(0, 3).map((x) => x.split(";").length))).toEqual(new Set([12]));
    const tao = vi.fn(() => "blob:x"); vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: tao, revokeObjectURL: vi.fn() })); vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    mo(); const p = await moPhan("Số đưa cho kế toán"); fireEvent.click(p.getByRole("button", { name: "Tải số từng ngày của tuần này" })); expect(tao).toHaveBeenCalledTimes(1); expect(p.getByRole("status").textContent).toMatch(/^Đã tải tệp/);
  });
  it("TKY-25 A1: chạm góc Kế toán thì mở đúng phần, tiêu điểm tới tiêu đề", async () => { mo(); await chamGoc("Kế toán", /^Kế toánĐể ý1 ngày két lệch\. 2 ngày chưa đối soát\. 1 ngày đóng mà không đếm\.$/, "Két khớp hay lệch"); });
});
