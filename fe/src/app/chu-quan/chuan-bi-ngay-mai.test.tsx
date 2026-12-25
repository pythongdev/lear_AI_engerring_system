// TQ3-14, HNG-07: *Chuẩn bị ngày mai* — năm dòng cần biết, báo nghỉ, thời tiết, số tối thiểu và giờ đến làm ngay tại chỗ. Nguồn lỗi không bao giờ thành
// *Đã xong* hay số 0. Các ca gửi giờ đến và ghi thời tiết ở hom-nay/hom-nay.test.tsx.
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { ChuanBiNgayMai } from "./_components/chuan-bi-ngay-mai";
import { FormToiThieu } from "./_components/form-toi-thieu";
import { DANG_BAN, dem, hen, HET_GIO, LOI, mo, NGAY, nghi, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

type K = components["schemas"];
afterEach(cleanup);

// NGAY 2026-10-19 là thứ Hai ⇒ ngày mai 2026-10-20, thứ Ba.
const MAI = "2026-10-20";
const mua = (p: Partial<K["PeriodPurchaseTotal"]> = {}) => ({ item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0, ...p });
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
// Mọi thứ đã xong: đã ghi thời tiết, đã đặt số tối thiểu, bốn người đều có tin giờ đến.
const xong = { "/owner-period-summary": ky(), "/leave-notices": { leave_notices: [] }, "/next-day-prep": mon(), "/day-rhythm": nhip(MAI), "/assigned-tasks": { assigned_tasks: [] },
  "/arrival-notices": { arrival_notices: [2, 3, 4, 5].map((n) => hen(n, "2026-10-19T22:30:00Z", { work_date: MAI })) }, "/weather-days/2026-10-20": troi(MAI, ["nang"]), [`/daily-minimums/${MAI}`]: dat([1300, 4]) };
const khoi = async () => screen.findByRole("region", { name: "Chuẩn bị ngày mai" });
const chu = (e: Element) => e.textContent?.replace(/ /g, " ");
const dong = async () => [...(await within(await khoi()).findByRole("list", { name: "Cần biết cho ngày mai" })).children];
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

describe("A1 — năm dòng", () => {
  it("số và chữ của từng dòng theo đúng nguồn; ngày mai là sale_date cộng một", async () => {
    const goi = mo(<ChuanBiNgayMai />, { ...xong, "/owner-period-summary": ky(mua({ item_count: 5, total_vnd: 1_250_000, unpriced_count: 1, uncomputed_count: 2 })),
      // Người 4 nghỉ ngày mai; người 3 nghỉ hôm nay, người 2 đã huỷ: không tính.
      "/leave-notices": { leave_notices: [nghi(4, MAI), nghi(3, NGAY), { ...nghi(2, MAI), cancelled_at: DANG_BAN }] },
      "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", false, "2026-10-20T04:00:00Z"), viec(2, 2, "Chị Lan", false, "2026-10-19T23:30:00Z"), viec(3, 2, "Chị Lan", false)] } });
    await doiXong();
    const tong = (await dong()).map(chu);
    expect(tong[0]).toBe("Mua 5 thứKhoảng 1.250.000 đ, chưa kể 1 thứ chưa có giá. 2 thứ chưa tính đượcXem");
    expect(within((await dong())[0] as HTMLElement).getByRole("link").getAttribute("href")).toBe("#nl-gap");
    expect(tong[1]).toMatch(/^3 trong 4 người đi làmChị Mai báo nghỉ/);
    expect(tong.slice(2)).toEqual([
      "Khoảng 1.180 bánh, 69 trứng, 31 giòTheo 3 Thứ Ba gần nhất có bán", "Thường đông nhất 07:30–08:30Vắng từ 09:30",
      "2 việc đã giaoViệc sớm nhất phải xong lúc 06:30",
    ]);
    expect(dem(goi, `/daily-minimums/${MAI}`)).toHaveLength(1);
  });

  it("chưa có ngày mẫu: nói chưa có ngày để tính, không bày số 0", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/next-day-prep": chuaTinh, "/day-rhythm": nhip(MAI, { days_counted: 0, peak_from: null, peak_to: null, quiet_from: null }) });
    await doiXong();
    const tong = (await dong()).map(chu);
    expect(tong[2]).toBe("Món nên chuẩn bịChưa có ngày để tính");
    expect(tong[3]).toBe("Giờ đông, giờ vắngChưa có ngày để tính");
  });

  it("từng nguồn lỗi: đúng dòng ấy nói chưa đọc được và không mở được, dòng khác vẫn đủ", async () => {
    for (const [nguon, i, cau] of [["/owner-period-summary", 0, "Chưa đọc được thứ cần mua"], ["/leave-notices", 1, "Chưa đọc được người làm ngày mai"], ["/next-day-prep", 2, "Chưa đọc được món nên chuẩn bị"],
      ["/day-rhythm", 3, "Chưa đọc được giờ đông của ngày mai"], ["/assigned-tasks", 4, "Chưa đọc được việc giao"]] as const) {
      mo(<ChuanBiNgayMai />, { ...xong, [nguon]: LOI });
      await doiXong();
      const ds = await dong();
      expect(chu(ds[i])).toBe(i === 0 ? `${cau}Xem` : cau);
      expect(ds.filter((b) => chu(b)?.startsWith("Chưa đọc được"))).toHaveLength(1);
      if (i === 2 || i === 4) expect((ds[i].firstElementChild as HTMLButtonElement).disabled).toBe(true);
      cleanup();
    }
  });
});

describe("HNG-07 A2 — báo nghỉ dưới dòng người đi làm", () => {
  it("ngày mai đứng đầu rồi theo ngày, báo nghỉ đã huỷ không có; mỗi báo nghỉ chưa xem một nút Đã biết", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/leave-notices": { leave_notices: [nghi(5, "2026-10-25", { person_name: "Cô Hoa" }), nghi(3, NGAY, { person_name: "Anh Hùng", acknowledged_at: DANG_BAN }),
      nghi(4, MAI, { person_name: "Chị Mai" }), nghi(2, MAI, { person_name: "Chị Lan", cancelled_at: DANG_BAN })] } });
    const ds = within(await screen.findByRole("list", { name: "Báo nghỉ sắp tới" })).getAllByRole("listitem");
    expect(ds.map(chu)).toEqual(["Chị Mai · nghỉ 20/10/2026 · báo trướcĐã biết", "Anh Hùng · nghỉ 19/10/2026 · báo trướcĐã biết", "Cô Hoa · nghỉ 25/10/2026 · báo trướcĐã biết"]);
    expect(ds.map((d) => within(d).queryAllByRole("button").length)).toEqual([1, 0, 1]);
  });

  it("N1 thành câu ở đúng dòng ấy, chỉ mang tên người đã báo nghỉ", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/leave-notices": { leave_notices: [nghi(4, MAI)] }, "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals: [{ rule_code: "N1",
      params: { people: [{ person_id: 4, display_name: "Chị Mai" }], tables: [], dates: [], order_count: null, usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null } }] } });
    const cau = await screen.findByText(/^Xếp người thay/);
    expect(chu(cau)).toBe("Xếp người thay Chị Mai. Ai đứng thay là chủ quán quyết.");
    expect((await dong())[1].contains(cau)).toBe(true);
  });
});

describe("HNG-07 A5 — còn việc nào trong ba việc", () => {
  const troiChua = { "/weather-days/2026-10-20": troi(MAI, null) }, chuaDat = { [`/daily-minimums/${MAI}`]: dat(null) }, chuaGui = { "/arrival-notices": { arrival_notices: [] } };
  it.each([
    ["không còn gì", {}, "Đã xong."], ["thời tiết", troiChua, "Còn thời tiết."], ["số tối thiểu", chuaDat, "Còn số tối thiểu."], ["giờ đến", chuaGui, "Còn giờ đến."],
    ["cả ba", { ...troiChua, ...chuaDat, ...chuaGui }, "Còn thời tiết, số tối thiểu, giờ đến."],
    ["người báo nghỉ không phải gửi giờ", { "/arrival-notices": { arrival_notices: [2, 3, 5].map((n) => hen(n, "2026-10-19T22:30:00Z", { work_date: MAI })) }, "/leave-notices": { leave_notices: [nghi(4, MAI)] } }, "Đã xong."],
    ["mua, món, việc giao không tính", { "/owner-period-summary": ky(mua({ item_count: 1, total_vnd: 1 })), "/next-day-prep": LOI }, "Đã xong."],
    ["lỗi nguồn thời tiết", { "/weather-days/2026-10-20": LOI }, "Chưa đọc đủ."], ["lỗi một nguồn, còn việc ở nguồn khác", { ...troiChua, [`/daily-minimums/${MAI}`]: LOI }, "Còn thời tiết; phần khác chưa đọc đủ."],
  ])("%s", async (_ten, doi, cau) => {
    mo(<ChuanBiNgayMai />, { ...xong, ...doi });
    await waitFor(async () => expect(chu((await khoi()).querySelector("[data-con-viec]")!)).toBe(cau));
  });
});

describe("HNG-07 A4 — ai có ô giờ đến", () => {
  it("người báo nghỉ ngày mai không có ô; báo nghỉ đọc lỗi thì chưa bày ô nào", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/leave-notices": { leave_notices: [nghi(4, MAI)] } });
    const ds = within(await screen.findByRole("list", { name: "Giờ đến ngày mai" }));
    expect(ds.getAllByLabelText(/^Giờ đến của/).map((o) => o.getAttribute("aria-label"))).toEqual(["Giờ đến của Chị Lan", "Giờ đến của Anh Hùng", "Giờ đến của Cô Hoa"]);
    cleanup();
    mo(<ChuanBiNgayMai />, { ...xong, "/leave-notices": LOI });
    await doiXong();
    expect(screen.queryByLabelText(/^Giờ đến của/)).toBeNull();
    expect((await khoi()).textContent).not.toContain("Không có ai đi làm");
  });

  it("mọi người đã xác nhận: không có nút gửi", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/arrival-notices": { arrival_notices: [2, 3, 4, 5].map((n) => hen(n, "2026-10-19T22:30:00Z", { work_date: MAI, confirmed_at: DANG_BAN })) }, "/leave-notices": { leave_notices: [] } });
    expect(await screen.findByText("Mọi người đã xác nhận.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Gửi/ })).toBeNull();
  });
});

describe("A3 — các ngăn", () => {
  it("món: hôm nay · mai cho bếp làm và khách gọi; đang bán ghi giờ đọc; gợi ý, chủ quán quyết", async () => {
    mo(<ChuanBiNgayMai />, xong);
    const { nut, ngan } = await moDong(/^Khoảng 1\.180 bánh/, "Món nên chuẩn bị");
    const bang = (ten: string) => within(ngan.getByRole("table", { name: ten })).getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent));
    expect(bang("Bếp làm")).toEqual([["Bếp làm", "Tới 08:40", "Mai"], ["Bánh cuốn", "612", "1.180"], ["Trứng chín", "0", "60"], ["Trứng tái", "0", "9"], ["Giò", "0", "31"]]);
    expect(bang("Khách gọi")).toEqual([["Khách gọi", "Tới 08:40", "Mai"], ["Suất trứng", "40", "55"], ["Canh", "0", "0"], ["Combo sáng", "0", "2"]]);
    expect(ngan.getByText(/Gợi ý, chủ quán quyết\./)).toBeTruthy();
    await dongNgan(ngan, nut);
  });

  it("món: null là Chưa có ngày để tính; tổng kết ngày lỗi thì cột hôm nay nói chưa đọc được, không thành 0; hết giờ ghi Hôm nay", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/next-day-prep": chuaTinh, "/owner-period-summary": LOI, "/owner-overview": tongQuan({ read_at: HET_GIO }) });
    const { ngan } = await moDong(/^Món nên chuẩn bị/, "Món nên chuẩn bị");
    const hang = within(ngan.getByRole("table", { name: "Bếp làm" })).getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent));
    expect(hang[0][1]).toBe("Hôm nay");
    expect(hang[1]).toEqual(["Bánh cuốn", "Chưa đọc được", "Chưa có ngày để tính"]);
  });

  it("việc giao: xếp theo hạn; giờ: mở thẳng tab ngày mai", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true, "2026-10-20T04:00:00Z"), viec(2, 2, "Chị Lan", false, "2026-10-19T23:30:00Z")] } });
    const v = await moDong(/^2 việc đã giao/, "Việc giao ngày mai");
    expect(within(v.ngan.getByRole("list")).getAllByRole("listitem").map(chu)).toEqual(["Việc 2Chị Lantrước 06:30", "Việc 1Anh Hùng, đã xongtrước 11:00"]);
    await dongNgan(v.ngan, v.nut);
    const g = await moDong(/^Thường đông nhất/, "Khách theo giờ");
    expect(g.ngan.getByRole("button", { name: "Ngày mai, Thứ Ba" }).getAttribute("aria-pressed")).toBe("true");
    await dongNgan(g.ngan, g.nut);
  });

  it("số tối thiểu ở ngay trong phần: ô trống khi chưa đặt, một PUT tới đúng ngày mai rồi đọc lại; bấm hai lần vẫn một lần gửi", async () => {
    let da: [number, number] | null = null;
    const goi = mo(<ChuanBiNgayMai />, { ...xong, [`/daily-minimums/${MAI}`]: () => ({ status: 200, body: dat(da) }),
      [`PUT /daily-minimums/${MAI}`]: () => { da = [900, 3]; return { status: 200, body: dat(da).daily_minimum }; } });
    const form = await screen.findByRole<HTMLFormElement>("form", { name: "Số tối thiểu ngày mai" });
    const o = (nhan: string) => within(form).getByLabelText(nhan) as HTMLInputElement;
    expect([o("Số bánh tối thiểu").value, o("Số người tối thiểu").value]).toEqual(["", ""]);
    fireEvent.change(o("Số bánh tối thiểu"), { target: { value: "900" } });
    fireEvent.change(o("Số người tối thiểu"), { target: { value: "3" } });
    act(() => { form.requestSubmit(); form.requestSubmit(); });
    expect(await within(form).findByText("Đã lưu số tối thiểu.")).toBeTruthy();
    expect(goi.filter((g) => g.method === "PUT")).toEqual([{ method: "PUT", path: `/daily-minimums/${MAI}`, body: { minimum_banh: 900, minimum_workers: 3 } }]);
    await waitFor(async () => expect(chu((await khoi()).querySelector("[data-con-viec]")!)).toBe("Đã xong."));
  });

  it("số tối thiểu đã đặt thì điền sẵn; form của hôm nay mở cùng lúc thì không trùng id, nhãn vẫn trỏ đúng ô", async () => {
    mo(<><ChuanBiNgayMai /><FormToiThieu ngay={NGAY} coSan={{ minimum_banh: 200, minimum_workers: 5 }} /></>, xong);
    const o = (form: HTMLElement) => ["Số bánh tối thiểu", "Số người tối thiểu"].map((n) => (within(form).getByLabelText(n) as HTMLInputElement).value);
    expect(o(await screen.findByRole("form", { name: "Số tối thiểu ngày mai" }))).toEqual(["1300", "4"]);
    expect(o(screen.getByRole("form", { name: "Số tối thiểu của ngày" }))).toEqual(["200", "5"]);
    const id = [...document.querySelectorAll("[id]")].map((e) => e.id);
    expect(id.filter((x, i) => id.indexOf(x) !== i)).toEqual([]);
  });

  it("số tối thiểu đọc lỗi: nói chưa đọc được, không bày ô trống", async () => {
    mo(<ChuanBiNgayMai />, { ...xong, [`/daily-minimums/${MAI}`]: LOI });
    expect(await screen.findByText("Chưa đọc được số tối thiểu của ngày mai.")).toBeTruthy();
    expect(screen.queryByRole("form", { name: "Số tối thiểu ngày mai" })).toBeNull();
  });
});
