// Test hồi quy P4A-03 — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: ngày xem là ngày bán — mặc định lấy sale_date backend trả, ngày chọn đi trên URL, không suy từ đồng hồ máy
// (01-khung-fe.md §2, 02-thoi-gian-ngay-ban.md); mọi số tiền là số backend trả, frontend không cộng trừ (ADR-086);
// món và người giữ đúng thứ tự backend, người làm là số đếm — không chấm điểm, không xếp hạng (shop-facts §8.6);
// nhắc kiểm tra nguyên liệu là kết quả hiện tại, không phải ảnh của ngày đang xem (hợp đồng 0.40.0) — vì thế T-407
// (chủ repo 2026-12-07) bỏ khối ấy khỏi sổ một ngày, thay bằng dòng dẫn sang khối Nguyên liệu, và thêm lối về trang có khối ấy;
// TKY-04 (ADR-186 điểm 1): bốn khối *Tiền bán và món*, *Lời lãi*, *Người làm*, *Chuyện trong ngày* thay các thẻ cũ; điều kiện kiểm về số và thứ tự giữ nguyên;
// T-555 (chủ repo 2026-12-24): trang ấy là Quản lý hôm nay, trang Tổng quan cũ đã bỏ.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import { cong, congNgay, congNguoi, dongLai, duLieuMau, HET_GIO, loiLai, troi, viec } from "../tong-quan.test-utils";
import Page from "./page";

type SaleDaySummary = components["schemas"]["SaleDaySummary"];

const push = vi.fn();
const replace = vi.fn();
let thamSo = "";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => "/chu-quan/tong-ket",
  useSearchParams: () => new URLSearchParams(thamSo),
}));

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  thamSo = "";
});
afterEach(cleanup);

// Chỉ các trường trang này đọc từ tổng quan: sale_date là "hôm nay" theo backend.
const tongQuan = { sale_date: "2026-10-19", read_at: "2026-10-19T06:21:37Z" };

function tongKet(p: Partial<SaleDaySummary> = {}): SaleDaySummary {
  return {
    revenue: {
      table_session_vnd: 1200000, standalone_vnd: 300000, refunds_vnd: 50000,
      // Cố ý không bằng 1200000 + 300000 - 50000: trang phải bày đúng số backend trả, không tự tính.
      total_vnd: 1449000,
      reconciliation_status: null, paper_entries_pending: 0,
    },
    best_sellers: {
      // Cố ý không theo quantity giảm dần: trang giữ thứ tự backend, không tự xếp.
      items: [
        { menu_item_id: 1, name: "Bánh cuốn thịt", quantity: 3 },
        { menu_item_id: 2, name: "Bánh cuốn trứng", quantity: 7 },
      ],
      combos: [{ menu_combo_id: 9, name: "Combo sáng", quantity: 4 }],
    },
    supply_reminders: {
      read_at: "2026-10-19T07:05:09Z", // 14:05:09 giờ quán
      items: [{ supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg" }],
    },
    staff: [
      { person_id: 1, display_name: "Hoa", worked: true, counter_orders: 2, deliveries: 0, cancellations: 0, refunds: 0 },
      { person_id: 2, display_name: "Lan", worked: false, counter_orders: 40, deliveries: 6, cancellations: 3, refunds: 1 },
    ],
    order_count: 38, last_week: { sale_date: "2026-10-12", total_vnd: 1300000, order_count: 35, revenue_percent: 11 }, paid_earlier_bills: [],
    ...p,
  };
}

type TraLoi = { status: number; body?: unknown };
/** Các cửa khác của trang trả theo `cua`, không khai thì theo dữ liệu mẫu của ngày; đường không có trả 599. */
function moTrang(tl: { tongKet?: (g: GoiDen) => TraLoi; cua?: Record<string, unknown> } = {}) {
  const nen: Record<string, unknown> = { ...duLieuMau(), "/quick-notes": { sale_date: "2026-10-19", notes: [], read_at: HET_GIO }, "/table-sessions/feedback": { sale_date: "2026-10-19", sessions: [], read_at: HET_GIO },
    "/daily-minimums/2026-10-19": { sale_date: "2026-10-19", daily_minimum: null }, ...tl.cua };
  return voiBackend(<Page />, (g) => {
    if (g.path === "/owner-overview") return { status: 200, body: tongQuan };
    if (/^\/sale-days\/[^/]+\/summary$/.test(g.path)) return tl.tongKet ? tl.tongKet(g) : { status: 200, body: tongKet() };
    return nen[g.path] !== undefined ? { status: 200, body: nen[g.path] } : { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
const docTongKet = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && /^\/sale-days\/[^/]+\/summary$/.test(x.path)).map((x) => x.path);

describe("trang tổng kết theo ngày bán", () => {
  it("không có ngày trên URL: đọc ngày bán backend trả, không theo đồng hồ máy", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));
    try {
      const goi = moTrang();
      expect(await screen.findByRole("region", { name: "Tiền bán và món" })).toBeTruthy();
      expect(docTongKet(goi)).toEqual(["/sale-days/2026-10-19/summary"]);
      expect((screen.getByLabelText("Ngày bán") as HTMLInputElement).value).toBe("2026-10-19");
      expect(document.body.textContent ?? "").not.toMatch(/2031/);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ngày trên URL: đọc đúng ngày ấy", async () => {
    thamSo = "ngay=2026-10-15";
    const goi = moTrang();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(docTongKet(goi)).toEqual(["/sale-days/2026-10-15/summary"]);
    expect((screen.getByLabelText("Ngày bán") as HTMLInputElement).value).toBe("2026-10-15");
  });

  it("chọn ngày khác: ngày mới đi lên URL", async () => {
    moTrang();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    fireEvent.change(screen.getByLabelText("Ngày bán"), { target: { value: "2026-10-12" } });
    expect(push).toHaveBeenCalledWith("/chu-quan/tong-ket?ngay=2026-10-12");
  });

  it("doanh thu: bày đúng bốn số backend trả, tổng không tự tính, kèm trạng thái chưa đối soát", async () => {
    moTrang();
    const muc = await screen.findByRole("region", { name: "Tiền bán và món" });
    const chu = muc.textContent ?? "";
    expect(chu).toMatch(/Tại bàn[^\d]*1\.200\.000\s?đ/);
    expect(chu).toMatch(/Mang đi[^\d]*300\.000\s?đ/);
    expect(chu).toMatch(/Hoàn lại[^\d]*50\.000\s?đ/);
    expect(chu).toMatch(/1\.449\.000\s?đ/);
    expect(chu).not.toMatch(/1\.450\.000/);
    expect(within(muc).getByText(/Chưa đối soát/)).toBeTruthy();
  });

  it("doanh thu âm, đã đối soát, còn sổ giấy chờ: bày đúng như backend trả", async () => {
    moTrang({
      tongKet: () => ({
        status: 200,
        body: tongKet({
          revenue: {
            table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 80000, total_vnd: -80000,
            reconciliation_status: "reconciled", paper_entries_pending: 2,
          },
        }),
      }),
    });
    const muc = await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(muc.textContent ?? "").toMatch(/-80\.000\s?đ/);
    expect(within(muc).getByText(/Đã đối soát/)).toBeTruthy();
    expect(within(muc).getByText(/2 mục sổ giấy còn chờ/)).toBeTruthy();
  });

  it("món bán chạy: món và combo tách riêng, giữ đúng thứ tự backend", async () => {
    moTrang();
    const muc = await screen.findByRole("region", { name: "Tiền bán và món" });
    const mon = within(muc).getByRole("group", { name: "Món" });
    const chuMon = mon.textContent ?? "";
    expect(chuMon).toMatch(/Bánh cuốn thịt[^\d]*3/);
    expect(chuMon.indexOf("Bánh cuốn thịt")).toBeLessThan(chuMon.indexOf("Bánh cuốn trứng"));
    expect(within(within(muc).getByRole("group", { name: "Combo" })).getByText(/Combo sáng/)).toBeTruthy();
    expect(within(mon).queryByText(/Combo sáng/)).toBeNull();
  });

  it("ngày chưa bán gì: nói chưa có, không lỗi", async () => {
    moTrang({ tongKet: () => ({ status: 200, body: tongKet({ best_sellers: { items: [], combos: [] }, staff: [] }) }) });
    const muc = await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(within(muc).getByText(/Chưa bán món nào trong ngày/)).toBeTruthy();
    expect(document.body.textContent).not.toContain("tổng kết. Hãy thử lại");
  });

  it("người làm: số đếm theo thứ tự backend, không điểm, không hạng", async () => {
    moTrang();
    const muc = await screen.findByRole("region", { name: "Người làm" });
    const chu = muc.textContent ?? "";
    expect(chu.indexOf("Hoa")).toBeLessThan(chu.indexOf("Lan"));
    expect(chu).toMatch(/40 đơn ghi ở quầy/);
    expect(chu).toMatch(/6 lần đi giao/);
    expect(chu).toMatch(/3 lần huỷ/);
    expect(chu).toMatch(/1 lần hoàn tiền/);
    expect(chu).toMatch(/Chưa tick công/);
    expect(chu).not.toMatch(/hạng|điểm|top|#\s?\d/i);
  });

  it("T-407: không bày nhắc nguyên liệu của lúc này trên sổ một ngày, chỉ dẫn sang khối Nguyên liệu", async () => {
    thamSo = "ngay=2026-10-15";
    moTrang();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(screen.queryByRole("region", { name: "Cảnh báo sắp hết" })).toBeNull();
    expect(document.body.textContent ?? "").not.toMatch(/Bột gạo/);
    expect(screen.getByRole("link", { name: "Nguyên liệu" }).getAttribute("href")).toBe("/chu-quan/hom-nay#nl");
  });

  it("T-407: có lối về Quản lý hôm nay", async () => {
    moTrang();
    await screen.findByRole("region", { name: "Tiền bán và món" });
    expect(screen.getByRole("link", { name: "Về Quản lý hôm nay" }).getAttribute("href")).toBe("/chu-quan/hom-nay");
  });

  it("ngày trên URL sai: backend từ chối, trang báo ngày không hợp lệ", async () => {
    thamSo = "ngay=2026-13-40";
    moTrang({ tongKet: () => ({ status: 400, body: { code: "invalid_request", field: "sale_date" } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent ?? "").toMatch(/Ngày không hợp lệ/));
    expect(screen.queryByRole("region", { name: "Tiền bán và món" })).toBeNull();
  });

  it("đang đọc lần đầu: có chữ chỉ báo", () => {
    moTrang();
    expect(screen.getByText(/Đang đọc tổng kết…/)).toBeTruthy();
  });
});

/** Đọc ngày đã hết giờ bán: `read_at` của backend quyết, không phải đồng hồ máy. */
const hetGio = (p: Partial<SaleDaySummary> = {}) => () => ({ status: 200, body: tongKet({ supply_reminders: { read_at: HET_GIO, items: [] }, ...p }) });
const khoi = async (ten: string) => within(await screen.findByRole("region", { name: ten }));
const chuKhoi = async (ten: string) => (await screen.findByRole("region", { name: ten })).textContent!;

describe("TKY-04 A1: bốn khối, dải và số lấy từ đúng cửa", () => {
  it("dải Bán, Lãi, Người: mỗi ô là số backend và nói khối nó dẫn tới", async () => {
    moTrang({ tongKet: hetGio(), cua: { "/sale-days/2026-10-19/profit": loiLai({ read_at: HET_GIO }) } });
    const dai = await screen.findByRole("navigation", { name: "Số chính của ngày, chạm để tới khối" });
    await within(dai).findByText("Lãi");
    expect(within(dai).getAllByRole("button").map((a) => a.getAttribute("aria-label"))).toEqual(["Bán: 1,4 tr tăng 11%, tới khối Tiền bán và món", "Lãi: 36% tạm tính, tới khối Lời lãi", "Người: 1 đi làm, tới khối Người làm"]);
  });
  it("không khối nào bày Két khi chưa có chốt sổ (P4-11)", async () => {
    moTrang({ tongKet: hetGio() });
    await khoi("Chuyện trong ngày");
    expect(screen.queryByRole("region", { name: /Két/ })).toBeNull();
    expect(["Tiền bán và món", "Lời lãi", "Người làm", "Chuyện trong ngày"].filter((t) => !screen.queryByRole("region", { name: t }))).toEqual([]);
  });
  it("món đã bán: ba dạng xem giữ thứ tự backend và đủ dòng", async () => {
    moTrang();
    const k = await khoi("Tiền bán và món");
    for (const dang of ["Thẻ", "Danh sách", "Gọn"]) {
      fireEvent.click(within(k.getByRole("group", { name: "Dạng hiển thị món đã bán" })).getByRole("button", { name: dang }));
      expect(within(k.getByRole("group", { name: "Món" })).getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Bánh cuốn thịt3", "Bánh cuốn trứng7"]);
    }
  });
  it("sổ ngày cũ: không gọi là hôm nay, không mở ngăn có tab ngày mai, đọc đúng ngày ở mọi cửa", async () => {
    thamSo = "ngay=2026-10-15";
    const goi = moTrang({ tongKet: hetGio(), cua: { "/sale-days/2026-10-15/profit": loiLai({ sale_date: "2026-10-15" }), "/weather-days/2026-10-15": troi("2026-10-15", ["nang"]) } });
    expect(await (await khoi("Lời lãi")).findByText("Lãi ngày này")).toBeTruthy();
    expect(await chuKhoi("Lời lãi")).not.toMatch(/hôm nay/i);
    expect(screen.queryByRole("link", { name: /Ghi lượng đã dùng/ })).toBeNull();
    expect(goi.map((g) => g.path).filter((p) => p.includes("2026-10-19"))).toEqual([]);
  });
});

describe("TKY-04 A2: so cùng thứ tuần trước", () => {
  it("ngày đã xong: phần trăm backend trả và tiền hôm ấy", async () => {
    moTrang({ tongKet: hetGio() });
    expect(await chuKhoi("Tiền bán và món")).toContain("38 đơn. Tăng 11% so với Thứ Hai tuần trước, hôm ấy bán 1.300.000 đ.");
  });
  it("còn đang bán: không so phần trăm nửa buổi với cả ngày", async () => {
    moTrang({ tongKet: () => ({ status: 200, body: tongKet({ supply_reminders: { read_at: "2026-10-19T01:40:00Z", items: [] } }) }) });
    const chu = await chuKhoi("Tiền bán và món");
    expect(chu).toContain("Còn đang bán. Thứ Hai tuần trước cả ngày bán 1.300.000 đ.");
    expect(chu).not.toContain("11%");
  });
  it("VDB-10 A2: khoản khách trả từ hôm trước có tên bàn, ngày, cách trả; ngày không có thì không có khối", async () => {
    moTrang({ tongKet: hetGio({ paid_earlier_bills: [{ bill_id: 9, tables: ["3"], opened_on: "2026-10-05", cash_vnd: 111000, transfer_vnd: 0 }] }) });
    const ds = within(await screen.findByRole("list", { name: "Khách trả từ hôm trước", hidden: true })).getAllByRole("listitem", { hidden: true });
    expect(ds).toHaveLength(1);
    expect(ds[0].textContent).toBe("Bàn 03Khách trả từ ngày 05/10111.000 đ tiền mặt");
    expect(screen.getByText(/lúc đếm sẽ thiếu đúng số đó/)).toBeTruthy();
    cleanup(); moTrang({ tongKet: hetGio({ paid_earlier_bills: [{ bill_id: 9, tables: ["3"], opened_on: "2026-10-05", cash_vnd: 0, transfer_vnd: 111000 }] }) });
    expect(await screen.findByText(/Tin báo có của phần chuyển khoản nằm ở ngày khách trả/)).toBeTruthy();
    expect(screen.queryByText(/lúc đếm sẽ thiếu/)).toBeNull();
    cleanup(); moTrang({ tongKet: hetGio() }); await chuKhoi("Tiền bán và món");
    expect(screen.queryByRole("list", { name: "Khách trả từ hôm trước", hidden: true })).toBeNull();
  });
  it("hôm ấy quán nghỉ: nói không bán, không tính phần trăm, không đọc lãi của ngày ấy", async () => {
    const goi = moTrang({ tongKet: hetGio({ last_week: { sale_date: "2026-10-12", total_vnd: 0, order_count: 0, revenue_percent: null } }) });
    expect(await chuKhoi("Tiền bán và món")).toContain("Thứ Hai tuần trước không bán nên chưa so được.");
    await (await khoi("Lời lãi")).findByText("Lãi hôm nay").catch(() => null);
    expect(goi.some((g) => g.path === "/sale-days/2026-10-12/profit")).toBe(false);
  });
});

describe("TKY-04 A3: người làm và chuyện trong ngày", () => {
  it("người làm: giờ đến về, tiền công của lời lãi, cả ba dạng, người chỉ có ở một cửa vẫn có dòng; không xếp hạng", async () => {
    moTrang({ tongKet: hetGio({ staff: [{ person_id: 2, display_name: "Chị Lan", worked: true, counter_orders: 5, deliveries: 0, cancellations: 0, refunds: 0 }] }),
      cua: { "/day-wages/2026-10-19": congNgay([congNguoi(2, "Chị Lan", { arrive_at: "2026-10-18T22:30:00Z", arrived_at: "2026-10-18T22:24:00Z", left_at: "2026-10-19T04:00:00Z", worked_minutes: 336 }), congNguoi(3, "Anh Hùng")]) } });
    const k = await khoi("Người làm");
    await k.findByText("Anh Hùng"); await k.findByText("900.000 đ");
    const dong = () => within(k.getByRole("list", { name: "Người làm" })).getAllByRole("listitem").map((l) => l.textContent!);
    expect(dong()[0]).toMatch(/^Chị Lan900\.000 đGiờ đến05:24.*Giờ về11:00Làm5 giờ 36.*Tiền côngmáy gợi ý5 đơn ghi ở quầy$/);
    expect(dong()[1]).toContain("Anh Hùng–Giờ đếnchưa ghi");
    for (const dang of ["Danh sách", "Gọn"]) {
      fireEvent.click(k.getByRole("button", { name: dang }));
      expect(dong().map((d) => d.startsWith("Chị Lan") ? "Lan" : d.startsWith("Anh Hùng") ? "Hùng" : d)).toEqual(["Lan", "Hùng"]);
    }
    expect(k.getByText("Máy chỉ đếm, không chấm và không xếp thứ tự.")).toBeTruthy();
  });
  it("tiền công đọc lỗi thì nói lỗi, không thành 0 đồng", async () => {
    moTrang({ cua: { "/sale-days/2026-10-19/profit": undefined } });
    const k = await khoi("Người làm");
    expect((await k.findByRole("alert")).textContent).toContain("Chưa đọc được tiền công");
    expect(k.queryByText(/^0 đ$/)).toBeNull();
  });
  it("chuyện: thời tiết, việc giao, sao khách kèm bàn, ghi chú của quán, ghi nhanh còn việc; dòng đã ẩn không bày", async () => {
    const moc = "2026-10-19T01:00:00Z", an = { hidden_at: null, hidden_by_person_id: null, hidden_reason: null };
    moTrang({ cua: { "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true), viec(2, 3, "Anh Hùng", false)] }, "/attendance-days": { attendance_days: [cong(2, moc)] },
      "/daily-minimums/2026-10-19": { sale_date: "2026-10-19", daily_minimum: { sale_date: "2026-10-19", minimum_banh: 200, minimum_workers: 5 } },
      "/quick-notes": { sale_date: "2026-10-19", read_at: HET_GIO, notes: [{ quick_note_id: 1, sale_date: "2026-10-19", body: "Mua thêm giấy", created_by_person_id: 1, created_at: moc, done_at: null, done_by_person_id: null, has_recording: false }] },
      "/table-sessions/feedback": { sale_date: "2026-10-19", read_at: HET_GIO, sessions: [{ table_session_id: 1, tables: ["4", "5"], opened_at: moc,
        ratings: [{ table_session_rating_id: 1, stars: 4, created_at: "2026-10-19T02:10:00Z", ...an }, { table_session_rating_id: 2, stars: 1, created_at: moc, ...an, hidden_at: moc }],
        notes: [{ table_session_note_id: 1, table_session_id: 1, person_id: 2, person_name: "Lan", body: "Khách khen nước chấm", created_at: moc, ...an }] }] } } });
    const k = await khoi("Chuyện trong ngày");
    await k.findByText("Mưa nhẹ buổi sáng"); await k.findByText("200, 5 người"); await k.findByText("Còn 1 chưa xong");
    fireEvent.click(k.getByRole("button", { name: /^Hiện Khách chấm sao/ }));
    expect(within(k.getByRole("list", { name: "Sao của khách" })).getAllByRole("listitem")).toHaveLength(1);
    expect(k.getByText("4 sao")).toBeTruthy();
    expect(k.getByText("Khách khen nước chấm")).toBeTruthy();
    fireEvent.click(k.getByRole("button", { name: /^Hiện Ghi nhanh/ }));
    expect(k.getByText("Mua thêm giấy")).toBeTruthy();
  });
  it("chuyện: món đã bỏ kể bàn, món, số suất, lý do, ai, lúc nào của đúng ngày đang xem; không bỏ món nào thì nói rõ (VDB-12)", async () => {
    const lan = { order_line_cut_id: 1, table_session_id: 4, table_labels: ["05"], sales_order_id: 51, item_name: "Suất trứng", quantity: 1, served_quantity: 1, reason: "Khách đổi ý", person_name: "Lan", cut_at: "2026-10-19T01:00:00Z" };
    const goi = moTrang({ cua: { "/order-line-cuts": { sale_date: "2026-10-19", cuts: [lan] } } });
    const k = await khoi("Chuyện trong ngày");
    fireEvent.click(await k.findByRole("button", { name: /^Hiện Món đã bỏ, 1 lần/ }));
    const dong = within(k.getByRole("list", { name: "Món đã bỏ" })).getAllByRole("listitem");
    expect(dong).toHaveLength(1);
    expect(dong[0].textContent).toBe("Bàn 05: Suất trứngKhách đổi ý. Lan, 08:00. 1 suất đã bưng ra1 suất");
    expect(goi.some((g) => g.path === "/order-line-cuts")).toBe(true);
    cleanup();
    moTrang({ cua: { "/order-line-cuts": { sale_date: "2026-10-19", cuts: [] } } });
    expect(await (await khoi("Chuyện trong ngày")).findByText("Không bỏ món nào")).toBeTruthy();
  });
  it("chưa tick thời tiết và chưa có bàn nào chấm thì nói rõ, không để trống", async () => {
    moTrang({ cua: { "/weather-days/2026-10-19": troi("2026-10-19", null) } });
    const k = await khoi("Chuyện trong ngày");
    await waitFor(() => expect(k.getAllByText(/Thời tiết chưa ghi|chưa bàn nào chấm/i).length).toBeGreaterThan(0));
    expect(k.getByText("Chưa ghi")).toBeTruthy();
  });
});

describe("TKY-17: cửa hỏng và số chưa ghi", () => {
  it("cửa tổng kết ngày lỗi thì chỉ Tiền bán và món báo, ba khối kia còn nguyên; đọc lại được", async () => {
    let hong = true;
    moTrang({ tongKet: () => hong ? { status: 500, body: { code: "internal_error" } } : hetGio()(), cua: { "/day-wages/2026-10-19": congNgay([congNguoi(2, "Chị Lan")]) } });
    const k = await khoi("Tiền bán và món"); expect((await k.findByRole("alert")).textContent).toContain("Không đọc được tổng kết"); expect(screen.queryAllByText(/Không đọc được tổng kết/)).toHaveLength(1);
    expect(k.getByRole("region", { name: /Giờ có khách/ })).toBeTruthy(); expect(await (await khoi("Lời lãi")).findByText(/^Lãi (hôm nay|tới)/)).toBeTruthy(); await khoi("Chuyện trong ngày");
    const n = await khoi("Người làm"); await n.findByText("Chị Lan"); expect(n.getByRole("alert").textContent).toContain("ô tick công và số máy đếm"); expect(n.queryByText(/0 người đi làm|Chưa có ai/)).toBeNull();
    expect(within(screen.getByRole("navigation", { name: /Số chính của ngày/ })).getAllByRole("button").map((b) => b.getAttribute("aria-label")!.slice(0, 3))).toEqual(["Lãi"]);
    hong = false; fireEvent.click(k.getByRole("button", { name: "Đọc lại" })); expect(await screen.findByText(/^38 đơn\./)).toBeTruthy();
  });
  it("cửa giờ công lỗi thì thẻ ghi chưa đọc được, không ghi chưa ghi", async () => {
    moTrang({ tongKet: hetGio(), cua: { "/day-wages/2026-10-19": undefined } }); const k = await khoi("Người làm"); await k.findByRole("alert");
    const the = k.getAllByRole("listitem")[0].textContent!; expect(the).toContain("Giờ đếnchưa đọc đượcGiờ vềchưa đọc đượcLàmchưa đọc được"); expect(the).not.toContain("chưa ghi");
  });
  it("có bán mà không ai được tick công thì nói chưa tick, không ra 0 người và 0 đồng, không khen đủ số", async () => {
    moTrang({ tongKet: hetGio({ staff: [] }), cua: { "/day-wages/2026-10-19": congNgay([]), "/sale-days/2026-10-19/profit": loiLai({ read_at: HET_GIO, status: "missing", wages: [], lines: [dongLai("supplies", 900_000, 22), dongLai("wages", null, null, "missing")] }) } });
    const k = await khoi("Người làm"); expect(await k.findByText("Chưa tick công cho ai")).toBeTruthy(); expect(k.getByRole("link", { name: "Mở Nhân viên để tick" })).toBeTruthy(); expect(k.queryByText(/0 người|\b0 đ/)).toBeNull();
    const l = await khoi("Lời lãi"); expect(await l.findByText("Còn thiếu số")).toBeTruthy(); expect(l.queryByText("Đủ số")).toBeNull(); expect(l.getByText("Chưa tick công cho ai")).toBeTruthy(); expect(l.getByText("tiền công, vì chưa tick công cho ai")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Người: chưa tick/ })).toBeTruthy();
  });
  it("lãi tuần trước còn thiếu số thì nói thiếu, không gọi là tạm tính", async () => {
    moTrang({ tongKet: hetGio(), cua: { "/sale-days/2026-10-12/profit": loiLai({ sale_date: "2026-10-12", status: "missing" }) } });
    expect(await (await khoi("Lời lãi")).findByText(/^Thứ Hai tuần trước lãi .*, còn thiếu số\.$/)).toBeTruthy();
  });
});
