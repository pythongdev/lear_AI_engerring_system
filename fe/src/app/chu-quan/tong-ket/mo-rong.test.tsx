// TKY-15: khối *Có nên mở rộng chưa*. Số của mẫu cố ý không khớp phép cộng, để màn nào tự tính thì đỏ.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type MR = K["OwnerPeriodExpansion"];
const url = vi.hoisted(() => ({ ky: "thang" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(`ky=${url.ky}&ngay=2026-10-16`) }));
afterEach(() => { cleanup(); url.ky = "thang"; });

const thang = (month: string, profit_percent: number | null, profit_status: K["ExpansionSecondShop"]["profit_status"] = "final") => ({ month, profit_percent, profit_status });
const DK: K["ExpansionConditions"] = {
  full_tables: { status: "not_met", days: 15, full_days: 6, unknown_days: 2, table_count: 7 },
  profit: { status: "unknown", months: [thang("2026-07-01", -4), thang("2026-08-01", null, "missing"), thang("2026-09-01", 23, "provisional")], deducted_names: ["Tiền thuê nhà", "Công của chủ quán"], missing_names: ["Tiền điện"], missing_codes: ["supplies"] },
  smooth: { status: "met", days: 15, smooth_days: 13, incomplete_days: 1 }, short_handed: { status: "met", short_handed_days: 3, peak_wait_minutes: "9.0" }, returning: { status: "not_met", percent: 40, previous_percent: 42 },
};
const LC: K["ExpansionOptions"] = {
  delivery: { late_from: "07:00", late_to: "09:00", hours: 2, late_orders: 31, late_orders_per_day: "2.4", per_order_vnd: 90000, margin_per_order_vnd: 51000, hourly_rate_vnd: 30000, person_cost_vnd: 61000, break_even_orders: 5 },
  add_on: { per_order_vnd: 78000, orders_per_day: "64.0", extra_dishes_per_day: "6.5" },
  more_hours: { peak_start: "07:30", peak_orders: "14.2", last_start: "10:30", last_orders: "3.1", late_morning_quiet: true },
  second_shop: { profit_per_day_vnd: 712000, profit_status: "provisional" },
};
const mau = (p: Partial<MR> = {}): MR => ({ period: dauKy({ code: "month", from: "2026-10-01", end: "2026-10-31", days: 16, sale_days: 16 }), read_at: MOC, rules: { full_day_percent: 50, profit_percent: 20, profit_months: 3, smooth_of_ten: 8, wait_minutes: 11 },
  enough_months: true, ready_from: "2026-10-31", verdict: "incomplete", met_count: 2, conditions: DK, options: LC, ...p });
const mo = (p?: Partial<MR>) => moKy({ expansion: mau(p) });
const TEN = "Có nên mở rộng chưa", khoi = () => vungKhoi(TEN);
async function moKhoi() { const k = await khoi(); fireEvent.click(k.getByRole("button", { name: `Hiện ${TEN}` })); return k; }
async function moPhan(ten: string) { const k = await moKhoi(); fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` })); return within(await k.findByRole("region", { name: ten })); }

describe(TEN, () => {
  it("A1: năm điều kiện có ba trạng thái và số của từng điều; chưa đủ số không thành đạt", async () => {
    const goi = mo(); const p = await moPhan("Năm điều kiện mở quán thứ hai");
    expect(dongCuaDs(p.getByRole("list", { name: "Năm điều kiện" }))).toEqual([
      "Kín bàn ít nhất 50% số ngày6 trên 15 ngày có lúc cả 7 bàn cùng có khách. 2 ngày không rõ giờ khách ngồi.Chưa",
      "Lãi từ 20%, 3 tháng liềnTháng 7 lỗ 4%, tháng 8 chưa có số và tháng 9 lãi 23% (chưa đủ khoản). Lãi đã trừ tiền thuê nhà và công của chủ quán. Còn tháng thiếu số: nguyên liệu và tiền điện.Chưa đủ số",
      "Cứ 10 ngày thì 8 ngày trơn tru13 trên 15 ngày trơn tru. 1 ngày chưa đủ số để xét.Đạt",
      "Vắng một người vẫn ra món dưới 11 phút3 ngày thiếu người, khách chờ trung bình 9 phút giờ đông.Đạt",
      "Khách cũ quay lại nhiều hơn kỳ trướcKỳ trước 42%, kỳ này 40% đơn là của khách cũ.Chưa"]);
    expect(p.getAllByText("Đạt")[0].className).toContain("success");
    expect(p.getByText("Chưa đủ số").className).not.toContain("success");
    expect(goi).toContain("/owner-periods/expansion?period=month&date=2026-10-16");
  });
  it("A1: chưa trừ khoản tháng nào thì nói vì sao: chưa ghi, hay có ghi mà hụt tháng", async () => {
    const voi = (missing_names: string[]) => mo({ conditions: { ...DK, profit: { ...DK.profit, deducted_names: [], missing_names, missing_codes: [] } } });
    voi([]); let p = await moPhan("Năm điều kiện mở quán thứ hai");
    expect(p.getByText(/Chưa ghi khoản trả theo tháng nào, kể cả tiền nhà và công của bạn, nên lãi này cao hơn thật\.$/)).toBeTruthy();
    cleanup(); voi(["Tiền thuê nhà"]); p = await moPhan("Năm điều kiện mở quán thứ hai");
    expect(p.getByText(/Chưa khoản trả theo tháng nào có số ở cả ba tháng\. Còn tháng thiếu số: tiền thuê nhà\.$/)).toBeTruthy();
    expect(p.queryByText(/kể cả tiền nhà/)).toBeNull();
  });
  it("A1: nhãn chỉ xanh khi backend nói đủ; câu trả lời theo verdict, không theo số đếm", async () => {
    mo(); let k = await khoi();
    expect((await k.findByText("Đạt 2/5")).className).not.toContain("success");
    expect(k.getByText("Chưa đủ số để trả lời. Ghi đủ những chỗ còn thiếu trước")).toBeTruthy();
    cleanup(); mo({ verdict: "ready", met_count: 5 }); k = await khoi();
    expect((await k.findByText("Đạt 5/5")).className).toContain("success");
    cleanup(); mo({ verdict: "almost", met_count: 5 }); k = await khoi();
    expect((await k.findByText("Đạt 5/5")).className).not.toContain("success");
  });
  it("A2: chưa đủ ba tháng thì nói từ ngày nào trả lời được, không điều kiện, không gợi ý", async () => {
    mo({ enough_months: false, ready_from: "2026-10-31", verdict: null, met_count: null, conditions: null, options: null });
    const k = await moKhoi();
    expect(await k.findByText(/Cần 3 tháng trọn số liệu tính tới cuối kỳ này\. Máy có số từ .*0?1\/0?8.*, nên từ .*31\/10.* phần này mới trả lời được/)).toBeTruthy();
    expect(k.queryByRole("list")).toBeNull(); expect(k.queryByText(/^Đạt/)).toBeNull(); expect(k.queryByText(/Giao hàng/)).toBeNull();
  });
  it("A2: kỳ tuần không gọi cửa, chỉ có lối sang tháng và năm", async () => {
    url.ky = "tuan"; const goi = mo(); const k = await moKhoi();
    expect((await k.findByRole("link", { name: "Xem theo tháng" })).getAttribute("href")).toBe("/chu-quan/tong-ket?ky=thang&ngay=2026-10-16");
    expect(k.getByRole("link", { name: "Xem theo năm" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ky=nam&ngay=2026-10-16");
    expect(goi.some((g) => g.includes("expansion"))).toBe(false);
  });
  it("A3: giao thêm nói tiền công và số đơn hoà vốn của backend, chưa gồm xăng xe, và nhắc luật giờ giao là của chủ quán", async () => {
    mo(); const p = await moPhan("1. Giao hàng cả lúc 07:00 tới 09:00");
    expect(p.getByText(/^61\.000.*một ngày, tính theo mức cao nhất đang trả là 30\.000.*một giờ\. Chưa gồm xăng xe\.$/)).toBeTruthy();
    expect(p.getByText(/^Thêm ít nhất 5 đơn mỗi ngày\. Mỗi đơn giao 90\.000.*, trừ nguyên liệu còn 51\.000/)).toBeTruthy();
    expect(p.getByText(/bạn đã chốt vậy\. Muốn thử thì bạn đổi giờ nhận giao; máy không tự đổi/)).toBeTruthy();
    cleanup(); mo({ options: { ...LC, delivery: { ...LC.delivery, hourly_rate_vnd: null, person_cost_vnd: null, break_even_orders: null } } });
    const q = await moPhan("1. Giao hàng cả lúc 07:00 tới 09:00");
    expect(q.getByRole("link", { name: "Đặt mức mỗi giờ" }).getAttribute("href")).toBe("/chu-quan/nhan-vien");
    expect(q.getByText(/^Chưa tính được/)).toBeTruthy(); expect(q.queryByText(/thì dừng/)).toBeNull();
    cleanup(); mo({ options: { ...LC, delivery: { ...LC.delivery, margin_per_order_vnd: -2000, break_even_orders: null } } });
    expect((await moPhan("1. Giao hàng cả lúc 07:00 tới 09:00")).getByText(/giao thêm là lỗ thêm/)).toBeTruthy();
  });
  it("A3: ba hướng còn lại nói số có thật và nói rõ điều máy không biết", async () => {
    mo(); const m = await moPhan("2. Bán thêm cho khách đang có");
    expect(m.getByText(/^Mỗi ngày 64 đơn\. .* bán thêm 6,5 món\. Máy chưa có giá vốn từng món/)).toBeTruthy();
    cleanup(); mo(); const g = await moPhan("3. Bán thêm giờ");
    expect(g.getByText(/từ 07:30 đông nhất, trung bình 14,2 đơn; nửa giờ từ 10:30 còn 3,1 đơn\. Kéo dài buổi sáng không đáng/)).toBeTruthy();
    cleanup(); mo(); const h = await moPhan("4. Mở quán thứ hai");
    expect(h.getByText(/^Quán này lãi 712\.000.*một ngày bán, còn khoản tạm tính\. Kỳ này đã trừ những khoản nào thì xem ở khối Nhìn chung\.$/)).toBeTruthy();
    expect(h.getByText(/^Tiền thuê, tiền sửa quán, số vốn, và ai trông/)).toBeTruthy();
    cleanup(); mo({ options: { ...LC, second_shop: { profit_per_day_vnd: null, profit_status: "missing" } } });
    expect((await moPhan("4. Mở quán thứ hai")).getByText(/^Kỳ này còn khoản chưa có số/)).toBeTruthy();
  });
});
