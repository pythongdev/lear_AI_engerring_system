// HNG-02 (ADR-184 điểm 5, work/backlog_done/backlog-quan-ly-hom-nay-gon.md): dải năm số của Quản lý hôm nay và cách đếm bảy việc cuối buổi.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { bayViecCuoiBuoi } from "./_components/du-lieu-hom-nay";
import { TrangHomNay } from "./_components/hom-nay";
import { cong, DANG_BAN, dem, hen, HET_GIO, loiLai, LOI, mo, nghi, NGAY, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

type K = components["schemas"];

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams("") }));
const cuon = vi.fn();
beforeEach(() => { Element.prototype.scrollIntoView = cuon; });
afterEach(() => { cleanup(); cuon.mockReset(); });

const MAI = "2026-10-20", GIO_MAI = "2026-10-19T22:30:00Z";
const so = (p: Partial<K["WageBook"]> = {}): K["WageBook"] => ({ from: NGAY, to: NGAY, people: [], entries: [], read_at: DANG_BAN, ...p });
const toiThieu = (daily_minimum: unknown) => ({ sale_date: MAI, daily_minimum, read_at: DANG_BAN });
const phienVai = (is_owner: boolean) => ({ person_id: 1, display_name: "Chủ", role_code: "owner", is_owner, must_change_password: false });
/** Mọi nguồn của năm ô đều đọc được; năm trong bảy việc cuối buổi chưa xong. */
const DU = {
  "/sessions/current": phienVai(true), "/quick-notes": { sale_date: NGAY, notes: [], read_at: DANG_BAN }, "/quick-notes/end-of-day": { sale_date: NGAY, notes: [], read_at: DANG_BAN },
  "/wage-book": so(), "/daily-minimums/2026-10-20": toiThieu(null), "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals: [] },
};
const trang = (doi: Record<string, unknown> = {}, read_at = DANG_BAN) => mo(<TrangHomNay />, { ...DU, "/owner-overview": tongQuan({ read_at }), ...doi });
const dai = () => screen.getByRole("navigation", { name: "Năm số hôm nay, chạm để tới khối" });
const o = (ten: string) => within(dai()).getByRole("button", { name: new RegExp(`^${ten}: `) });
/** Số, dòng dưới, có nền cam không. */
const doc = (ten: string) => [o(ten).querySelector("strong")!.textContent, o(ten).lastElementChild!.textContent, o(ten).hasAttribute("data-can")];
const thay = (ten: string, ...v: unknown[]) => waitFor(() => expect(doc(ten)).toEqual(v));
const thu = (id: number, days_left: string) => ({ supply_item_id: id, name: `Thứ ${id}`, purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3", balance: "1", check_reminder: false,
  usage_estimate: { status: "ready", usage_days: 1, used_in_window: "3", days_left }, target_days: 3, target_days_is_default: true, suggested_quantity: "5", unit_price_vnd: null, estimated_cost_vnd: null }) as K["OwnerPeriodSummary"]["supply"][number];
const N7 = (soBan: number) => ({ sale_date: NGAY, read_at: DANG_BAN, proposals: [{ rule_code: "N7", params: { people: [], dates: [], order_count: null, usual_orders: null, quiet_from: null, worker_count: null, minimum_workers: null,
  tables: Array.from({ length: soBan }, (_, i) => ({ table_session_id: i + 1, table_labels: [`Bàn ${i + 1}`], waiting_minutes: 15 })) } }] });

describe("A1 — năm ô", () => {
  it("lúc đang bán: đủ năm số, tên đọc nói cả số lẫn khối sẽ tới", async () => {
    trang({ "/owner-period-summary": tongKet({ supply: [thu(1, "0.3"), thu(2, "0.8"), thu(3, "9")], current: soKy({ order_count: 41 }) }), "/owner-day-proposals": N7(2) });
    await thay("Mua ngay", "2", "thứ", true);
    // Bốn người, một báo nghỉ hôm nay: người ấy không nằm trong mẫu.
    await thay("Người", "2/3", "có mặt", true);
    await thay("Bán", "41", "2 bàn đợi", true);
    await thay("Lãi", "36%", "tiền bán", false);
    // Xong: ghi nhanh, tiền công. Chưa tới 11:00 nên chưa nổi.
    await thay("Cuối buổi", "2/7", "việc xong", false);
    expect(within(dai()).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Mua ngay: 2 thứ, tới khối Nguyên liệu", "Người: 2/3 có mặt, tới khối Người và việc",
      "Bán: 41 đơn, 2 bàn đợi, tới khối Bán hàng", "Lãi: 36% tiền bán, tới khối Lời lãi", "Cuối buổi: 2/7 việc xong, tới khối Cuối buổi, ngày mai"]);
  });

  it("không có việc thì không ô nào nổi; từ 11:00 việc cuối buổi còn thiếu mới nổi", async () => {
    trang({ "/attendance-days": { attendance_days: [cong(2, null), cong(3, null), cong(5, null)] } }, HET_GIO);
    await thay("Người", "3/3", "có mặt", false);
    await thay("Mua ngay", "0", "thứ", false);
    await thay("Bán", "0", "đơn", false);
    await thay("Cuối buổi", "3/7", "việc xong", true);
  });

  it("người báo nghỉ mà vẫn được tick thì tính là có đi làm", async () => {
    trang({ "/attendance-days": { attendance_days: [cong(4, null)] } });
    await thay("Người", "1/4", "có mặt", true);
  });

  it.each([
    ["chưa bán", { revenue_vnd: 0, profit_vnd: -2_500_001, profit_percent: null }, ["–", "chưa bán", false]],
    ["lỗ", { profit_vnd: -200_000, profit_percent: -5 }, ["Lỗ", "hôm nay", true]],
    ["lãi mà còn thiếu số", { status: "missing" }, ["36%", "thiếu số", false]],
    ["lỗ mà còn thiếu số", { status: "missing", profit_vnd: -200_000, profit_percent: -5 }, ["Lỗ", "thiếu số", true]],
  ] as const)("ô Lãi: %s", async (_, p, mong) => {
    trang({ "/sale-days/2026-10-19/profit": loiLai(p as Partial<K["DayProfit"]>) });
    await thay("Lãi", ...mong);
  });

  it.each([
    ["Người", "/attendance-days", "chưa đọc được"], ["Người", "/leave-notices", "chưa đọc được"], ["Lãi", "/sale-days/2026-10-19/profit", "chưa đọc được"],
    ["Cuối buổi", "/weather-days/2026-10-20", "chưa đọc đủ"], ["Cuối buổi", "/wage-book", "chưa đọc đủ"],
  ])("ô %s: %s lỗi thì ô ấy là –, ô không dùng nguồn ấy vẫn có số", async (ten, path, chu) => {
    trang({ [path]: LOI });
    await thay(ten, "–", chu, false);
    await thay("Mua ngay", "0", "thứ", false);
    await thay("Bán", "0", "đơn", false);
    if (ten !== "Lãi") await thay("Lãi", "36%", "tiền bán", false);
    if (ten !== "Người") await thay("Người", "2/3", "có mặt", true);
  });

  it("tổng kết ngày lỗi: hai ô của nó là –, ba ô kia vẫn có số", async () => {
    trang({ "/owner-period-summary": LOI });
    for (const ten of ["Mua ngay", "Bán"]) await thay(ten, "–", "chưa đọc được", false);
    await thay("Người", "2/3", "có mặt", true);
    await thay("Lãi", "36%", "tiền bán", false);
    await thay("Cuối buổi", "2/7", "việc xong", false);
  });

  it("chưa có phản hồi nào thì cả năm ô nói đang đọc; ngày bán lỗi thì ô theo ngày nói chưa đọc được", async () => {
    trang({ "/owner-overview": LOI });
    for (const ten of ["Mua ngay", "Người", "Bán", "Lãi", "Cuối buổi"]) expect(doc(ten), ten).toEqual(["–", "đang đọc", false]);
    await thay("Người", "–", "chưa đọc được", false);
    await thay("Lãi", "–", "chưa đọc được", false);
    await thay("Cuối buổi", "–", "chưa đọc đủ", false);
  });

  it("đọc lại lỗi thì giữ số cũ", async () => {
    let hong = false;
    trang({ "/sale-days/2026-10-19/profit": () => hong ? LOI : { status: 200, body: loiLai() } });
    await thay("Lãi", "36%", "tiền bán", false);
    hong = true;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại số liệu" }));
    await screen.findByText(/^Không đọc được bản mới\. Đang hiện bản đọc trước\./);
    expect(doc("Lãi")).toEqual(["36%", "tiền bán", false]);
  });

  it("dải không gọi thêm lượt nào cho nguồn trang đã đọc", async () => {
    const goi = trang();
    await thay("Cuối buổi", "2/7", "việc xong", false);
    for (const p of ["/attendance-days", "/owner-day-proposals", "/wage-book", "/sale-days/2026-10-19/profit", "/leave-notices"]) expect(dem(goi, p), p).toHaveLength(1);
  });
});

describe("A2 — bảy việc cuối buổi đếm ở một hàm", () => {
  const nguoi = [2, 3, 4].map((person_id) => ({ person_id }));
  const tien = (id: number, pay_rhythm: "theo_ngay" | "theo_thang" | null) => ({ person_id: id, display_name: `N${id}`, pay_rhythm });
  const du = { ngay: NGAY, mai: MAI, laChuQuan: true, nguoi, cong: [cong(2, null), cong(3, null)], nghi: [nghi(4)], viec: [viec(1, 3, "Anh Hùng", true)], ghiChuaXong: 0,
    soTien: so(), troiMai: troi(MAI, ["nang"]), toiThieuMai: toiThieu({}), gioDenMai: [hen(2, GIO_MAI), hen(3, GIO_MAI), hen(4, GIO_MAI)] };
  const xong = (doi: Partial<Parameters<typeof bayViecCuoiBuoi>[0]> = {}) => Object.fromEntries(bayViecCuoiBuoi({ ...du, ...doi }).map((v) => [v.ma, v.xong]));
  const HET = { tick: true, viec: true, ghi: true, luong: true, tt: true, min: true, gui: true };

  it("đủ điều kiện thì cả bảy xong, đúng thứ tự", () => {
    expect(bayViecCuoiBuoi(du).map((v) => v.ma)).toEqual(["tick", "viec", "ghi", "luong", "tt", "min", "gui"]);
    expect(xong()).toEqual(HET);
  });
  it.each([
    ["tick", { cong: [cong(2, null)] }], ["tick", { cong: [cong(2, null), cong(3, null, { cancelled_at: DANG_BAN })] }], ["tick", { nghi: [nghi(4, NGAY, { cancelled_at: DANG_BAN })] }],
    ["viec", { viec: [viec(1, 3, "Anh Hùng", false)] }], ["ghi", { ghiChuaXong: 1 }], ["luong", { soTien: so({ people: [tien(2, "theo_ngay")] }) }],
    ["tt", { troiMai: troi(MAI, null) }], ["min", { toiThieuMai: toiThieu(null) }],
    ["gui", { gioDenMai: [hen(2, GIO_MAI), hen(3, GIO_MAI)] }], ["gui", { gioDenMai: [hen(2, GIO_MAI), hen(3, GIO_MAI), hen(4, GIO_MAI, { replaced_at: DANG_BAN })] }],
  ] as const)("chưa xong đúng một việc %s", (ma, doi) => expect(xong(doi as never)).toEqual({ ...HET, [ma]: false }));
  it("ai báo nghỉ ngày mai thì không phải gửi giờ đến cho người ấy", () => {
    expect(xong({ nghi: [nghi(4), nghi(4, MAI)], gioDenMai: [hen(2, GIO_MAI), hen(3, GIO_MAI)] }).gui).toBe(true);
  });
  it.each([["cong", ["tick"]], ["nghi", ["tick", "gui"]], ["nguoi", ["tick", "gui"]], ["viec", ["viec"]], ["ghiChuaXong", ["ghi"]], ["soTien", ["luong"]], ["troiMai", ["tt"]], ["toiThieuMai", ["min"]], ["gioDenMai", ["gui"]]] as const)(
    "chưa đọc được %s thì việc của nó là chưa biết, không phải xong", (nguon, ds) => expect(xong({ [nguon]: undefined })).toEqual({ ...HET, ...Object.fromEntries(ds.map((m) => [m, null])) }));
  it("chưa biết vai thì việc tiền công còn chờ; không phải chủ quán thì không có việc ấy", () => {
    expect(xong({ laChuQuan: undefined, soTien: undefined }).luong).toBeNull();
    expect(bayViecCuoiBuoi({ ...du, laChuQuan: false }).map((v) => v.ma)).toEqual(["tick", "viec", "ghi", "tt", "min", "gui"]);
  });
  it("phiên không phải chủ quán: dải đếm trên sáu việc, không đọc sổ tiền công", async () => {
    const goi = trang({ "/sessions/current": phienVai(false) });
    await thay("Cuối buổi", "1/6", "việc xong", false);
    expect(dem(goi, "/wage-book")).toHaveLength(0);
  });
});

describe("A3, A4 — chạm ô và nút Ghi nhanh", () => {
  it.each([["Mua ngay", "nl-gap"], ["Người", "ng"], ["Bán", "ban"], ["Lãi", "lai"], ["Cuối buổi", "cuoi"]])("chạm %s: khối đang ẩn thì mở, cuộn tới, tiêu đề nhận focus", async (ten, id) => {
    trang();
    await screen.findByText(/, đọc lúc /);
    fireEvent.click(screen.getByRole("button", { name: "Hiện cả 6 khối" }));
    fireEvent.click(screen.getByRole("button", { name: "Ẩn cả 6 khối" }));
    fireEvent.click(o(ten));
    const cho = document.getElementById(id)!;
    expect(cho.querySelector("button[aria-expanded]")!.getAttribute("aria-expanded")).toBe("true");
    expect(cho.closest("[hidden]")).toBeNull();
    expect(cuon.mock.contexts).toEqual([cho]);
    expect(document.activeElement).toBe(cho.querySelector("h2, h3"));
  });

  it("nút Ghi nhanh mở phần ghi và đưa con trỏ vào ô chữ", async () => {
    trang();
    const nut = screen.getByRole("button", { name: "Ghi nhanh" });
    expect((nut as HTMLButtonElement).disabled).toBe(true);
    await waitFor(() => expect((nut as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(nut);
    expect(document.activeElement).toBe(screen.getByLabelText("Ghi chú nhanh"));
    expect(document.activeElement!.closest("[hidden]")).toBeNull();
  });

  it("thông báo chưa xác nhận giờ đến đứng dưới dải", async () => {
    window.localStorage.clear();
    trang({ "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z", { confirmed_at: null, reminder_count: 1 })] } });
    const bao = await screen.findByRole("status", { name: "Chưa xác nhận giờ đến" });
    expect(dai().compareDocumentPosition(bao) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dai().parentElement!.contains(bao)).toBe(false);
  });
});
