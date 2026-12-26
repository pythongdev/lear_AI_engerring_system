// TKY-06: khối *Thời tiết, thứ và giờ*.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type Nhip = K["OwnerPeriodRhythm"];
let thamSo = "ky=tuan";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = "ky=tuan"; });
afterEach(cleanup);

const GIO = ["06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"];
const troi = (code: K["OwnerPeriodWeather"]["code"], days: number, tien: number | null, p: number | null, giao: number | null): K["OwnerPeriodWeather"] =>
  ({ code, days, revenue_per_day_vnd: tien, revenue_percent: p, delivery_percent: giao });
const mau = (p: Partial<Nhip> = {}): Nhip => ({ period: dauKy(), read_at: MOC, slot_starts: GIO,
  sample: { from: "2026-09-18", to: "2026-10-15", sale_days: 26, days_without_weather: 4, min_weather_days: 3 },
  weather: [troi("nang", 15, 5_200_000, 0, 2), troi("mua", 6, 4_100_000, -12, 18), troi("ret", 2, null, null, null)],
  weekdays: [1, 2, 3, 4, 5, 6, 7].map((weekday) => weekday === 3 ? { weekday, days: 0, revenue_per_day_vnd: null, orders: [] }
    : { weekday, days: 4, revenue_per_day_vnd: weekday * 1_000_000, orders: GIO.map((_, i) => i === 3 ? weekday + 10 : 1) }),
  busiest_weekday: 7, busiest_slot: { weekday: 7, start: "07:30", orders: 17 }, peak_from: "07:00", peak_to: "08:30", quiet_from: "10:00", ...p });
const mo = (p?: Partial<Nhip>) => moKy({ rhythm: mau(p) });
const TEN = "Thời tiết, thứ và giờ", khoi = () => vungKhoi(TEN);
async function moPhan(ten: string) {
  const k = await khoi(); fireEvent.click(k.getByRole("button", { name: `Hiện ${TEN}` }));
  fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` }));
  return within(await k.findByRole("region", { name: ten }));
}

describe("Thời tiết, thứ và giờ", () => {
  it("đọc đúng cửa; khối ẩn nói ngày mưa và thứ đông nhất; chưa đủ ngày mưa thì nói giờ", async () => {
    const goi = mo();
    expect(await (await khoi()).findByText("Ngày mưa bán ít hơn 12%, đông nhất Chủ nhật")).toBeTruthy();
    expect(goi).toContain("/owner-periods/rhythm?period=week&date=2026-10-16");
    cleanup(); mo({ weather: [troi("mua", 2, null, null, null)] });
    expect(await (await khoi()).findByText("Đông nhất Chủ nhật, giờ đông từ 07:00 tới 08:30")).toBeTruthy();
  });
  it("A1: mỗi loại thời tiết có số ngày, tiền mỗi ngày, lệch cùng thứ; dưới 3 ngày thì không có phần trăm", async () => {
    mo(); const p = await moPhan("Thời tiết ảnh hưởng thế nào");
    expect(dongCuaDs(p.getByRole("list")).map((s) => s!.replace(/\u00a0/g, " "))).toEqual(["Nắng15 ngày, mỗi ngày bán 5.200.000 đnhư thường", "Mưa6 ngày, mỗi ngày bán 4.100.000 đ−12%", "RétMới có 2 ngày, chưa đủ để nói"]);
    expect(p.getByText("Ngày mưa tiền bán giảm 12%, đơn giao tăng 18%.")).toBeTruthy();
    expect(p.getByText(/4 ngày chưa ai ghi thời tiết/)).toBeTruthy();
  });
  it("A2: trung bình theo thứ, bỏ thứ không bán; kỳ tuần nói rõ khoảng ngày đã tính, kỳ khác thì không", async () => {
    mo(); const p = await moPhan("Thứ nào đông");
    expect(dongCuaDs(p.getByRole("list"))).toHaveLength(6);
    expect(p.getByText("Trung bình một ngày, trên 26 ngày bán từ 18/09 tới 15/10.")).toBeTruthy();
    cleanup(); thamSo = "ky=thang"; mo({ period: dauKy({ code: "month" }) });
    expect((await moPhan("Thứ nào đông")).getByText("Trung bình một ngày, trên 26 ngày bán trong kỳ.")).toBeTruthy();
  });
  it("A3: lưới là bảng có tiêu đề hàng và cột, ô nào cũng có số", async () => {
    mo(); const p = await moPhan("Giờ nào đông"), bang = within(p.getByRole("table", { name: "Số đơn trung bình mỗi nửa giờ theo thứ" }));
    expect(bang.getAllByRole("columnheader").map((c) => c.textContent!.slice(0, 5))).toEqual(["Thứ", ...GIO]);
    expect(bang.getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["T2", "T3", "T5", "T6", "T7", "CN"]);
    expect(bang.getAllByRole("cell").every((c) => /^\d+$/.test(c.textContent!))).toBe(true);
    expect(p.getByText(/Đông nhất từ 07:00 tới 08:30/)).toBeTruthy();
  });
  it("sáng thứ Hai tuần chưa có hoá đơn vẫn bày số của các ngày trước đó", async () => {
    mo({ period: dauKy({ sale_days: 0 }) });
    expect(await (await khoi()).findByText("Ngày mưa bán ít hơn 12%, đông nhất Chủ nhật")).toBeTruthy();
    cleanup(); mo({ period: dauKy({ sale_days: 0 }), sample: { ...mau().sample, sale_days: 0 } });
    expect(await (await khoi()).findByText("Kỳ này chưa có hoá đơn nào")).toBeTruthy();
  });
  it("chưa ngày nào bán xong thì nói vậy, không ra bảng", async () => {
    mo({ sample: { ...mau().sample, sale_days: 0 }, weather: [], busiest_weekday: null, busiest_slot: null, peak_from: null, peak_to: null, quiet_from: null });
    const k = await khoi(); fireEvent.click(await k.findByRole("button", { name: `Hiện ${TEN}` }));
    expect(await k.findByText(/Hôm nay được tính từ 11:00/)).toBeTruthy();
    expect(k.queryByRole("table")).toBeNull();
  });
});
