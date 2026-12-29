// T-555: khối *Cần chú ý* của trang Tổng quan cũ đã bỏ. Mỗi cờ backend nó từng báo phải có chỗ báo ngay trên mặt trang Quản lý hôm nay,
// không phải mở ngăn mới thấy (bảng cờ: 01-khung-fe.md §2, dòng khối của ngày bán). FE không đặt ngưỡng: cờ nào backend không bật thì không có câu ấy.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { bang, cong, DANG_BAN, dongLai, hen, HET_GIO, loiLai, LOI, mo, NGAY, nghi, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

type K = components["schemas"];

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams("") }));
// HNG-01: các ca ở đây nói về nội dung từng khối nên mọi khối, mọi phần mở sẵn; mở sẵn theo lúc của ngày kiểm ở sau-khoi.test.tsx.
vi.mock("./_components/mo-san", async (goc) => {
  const m = await goc<typeof import("./_components/mo-san")>();
  const het = [...m.CAC_KHOI, ...Object.values(m.PHAN_CUA_KHOI).flat()];
  return { ...m, MO_SAN: { truoc: het, dang: het, cuoi: het } };
});
afterEach(cleanup);

const vung = (ten: string | RegExp) => screen.findByRole("region", { name: ten });
const chu = (e: Element) => e.textContent?.replace(/\u00a0/g, " ");
const tien = (total_vnd: number) => ({ table_session_vnd: total_vnd, standalone_vnd: 0, refunds_vnd: 0, total_vnd });
const luat = (rule_code: K["OwnerPeriodSummary"]["proposals"][number]["rule_code"], p = {}) =>
  ({ rule_code, params: { group_codes: [], supply_item_ids: [], dates: [], ...p } }) as K["OwnerPeriodSummary"]["proposals"][number];
const thu = (supply_item_id: number, name: string, check_reminder: boolean) => ({
  supply_item_id, name, purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3", balance: "9", check_reminder,
  usage_estimate: { status: "ready", usage_days: 1, used_in_window: "3", days_left: "3.0" }, target_days: 3, target_days_is_default: true,
  suggested_quantity: "0", unit_price_vnd: null, estimated_cost_vnd: null,
}) as K["OwnerPeriodSummary"]["supply"][number];
const phan = (group: "in_store" | "online", component_name: string, quantity: number) =>
  ({ group, station_code: "banh", menu_component_id: 2, component_name, filling_option_ids: [], quantity });
const conThieu = (...rows: ReturnType<typeof phan>[]): Partial<K["OwnerOverview"]> => ({ missing_portions: { status: "available", read_at: HET_GIO, rows } });
const hetGio = { read_at: HET_GIO };

describe("T-555 — cờ của ngày có chỗ báo trên mặt trang", () => {
  it("chưa nhập số tối thiểu báo ở Bán hàng; POS chưa khai số người báo ở nhãn Người và việc", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({
      sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
      workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
      shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } },
    }) });
    const ban = await vung("Bán hàng");
    // Một ở tóm tắt khối, một ở hàng tiến độ trong phần *Đã bán*.
    await waitFor(() => expect(within(ban).getAllByText("Chưa nhập số tối thiểu của ngày")).toHaveLength(2));
    expect(await within(await vung("Người và việc")).findByText("POS chưa khai số người đang làm")).toBeTruthy();
  });

  it("thiếu người so với số tối thiểu báo ở nhãn Người và việc", async () => {
    mo(<TrangHomNay />);
    expect(await within(await vung("Người và việc")).findByText("Thiếu 2 người")).toBeTruthy();
  });

  it("nguyên liệu nên kiểm tra: tóm tắt khối Nguyên liệu nêu tên từng thứ", async () => {
    mo(<TrangHomNay />, { "/owner-period-summary": tongKet({ supply: [thu(1, "Bột gạo", true), thu(3, "Hành tây", false), thu(2, "Mộc nhĩ", true)] }) });
    expect(await within(await vung("Nguyên liệu")).findByText("Nên kiểm tra Bột gạo, Mộc nhĩ")).toBeTruthy();
  });

  it("món của khách tại quán chưa ra đủ báo ở Bán hàng", async () => {
    mo(<TrangHomNay />);
    expect(await within(await vung("Bán hàng")).findByText("Khách tại quán chờ 7 bánh, 2 trứng, 1 giò, 1 thứ khác")).toBeTruthy();
    expect(await vung("5 bàn đang ăn, thiếu 7 bánh")).toBeTruthy();
  });

  it("phần của đơn giao, đến lấy, đặt trước chưa ra: một hàng ở phần Bàn đang ăn, gộp cùng tên, mở thẳng tab Đơn hẹn giờ", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan(conThieu(phan("in_store", "Trứng", 4), phan("online", "Bánh cuốn trứng", 2), phan("online", "Bánh cuốn trứng", 1), phan("online", "Giò", 1), phan("online", "Canh", 0))) });
    const hang = await within(await vung(/bàn đang ăn/i)).findByRole("button", { name: /^Đơn giao, đến lấy, đặt trước còn thiếu/ });
    expect(chu(hang)).toBe("Đơn giao, đến lấy, đặt trước còn thiếu 4 phần3 bánh cuốn trứng, 1 giò");
    expect(screen.queryByText(/^Khách tại quán còn thiếu/)).toBeNull();
    fireEvent.click(hang);
    const ngan = await screen.findByRole("dialog", { name: "Món cần làm và từng bàn" });
    expect(within(ngan).getByRole("button", { name: "Đơn hẹn giờ", pressed: true })).toBeTruthy();
    expect(within(ngan).getByRole("link", { name: "Mở Vận hành" }).getAttribute("href")).toBe("/chu-quan/van-hanh");
  });

  it("hết giờ, hết bàn mà đơn giao còn thiếu món: không nói bếp hết việc", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({ ...hetGio, ...conThieu(phan("online", "Giò", 2)) }), "/service-board": bang({ sessions: [], read_at: HET_GIO }) });
    const k = within(await vung(/bàn đang ăn/i));
    expect(await k.findByText("Không còn bàn nào đang ăn.")).toBeTruthy();
    expect(k.getByText("Đơn giao, đến lấy, đặt trước còn thiếu 2 phần")).toBeTruthy();
    expect(k.queryByText(/bếp không còn món nào/)).toBeNull();
  });

  it("bảng bàn đọc lỗi: phần thiếu tại quán vẫn báo bằng số của tổng quan", async () => {
    mo(<TrangHomNay />, { "/service-board": LOI });
    const k = within(await vung(/bàn đang ăn/i));
    expect(await k.findByText("Khách tại quán còn thiếu 5 phần")).toBeTruthy();
    expect(k.getByRole("alert").textContent).toContain("Chưa đọc được tình hình bàn");
  });

  it("bảng bàn đọc lỗi: mở ngăn là đọc lại, đóng ngăn thì focus vẫn về đúng hàng đã bấm", async () => {
    mo(<TrangHomNay />, { "/service-board": LOI });
    const nut = await within(await vung(/bàn đang ăn/i)).findByRole("button", { name: /^Khách tại quán còn thiếu/ });
    nut.focus(); fireEvent.click(nut);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("tiền và kênh bán của ngày giảm: phần Đã bán nói từ 11:00; đang bán thì chỉ nói trong ngăn, so với cả ngày hôm qua", async () => {
    const ky = tongKet({ current: soKy({ revenue: tien(800_000), order_count: 9 }), previous: soKy({ revenue: tien(1_000_000) }),
      proposals: [luat("R1"), luat("R2", { group_codes: ["delivery"] })] });
    mo(<TrangHomNay />, { "/owner-period-summary": ky, "/owner-overview": tongQuan(hetGio) });
    const cuoi = await vung(/^Đã bán/);
    await waitFor(() => expect(chu(cuoi)).toContain("Tiền giảm 20% so với hôm qua (1.000.000 đ)."));
    expect(within(cuoi).getByText("So với hôm qua, doanh thu giảm từ 20% trở lên ở: Web giao hàng.")).toBeTruthy();
    cleanup();

    mo(<TrangHomNay />, { "/owner-period-summary": ky });
    const dang = await vung(/^Đã bán/);
    fireEvent.click(await within(dang).findByRole("button", { name: "Từng món và tiền tạm tính" }));
    expect(chu(dang)).not.toMatch(/doanh thu giảm/);
    expect(within(await screen.findByRole("dialog", { name: "Đã bán hôm nay" }))
      .getByText("So với cả ngày hôm qua, doanh thu giảm từ 20% trở lên ở: Web giao hàng.")).toBeTruthy();
  });

  it("không cờ nào bật thì không có câu nào", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({ ...conThieu(phan("in_store", "Giò", 0), phan("online", "Giò", 0)),
      shortages: { ...tongQuan().shortages, workers: { status: "available", name: "Thiếu người", worker_count: 5, minimum_workers: 5, short: false, missing_workers: 0 } } }),
      "/owner-period-summary": tongKet({ supply: [thu(1, "Bột gạo", false)] }), "/service-board": bang({ sessions: [] }) });
    expect(await within(await vung("Người và việc")).findByText("Đủ 5 người")).toBeTruthy();
    expect(screen.queryByText(/còn thiếu \d+ phần|cần kiểm tra|giảm từ 20%/)).toBeNull();
  });
});

// HNG-08 A4: mỗi dòng của bảng cờ (work/backlog_done/backlog-quan-ly-hom-nay-gon.md#bang-co) một ca. Khối ẩn thì chỉ còn hàng đầu của nó: tên, nhãn, tóm tắt.
describe("HNG-08 — ẩn cả năm khối mà vẫn thấy cờ", () => {
  const MAI = "2026-10-20", TRUOC = "2026-10-18T22:20:00Z";
  const PHIEN = { "/sessions/current": { person_id: 1, display_name: "Chủ", role_code: "owner", is_owner: true, must_change_password: false } };
  const ghi = (...body: string[]) => ({ "/quick-notes/end-of-day": { sale_date: NGAY, read_at: HET_GIO, notes: body.map((b, i) => ({ quick_note_id: i + 1, sale_date: NGAY, body: b, created_by_person_id: 1,
    created_at: "2026-10-18T23:10:00Z", done_at: null, done_by_person_id: null })) } });
  const so = (ds: object[]) => ({ "/wage-book": { from: NGAY, to: NGAY, people: ds, entries: [], read_at: HET_GIO } });
  const gapHet = (t: K["OwnerPeriodSummary"]["supply"][number]) => ({ ...t, balance: "0.1", suggested_quantity: "5", usage_estimate: { ...t.usage_estimate, days_left: "0.3" } }) as typeof t;
  const n = (rule_code: K["DayProposal"]["rule_code"], p: object) => ({ "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals: [{ rule_code, params: { people: [], tables: [], dates: [], order_count: null,
    usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null, ...p } }] } });
  const duNguoi = { ...tongQuan().shortages, workers: { status: "available" as const, name: "Thiếu người" as const, worker_count: 5, minimum_workers: 5, short: false, missing_workers: 0 } };
  const ngay = (p: Partial<K["OwnerOverview"]> = {}) => ({ "/owner-overview": tongQuan({ ...conThieu(), shortages: duNguoi, ...p }) });
  // Ngày yên: không cờ nào bật. Mỗi ca chỉ bật đúng cờ của nó.
  const yen: Record<string, unknown> = { ...PHIEN, ...ghi(), ...so([]), ...ngay(), "/service-board": bang({ sessions: [] }), "/arrival-notices": { arrival_notices: [] }, "/leave-notices": { leave_notices: [] },
    "/attendance-days": { attendance_days: [2, 3, 4, 5].map((id) => cong(id, "2026-10-18T22:24:00Z")) }, "/assigned-tasks": { assigned_tasks: [] }, [`/weather-days/${NGAY}`]: troi(NGAY, null),
    [`/weather-days/${MAI}`]: troi(MAI, ["nang"]), [`/daily-minimums/${MAI}`]: { sale_date: MAI, daily_minimum: { minimum_banh: 1, minimum_workers: 1 }, read_at: DANG_BAN } };
  const anHet = async () => {
    await screen.findByText(/, đọc lúc /);
    fireEvent.click(screen.getByText("Ẩn cả 5 khối"));
  };
  /** Khối gập thì chỉ hàng đầu còn thấy; dòng tuần, tháng không gập nên thấy cả. */
  const mat = (id: string) => chu(id === "ky" ? document.getElementById(id)! : document.getElementById(id)!.firstElementChild!)!;
  const cuoiNgay = ngay({ read_at: HET_GIO });
  const ca: [string, string, string, Record<string, unknown>][] = [
    ["N thứ phải mua ngay", "nl", "Phải mua 1 thứBột gạo", { "/owner-period-summary": tongKet({ supply: [gapHet(thu(1, "Bột gạo", false))] }) }],
    ["thứ nên kiểm tra", "nl", "Nên kiểm tra Bột gạo", { "/owner-period-summary": tongKet({ supply: [thu(1, "Bột gạo", true)] }) }],
    ["thiếu người, N2", "ng", "Thiếu 2 người", { ...ngay({ shortages: tongQuan().shortages }), ...n("N2", { worker_count: 3, minimum_workers: 5 }) }],
    ["POS chưa khai", "ng", "POS chưa khai số người đang làm", ngay({ shortages: { ...duNguoi, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } } })],
    ["chưa xác nhận giờ đến", "ng", "Anh Hùng chưa xác nhận giờ đến", { ...ngay({ read_at: TRUOC }), "/attendance-days": { attendance_days: [] }, "/arrival-notices": { arrival_notices: [hen(3, "2026-10-18T22:30:00Z")] } }],
    ["chưa tick", "ng", "Chưa tick 1", { "/attendance-days": { attendance_days: [2, 3, 4].map((id) => cong(id, null)) } }],
    ["việc hạn hôm nay chưa xong", "ng", "việc giao xong 0/1", { "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", false)] } }],
    ["chưa điền tiền công", "ng", "Điền tiền công", { ...cuoiNgay, ...so([{ person_id: 3, display_name: "Anh Hùng", pay_rhythm: "theo_ngay" }]) }],
    ["thời tiết đã ghi cho hôm nay", "ng", "hôm nay mưa", { [`/weather-days/${NGAY}`]: troi(NGAY, ["mua"]) }],
    ["bàn đợi lâu, N7", "ban", "1 bàn đợi lâu", n("N7", { tables: [{ table_session_id: 1, table_labels: ["5"], waiting_minutes: 14 }] })],
    ["phần còn thiếu tại quán", "ban", "Khách tại quán chờ 7 bánh", { "/service-board": bang() }],
    ["phần còn thiếu của đơn giao, đến lấy, đặt trước", "ban", "Đơn giao, đến lấy, đặt trước chờ 3 phần", ngay(conThieu(phan("online", "Giò", 3)))],
    ["chưa nhập số tối thiểu của hôm nay", "ban", "Chưa nhập số tối thiểu của ngày", ngay({ sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" } })],
    ["N4", "ban", "Cho một người đi giao từ 09:30", n("N4", { order_count: 2, quiet_from: "09:30" })],
    ["N5", "ban", "Hôm nay bán ít hơn hẳn thường ngày", n("N5", { order_count: 1, usual_orders: "9.0" })],
    ["N6", "ban", "Hôm nay vắng hơn hẳn thường ngày", n("N6", { order_count: 1, usual_orders: "9.0" })],
    ["kênh giảm của ngày, từ 11:00", "ban", "doanh thu giảm từ 20% trở lên ở: Web giao hàng", { ...cuoiNgay, "/owner-period-summary": tongKet({ proposals: [luat("R2", { group_codes: ["delivery"] })] }) }],
    ["còn thiếu số để tính lãi", "lai", "Còn thiếu sốLãi 1.499.998 đ, bằng 36% tiền bánChưa trừ được Mộc nhĩ", { [`/sale-days/${NGAY}/profit`]: loiLai({ status: "missing", lines: [dongLai("supplies", 1, 1, "missing", ["Mộc nhĩ"])] }) }],
    ["có bán mà chưa tick công cho ai", "lai", "Chưa tick công cho ai", { [`/sale-days/${NGAY}/profit`]: loiLai({ status: "missing", wages: [], lines: [dongLai("wages", null, null, "missing")] }) }],
    ["khoản mua chưa ghi là thứ gì", "lai", "Có khoản mua chưa ghi là thứ gì", { [`/sale-days/${NGAY}/profit`]: loiLai({ supplies: { ...loiLai().supplies, unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 40_000 }] as never } }) }],
    ["báo nghỉ chưa xem", "cuoi", "1 báo nghỉ chưa xem", { "/leave-notices": { leave_notices: [nghi(4, "2026-10-25")] } }],
    ["N1", "cuoi", "Xếp người thay Chị Mai ngày mai", n("N1", { people: [{ person_id: 4, display_name: "Chị Mai" }] })],
    ["mua cho mai, từ 11:00", "cuoi", "Mua 5 thứ cho ngày mai", { ...cuoiNgay, "/owner-period-summary": tongKet({ purchase_total: { item_count: 5, total_vnd: 1, unpriced_count: 0, uncomputed_count: 0 } }) }],
    ["ngày cũ chưa đối soát, N3", "cuoi", "Đối soát 2 ngày cũ: 13/10, 17/10 chưa đối soát", n("N3", { dates: ["2026-10-13", "2026-10-17"] })],
    ["ghi nhanh chưa xong", "cuoi", "2 ghi chú chưa xong", ghi("Gọi thợ", "Mua gas")],
    ["ngày chưa đối soát trong kỳ", "ky", "1 ngày chưa đối soát", { "/owner-period-summary": tongKet({ unreconciled_dates: ["2026-10-18"] }) }],
    ["đề xuất của kỳ, R1–R6", "ky", "1 đề xuất", { "/owner-period-summary": tongKet({ proposals: [luat("R5", { dates: ["2026-10-17"] })] }) }],
  ];
  it.each(ca)("%s", async (_ten, khoi, cau, doi) => {
    mo(<TrangHomNay />, { ...yen, ...doi });
    await anHet();
    await waitFor(() => expect(mat(khoi)).toContain(cau));
    expect(document.querySelectorAll("[data-khoi] > [hidden]")).toHaveLength(5);
  });

  it("HNG-10: tóm tắt đếm đúng bốn bước của phần Đóng ngày; việc của ngày mai đếm riêng, không vào hai chỗ", async () => {
    mo(<TrangHomNay />, { ...yen, ...ghi("Gọi thợ") });
    await anHet();
    await waitFor(() => expect(mat("cuoi")).toMatch(/Đóng ngày xong 3\/4 bước · ngày mai (còn \d việc|đã xong) · 1 ghi chú chưa xong/));
    expect(document.querySelector("#cuoi-dong h3")!.textContent).toBe("Đóng ngày · xong 3/4");
  });

  it("ngày yên: không khối nào có câu cờ, không nhãn đỏ nào", async () => {
    mo(<TrangHomNay />, yen);
    await anHet();
    for (const [id, c] of [["ng", "Đủ 5 người"], ["lai", "Lãi 1.499.998 đ"], ["cuoi", "Đóng ngày xong"], ["ky", "Tuần này 7.600.000 đ, tiền bán tăng 9%."]] as const) await waitFor(() => expect(mat(id)).toContain(c));
    expect([...document.querySelectorAll("[data-co]")].map((e) => e.textContent)).toEqual([]);
    expect(["nl", "ng", "ban", "lai", "cuoi", "ky"].map(mat).join(" ")).not.toMatch(/Phải mua|Thiếu \d|Chưa tick|chưa xác nhận|đợi lâu|chưa đối soát|chưa xem|chưa xong/);
  });
});

// HNG-10 A2: nguồn của một cờ đọc lỗi thì khối đang ẩn nói đúng nguồn ấy; im lặng thì đọc thành không có việc.
describe("HNG-10 — ẩn cả năm khối, nguồn lỗi vẫn được gọi tên", () => {
  const PHIEN = { "/sessions/current": { person_id: 1, display_name: "Chủ", role_code: "owner", is_owner: true, must_change_password: false } };
  const cuoi = { ...PHIEN, "/owner-overview": tongQuan(hetGio) };
  it.each([
    ["giờ hẹn", "ng", "Chưa đọc được giờ hẹn đến", { ...PHIEN, "/arrival-notices": LOI }],
    ["sổ tiền công, từ 11:00", "ng", "Chưa đọc được sổ tiền công", { ...cuoi, "/wage-book": LOI }],
    ["thời tiết hôm nay", "ng", "Chưa đọc được thời tiết hôm nay", { ...PHIEN, [`/weather-days/${NGAY}`]: LOI }],
    ["đề xuất N1, N3", "cuoi", "Chưa đọc được đề xuất xếp người thay và ngày cũ chưa đối soát", { ...PHIEN, "/owner-day-proposals": LOI }],
    ["thứ cần mua, từ 11:00", "cuoi", "Chưa đọc được thứ cần mua cho ngày mai", { ...cuoi, "/owner-period-summary": LOI }],
    ["ghi nhanh", "cuoi", "chưa đọc được ghi nhanh", { ...PHIEN, "/quick-notes/end-of-day": LOI }],
    ["việc định kỳ", "cuoi", "Chưa đọc được việc định kỳ", { ...PHIEN, "/recurring-tasks": LOI }],
    ["ngày bán", "cuoi", "Chưa đọc được ngày bán", { ...PHIEN, "/owner-overview": LOI }],
  ] as [string, string, string, Record<string, unknown>][])("%s", async (_ten, khoi, cau, doi) => {
    mo(<TrangHomNay />, doi);
    const mat = () => chu(document.getElementById(khoi)!.firstElementChild!)!;
    await waitFor(() => expect(mat()).toContain(cau));
    // Chỉ nói thêm nguồn lỗi, không nói thay cờ nào thành đã xong.
    expect(mat()).not.toMatch(/Đã xong|đã xong/);
  });

  it("trước 11:00 thì sổ tiền công và thứ cần mua chưa phải việc của lúc này, nên không báo", async () => {
    mo(<TrangHomNay />, { ...PHIEN, "/wage-book": LOI, "/owner-period-summary": LOI });
    await screen.findByText(/, đọc lúc /);
    await waitFor(() => expect(chu(document.getElementById("nl")!)).toContain("Chưa đọc được nguyên liệu"));
    expect(chu(document.getElementById("ng")!.firstElementChild!)).not.toContain("sổ tiền công");
    expect(chu(document.getElementById("cuoi")!.firstElementChild!)).not.toContain("thứ cần mua");
  });
});

// TKY-16: dòng tuần đếm cờ và dẫn tới chỗ có đủ; nội dung từng câu R1–R6 kiểm ở tong-ket-ky-de-xuat.test.tsx.
describe("TKY-16 — cờ của tuần báo ở một dòng, chạm thì tới chỗ có đủ", () => {
  it("mỗi cờ một lối, đúng neo của trang Tổng kết", async () => {
    mo(<TrangHomNay />, { "/owner-period-summary": tongKet({ unreconciled_dates: ["2026-10-18", NGAY], proposals: [luat("R3", { supply_item_ids: [1] }), luat("R4", { dates: ["2026-10-18"] })] }) });
    const k = within(await vung("Tuần này, tháng này"));
    expect((await k.findByRole("link", { name: "2 ngày chưa đối soát" })).getAttribute("href")).toBe("/chu-quan/tong-ket?ky=tuan#kt-ket");
    expect(k.getByRole("link", { name: "2 đề xuất" }).getAttribute("href")).toBe("/chu-quan/tong-ket?ky=tuan#nhin-dx");
  });
});
