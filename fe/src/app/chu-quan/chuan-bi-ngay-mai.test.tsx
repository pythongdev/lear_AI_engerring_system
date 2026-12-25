// TQ3-14: *Chuẩn bị ngày mai* — sáu dòng, sáu ngăn, nhãn *Còn N việc* đếm đúng ba thứ. Nguồn lỗi không bao giờ thành *Đã xong* hay số 0.
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { ChuanBiNgayMai, type MaNganMai } from "./_components/chuan-bi-ngay-mai";
import { useTongQuan } from "./_components/du-lieu-tong-quan";
import { DANG_BAN, dem, hen, HET_GIO, LOI, mo, NGAY, nghi, soKy, tongKet, tongQuan, viec } from "./tong-quan.test-utils";

type K = components["schemas"];
function Khoi() {
  const [ngan, setNgan] = useState<MaNganMai | null>(null);
  return <ChuanBiNgayMai tongQuan={useTongQuan()} mo={ngan} doiMo={setNgan} />;
}
afterEach(cleanup);

// NGAY 2026-10-19 là thứ Hai ⇒ ngày mai 2026-10-20, thứ Ba.
const MAI = "2026-10-20";
const mua = (p: Partial<K["PeriodPurchaseTotal"]> = {}) => ({ item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0, ...p });
const thu = (supply_item_id: number, name: string, suggested_quantity: string | null): K["OwnerPeriodSummary"]["supply"][number] => ({ supply_item_id, name, purchase_unit: "kg",
  purchased_in_period: "0", used_in_period: "0", balance: "5", check_reminder: false, usage_estimate: { status: "ready", usage_days: 7, used_in_window: "7", days_left: "2.0" },
  target_days: 3, target_days_is_default: true, suggested_quantity, unit_price_vnd: 1000, estimated_cost_vnd: null });
const ky = (m = mua(), p: Partial<K["OwnerPeriodSummary"]> = {}) => tongKet({ purchase_total: m,
  current: soKy({ sold_components: [{ menu_component_id: 1, name: "Bánh cuốn", quantity: 612 }],
    best_sellers: { items: [{ menu_item_id: 1, name: "Suất trứng", quantity: 40, is_portion: true }], combos: [] } }), ...p });
const mon = (p: Partial<K["NextDayPrep"]> = {}): K["NextDayPrep"] => ({ sale_date: MAI, sample_dates: ["2026-09-22", "2026-09-29", "2026-10-06", "2026-10-13"], days_counted: 3,
  components: [{ menu_component_id: 1, name: "Bánh cuốn", average_quantity: 1180 }, { menu_component_id: 2, name: "Trứng chín", average_quantity: 60 },
    { menu_component_id: 3, name: "Trứng tái", average_quantity: 9 }, { menu_component_id: 4, name: "Giò", average_quantity: 31 }],
  items: [{ menu_item_id: 1, name: "Suất trứng", is_portion: true, average_quantity: 55 }, { menu_item_id: 2, name: "Canh", is_portion: false, average_quantity: 0 }],
  combos: [{ menu_combo_id: 7, name: "Combo sáng", average_quantity: 2 }], read_at: DANG_BAN, ...p });
const chuaTinh = mon({ days_counted: 0, components: mon().components.map((c) => ({ ...c, average_quantity: null })), items: mon().items.map((c) => ({ ...c, average_quantity: null })),
  combos: mon().combos.map((c) => ({ ...c, average_quantity: null })) });
const nhip = (sale_date: string, p: Partial<K["DayRhythm"]> = {}): K["DayRhythm"] => ({ sale_date, sample_dates: ["2026-09-22", "2026-09-29", "2026-10-06", "2026-10-13"], days_counted: 4, slots: [],
  peak_from: "07:30", peak_to: "08:30", quiet_from: "09:30", day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: DANG_BAN, ...p });
const dat = (n: [number, number] | null): K["DailyMinimumOfDay"] => ({ sale_date: MAI, read_at: DANG_BAN,
  daily_minimum: n && { sale_date: MAI, minimum_banh: n[0], minimum_workers: n[1], person_id: 1, created_at: DANG_BAN } });
// Mọi thứ đã xong: không phải mua, không ai báo nghỉ, đã đặt số tối thiểu.
const xong = { "/owner-period-summary": ky(), "/leave-notices": { leave_notices: [] }, "/next-day-prep": mon(), "/day-rhythm": nhip(MAI), "/assigned-tasks": { assigned_tasks: [] },
  "/arrival-notices": { arrival_notices: [] }, [`/daily-minimums/${MAI}`]: dat([1300, 4]) };
const khoi = async () => screen.findByRole("region", { name: "Chuẩn bị ngày mai" });
const chu = (e: Element) => e.textContent?.replace(/ /g, " ");
const dong = async () => within(await khoi()).findAllByRole("button");
const doiXong = async () => waitFor(async () => expect(chu(await khoi())).not.toMatch(/Đang đọc/));
const moDong = async (ten: RegExp, ngan: string) => {
  await doiXong();
  const nut = within(await khoi()).getByRole("button", { name: ten });
  nut.focus();
  fireEvent.click(nut);
  return { nut, ngan: within(await screen.findByRole("dialog", { name: ngan })) };
};
const dongNgan = async (ngan: ReturnType<typeof within>, nut: HTMLElement) => {
  fireEvent.click(ngan.getByRole("button", { name: "Đóng" }));
  await waitFor(() => expect(document.activeElement).toBe(nut));
};

describe("A1 — sáu dòng", () => {
  it("số và chữ của từng dòng theo đúng nguồn; ngày mai là sale_date cộng một", async () => {
    const goi = mo(<Khoi />, { ...xong, "/owner-period-summary": ky(mua({ item_count: 5, total_vnd: 1_250_000, unpriced_count: 1, uncomputed_count: 2 })),
      // Người 4 nghỉ ngày mai; người 3 nghỉ hôm nay, người 2 đã huỷ: không tính.
      "/leave-notices": { leave_notices: [nghi(4, MAI), nghi(3, NGAY), { ...nghi(2, MAI), cancelled_at: DANG_BAN }] },
      "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", false, "2026-10-20T04:00:00Z"), viec(2, 2, "Chị Lan", false, "2026-10-19T23:30:00Z"), viec(3, 2, "Chị Lan", false)] } });
    await doiXong();
    const tong = (await dong()).map(chu);
    expect(tong[0]).toBe("Mua 5 thứKhoảng 1.250.000 đ, chưa kể 1 thứ chưa có giá. 2 thứ chưa tính được");
    expect(tong[1]).toMatch(/^3 trong 4 người đi làm.+ báo nghỉ$/);
    expect(tong.slice(2)).toEqual([
      "Khoảng 1.180 bánh, 69 trứng, 31 giòTheo 3 Thứ Ba gần nhất có bán", "Thường đông nhất 07:30–08:30Vắng từ 09:30",
      "2 việc đã giaoViệc sớm nhất phải xong lúc 06:30", "Số tối thiểu1.300 bánh và trứng, 4 người",
    ]);
    expect(dem(goi, `/daily-minimums/${MAI}`)).toHaveLength(1);
  });

  it("chưa có ngày mẫu: nói chưa có ngày để tính, không bày số 0", async () => {
    mo(<Khoi />, { ...xong, "/next-day-prep": chuaTinh, "/day-rhythm": nhip(MAI, { days_counted: 0, peak_from: null, peak_to: null, quiet_from: null }) });
    await doiXong();
    const tong = (await dong()).map(chu);
    expect(tong[2]).toBe("Món nên chuẩn bịChưa có ngày để tính");
    expect(tong[3]).toBe("Giờ đông, giờ vắngChưa có ngày để tính");
  });

  it("từng nguồn lỗi: đúng dòng ấy nói chưa đọc được và không mở được, dòng khác vẫn đủ", async () => {
    for (const [nguon, i, cau] of [["/owner-period-summary", 0, "Chưa đọc được thứ cần mua"], ["/leave-notices", 1, "Chưa đọc được người làm ngày mai"], ["/next-day-prep", 2, "Chưa đọc được món nên chuẩn bị"],
      ["/day-rhythm", 3, "Chưa đọc được giờ đông của ngày mai"], ["/assigned-tasks", 4, "Chưa đọc được việc giao"], [`/daily-minimums/${MAI}`, 5, "Chưa đọc được số tối thiểu của ngày mai"]] as const) {
      mo(<Khoi />, { ...xong, [nguon]: LOI });
      await doiXong();
      const ds = await dong();
      expect(chu(ds[i])).toBe(cau);
      expect(ds.filter((b) => chu(b)?.startsWith("Chưa đọc được"))).toHaveLength(1);
      if (nguon !== "/day-rhythm") expect((ds[i] as HTMLButtonElement).disabled).toBe(true);
      cleanup();
    }
  });
});

describe("A2 — nhãn Còn N việc", () => {
  const co = { mua: { "/owner-period-summary": ky(mua({ item_count: 1, total_vnd: 1 })) }, nghi: { "/leave-notices": { leave_notices: [nghi(4, MAI)] } }, dat: { [`/daily-minimums/${MAI}`]: dat(null) } };
  it.each([
    ["không còn gì", {}, "Đã xong"], ["mua", co.mua, "Còn 1 việc"], ["nghỉ", co.nghi, "Còn 1 việc"], ["chưa đặt", co.dat, "Còn 1 việc"],
    ["mua, nghỉ", { ...co.mua, ...co.nghi }, "Còn 2 việc"], ["mua, chưa đặt", { ...co.mua, ...co.dat }, "Còn 2 việc"], ["nghỉ, chưa đặt", { ...co.nghi, ...co.dat }, "Còn 2 việc"],
    ["cả ba", { ...co.mua, ...co.nghi, ...co.dat }, "Còn 3 việc"],
    ["việc giao và món không tính", { "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", false, "2026-10-20T04:00:00Z")] }, "/next-day-prep": LOI }, "Đã xong"],
    ["lỗi nguồn mua", { "/owner-period-summary": LOI }, "Chưa đọc đủ"], ["lỗi nguồn báo nghỉ", { "/leave-notices": LOI }, "Chưa đọc đủ"], ["lỗi nguồn hồ sơ", { "/staff-profiles": LOI }, "Chưa đọc đủ"],
    ["lỗi nguồn số tối thiểu", { [`/daily-minimums/${MAI}`]: LOI }, "Chưa đọc đủ"], ["lỗi một nguồn, còn việc ở nguồn khác", { ...co.mua, "/leave-notices": LOI }, "Còn ít nhất 1 việc"],
  ])("%s", async (_ten, doi, nhan) => {
    mo(<Khoi />, { ...xong, ...doi });
    await doiXong();
    const dau = (await khoi()).querySelector("h2")!.parentElement!;
    expect(chu(dau)).toBe(`Chuẩn bị ngày mai${nhan}`);
  });
});

describe("A3 — các ngăn", () => {
  it("món: hôm nay · mai cho bếp làm và khách gọi; đang bán ghi giờ đọc; gợi ý, chủ quán quyết", async () => {
    mo(<Khoi />, xong);
    const { nut, ngan } = await moDong(/^Khoảng 1\.180 bánh/, "Món nên chuẩn bị");
    const bang = (ten: string) => within(ngan.getByRole("table", { name: ten })).getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent));
    expect(bang("Bếp làm")).toEqual([["Bếp làm", "Tới 08:40", "Mai"], ["Bánh cuốn", "612", "1.180"], ["Trứng chín", "0", "60"], ["Trứng tái", "0", "9"], ["Giò", "0", "31"]]);
    expect(bang("Khách gọi")).toEqual([["Khách gọi", "Tới 08:40", "Mai"], ["Suất trứng", "40", "55"], ["Canh", "0", "0"], ["Combo sáng", "0", "2"]]);
    expect(ngan.getByText(/Gợi ý, chủ quán quyết\./)).toBeTruthy();
    await dongNgan(ngan, nut);
  });

  it("món: null là Chưa có ngày để tính; tổng kết ngày lỗi thì cột hôm nay nói chưa đọc được, không thành 0; hết giờ ghi Hôm nay", async () => {
    mo(<Khoi />, { ...xong, "/next-day-prep": chuaTinh, "/owner-period-summary": LOI, "/owner-overview": tongQuan({ read_at: HET_GIO }) });
    const { ngan } = await moDong(/^Món nên chuẩn bị/, "Món nên chuẩn bị");
    const hang = within(ngan.getByRole("table", { name: "Bếp làm" })).getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent));
    expect(hang[0][1]).toBe("Hôm nay");
    expect(hang[1]).toEqual(["Bánh cuốn", "Chưa đọc được", "Chưa có ngày để tính"]);
  });

  it("người: ai báo nghỉ, ai đã hẹn giờ; không nêu tên người đứng thay", async () => {
    mo(<Khoi />, { ...xong, "/leave-notices": { leave_notices: [nghi(4, MAI)] }, "/arrival-notices": { arrival_notices: [hen(2, "2026-10-19T22:30:00Z", { work_date: MAI })] } });
    const { nut, ngan } = await moDong(/người đi làm/, "Người làm ngày mai");
    const ds = within(ngan.getByRole("list", { name: "Người làm ngày mai" })).getAllByRole("listitem").map(chu);
    expect(ds).toHaveLength(4);
    expect(ds.filter((x) => x?.endsWith("Báo nghỉ"))).toHaveLength(1);
    expect(ds.filter((x) => x?.endsWith("Hẹn 05:30"))).toHaveLength(1);
    expect(ds.filter((x) => x?.endsWith("Chưa hẹn giờ"))).toHaveLength(2);
    expect(ngan.getByText("Ai đứng thay là chủ quán quyết.")).toBeTruthy();
    await dongNgan(ngan, nut);
  });

  it("mua: chỉ thứ có lượng gợi ý, tổng là số backend; chọn nút lọc thì rời danh sách ấy", async () => {
    mo(<Khoi />, { ...xong, "/owner-period-summary": ky(mua({ item_count: 1, total_vnd: 777_000 }), { supply: [thu(1, "Bột gạo", "4"), thu(2, "Mộc nhĩ", "0"), thu(3, "Hành", null)] }) });
    const { nut, ngan } = await moDong(/^Mua 1 thứ/, "Nguyên liệu");
    expect(ngan.getByText("Mua cho ngày mai: 1 thứ").parentElement?.textContent).toContain("Khoảng 777.000 đ");
    expect(within(ngan.getByRole("list", { name: "Mua cho ngày mai" })).getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(ngan.getByRole("button", { name: /^Đủ dùng/ }));
    expect(ngan.queryByText(/Mua cho ngày mai/)).toBeNull();
    expect(ngan.getByText("Mộc nhĩ")).toBeTruthy();
    await dongNgan(ngan, nut);
  });

  it("việc giao: xếp theo hạn; giờ: mở thẳng tab ngày mai", async () => {
    mo(<Khoi />, { ...xong, "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true, "2026-10-20T04:00:00Z"), viec(2, 2, "Chị Lan", false, "2026-10-19T23:30:00Z")] } });
    const v = await moDong(/^2 việc đã giao/, "Việc giao ngày mai");
    expect(within(v.ngan.getByRole("list")).getAllByRole("listitem").map(chu)).toEqual(["Việc 2Chị Lantrước 06:30", "Việc 1Anh Hùng, đã xongtrước 11:00"]);
    await dongNgan(v.ngan, v.nut);
    const g = await moDong(/^Thường đông nhất/, "Khách theo giờ");
    expect(g.ngan.getByRole("button", { name: "Ngày mai, Thứ Ba" }).getAttribute("aria-pressed")).toBe("true");
    await dongNgan(g.ngan, g.nut);
  });

  it("số tối thiểu: ô trống khi chưa đặt, một PUT tới đúng ngày mai rồi đọc lại; bấm hai lần vẫn một lần gửi", async () => {
    let da: [number, number] | null = null;
    const goi = mo(<Khoi />, { ...xong, [`/daily-minimums/${MAI}`]: () => ({ status: 200, body: dat(da) }),
      [`PUT /daily-minimums/${MAI}`]: () => { da = [900, 3]; return { status: 200, body: dat(da).daily_minimum }; } });
    const { ngan } = await moDong(/^Số tối thiểu/, "Số tối thiểu");
    const o = (nhan: string) => ngan.getByLabelText(nhan) as HTMLInputElement;
    expect([o("Số bánh tối thiểu").value, o("Số người tối thiểu").value]).toEqual(["", ""]);
    fireEvent.change(o("Số bánh tối thiểu"), { target: { value: "900" } });
    fireEvent.change(o("Số người tối thiểu"), { target: { value: "3" } });
    const form = ngan.getByRole("form") as HTMLFormElement;
    act(() => { form.requestSubmit(); form.requestSubmit(); });
    expect(await ngan.findByText("Đã lưu số tối thiểu.")).toBeTruthy();
    expect(goi.filter((g) => g.method === "PUT")).toEqual([{ method: "PUT", path: `/daily-minimums/${MAI}`, body: { minimum_banh: 900, minimum_workers: 3 } }]);
    fireEvent.click(ngan.getByRole("button", { name: "Đóng" }));
    await waitFor(async () => expect(chu(await khoi())).toContain("Số tối thiểu900 bánh và trứng, 3 người"));
  });
});
