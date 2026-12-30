// TKY-03 (ADR-186): bốn kỳ của trang Tổng kết và khối *Nhìn chung*. Số của mẫu cố ý không khớp phép cộng ở những chỗ màn có thể lén tự tính:
// màn phải bày đúng số backend trả.
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type K = components["schemas"];
type NhinChung = K["OwnerPeriodOverview"];

const push = vi.fn();
let thamSo = "";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { push.mockReset(); thamSo = ""; });
afterEach(cleanup);

const ngay = (sale_date: string, total_vnd: number, order_count: number, weather_codes: K["WeatherCode"][] | null = ["nang"]) => ({ sale_date, total_vnd, order_count, weather_codes });
const so = (total: number, don: number, moiNgay: number | null): NhinChung["current"] => ({
  revenue: { table_session_vnd: total, standalone_vnd: 0, refunds_vnd: 0, total_vnd: total }, order_count: don, revenue_per_sale_day_vnd: moiNgay,
  revenue_per_order_vnd: don === 0 ? null : 41_000, orders_per_sale_day: don === 0 ? null : 37, by_channel: [],
});
const khoan = (code: K["OwnerPeriodExpense"]["code"], amount_vnd: number | null, revenue_percent: number | null, p: Partial<K["OwnerPeriodExpense"]> = {}): K["OwnerPeriodExpense"] =>
  ({ code, amount_vnd, revenue_percent, expense_category_id: null, name: null, status: "final", ...p });
const lai = (p: Partial<K["OwnerPeriodProfit"]> = {}): K["OwnerPeriodProfit"] => ({
  from: "2026-10-12", to: "2026-10-16", revenue_vnd: 7_600_000, expense_total_vnd: 6_000_000, profit_vnd: 1_600_000, profit_percent: 21, status: "final", missing_days: 0, provisional_days: 0,
  items: [khoan("supplies", 3_000_000, 39), khoan("wages", 2_000_000, 26), khoan("monthly_expenses", 1_000_000, 14, { expense_category_id: 5, name: "Tiền thuê nhà" })], missing: [], ...p,
});
// Phần trăm và tiền cố ý không khớp phép chia, để màn nào tự tính thì đỏ.
const KENH: NhinChung["channels"] = [{ group_code: "table_session", total_vnd: 5_000_000, order_count: 120, percent: 71, per_order_vnd: 41_000, change_percent: 12 }, { group_code: "delivery", total_vnd: 1_600_000, order_count: 40, percent: 20, per_order_vnd: 39_500, change_percent: -4 },
  { group_code: "pickup", total_vnd: 900_000, order_count: 25, percent: 9, per_order_vnd: 35_500, change_percent: null }, { group_code: "phone_preorder", total_vnd: 0, order_count: 0, percent: 0, per_order_vnd: null, change_percent: null }];
/** Tuần 12/10 tới 18/10/2026, đọc hôm thứ Sáu 16/10. */
function tuan(p: Partial<NhinChung> = {}, ky: Partial<NhinChung["period"]> = {}): NhinChung {
  return {
    period: { code: "week", date: "2026-10-16", today: "2026-10-16", from: "2026-10-12", to: "2026-10-16", end: "2026-10-18", days: 5, sale_days: 5,
      previous_from: "2026-10-05", previous_to: "2026-10-09", previous_days: 5, previous_sale_days: 5, previous_comparable: true, first_sale_date: "2026-08-01", ...ky },
    current: so(7_600_000, 185, 1_520_000), previous: so(7_000_000, 170, 1_400_000),
    change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] },
    profit: lai(), previous_profit: lai({ profit_percent: 18, items: [khoan("supplies", 2_900_000, 41)] }),
    daily: [ngay("2026-10-12", 1_300_000, 30), ngay("2026-10-13", 1_100_000, 28, ["mua", "ret"]), ngay("2026-10-14", 1_900_000, 45, null), ngay("2026-10-15", 1_500_000, 40), ngay("2026-10-16", 900_000, 20, [])],
    previous_daily: [ngay("2026-10-05", 1_250_000, 30), ngay("2026-10-06", 1_000_000, 28), ngay("2026-10-07", 1_700_000, 45), ngay("2026-10-08", 1_450_000, 40), ngay("2026-10-09", 1_600_000, 27)],
    monthly: [], channels: KENH, angle: "ok", angle_basis: { to: "2026-10-16", percent: 9, missing_costs: false }, read_at: "2026-10-16T01:40:00Z", ...p,
  };
}
const soNgay: K["SaleDaySummary"] = { revenue: { table_session_vnd: 1, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 1, reconciliation_status: null, paper_entries_pending: 0 },
  best_sellers: { items: [], combos: [] }, supply_reminders: { read_at: "2026-10-16T01:40:00Z", items: [] }, staff: [],
  order_count: 1, last_week: { sale_date: "2026-10-08", total_vnd: 0, order_count: 0, revenue_percent: null }, paid_earlier_bills: [] };

type Tra = { status: number; body: unknown };
/** Trả danh sách đường đã gọi, kèm tham số; `lai()` vẽ lại sau khi đổi URL. */
function mo(tra: () => Tra | Promise<Tra> = () => ({ status: 200, body: tuan() }), tongQuan: Tra = { status: 200, body: { sale_date: "2026-10-16", read_at: "2026-10-16T01:40:00Z" } }) {
  const goi: string[] = [];
  const fetch = async (req: Request) => {
    const u = new URL(req.url), duong = u.pathname.replace(/^\/api/, "");
    goi.push(duong + u.search);
    const r = duong === "/owner-overview" ? tongQuan : duong === "/owner-periods/overview" ? await tra() : duong.startsWith("/owner-periods/") ? { status: 500, body: { code: "internal_error" } } : duong.endsWith("/summary") ? { status: 200, body: soNgay } : { status: 599, body: {} };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  const cay = () => <ApiProvider fetch={fetch}><Page /></ApiProvider>;
  const { rerender } = render(cay());
  return { goi, veLai: () => rerender(cay()) };
}
const khoi = () => screen.findByRole("region", { name: "Nhìn chung" });
const nhip = async (ten = "Từng ngày") => within(await khoi()).findByRole("region", { name: ten });

/** Nút khoá bằng aria-disabled để giữ focus (TKY-17), nên bấm phải không đi đâu. */
function khoa(ten: string) {
  const nut = screen.getByRole("button", { name: ten }), lan = push.mock.calls.length; fireEvent.click(nut);
  return nut.getAttribute("aria-disabled") === "true" && !(nut as HTMLButtonElement).disabled && push.mock.calls.length === lan;
}

describe("A1: bốn kỳ theo URL", () => {
  it("?ngay= cũ mở kỳ Ngày, không gọi cửa theo kỳ", async () => {
    thamSo = "ngay=2026-10-15";
    const { goi } = mo();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(goi.some((g) => g.startsWith("/owner-periods"))).toBe(false);
    const nhom = within(screen.getByRole("group", { name: "Chọn kỳ" }));
    expect(nhom.getAllByRole("button").map((b) => [b.textContent, b.getAttribute("aria-pressed")])).toEqual([["Ngày", "true"], ["Tuần", "false"], ["Tháng", "false"], ["Năm", "false"]]);
    fireEvent.click(nhom.getByRole("button", { name: "Tuần" }));
    expect(push).toHaveBeenLastCalledWith("/chu-quan/tong-ket?ky=tuan&ngay=2026-10-15");
    fireEvent.click(screen.getByRole("button", { name: "Ngày trước" }));
    expect(push.mock.lastCall![0]).toBe("/chu-quan/tong-ket?ngay=2026-10-14");
    fireEvent.click(screen.getByRole("button", { name: "Ngày sau" }));
    expect(push.mock.lastCall![0]).toBe("/chu-quan/tong-ket?ngay=2026-10-16");
  });
  it("hôm nay thì không sang được ngày sau; ngày sai trên URL thì không nút nào đi được", async () => {
    mo();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(khoa("Ngày sau")).toBe(true);
    cleanup(); thamSo = "ngay=2026-13-40"; mo(); await screen.findByRole("button", { name: "Ngày trước" });
    expect(khoa("Ngày trước")).toBe(true);
  });
  it("kỳ Tuần: đọc theo ngày trên URL, thiếu thì ngày bán backend trả; nút kỳ trước đi tới ngày liền trước kỳ", async () => {
    thamSo = "ky=tuan";
    const { goi } = mo();
    await nhip();
    expect(goi.filter((g) => g.startsWith("/owner-periods/overview"))).toEqual(["/owner-periods/overview?period=week&date=2026-10-16"]);
    expect(screen.getByText("Tuần 12/10 tới 16/10/2026")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tuần trước" }));
    expect(push.mock.lastCall![0]).toBe("/chu-quan/tong-ket?ky=tuan&ngay=2026-10-11");
    expect(khoa("Tuần sau")).toBe(true);
  });
  it("tuần đã qua thì sang được tuần sau; tuần đầu tiên có số thì không lùi nữa", async () => {
    thamSo = "ky=tuan&ngay=2026-10-14";
    mo(() => ({ status: 200, body: tuan({}, { today: "2026-10-30", to: "2026-10-18", first_sale_date: "2026-10-12" }) }));
    await nhip();
    expect(khoa("Tuần trước")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Tuần sau" }));
    expect(push.mock.lastCall![0]).toBe("/chu-quan/tong-ket?ky=tuan&ngay=2026-10-19");
  });
  it("đổi kỳ giữ phần đang mở", async () => {
    thamSo = "ky=tuan";
    const { veLai } = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Hiện Tiền đi đâu" }));
    thamSo = "ky=thang"; veLai();
    expect(await screen.findByRole("button", { name: "Ẩn Tiền đi đâu" })).toBeTruthy();
    thamSo = "ngay=2026-10-15"; veLai(); await screen.findByRole("region", { name: "Tiền bán và món" });
    thamSo = "ky=tuan"; veLai();
    expect(await screen.findByRole("button", { name: "Ẩn Tiền đi đâu" })).toBeTruthy();
  });
});

describe("A2: khối Nhìn chung", () => {
  it("tiền bán, câu so kỳ trước, ba ô, đều là số backend trả", async () => {
    thamSo = "ky=tuan"; mo();
    await nhip();
    const chu = (await khoi()).textContent!;
    expect(chu).toContain("7.600.000 đ"); // cộng năm ngày ra 6.700.000: màn không tự cộng
    expect(chu).toContain("Tiền bán tăng 9% so với 05/10 tới 09/10. Mỗi ngày bán 1.520.000 đ. Hôm nay mới tính tới 08:40.");
    expect(chu).toContain("Lãi1,6 tr"); expect(chu).toContain("Đơn185"); expect(chu).toContain("Mỗi đơn41.000 đ");
  });
  it("hai kỳ khác số ngày bán: nói mỗi ngày bán và cả hai số ngày", async () => {
    thamSo = "ky=tuan";
    mo(() => ({ status: 200, body: tuan({ change: { basis: "per_sale_day", revenue_percent: -4, order_percent: null, by_channel: [] } }, { previous_sale_days: 4 }) }));
    expect((await nhip()).closest("[data-khoi]")!.textContent).toContain("Mỗi ngày bán giảm 4% so với 05/10 tới 09/10. Kỳ này bán 5 ngày, kỳ trước 4 ngày.");
  });
  it("đáng chú ý: chỉ điều có số; hôm nay đang bán không bị gọi là ngày ít nhất; chạm thì mở phần", async () => {
    thamSo = "ky=tuan"; mo();
    const k = within(await khoi());
    expect((await k.findByRole("button", { name: /Bán nhiều nhất/ })).textContent).toBe("Bán nhiều nhất Thứ Tư 14/10, 1,9 trÍt nhất Thứ Ba 13/10, 1,1 tr, trời mưa, rét.");
    expect(k.queryByRole("button", { name: "Ẩn Tiền đi đâu" })).toBeNull();
    fireEvent.click(k.getByRole("button", { name: /^Lãi 21% tiền bán/ }));
    expect(k.getByRole("button", { name: "Ẩn Tiền đi đâu" })).toBeTruthy();
    expect(k.getByText("Đáng chú ý")).toBeTruthy();
  });
  it("cột của tuần: chạm một ngày thấy số, tuần trước cùng thứ, và mở được sổ ngày ấy", async () => {
    thamSo = "ky=tuan"; mo();
    const n = within(await nhip()), cot = within(n.getByRole("group", { name: /Tiền bán từng ngày/ }));
    expect(cot.getAllByRole("button")).toHaveLength(5);
    expect(n.getByRole("status").textContent).toContain("Thứ Tư 14/10: 1.900.000 đ, 45 đơn, chưa ghi thời tiết. Thứ Tư 07/10 bán 1.700.000 đ.");
    fireEvent.click(cot.getByRole("button", { name: "Thứ Hai 12/10: 1.300.000 đ" }));
    expect(n.getByRole("status").textContent).toContain("Thứ Hai 12/10: 1.300.000 đ, 30 đơn, trời nắng.");
    expect(n.getByRole("link", { name: "Mở sổ ngày 12/10" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-12");
  });
  it("tháng: lịch đủ ngày, ngày nghỉ và ngày chưa tới không bấm được", async () => {
    thamSo = "ky=thang";
    mo(() => ({ status: 200, body: tuan({ daily: [...tuan().daily.slice(0, 1).map((x) => ({ ...x, sale_date: "2026-10-01" })), ngay("2026-10-02", 0, 0), ngay("2026-10-03", 2_000_000, 40)] },
      { code: "month", from: "2026-10-01", to: "2026-10-03", today: "2026-10-03", end: "2026-10-31" }) }));
    const lich = within(await nhip()).getByRole("group", { name: /trong tháng/ });
    expect(screen.getByText("Tháng 10/2026, tới 03/10")).toBeTruthy();
    expect(within(lich).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Thứ Năm 01/10: 1.300.000 đ", "Thứ Bảy 03/10: 2.000.000 đ"]);
    expect(within(lich).getAllByText("nghỉ")).toHaveLength(1);
    expect(within(lich).getByText("31")).toBeTruthy();
  });
  it("năm: mười hai cột, chạm một tháng thấy lãi và mở được tháng ấy", async () => {
    thamSo = "ky=nam";
    const thang = (month: string, to: string, moi: number, p: Partial<NhinChung["monthly"][number]> = {}) => ({ month, to, total_vnd: 9_000_000, order_count: 200, sale_days: 6, revenue_per_sale_day_vnd: moi, profit_vnd: 500_000, profit_percent: 6, profit_status: "final" as const, ...p });
    mo(() => ({ status: 200, body: tuan({ monthly: [thang("2026-08-01", "2026-08-31", 1_100_000), thang("2026-09-01", "2026-09-30", 1_600_000, { profit_vnd: -200_000, profit_percent: -2, profit_status: "missing" })] },
      { code: "year", from: "2026-01-01", end: "2026-12-31", previous_comparable: false }) }));
    const n = within(await nhip("Từng tháng"));
    expect(screen.getByRole("button", { name: /Đông nhất tháng 9, vắng nhất tháng 8/ })).toBeTruthy();
    expect((await khoi()).textContent).toContain("Chưa có số năm trước để so.");
    expect(n.getByRole("status").textContent).toContain("Tháng 9: 1.600.000 đ một ngày, bán 6 ngày, cả tháng 9.000.000 đ, lỗ 200.000 đ, còn thiếu số.");
    fireEvent.click(n.getByRole("button", { name: "Tháng 8: 1.100.000 đ một ngày" }));
    expect(n.getByRole("link", { name: "Mở tháng 8" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ky=thang&ngay=2026-08-31");
  });
  it("tiền đi đâu: từng khoản với phần trăm backend và phần trăm kỳ trước; thiếu số thì nói thiếu gì, mấy ngày", async () => {
    thamSo = "ky=tuan";
    mo(() => ({ status: 200, body: tuan({ profit: lai({ status: "missing", missing_days: 3, missing: [{ code: "supplies", name: "Hành khô", days: 3 }, { code: "wages", name: null, days: 1 }] }) }) }));
    fireEvent.click(await screen.findByRole("button", { name: "Hiện Tiền đi đâu" }));
    const p = within(screen.getByRole("region", { name: "Tiền đi đâu" }));
    expect(within(p.getByRole("list", { name: /phần trăm tiền bán/ })).getAllByRole("listitem").map((l) => l.textContent)).toEqual([
      "Nguyên liệu3.000.000 đ, kỳ trước 41%39%", "Tiền công người làm2.000.000 đ26%", "Tiền thuê nhà1.000.000 đ14%", "Lãi1.600.000 đ, kỳ trước 18%21%"]);
    expect(p.getByRole("note").textContent).toContain("Lãi này đang cao hơn thật, vì có ngày chưa trừ được:giá hoặc lượng dùng của Hành khô: 3 ngàytick công, giờ làm hoặc mức giờ của người làm: 1 ngày");
    expect(screen.getByText("Còn thiếu số")).toBeTruthy();
  });
  it("kỳ lỗ: nói lỗ, không hiện số âm", async () => {
    thamSo = "ky=tuan"; mo(() => ({ status: 200, body: tuan({ profit: lai({ profit_vnd: -400_000, profit_percent: -5, status: "missing", missing_days: 2 }), previous_profit: lai({ profit_vnd: -90_000, profit_percent: -1 }) }) }));
    await nhip(); fireEvent.click(screen.getByRole("button", { name: "Hiện Tiền đi đâu" }));
    expect((await khoi()).textContent).toContain("Lỗ thật còn nhiều hơn, vì 2 ngày còn thiếu số.");
    expect((await khoi()).textContent).toContain("Lỗ400.000 đ, kỳ trước lỗ 90.000 đ");
    expect((await khoi()).textContent).toContain("Lỗ400.000 đ");
    expect((await khoi()).textContent).not.toMatch(/-\d/);
  });
});

it("A3: dải chỉ có ô đã có nguồn; chạm thì tới phần", async () => {
  thamSo = "ky=tuan"; mo();
  const dai = within(await screen.findByRole("navigation", { name: /Số chính của kỳ/ }));
  expect(dai.getAllByRole("button").map((b) => b.textContent)).toEqual(["Bán7,6 trtăng 9%", "Lãi21%tiền bán", "Đơn37một ngày"]);
  fireEvent.click(dai.getByRole("button", { name: /^Lãi/ }));
  expect(await screen.findByRole("button", { name: "Ẩn Tiền đi đâu" })).toBeTruthy();
});

describe("A4: từng trạng thái", () => {
  it("đang tải: có chữ báo, chưa có số nào", async () => {
    thamSo = "ky=tuan"; mo(() => new Promise<Tra>(() => {}));
    expect(await screen.findByText("Đang đọc phần Nhìn chung…")).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: /Số chính/ })).toBeNull();
    expect((await khoi()).textContent).not.toMatch(/\d đ/);
  });
  it("lỗi: nói chưa đọc được, đọc lại được", async () => {
    thamSo = "ky=tuan"; let hong = true;
    mo(() => hong ? { status: 403, body: { code: "owner_only" } } : { status: 200, body: tuan() });
    expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được phần Nhìn chung. Chỉ chủ quán được xem trang này.");
    hong = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    expect(await nhip()).toBeTruthy();
  });
  it("ngày sai trên URL: báo ngày không hợp lệ, không bày số", async () => {
    thamSo = "ky=tuan&ngay=2026-13-40"; mo(() => ({ status: 400, body: { code: "invalid_request", field: "date" } }));
    expect((await screen.findByRole("alert")).textContent).toContain("Ngày không hợp lệ");
    expect(screen.queryByRole("region", { name: "Từng ngày" })).toBeNull();
  });
  it("chưa đọc được ngày bán hiện tại: nói vậy, không gọi cửa theo kỳ", async () => {
    thamSo = "ky=tuan"; const { goi } = mo(undefined, { status: 403, body: { code: "owner_only" } });
    expect((await screen.findByRole("alert")).textContent).toContain("Không đọc được ngày bán hiện tại");
    expect(goi.some((g) => g.startsWith("/owner-periods"))).toBe(false);
    expect(screen.getByText("Chưa đọc được kỳ")).toBeTruthy(); const lan = goi.length;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" })); await waitFor(() => expect(goi.slice(lan)).toEqual(["/owner-overview"]));
  });
  it("máy chưa bán lần nào, và kỳ trước ngày dùng máy: nói rõ, không ra 0 đồng", async () => {
    thamSo = "ky=tuan";
    const trong = { current: so(0, 0, null), profit: null, previous_profit: null, daily: [] };
    mo(() => ({ status: 200, body: tuan(trong, { sale_days: 0, first_sale_date: null, previous_comparable: false }) }));
    expect(await screen.findByText(/Máy chưa có hoá đơn nào/)).toBeTruthy();
    expect((await khoi()).textContent).not.toMatch(/0 đ/);
    expect(within(screen.getByRole("navigation", { name: /Số chính của kỳ/ })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Bán–chưa có"]);
    cleanup(); mo(() => ({ status: 200, body: tuan(trong, { sale_days: 0, first_sale_date: "2026-11-02", previous_comparable: false }) }));
    expect(await screen.findByText(/Số có từ 02\/11\/2026/)).toBeTruthy();
  });
  it("mới dùng máy, kỳ có đúng một ngày: nói số có từ ngày nào, chưa có kỳ trước đủ ngày; không gọi ngày nào là ít nhất", async () => {
    thamSo = "ky=tuan";
    mo(() => ({ status: 200, body: tuan({ daily: tuan().daily.slice(3, 4), change: { basis: "total", revenue_percent: null, order_percent: null, by_channel: [] } }, { sale_days: 1, first_sale_date: "2026-10-15", previous_comparable: false }) }));
    await nhip();
    expect(screen.getByText("1 ngày bán, số có từ 15/10")).toBeTruthy();
    expect((await khoi()).textContent).toContain("Chưa có kỳ trước đủ ngày để so.");
    expect(screen.queryByText(/Ít nhất/)).toBeNull();
    expect((await khoi()).textContent).not.toContain("Tuần trước");
    expect((await khoi()).textContent).not.toContain("kỳ trước 18%");
  });
  it("TKY-25: Bán qua đâu dùng đúng số backend; kênh không có đơn vẫn có dòng, không nói mỗi đơn 0 đ", async () => {
    thamSo = "ky=tuan&ngay=2026-10-16"; mo(); fireEvent.click(await within(await khoi()).findByRole("button", { name: "Hiện Bán qua đâu" }));
    expect(within(screen.getByRole("list", { name: "Bán qua đâu" })).getAllByRole("listitem").map((x) => x.textContent!.replace(/\s/g, " "))).toEqual([
      "Tại bàn (quét QR và nhân viên đặt hộ)120 đơn, mỗi đơn 41.000 đ, tăng 12%71%5,0 tr", "Web giao hàng40 đơn, mỗi đơn 39.500 đ, giảm 4%20%1,6 tr", "Web đến lấy25 đơn, mỗi đơn 35.500 đ9%900.000 đ", "Đặt trước qua điện thoạiChưa có đơn nào0%0 đ"]);
  });
  it("TKY-25 A2: năm cửa kia lỗi thì chỉ năm góc ấy báo, góc Bán hàng vẫn đủ câu", async () => {
    thamSo = "ky=tuan&ngay=2026-10-16"; mo(); const g = within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" }));
    expect(await g.findByText("5 góc chưa đủ số")).toBeTruthy();
    // Khối dựng sau đọc lại cửa vừa lỗi, nên đợi mọi góc dừng hẳn.
    await waitFor(() => expect(g.getAllByRole("listitem").map((x) => x.textContent!.replace(/\s/g, " "))).toEqual(["Bán hàngỔnTiền bán tăng 9%. Đang bán 1,5 tr một ngày.", ...["Khách", "Vận hành", "Con người", "Tài chính", "Kế toán"].map((t) => `${t}Chưa đọc đượcChạm để tới chỗ đọc lại.`)]));
    fireEvent.click(g.getByRole("button", { name: /^Kế toán/ })); await screen.findByRole("button", { name: "Ẩn Kế toán" });
    await waitFor(() => expect([document.activeElement?.tagName, document.activeElement?.textContent]).toEqual(["H2", "Kế toán"]));
  });
  it("hôm nay còn đang bán thì câu và nhãn góc Bán hàng nói số các ngày đã xong, không nói số dở dang", async () => {
    const goc = async (p: Partial<NhinChung>) => { cleanup(); mo(() => ({ status: 200, body: tuan(p) })); return within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" })); };
    thamSo = "ky=tuan&ngay=2026-10-16"; let g = await goc({ change: { basis: "total", revenue_percent: -46, order_percent: -40, by_channel: [] }, angle_basis: { to: "2026-10-15", percent: 5, missing_costs: false } });
    expect(await g.findByText("Tới hết 15/10, tiền bán tăng 5% so với kỳ trước. Hôm nay còn đang bán.")).toBeTruthy(); expect(g.queryByText(/46/)).toBeNull();
    g = await goc({ angle: "not_enough", angle_basis: { to: "2026-10-11", percent: null, missing_costs: false } }); expect(await g.findByText("Chưa có ngày nào bán xong để so. Hôm nay còn đang bán.")).toBeTruthy();
  });
  it("cửa món lỗi thì chạm góc Bán hàng tới khối Món, nơi có nút đọc lại", async () => {
    thamSo = "ky=tuan&ngay=2026-10-16"; mo(); const g = within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" }));
    await g.findByText("5 góc chưa đủ số"); fireEvent.click(g.getByRole("button", { name: /^Bán hàng/ })); await screen.findByRole("button", { name: "Ẩn Món khách thích" });
    await waitFor(() => expect([document.activeElement?.tagName, document.activeElement?.textContent]).toEqual(["H2", "Món khách thích"]));
  });
  it("TKY-25: góc để ý và góc chưa so được có nhãn riêng; kỳ trống thì không kể góc nào", async () => {
    thamSo = "ky=tuan&ngay=2026-10-16"; mo(() => ({ status: 200, body: tuan({ angle: "watch", change: { basis: "total", revenue_percent: -5, order_percent: -5, by_channel: [] } }) }));
    let g = within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" })); expect(await g.findByText("1 góc cần để ý")).toBeTruthy(); expect(g.getByText("Để ý")).toBeTruthy();
    cleanup(); mo(() => ({ status: 200, body: tuan({ angle: "not_enough", change: { basis: "total", revenue_percent: null, order_percent: null, by_channel: [] } }, { previous_comparable: false }) }));
    g = within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" })); expect(await g.findByText(/^Bán 1,5 tr một ngày\. Chưa có kỳ trước để so\.$/)).toBeTruthy(); expect(g.getByText("Chưa đủ số")).toBeTruthy(); expect(g.queryByText("Ổn")).toBeNull();
    cleanup(); mo(() => ({ status: 200, body: tuan({ daily: [], channels: [] }, { sale_days: 0 }) })); g = within(await screen.findByRole("region", { name: "Quán nhìn từ sáu góc" }));
    expect(await g.findByText("Kỳ này chưa có hoá đơn nào.")).toBeTruthy(); expect(g.queryByRole("list")).toBeNull();
  });
});

describe("TKY-17: thứ tự khối và bàn phím", () => {
  const cacKhoi = () => [...document.querySelectorAll<HTMLElement>("[data-khoi]")].map((x) => x.dataset.khoi);
  it("một cột thì đúng thứ tự đọc của bản mẫu; đủ rộng thì hai cột, mỗi cột sáu khối", async () => {
    thamSo = "ky=tuan"; mo(); await khoi();
    expect(cacKhoi()).toEqual(["nhin", "goc", "mon", "kh", "tt", "nl", "vh", "nk", "tc", "kt", "bh", "mr"]);
    cleanup(); const do_ = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 900 } as DOMRect);
    mo(); await khoi(); expect(cacKhoi()).toEqual(["nhin", "mon", "kh", "tt", "nl", "bh", "goc", "vh", "nk", "tc", "kt", "mr"]); do_.mockRestore();
  });
  it("đang đọc kỳ mới thì nút kỳ trước còn giữ focus", async () => {
    thamSo = "ky=tuan"; let dau = true;
    const { veLai } = mo(() => dau ? { status: 200, body: tuan() } : new Promise<Tra>(() => {}));
    await nhip(); const nut = screen.getByRole("button", { name: "Tuần trước" }); nut.focus(); fireEvent.click(nut);
    dau = false; thamSo = "ky=tuan&ngay=2026-10-11"; veLai(); await screen.findByText("Đang đọc phần Nhìn chung…");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tuần trước" })); expect(khoa("Tuần trước")).toBe(true);
  });
});
