// TKY-23: khối *Tài chính*. Số của mẫu cố ý không khớp phép cộng, để màn nào tự tính thì đỏ; riêng *Thử đổi một thứ* tính ở màn, số tay ở thu-doi-mot-thu.test.ts.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type TC = K["OwnerPeriodFinance"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan&ngay=2026-10-16") }));
afterEach(cleanup);

const LAI: K["OwnerPeriodProfit"] = { from: "2026-10-12", to: "2026-10-15", revenue_vnd: 12_000_000, expense_total_vnd: 9_000_000, profit_vnd: 3_100_000, profit_percent: 24, status: "provisional" } as K["OwnerPeriodProfit"];
const HV: NonNullable<TC["break_even"]> = { from: "2026-10-12", to: "2026-10-15", sale_days: 4, per_day_vnd: 2_142_857, orders_per_day: 41, sold_per_day_vnd: 3_000_000, fixed_per_day_vnd: 1_500_000, kept_percent: 70, reached_by: "09:30", lowest_day: { sale_date: "2026-10-13", revenue_vnd: 1_900_000, break_even_percent: 89 }, status: "provisional" };
const nang = (amount_vnd: number | null, revenue_percent: number | null, previous_percent: number | null, status: "final" | "provisional" | "missing" = "final") => ({ amount_vnd, revenue_percent, previous_percent, status });
const CHI: NonNullable<TC["costs"]> = { supplies: nang(3_600_000, 30, 28), wages: nang(2_400_000, 21, null), both_percent: 52, one_percent_month_vnd: 900_400, monthly: [], heaviest_month: null };
const nhip = (from: string, profit: number, pt: number) => ({ from, to: from, sale_days: 1, revenue_vnd: 3_000_000, profit_vnd: profit, profit_per_day_vnd: profit, profit_percent: pt, status: "final" as const });
const NHIP: TC["pace"] = { unit: "day", items: [nhip("2026-10-12", 900_000, 30), nhip("2026-10-13", -200_000, -7)], best_from: "2026-10-12", worst_from: "2026-10-13", loss_days: 1 };
const TIEN: NonNullable<TC["cash"]> = { from: "2026-10-12", to: "2026-10-15", profit_vnd: 3_100_000, steps: [{ code: "owner_wage", amount_vnd: 800_000 }, { code: "supplies_unused", amount_vnd: -500_000 }, { code: "prepayments", amount_vnd: 0 }], increase_vnd: 3_333_000, places: [{ code: "cash", amount_vnd: 2_000_000 }, { code: "bank", amount_vnd: 1_900_000 }, { code: "own_money", amount_vnd: -600_000 }], status: "missing" };
const DU: TC["forecast"] = { status: "estimated", sold_to: "2026-10-15", sold_vnd: 12_000_000, sold_days: 4, remaining_days: 3, per_day_vnd: 3_100_000, remaining_vnd: 9_300_000, revenue_vnd: 21_300_000, profit_vnd: 5_500_000, profit_status: "provisional", whole_previous: { revenue_vnd: 20_000_000, sale_days: 7, status: "on_pace", needed_per_day_vnd: 2_700_000 } };
const THU: NonNullable<TC["what_if"]> = { sale_days: 10, revenue_vnd: 30_000_000, supplies_vnd: 9_000_000, fixed_vnd: 15_000_000, portions: 1000, worker_day_vnd: 200_000, monthly_bills_vnd: 6_500_000, status: "final" };
const mau = (p: Partial<TC> = {}): TC => ({ period: dauKy(), angle: "ok", angle_basis: { to: "2026-10-16", percent: 24, missing_costs: false }, read_at: MOC, rules: { month_days: 30, forecast_days: 28, min_weekday_days: 3, min_cost_days_percent: 50 }, profit: LAI, break_even: HV, break_even_status: "known", costs: CHI, pace: NHIP, cash: TIEN, has_owner_wage: true, forecast: DU, what_if: THU, ...p });
const mo = (p?: Partial<TC>) => moKy({ finance: mau(p) });
async function moKhoi() { const k = await vungKhoi("Tài chính"); fireEvent.click(k.getByRole("button", { name: "Hiện Tài chính" })); return k; }
async function moPhan(ten: string) { const k = await moKhoi(); fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` })); return within(await k.findByRole("region", { name: ten })); }
const ds = (p: Awaited<ReturnType<typeof moPhan>>, name: string) => dongCuaDs(p.getByRole("list", { name })).map((x) => x!.replace(/\s/g, " "));

describe("Tài chính", () => {
  it("A1: hoà vốn bày đúng số backend, làm tròn nghìn, nói cả ngày kém nhất", async () => {
    const goi = mo(), k = await vungKhoi("Tài chính"); expect(await k.findByText(/^Bán .* một ngày là hoà vốn, đang bán /)).toBeTruthy(); expect(k.getByText("Lãi 24%")).toBeTruthy();
    const p = await moPhan("Bán bao nhiêu thì hoà vốn");
    expect(ds(p, "Mức hoà vốn")).toEqual(["Bán chừng này là hoà vốnMột ngày, khoảng 41 đơn2.143.000 đ", "Bán hay không vẫn phải chiMọi khoản trừ nguyên liệu, tính cho một ngày bán1.500.000 đ", "Bán 100.000 đ, trừ nguyên liệuPhần này để trả các khoản trên, dư ra mới là lãicòn 70.000 đ",
      "Thường đủ hoà vốn trướcTừ giờ ấy trở đi mới là lãi09:30", "Ngày bán ít nhấtthứ Ba 13/10, bán 1.900.000 đ89% mức hoà vốn"].map((x) => x.replace("thứ Ba", "Thứ Ba")));
    expect(p.getByText("Có khoản đang tạm tính, số còn thay đổi.")).toBeTruthy(); expect(p.getByText(/Chưa tính đồ hỏng phải thay và thuế\.$/)).toBeTruthy();
    expect(goi).toContain("/owner-periods/finance?period=week&date=2026-10-16");
  });
  it("chưa có ngày bán xong thì mọi phần nói chưa có số, không bày số 0", async () => {
    mo({ profit: null, break_even: null, break_even_status: "not_enough", costs: null, cash: null, what_if: null, pace: { unit: "day", items: [], best_from: null, worst_from: null, loss_days: 0 }, forecast: { ...DU, status: "not_enough", per_day_vnd: null, remaining_vnd: null, revenue_vnd: null, profit_vnd: null, profit_status: null, whole_previous: null } });
    const k = await moKhoi(); expect((await k.findAllByText(/Chưa (đủ|có) số/)).length).toBeGreaterThan(2); expect(k.queryByText(/(^|\s)0 đ/)).toBeNull();
    expect(k.queryByRole("button", { name: /Thử đổi một thứ|được bao nhiêu/ })).toBeNull();
  });
  it("bán không đủ tiền nguyên liệu thì nói đúng lý do, không bảo đi ghi thêm", async () => {
    mo({ break_even: null, break_even_status: "below_supplies" }); const p = await moPhan("Bán bao nhiêu thì hoà vốn"); expect(p.getByText(/^Tiền bán chưa đủ trả tiền nguyên liệu, nên/)).toBeTruthy(); expect(p.queryByText(/Cần có ngày bán xong/)).toBeNull();
  });
  it("A1: hai khoản nặng nhất và nhịp lãi dùng phần trăm, ngày lỗ của backend", async () => {
    mo(); let p = await moPhan("Hai khoản nặng nhất"); expect(ds(p, "Hai khoản nặng nhất")).toEqual([expect.stringMatching(/Kỳ trước 28%30%$/), expect.stringMatching(/^Tiền công người làm.*21%$/)]);
    expect(p.getByText("Cứ thêm 1% là mỗi tháng lãi bớt khoảng 900.000 đ.".replace(" đ", "\u00a0đ"), { normalizer: (s) => s.replace(/ đ/g, "\u00a0đ") })).toBeTruthy();
    cleanup(); mo(); p = await moPhan("Lãi lên xuống ra sao"); expect(ds(p, "Lãi theo nhịp")[1]).toMatch(/^Thứ Ba 13\/10Bán .*, lỗ 7%−200\.000 đ$/); expect(p.getByText("1 ngày bị lỗ. Kém nhất: Thứ Ba 13/10.")).toBeTruthy();
  });
  it("A2: từ lãi tới tiền thật, bỏ dòng 0 đồng; số thiếu thì nói; chưa đánh dấu công chủ quán thì chỉ đường", async () => {
    mo(); let p = await moPhan("Lãi có thành tiền trong tay không");
    expect(ds(p, "Từ lãi tới tiền").map((x) => x.match(/[+−]?[\d.]+ đ$/)![0])).toEqual(["3.100.000 đ", "+800.000 đ", "−500.000 đ", "3.333.000 đ"]); expect(ds(p, "Tiền nằm ở đâu")[2]).toMatch(/−600\.000 đ$/);
    expect(p.getByText(/^Còn khoản chưa ghi nên lãi thật ít hơn số này\./)).toBeTruthy(); expect(p.getByText(/^Máy chưa ghi lúc trả công/)).toBeTruthy(); expect(p.queryByRole("link", { name: "Mở Khoản chi" })).toBeNull();
    cleanup(); mo({ has_owner_wage: false }); p = await moPhan("Lãi có thành tiền trong tay không"); expect(p.getByRole("link", { name: "Mở Khoản chi" }).getAttribute("href")).toBe("/chu-quan/khoan-chi");
  });
  it("A4: ước hết kỳ nói đã vượt, đang kịp hay phải bán hơn", async () => {
    const t = DU.whole_previous!; mo(); let p = await moPhan("Hết tuần được bao nhiêu"); expect(p.getByText(/Giữ nhịp này là đủ\.$/)).toBeTruthy(); expect(p.getByText(/^Ước theo trung bình cùng thứ của 28 ngày/)).toBeTruthy();
    cleanup(); mo({ forecast: { ...DU, whole_previous: { ...t, status: "above_pace", needed_per_day_vnd: 4_000_000 } } }); p = await moPhan("Hết tuần được bao nhiêu"); expect(p.getByText(/phải bán 4\.000\.000.*cao hơn nhịp hiện nay\.$/)).toBeTruthy();
    cleanup(); mo({ forecast: { ...DU, whole_previous: { ...t, status: "passed", needed_per_day_vnd: null } } }); p = await moPhan("Hết tuần được bao nhiêu"); expect(p.getByText("Đã vượt cả tuần trước.")).toBeTruthy();
  });
  it("A4: thử đổi một thứ đổi câu trả lời, dừng ở biên, về lại được và không gọi máy chủ", async () => {
    const goi = mo(), p = await moPhan("Thử đổi một thứ"), kq = p.getByRole("status"), so = goi.length;
    expect(kq.textContent).toMatch(/^Hiện nay một tháng lãi 18/);
    fireEvent.click(p.getByRole("button", { name: "Thêm: Giá mỗi suất" })); expect(kq.textContent).toMatch(/^Một tháng lãi 21.*, thêm 3/); expect(ds(p, "Những thứ thử đổi được")[0]).toMatch(/\+1\.000 đ$/);
    for (let i = 0; i < 9; i++) fireEvent.click(p.getByRole("button", { name: "Thêm: Thêm người làm" }));
    expect(ds(p, "Những thứ thử đổi được")[3]).toMatch(/\+2 người$/); expect(p.getByRole("button", { name: "Thêm: Thêm người làm" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(p.getByRole("button", { name: "Về như hiện nay" })); expect(kq.textContent).toMatch(/^Hiện nay/); expect(goi).toHaveLength(so);
    cleanup(); mo({ what_if: { ...THU, worker_day_vnd: null, monthly_bills_vnd: null } }); const q = await moPhan("Thử đổi một thứ"); expect(dongCuaDs(q.getByRole("list"))).toHaveLength(3);
  });
  it("hôm nay còn đang bán thì góc Tài chính nói lãi của các ngày đã xong", async () => {
    mo({ angle_basis: { to: "2026-10-15", percent: 65, missing_costs: false } }); let g = await vungKhoi("Quán nhìn từ sáu góc"); expect(await g.findByText(/^Tới hết 15\/10, lãi 65%\. Bán .* một ngày là hoà vốn\.$/)).toBeTruthy();
    cleanup(); mo({ angle: "watch", angle_basis: { to: "2026-10-15", percent: 12, missing_costs: true } }); g = await vungKhoi("Quán nhìn từ sáu góc"); expect(await g.findByText(/^Tới hết 15\/10, lãi 12%, còn khoản chưa trừ\./)).toBeTruthy();
    cleanup(); mo({ angle: "watch", angle_basis: { to: "2026-10-15", percent: -3, missing_costs: false } }); g = await vungKhoi("Quán nhìn từ sáu góc"); expect(await g.findByText(/^Tới hết 15\/10, đang lỗ\./)).toBeTruthy();
    cleanup(); mo({ angle: "not_enough", angle_basis: { to: "2026-10-11", percent: null, missing_costs: false }, break_even: null }); g = await vungKhoi("Quán nhìn từ sáu góc"); expect(await g.findByText("Chưa có ngày nào bán xong để tính lãi.")).toBeTruthy();
  });
  it("TKY-17: năm thì nhịp lãi gọi đúng tên tháng", async () => {
    const thang = (from: string, to: string, lai: number) => ({ ...nhip(from, lai, 10), to, sale_days: 26 });
    mo({ pace: { unit: "month", items: [thang("2026-09-01", "2026-09-30", 300_000), thang("2026-10-01", "2026-10-15", 500_000)], best_from: "2026-10-01", worst_from: "2026-09-01", loss_days: 0 } });
    const k = await moKhoi(); expect(await k.findByText("Lãi cao nhất: Tháng 10")).toBeTruthy(); fireEvent.click(k.getByRole("button", { name: "Hiện Lãi lên xuống ra sao" }));
    expect(dongCuaDs(k.getByRole("list", { name: "Lãi theo nhịp" })).map((x) => x!.slice(0, 8).trim())).toEqual(["Tháng 92", "Tháng 10"]); expect(k.getByText(/Kém nhất: Tháng 9\.$/)).toBeTruthy(); expect(document.body.textContent).not.toContain("NaN");
  });
  it("TKY-17: ngày nào cũng lỗ thì không gọi ngày khá nhất là lãi", async () => {
    mo({ pace: { ...NHIP, items: [nhip("2026-10-12", -100_000, -3), nhip("2026-10-13", -200_000, -7)], loss_days: 2 } });
    const k = await moKhoi(); expect(await k.findByText("Lỗ ít nhất: Thứ Hai 12/10")).toBeTruthy(); expect(k.queryByText(/Lãi cao nhất/)).toBeNull();
  });
  it("TKY-17: thiếu gần hết số thì không kết luận hoà vốn, không khoe phần trăm lãi, không bảo ngày nào cũng có lãi", async () => {
    mo({ break_even: null, break_even_status: "not_enough", what_if: null, angle: "not_enough", profit: { ...LAI, profit_percent: 100, status: "missing" }, forecast: { ...DU, profit_status: "missing" },
      costs: { ...CHI, supplies: nang(4_000, 1, null, "missing") }, pace: { ...NHIP, loss_days: 0, items: [{ ...nhip("2026-10-12", 900_000, 100), status: "missing" }] } });
    const k = await moKhoi(); expect(await k.findByText("Chưa đủ số để nói bán bao nhiêu thì hoà vốn")).toBeTruthy(); expect(k.getByText("Còn thiếu số")).toBeTruthy(); expect(k.queryByText(/Lãi 100%/)).toBeNull();
    expect(k.getByText(/lấy 52% tiền bán, còn ngày thiếu số$/)).toBeTruthy(); expect(k.getByText(/^Khoảng .*, chưa đủ số để nói lãi$/)).toBeTruthy(); expect(k.queryByRole("button", { name: /Thử đổi một thứ/ })).toBeNull();
    fireEvent.click(k.getByRole("button", { name: "Hiện Bán bao nhiêu thì hoà vốn" })); expect(k.getByText(/^Cần nguyên liệu và tiền công có số ở ít nhất 50% ngày bán/)).toBeTruthy();
    fireEvent.click(k.getByRole("button", { name: "Hiện Lãi lên xuống ra sao" })); expect(k.getByText(/^Chưa thấy ngày nào lỗ, nhưng còn ngày thiếu số/)).toBeTruthy(); expect(k.queryByText(/Không ngày bán nào bị lỗ/)).toBeNull();
  });
  it("TKY-17: tiền giảm thì gọi là giảm, không bày số âm cạnh chữ tăng; đang lỗ thì nói lỗ thật còn nhiều hơn", async () => {
    mo({ cash: { ...TIEN, profit_vnd: -900_000, increase_vnd: -700_000 } }); const p = await moPhan("Lãi có thành tiền trong tay không");
    expect(ds(p, "Từ lãi tới tiền").at(-1)).toBe("Tiền giảm thật700.000 đ"); expect(p.getByText(/^Còn khoản chưa ghi nên lỗ thật còn nhiều hơn số này\./)).toBeTruthy();
  });
  it("TKY-25 A1: chạm góc Tài chính thì mở đúng phần, tiêu điểm tới tiêu đề", async () => { mo(); await chamGoc("Tài chính", /^Tài chínhỔnLãi \d+%.*Bán .* một ngày là hoà vốn\.$/, "Bán bao nhiêu thì hoà vốn"); });
});
