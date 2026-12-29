// TKY-12: khối *Quán chạy có trơn tru không*, ô *Chờ* của dải số và điều về vận hành ở *Đáng chú ý*. Số của mẫu cố ý không khớp phép cộng.
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type VH = K["OwnerPeriodOperations"];
type DK = K["OwnerPeriodCondition"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan") }));
afterEach(cleanup);

const dk = (code: DK["code"], snag_days: number, unrecorded_days: number, snag_dates: string[] = [], recordable = true): DK => ({ code, ok_days: 1, snag_days, unrecorded_days, snag_dates, recordable });
const so = (p: Partial<VH["current"]> = {}): VH["current"] => ({ days: 9, smooth_days: 4, snag_days: 2, incomplete_days: 3, peak_wait_minutes: "7.5", peak_wait_orders: 30, peak_untraced_orders: 2, long_wait_tables: 5, short_handed_days: 1,
  pause_minutes: null, cancelled_orders: null, refunds: 1, wrong_makes: 2, ...p });
const nep = (code: VH["habits"][number]["code"], kept_days: number) => ({ code, kept_days });
// Số cố ý không khớp phép cộng: màn không được tự tính.
const khau = (code: K["OwnerPeriodStageCode"], minutes: string, weekday_minutes: string | null = null, weekend_minutes: string | null = null) => ({ code, minutes, weekday_minutes, weekend_minutes });
const chayBan: Pick<VH, "stages" | "tables" | "deliveries" | "outages"> = {
  stages: { orders: 30, weekday_orders: 20, weekend_orders: 10, wait_minutes: "7.5", weekday_minutes: "7.0", weekend_minutes: "8.5", slowest_code: "gap_banh", items: [khau("trang_banh", "2.5", "2.0", "3.5"), khau("gap_banh", "3.0", "3.0", "3.1"), khau("served", "1.0"), khau("unclear", "0.4")] },
  tables: { tables: 15, turns: 400, turns_per_table: "3.4", unclear_turns: 6, sit_minutes: 31, seated_days: 9, peak_days: 9, full_unknown_days: 0, peak_turns: "41.0", peak_capacity: "55.2", peak_percent: 74, near_full: false, full_days: 2, full_minutes: 12 },
  deliveries: { orders: 40, per_day: "8.0", timed_orders: 36, late_orders: 3, on_time_percent: 91, after_peak_orders: 5 },
  outages: { count: 2, minutes: 25, items: [{ date: "2026-10-16", from: "07:10", minutes: null }, { date: "2026-10-13", from: "08:00", minutes: 25 }] } };
const mau = (p: Partial<VH> = {}): VH => ({ period: dauKy(), angle: "watch", read_at: MOC, rules: { wait_minutes: 10, max_wait_tables: 3, peak_from: "07:00", peak_to: "09:00", condition_count: 7, near_full_percent: 90 }, current: so(), previous: so({ peak_wait_minutes: "8.0", long_wait_tables: 5, short_handed_days: 0 }),
  conditions: [dk("workers", 1, 2, ["2026-10-14"]), dk("waiting", 6, 0, ["2026-10-15", "2026-10-13", "2026-10-12", "2026-10-11"]), dk("cancellations", 0, 3, [], false), dk("refunds", 1, 0, ["2026-10-13"], false), dk("wrong_makes", 0, 0), dk("intake_pauses", 0, 0, [], false), dk("cash", 0, 3, [], false)],
  habits: [nep("minimum_set", 9), nep("enough_workers", 6), nep("supplies_used", 9), nep("wages", 8), nep("weather", 2), nep("cash", 9)], ...chayBan, ...p });
const mo = (p?: Partial<VH>, cua: Record<string, unknown> = {}) => moKy({ operations: mau(p), ...cua });
const TEN = "Quán chạy có trơn tru không", khoi = () => vungKhoi(TEN);
async function moPhan(ten: string) {
  const k = await khoi(); fireEvent.click(k.getByRole("button", { name: `Hiện ${TEN}` }));
  fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` }));
  return within(await k.findByRole("region", { name: ten }));
}
const hetThieu = { current: so({ smooth_days: 9, snag_days: 0, incomplete_days: 0 }), conditions: mau().conditions.map((c) => ({ ...c, snag_days: 0, unrecorded_days: 0, snag_dates: [] })) };

describe(TEN, () => {
  it("A1: còn ngày chưa đủ số thì nhãn không xanh; đủ hết và trơn tru hết mới xanh", async () => {
    const goi = mo(); const k = await khoi();
    expect((await k.findByText("Chưa đủ số")).className).not.toContain("success");
    expect(k.getByText("Vướng nhiều nhất: quá 3 bàn đợi từ 10 phút, 6 ngày")).toBeTruthy();
    expect(goi).toContain("/owner-periods/operations?period=week&date=2026-10-16");
    cleanup(); mo(hetThieu);
    expect((await (await khoi()).findByText("9/9 ngày")).className).toContain("success");
    cleanup(); mo({ ...hetThieu, current: so({ smooth_days: 8, snag_days: 1, incomplete_days: 0 }) });
    expect((await (await khoi()).findByText("8/9 ngày")).className).not.toContain("success");
  });
  it("A1: chỗ vướng xếp theo số ngày, mỗi ngày mở được sổ; ngày chưa đủ số nói thiếu gì và tới đâu để nhập", async () => {
    mo(); const p = await moPhan("Vướng ở đâu");
    expect(dongCuaDs(p.getByRole("list", { name: "Chỗ vướng" }))).toEqual(["Quá 3 bàn đợi từ 10 phútThứ Năm 15/10, Thứ Ba 13/10, Thứ Hai 12/10, Chủ nhật 11/10 và 2 ngày trước đó6 ngày", "Thiếu ngườiThứ Tư 14/101 ngày", "Có hoàn tiềnThứ Ba 13/101 ngày"]);
    expect(p.getByRole("link", { name: "Thứ Tư 14/10" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-14");
    expect(p.getByRole("heading", { name: "3 ngày chưa đủ số, vì còn thiếu" })).toBeTruthy();
    expect(dongCuaDs(p.getByRole("list", { name: "Còn thiếu" }))).toEqual(["Cần số tối thiểu của ngày và số người quầy khai ở màn QuầyĐặt số tối thiểu2 ngày", "Máy chưa có màn để ghi huỷ đơn3 ngày", "Chưa đếm két; máy chưa có màn đếm3 ngày"]);
    expect(p.getByRole("link", { name: "Đặt số tối thiểu" }).getAttribute("href")).toBe("/chu-quan/hom-nay#ban");
    expect(p.getByText(/Món làm sai chỉ biết khi quầy có ghi/)).toBeTruthy();
    cleanup(); mo(hetThieu);
    expect((await moPhan("Vướng ở đâu")).queryByRole("list", { name: "Còn thiếu" })).toBeNull();
  });
  it("A1: so kỳ trước; số chưa ghi không thành 0; hai kỳ khác số ngày thì không nói hơn kém về số lần", async () => {
    mo(); let p = await moPhan("So với kỳ trước"); const ds = () => dongCuaDs(p.getByRole("list"));
    expect(ds()).toEqual(["Phút chờ món giờ đông2 đơn không có lúc ra món, không tính. Kỳ trước 8 phút7,5 phúttốt hơn", "Bàn đợi từ 10 phútKỳ trước 5 bàn5 bànnhư cũ", "Ngày thiếu ngườiKỳ trước 0 ngày1 ngàykém hơn",
      "Dừng nhận đơnKỳ trước chưa ghiChưa ghi", "Đơn huỷKỳ trước chưa ghiChưa ghi", "Lần hoàn tiềnKỳ trước 1 lần1 lầnnhư cũ", "Làm sai mónKỳ trước 2 lần2 lầnnhư cũ"]);
    cleanup(); mo({ previous: so({ days: 7, short_handed_days: 0 }) }); p = await moPhan("So với kỳ trước");
    expect(ds()[2]).toBe("Ngày thiếu ngườiKỳ trước 0 ngày1 ngày"); expect(p.getByText(/số lần không so hơn kém/)).toBeTruthy();
    cleanup(); mo({ previous: null, current: so({ peak_wait_minutes: null }) }); p = await moPhan("So với kỳ trước");
    expect(ds()[0]).toBe("Phút chờ món giờ đông2 đơn không có lúc ra món, không tínhChưa ghi"); expect(p.getByText(/Chưa có kỳ trước để so/)).toBeTruthy();
  });
  it("A1: sáu nếp, nếp ít giữ nhất đứng đầu", async () => {
    mo(); const p = await moPhan("Sáu nếp giữ quán chạy đều");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["Ghi thời tiết2/9", "Đủ người trong giờ bán6/9", "Điền tiền công8/9", "Đặt số tối thiểu từ hôm trước9/9", "Ghi nguyên liệu đã dùng9/9", "Đếm két và đối soát9/9"]);
  });
  it("chưa ngày nào bán xong thì nói vậy, không ra bảng số 0", async () => {
    mo({ current: so({ days: 0, smooth_days: 0, snag_days: 0, incomplete_days: 0 }), conditions: [] });
    const k = await khoi(); expect(await k.findByText("Chưa có ngày nào bán xong để tính")).toBeTruthy();
    fireEvent.click(k.getByRole("button", { name: `Hiện ${TEN}` }));
    expect(k.queryByRole("region", { name: "Vướng ở đâu" })).toBeNull();
    // Mất điện sáng nay thì vẫn phải thấy.
    expect(k.getByRole("region", { name: "Điện, mạng, đồ nghề" })).toBeTruthy();
  });
  it("A2: ô Chờ ở dải số và điều vận hành ở Đáng chú ý; thiếu số thì không khen", async () => {
    const n = { revenue: { table_session_vnd: 1, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 7_600_000 }, order_count: 185, revenue_per_sale_day_vnd: 1, revenue_per_order_vnd: 1, orders_per_sale_day: 37, by_channel: [] };
    const overview: K["OwnerPeriodOverview"] = { period: dauKy(), current: n, previous: n, change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] }, profit: null, previous_profit: null, daily: [], previous_daily: [], monthly: [], channels: [], angle: "ok", angle_basis: { to: "2026-10-16", percent: 9, missing_costs: false }, read_at: MOC };
    mo({}, { overview });
    const o = await screen.findByRole("button", { name: "Chờ: 7,5 phút, tới khối Quán chạy có trơn tru không" });
    expect(await screen.findByRole("button", { name: /^4 trên 9 ngày chạy trơn tru3 ngày chưa đủ số\. Vướng nhiều nhất/ })).toBeTruthy();
    fireEvent.click(o); expect(await screen.findByRole("button", { name: "Ẩn So với kỳ trước" })).toBeTruthy();
    cleanup(); mo({ current: so({ smooth_days: 0, snag_days: 0, incomplete_days: 9, peak_wait_minutes: null }) }, { overview });
    expect(await screen.findByRole("button", { name: /^Chưa đủ số để nói ngày nào trơn tru/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Chờ: .*chưa đo/ })).toBeTruthy();
  });
});

describe("TKY-21", () => {
  /** Dòng tóm tắt chỉ có khi phần đang gập. */
  const tomPhan = async (chu: string) => { const k = await khoi(); fireEvent.click(k.getByRole("button", { name: `Hiện ${TEN}` })); expect(await k.findByText(chu)).toBeTruthy(); cleanup(); };
  const dong = async (ten: string, ds = ten) => dongCuaDs((await moPhan(ten)).getByRole("list", { name: ds }));
  it("A1: phút chờ theo khâu, ngày thường và cuối tuần riêng; chưa rõ khâu thì nói ra", async () => {
    mo(); await tomPhan("Lâu nhất: gấp bánh, xếp đĩa, 3 phút");
    mo(); expect(await dong("Chậm ở khâu nào", "Phút chờ theo khâu")).toEqual(["Tráng bánhNgày thường 2, cuối tuần 3,5 phút2,5 phút", "Gấp bánh, xếp đĩaNgày thường 3, cuối tuần 3,1 phút3 phút", "Mang ra bàn1 phút", "Chưa rõ khâu nào0,4 phút"]);
    const k = await khoi();
    expect(k.getByText(/không chia đoán/)).toBeTruthy(); expect(k.getByText("7,5 phút")).toBeTruthy();
  });
  it("A1: không đơn nào đo được thì không bày 0 phút", async () => {
    const p = { stages: { ...chayBan.stages, orders: 0, wait_minutes: null, slowest_code: null, items: [] } };
    mo(p); await tomPhan("Chưa đo được");
    mo(p); expect((await moPhan("Chậm ở khâu nào")).queryByRole("list")).toBeNull();
  });
  it("A2: bàn, phút ngồi, sức chứa theo số bàn của backend; nói rõ là ước lượng", async () => {
    mo(); expect(await dong("Bàn và lượt khách")).toEqual(["Khách ngồi trung bìnhTừ lúc mở bàn trên máy tới lúc ra hoá đơn31 phút", "Từ 07:00 tới 09:0015 bàn đón được nhiều nhất khoảng 55,2 lượt, đang đón 4174%sức chứa", "Ngày có lúc kín hết bànMỗi ngày như vậy kín khoảng 12 phút2 ngày"]);
    const k = await khoi(); expect(k.getByText(/Sức chứa là ước lượng/).textContent).toContain("6 lượt nhập bù"); expect(k.getByText("Giờ đông vẫn còn chỗ.")).toBeTruthy(); expect(k.getByText(/bỏ đi: chưa ghi/)).toBeTruthy();
    cleanup(); mo({ tables: { ...chayBan.tables, near_full: true } });
    expect((await moPhan("Bàn và lượt khách")).getByText(/gần hết chỗ/)).toBeTruthy();
  });
  it("A2: ngày ghi sổ giấy không bị nói là vắng: tính trên ngày đủ giờ ngồi, ngày kín chưa biết thì nói chưa đủ số", async () => {
    mo({ tables: { ...chayBan.tables, peak_days: 7, full_unknown_days: 2 } }); let p = await moPhan("Bàn và lượt khách");
    expect(p.getByText("Giờ đông vẫn còn chỗ. Tính trên 7 ngày biết đủ giờ ngồi, trong 9 ngày có khách ngồi.")).toBeTruthy(); expect(p.getByText("Mỗi ngày như vậy kín khoảng 12 phút. 2 ngày chưa biết, vì có lượt không ghi giờ ngồi")).toBeTruthy();
    cleanup(); mo({ tables: { ...chayBan.tables, sit_minutes: null, peak_days: 0, peak_turns: null, peak_capacity: null, peak_percent: null, full_days: 0, full_minutes: null, full_unknown_days: 9 } }); p = await moPhan("Bàn và lượt khách");
    expect(p.getByText("Chưa đủ số để nói giờ đông còn chỗ hay không.")).toBeTruthy(); expect(p.queryByText(/còn bàn trống|vẫn còn chỗ/)).toBeNull(); expect(p.queryByText("0 ngày")).toBeNull();
  });
  it("A3: giao đúng hẹn; đơn không biết giờ thì không gọi là đúng hẹn", async () => {
    mo(); await tomPhan("91% đơn tới đúng hẹn");
    mo(); expect(await dong("Giao hàng")).toEqual(["Đơn giao tận nơiMỗi ngày 8, cả đơn đặt qua điện thoại40 đơn", "Muộn hơn giờ hẹn4 đơn không có giờ hẹn hay giờ giao, không tính3 đơn", "Đặt giờ đông, hẹn từ 09:005 đơn"]);
    expect((await khoi()).getByText(/nộp tiền.*chưa ghi/)).toBeTruthy();
    cleanup(); const p = { deliveries: { ...chayBan.deliveries, timed_orders: 0, late_orders: 0, on_time_percent: null } };
    mo(p); await tomPhan("40 đơn, chưa biết đúng hẹn hay muộn");
    mo(p); expect((await moPhan("Giao hàng")).getByText("Chưa đo được")).toBeTruthy();
  });
  it("mất điện chưa khép thì không bày số phút; việc định kỳ chỉ ở kỳ đang chạy, lỗi thì nói lỗi", async () => {
    const viec = { recurring_task_id: 1, name: "Rửa nồi tráng", interval_days: 14, status: "due", last_completion_id: 9, last_done_date: "2026-10-02", due_date: "2026-10-16", days_overdue: 0 };
    mo({}, { "/recurring-tasks": { tasks: [viec], due_count: 1, read_at: MOC } });
    const v = await moPhan("Điện, mạng, đồ nghề");
    expect(dongCuaDs(v.getByRole("list", { name: "Các lần mất điện, mất mạng" }))).toEqual(["Thứ Sáu 16/10Từ 07:10Chưa khép", "Thứ Ba 13/10Từ 08:0025 phút"]);
    expect(dongCuaDs(await v.findByRole("list", { name: "Việc định kỳ" }))).toEqual(["Rửa nồi trángLần trước 02/10/2026Đến hẹn"]);
    cleanup(); mo(); expect((await (await moPhan("Điện, mạng, đồ nghề")).findByRole("alert")).textContent).toContain("Chưa đọc được việc định kỳ");
    cleanup(); const goi = mo({ period: dauKy({ from: "2026-10-05", to: "2026-10-11", end: "2026-10-11" }) }, { "/recurring-tasks": { tasks: [viec], due_count: 1, read_at: MOC } });
    expect((await moPhan("Điện, mạng, đồ nghề")).queryByText("Việc định kỳ")).toBeNull(); expect(goi).not.toContain("/recurring-tasks");
  });
  it("TKY-25 A1: chạm góc Vận hành thì mở đúng phần, tiêu điểm tới tiêu đề", async () => { mo(); await chamGoc("Vận hành", /^Vận hànhĐể ý4 trên 9 ngày trơn tru\. 3 ngày chưa đủ số\. Khách chờ 7,5 phút giờ đông\.$/, "Chậm ở khâu nào"); cleanup(); mo({ angle: "not_enough", current: so({ smooth_days: 0, snag_days: 0, incomplete_days: 9 }) }); await chamGoc("Vận hành", /^Vận hànhChưa đủ sốChưa đủ số để nói ngày nào trơn tru\. Khách chờ/, "Chậm ở khâu nào"); });
});
