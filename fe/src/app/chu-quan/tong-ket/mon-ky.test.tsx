// TKY-05: khối *Món khách thích*. `movement` của mẫu cố ý không khớp phần trăm ở một món, nên màn tự đặt ngưỡng là đỏ.
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
let thamSo = "ky=tuan";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = "ky=tuan"; });
afterEach(cleanup);

const mon = (id: number, name: string, quantity: number, movement: K["OwnerPeriodDish"]["movement"], change_percent: number | null, nay = "11.0", cu: string | null = "10.5"): K["OwnerPeriodDish"] =>
  ({ id, name, quantity, movement, change_percent, per_sale_day: nay, base_per_sale_day: cu });
const thich = (kind: "combo" | "item", id: number, name: string, saved_accounts: number, sessions: number, reordered_sessions: number, reorder_percent: number | null): K["OwnerPeriodDishLike"] =>
  ({ kind, id, name, saved_accounts, sessions, reordered_sessions, reorder_percent });
const mau = (p: Partial<K["OwnerPeriodDishes"]> = {}): K["OwnerPeriodDishes"] => ({ period: dauKy(), movement_percent: 8, read_at: MOC,
  base: { from: "2026-10-05", to: "2026-10-09", sale_days: 5, comparable: true }, pace: { to: "2026-10-16", sale_days: 5 },
  combos: [mon(1, "Suất giò", 90, "up", 12), mon(2, "Suất trứng", 80, "flat", 9), mon(3, "Suất chay", 4, "new", null)],
  items: [mon(1, "Bánh cuốn", 400, "down", -9), mon(4, "Canh", 60, "down", -30), mon(5, "Chả", 1, "stopped", null), mon(6, "Giò", 0, "not_sold_before", null)],
  likes: [thich("combo", 1, "Suất giò", 12, 0, 0, null), thich("item", 1, "Bánh cuốn", 3, 60, 13, 22)], ...p });
const mo = (p?: Partial<K["OwnerPeriodDishes"]>) => moKy({ dishes: mau(p) });
const khoi = () => vungKhoi("Món khách thích");
async function moPhan(ten: string) {
  const k = await khoi(); fireEvent.click(k.getByRole("button", { name: `Hiện Món khách thích` }));
  fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` }));
  return within(await k.findByRole("region", { name: ten }));
}

describe("Món khách thích", () => {
  it("đọc đúng cửa theo kỳ và ngày; khối ẩn vẫn nói món bán nhiều nhất", async () => {
    thamSo = "ky=thang&ngay=2026-09-03"; const goi = mo();
    expect(await (await khoi()).findByText("Suất giò bán nhiều nhất, 90 suất")).toBeTruthy();
    expect(goi).toContain("/owner-periods/dishes?period=month&date=2026-09-03");
  });
  it("A1: hai nhóm theo thứ tự backend, số mỗi ngày và đổi so kỳ trước; ba dạng cùng dòng", async () => {
    mo(); const p = await moPhan("Bán được bao nhiêu");
    const suat = () => dongCuaDs(p.getByRole("group", { name: "Suất" }));
    expect(suat()).toEqual(["Suất giò11 một ngày, tăng 12%90", "Suất trứng11 một ngày, tăng 9%80", "Suất chay11 một ngày, mới bán4"]);
    expect(dongCuaDs(p.getByRole("group", { name: /^Từng món/ }))[2]).toBe("Chả11 một ngày, đã ngừng bán1");
    fireEvent.click(p.getByRole("button", { name: "Danh sách" }));
    expect(suat()[0]).toBe("Suất giò11 một ngày90tăng 12%");
    fireEvent.click(p.getByRole("button", { name: "Gọn" }));
    expect(suat()).toEqual(["Suất giò90", "Suất trứng80", "Suất chay4"]);
  });
  it("A2: lên xuống theo nhãn của backend, đổi nhiều trước; món mới và món ngừng không có phần trăm", async () => {
    mo(); const p = await moPhan("Món đang lên, đang xuống"), ds = (ten: string) => dongCuaDs(p.getByRole("list", { name: ten }));
    expect(ds("Đang lên")).toEqual(["Suất giòTừ 10,5 lên 11 suất một ngày+12%"]);
    expect(ds("Đang xuống")).toEqual(["CanhTừ 10,5 xuống 11 phần một ngày−30%", "Bánh cuốnTừ 10,5 xuống 11 phần một ngày−9%"]);
    expect(ds("Mới bán, đã ngừng").every((d) => !/\d%/.test(d!))).toBe(true);
    expect(p.getByText("Chỉ kể món đổi từ 8% mỗi ngày bán so với 05/10 tới 09/10.")).toBeTruthy();
  });
  it("A2: chưa có kỳ để so thì nói, không ra danh sách; năm thì nói cần hết tháng 3", async () => {
    const chua = { base: { from: "2026-10-05", to: "2026-10-09", sale_days: 0, comparable: false }, combos: [mon(1, "Suất giò", 90, "no_base", null, "11.0", null)], items: [] };
    mo(chua); expect((await moPhan("Món đang lên, đang xuống")).getByText(/Cần thêm một kỳ nữa/)).toBeTruthy();
    cleanup(); thamSo = "ky=nam"; mo({ ...chua, period: dauKy({ code: "year" }) });
    expect((await moPhan("Món đang lên, đang xuống")).getByText(/Cần bán hết tháng 3/)).toBeTruthy();
    expect(screen.queryByText(/NaN|null/)).toBeNull();
  });
  it("hôm nay đang bán dở thì nói số mỗi ngày tính tới đâu; chưa ngày nào xong thì không so, không ra số 0", async () => {
    mo({ pace: { to: "2026-10-15", sale_days: 4 } });
    expect((await moPhan("Món đang lên, đang xuống")).getByText("Số mỗi ngày tính tới 15/10, vì hôm nay chưa bán xong.")).toBeTruthy();
    cleanup(); mo({ pace: { to: "2026-10-11", sale_days: 0 }, combos: [{ ...mon(1, "Suất giò", 2, "no_base", null), per_sale_day: null }], items: [] });
    const p = await moPhan("Bán được bao nhiêu");
    expect(dongCuaDs(p.getByRole("group", { name: "Suất" }))).toEqual(["Suất giò2"]);
    expect(p.getByText(/chưa có ngày nào bán xong/)).toBeTruthy();
    expect((await khoi()).getByText("Chưa có ngày nào bán xong để so")).toBeTruthy();
  });
  it("suất kỳ này chưa bán mà món lẻ có bán thì tóm tắt nói món lẻ", async () => {
    mo({ combos: [mon(1, "Suất giò", 0, "down", -100)] });
    expect(await (await khoi()).findByText("Bánh cuốn bán nhiều nhất, 400 phần")).toBeTruthy();
  });
  it("A3: số khách lưu, phần trăm bàn gọi lại, và nói khách không chấm từng món", async () => {
    mo(); const p = await moPhan("Dấu hiệu khách thấy ngon");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["Suất giòChưa bàn nào gọi món này trong kỳ12khách đang lưu", "Bánh cuốn22% bàn gọi thêm lần nữa, 13 trên 60 bàn3khách đang lưu"]);
    expect(p.getByText(/không chấm từng món/)).toBeTruthy();
    cleanup(); mo({ likes: [] });
    expect((await moPhan("Dấu hiệu khách thấy ngon")).getByText(/Chưa có tài khoản khách nào lưu món/)).toBeTruthy();
  });
  it("lỗi thì chỉ khối này báo và đọc lại được; kỳ chưa bán thì nói vậy, không ra số 0", async () => {
    let hong = true;
    moKy({ dishes: () => hong ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: mau() } });
    const k = await khoi(); fireEvent.click(k.getByRole("button", { name: "Hiện Món khách thích" }));
    expect((await k.findByRole("alert")).textContent).toContain("Chưa đọc được món khách thích.");
    hong = false; fireEvent.click(k.getByRole("button", { name: "Đọc lại" }));
    expect(await k.findByRole("button", { name: "Hiện Bán được bao nhiêu" })).toBeTruthy();
    cleanup(); mo({ period: dauKy({ sale_days: 0 }), combos: [], items: [], likes: [] });
    expect(await (await khoi()).findByText("Kỳ này chưa có hoá đơn nào")).toBeTruthy();
  });
  it("TKY-25 A1: chạm góc Bán hàng thì mở đúng phần món, tiêu điểm tới tiêu đề", async () => {
    const so = { revenue: { table_session_vnd: 1, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 7_600_000 }, order_count: 185, revenue_per_sale_day_vnd: 1_520_000, revenue_per_order_vnd: 1, orders_per_sale_day: 37, by_channel: [] };
    const overview: K["OwnerPeriodOverview"] = { period: dauKy(), current: so, previous: so, change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] }, profit: null, previous_profit: null, daily: [], previous_daily: [], monthly: [], channels: [], angle: "ok", angle_basis: { to: "2026-10-16", percent: 9, missing_costs: false }, read_at: MOC };
    moKy({ dishes: mau(), overview }); await chamGoc("Bán hàng", /^Bán hàngỔnTiền bán tăng 9%/, "Món đang lên, đang xuống");
  });
});
