// TKY-12: khối *Quán chạy có trơn tru không*, ô *Chờ* của dải số và điều về vận hành ở *Đáng chú ý*. Số của mẫu cố ý không khớp phép cộng.
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type VH = K["OwnerPeriodOperations"];
type DK = K["OwnerPeriodCondition"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan") }));
afterEach(cleanup);

const dk = (code: DK["code"], snag_days: number, unrecorded_days: number, snag_dates: string[] = [], recordable = true): DK => ({ code, ok_days: 1, snag_days, unrecorded_days, snag_dates, recordable });
const so = (p: Partial<VH["current"]> = {}): VH["current"] => ({ days: 9, smooth_days: 4, snag_days: 2, incomplete_days: 3, peak_wait_minutes: "7.5", peak_wait_orders: 30, peak_untraced_orders: 2, long_wait_tables: 5, short_handed_days: 1,
  pause_minutes: null, cancelled_orders: null, refunds: 1, wrong_makes: 2, ...p });
const nep = (code: VH["habits"][number]["code"], kept_days: number) => ({ code, kept_days });
const mau = (p: Partial<VH> = {}): VH => ({ period: dauKy(), read_at: MOC, rules: { wait_minutes: 10, max_wait_tables: 3, peak_from: "07:00", peak_to: "09:00", condition_count: 7 }, current: so(), previous: so({ peak_wait_minutes: "8.0", long_wait_tables: 5, short_handed_days: 0 }),
  conditions: [dk("workers", 1, 2, ["2026-10-14"]), dk("waiting", 6, 0, ["2026-10-15", "2026-10-13", "2026-10-12", "2026-10-11"]), dk("cancellations", 0, 3, [], false), dk("refunds", 1, 0, ["2026-10-13"], false), dk("wrong_makes", 0, 0), dk("intake_pauses", 0, 0, [], false), dk("cash", 0, 3, [], false)],
  habits: [nep("minimum_set", 9), nep("enough_workers", 6), nep("supplies_used", 9), nep("wages", 8), nep("weather", 2), nep("cash", 9)], ...p });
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
  });
  it("A2: ô Chờ ở dải số và điều vận hành ở Đáng chú ý; thiếu số thì không khen", async () => {
    const n = { revenue: { table_session_vnd: 1, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 7_600_000 }, order_count: 185, revenue_per_sale_day_vnd: 1, revenue_per_order_vnd: 1, orders_per_sale_day: 37, by_channel: [] };
    const overview: K["OwnerPeriodOverview"] = { period: dauKy(), current: n, previous: n, change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] }, profit: null, previous_profit: null, daily: [], previous_daily: [], monthly: [], read_at: MOC };
    mo({}, { overview });
    const o = await screen.findByRole("button", { name: "Chờ: 7,5 phút, tới khối Quán chạy có trơn tru không" });
    expect(await screen.findByRole("button", { name: /^4 trên 9 ngày chạy trơn tru3 ngày chưa đủ số\. Vướng nhiều nhất/ })).toBeTruthy();
    fireEvent.click(o); expect(await screen.findByRole("button", { name: "Ẩn So với kỳ trước" })).toBeTruthy();
    cleanup(); mo({ current: so({ smooth_days: 0, snag_days: 0, incomplete_days: 9, peak_wait_minutes: null }) }, { overview });
    expect(await screen.findByRole("button", { name: /^Chưa đủ số để nói ngày nào trơn tru/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Chờ: .*chưa đo/ })).toBeTruthy();
  });
});
