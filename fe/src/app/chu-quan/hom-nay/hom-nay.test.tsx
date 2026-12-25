import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { ApiProvider } from "@/lib/api/provider";
import Page from "./page";
import { mucDu, nhomViec } from "../_components/du-lieu-hom-nay";
import { duLieuMau, soKy, tongKet as tongKetMau, loiLai } from "../tong-quan.test-utils";

const dieuHuong = vi.hoisted(() => ({ ky: "", replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: dieuHuong.replace }), usePathname: () => "/chu-quan/hom-nay",
  useSearchParams: () => new URLSearchParams(dieuHuong.ky) }));

// HNG-01: các ca ở đây nói về nội dung từng khối nên mọi khối, mọi phần mở sẵn; mở sẵn theo lúc của ngày kiểm ở sau-khoi.test.tsx.
vi.mock("../_components/mo-san", async (goc) => {
  const m = await goc<typeof import("../_components/mo-san")>();
  const het = [...m.SAU_KHOI, ...Object.values(m.PHAN_CUA_KHOI).flat()];
  return { ...m, MO_SAN: { truoc: het, dang: het, cuoi: het } };
});

// QLN-10 (work/backlog_done/backlog-quan-ly-ngay.md): trang Quản lý hôm nay, chỉ khối dùng cửa đã có.
type Reply = { status: number; body: unknown };
type Goi = { method: string; path: string; url: URL; body: unknown };
afterEach(() => { cleanup(); dieuHuong.ky = ""; dieuHuong.replace.mockClear(); window.localStorage.clear(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });

const NGAY = "2026-12-12";
// Giờ Việt Nam = UTC + 7.
const LUC = { truoc: "2026-12-11T22:30:00Z", dang: "2026-12-12T01:00:00Z", cuoi: "2026-12-12T04:15:00Z" } as const;
const mau = duLieuMau();
const tongQuan = (read_at: string) => ({ ...(mau["/owner-overview"] as object), sale_date: NGAY, read_at });
const nguoi = [{ person_id: 3, display_name: "Hoa", start_date: null }, { person_id: 4, display_name: "Mai", start_date: null }];
const congMai = { attendance_day_id: 9, worker_person_id: 4, worker_name: "Mai", work_date: NGAY, arrived_at: "2026-12-11T22:50:00Z",
  person_id: 1, person_name: "Chủ", created_at: "2026-12-11T23:00:00Z", cancelled_at: null, cancelled_by_person_id: null,
  cancelled_by_name: null, cancel_note: null };
const baoNghi = { leave_notice_id: 5, person_id: 3, person_name: "Hoa", leave_date: "2026-12-15", notice_kind: "bao_truoc",
  created_at: "2026-12-10T01:00:00Z", acknowledged_at: null, acknowledged_by_person_id: null, cancelled_at: null,
  cancelled_by_person_id: null, can_cancel: false };
const viec = { assigned_task_id: 7, content: "Lau bàn", assignee_person_id: 3, assignee_name: "Hoa", person_id: 1, person_name: "Chủ",
  created_at: "2026-12-11T01:00:00Z", due_at: "2026-12-12T02:45:00Z", done: false, marks: [], hidden_at: null,
  hidden_by_person_id: null, hidden_by_name: null };
const so = soKy({ order_count: 12, people: 1, work_days: 1,
  staff: [{ person_id: 4, display_name: "Mai", worked: true, work_days: 1, counter_orders: 5, deliveries: 2, cancellations: 0, refunds: 0 }] });
const tongKet = { ...tongKetMau(), current: so, previous: so, supply: [
  { supply_item_id: 1, name: "Thịt", purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3.1", balance: "0.1",
    check_reminder: true, usage_estimate: { status: "ready", days_left: "0.1" }, target_days: 2, target_days_is_default: true,
    suggested_quantity: "6.2", unit_price_vnd: null, estimated_cost_vnd: null },
] };

// QLN-11: Hoa có tin chưa xác nhận đã 2 giờ; Mai đã xác nhận.
const tinGio = (p: Record<string, unknown>) => ({ arrival_notice_id: 21, worker_person_id: 3, worker_name: "Hoa", work_date: NGAY,
  arrive_at: "2026-12-11T22:30:00Z", sent_by_person_id: 1, sent_at: "2026-12-11T13:00:00Z", confirmed_at: null, replaced_at: null,
  reminder_count: 2, ...p });
const gioDen = { arrival_notices: [tinGio({}), tinGio({ arrival_notice_id: 22, worker_person_id: 4, worker_name: "Mai",
  confirmed_at: "2026-12-11T14:00:00Z", reminder_count: null })], read_at: LUC.truoc };

// QLN-13: hai câu nhắc; ghi nhanh hôm nay một chưa xong, một đã xong; cửa cuối buổi chỉ trả cái chưa xong.
const cauNhac = [
  { quick_reminder_id: 11, body: "Ngâm thêm mộc nhĩ", created_by_person_id: 1, created_at: "2026-12-10T01:00:00Z" },
  { quick_reminder_id: 12, body: "Kiểm gas trước 06:00", created_by_person_id: 1, created_at: "2026-12-10T01:05:00Z" },
];
const tinNhac = (n: number) => ({ station_message_id: 100 + n, sender_person_id: 1, sender_name: "Chủ", recipient_person_id: n,
  recipient_name: "N" + n, work_code: "khac", body: "Ngâm thêm mộc nhĩ", dining_table_id: null, reply_to_message_id: null,
  created_at: "2026-12-12T01:20:00Z" });
const ghiNhanh = (p: Record<string, unknown>) => ({ quick_note_id: 41, sale_date: NGAY, body: "Gọi thợ sửa bếp ga",
  created_by_person_id: 1, created_at: "2026-12-11T23:10:00Z", done_at: null, done_by_person_id: null, ...p });
const ghiMo = ghiNhanh({});
const ghiXong = ghiNhanh({ quick_note_id: 42, body: "Trả tiền gas", done_at: "2026-12-12T00:30:00Z", done_by_person_id: 1 });

// QLN-15: nhịp ngày theo ADR-165 — mười ô, đông 07:00–08:30, vắng từ 09:30; bốn ngày mẫu, ba ngày có bán.
const GIO_O = ["06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"];
const TB_O = ["2.0", "5.3", "26.0", "34.0", "28.7", "12.0", "8.0", "4.0", "3.3", "1.0"];
const nhip = (p: Record<string, unknown> = {}) => ({ sale_date: NGAY,
  sample_dates: ["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"], days_counted: 3,
  slots: GIO_O.map((start, i) => ({ start, order_count: Math.round(Number(TB_O[i]) * 3), average_orders: TB_O[i], day_orders: null })),
  peak_from: "07:00", peak_to: "08:30", quiet_from: "09:30", day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: LUC.truoc, ...p });

// QLN-14: sổ tiền công — Hoa trả theo ngày, Mai trả theo tháng; 2026-12-12 là thứ Bảy, 2026-12-11 là thứ Sáu.
const THU_SAU = "2026-12-11";
const soTien = (p: Record<string, unknown> = {}) => ({ from: NGAY, to: NGAY, people: [
  { person_id: 3, display_name: "Hoa", pay_rhythm: "theo_ngay" }, { person_id: 4, display_name: "Mai", pay_rhythm: "theo_thang" },
], entries: [], read_at: LUC.cuoi, ...p });
const dongTien = (p: Record<string, unknown> = {}) => ({ wage_entry_id: 61, worker_person_id: 3, worker_name: "Hoa", period_kind: "ngay",
  period_date: NGAY, amount_vnd: 250000, created_by_person_id: 1, created_at: LUC.cuoi, voided_at: null, ...p });

// QLN-17: đánh giá hôm nay của Mai.
const danhGia = (p: Record<string, unknown> = {}) => ({ staff_review_id: 71, worker_person_id: 4, period_code: "day", period_start_date: NGAY,
  rating_code: "good", remark: null, person_id: 1, person_name: "Chủ", created_at: LUC.truoc, hidden_at: null, hidden_by_person_id: null,
  hidden_by_name: null, ...p });

function mo(opts: { lucDoc?: string; ngayBan?: string; doc?: (g: Goi, lan: number) => Reply | undefined; ghi?: (g: Goi) => Reply | "mat" | undefined } = {}) {
  const calls: Goi[] = []; const lan: Record<string, number> = {};
  render(<ApiProvider fetch={async (req: Request) => {
    const url = new URL(req.url); const raw = await req.text();
    const path = url.pathname.replace(/^\/api/, "");
    // Thân multipart (ghi âm, QLN-08) không phải JSON: giữ nguyên chữ.
    const than = (() => { try { return raw ? JSON.parse(raw) : undefined; } catch { return raw; } })();
    const g = { method: req.method, path, url, body: than }; calls.push(g);
    lan[path] = (lan[path] ?? 0) + 1;
    const r0 = req.method === "GET" ? opts.doc?.(g, lan[path]) : opts.ghi?.(g);
    if (r0 === "mat") throw new TypeError("mất mạng");
    let r: Reply | undefined = r0;
    if (!r) {
      const bodies: Record<string, unknown> = {
        "/owner-overview": { ...tongQuan(opts.lucDoc ?? LUC.truoc), sale_date: opts.ngayBan ?? NGAY },
        "/service-board": mau["/service-board"], "/counter/queue": mau["/counter/queue"], "/accounts": { accounts: [] },
        "/supply-items": mau["/supply-items"], "/expense-categories": mau["/expense-categories"],
        "/sessions/current": { person_id: 1, display_name: "Chủ", role_code: "owner", is_owner: true, must_change_password: false },
        "/wage-book": soTien(),
        "/wage-entries#post": dongTien(g.body as Record<string, unknown>),
        "/staff-profiles": { staff_profiles: nguoi },
        "/staff-reviews": { staff_reviews: [] },
        "/staff-reviews#post": danhGia({ rating_code: (g.body as { rating_code?: string } | undefined)?.rating_code }),
        "/staff-reviews/71#post": danhGia({ rating_code: (g.body as { rating_code?: string } | undefined)?.rating_code }),
        "/staff-reviews/71/hiding#post": danhGia({ hidden_at: LUC.truoc }),
        "/assigned-tasks/7/marks#post": { ...viec, done: true },
        "/attendance-days": { attendance_days: [congMai] },
        "/leave-notices": { leave_notices: [baoNghi], read_at: LUC.truoc },
        "/assigned-tasks": { assigned_tasks: [viec] },
        "/owner-period-summary": tongKet,
        // Cửa thật lọc theo work_date: ngày mai chưa có tin nào.
        "/arrival-notices": { ...gioDen, arrival_notices: gioDen.arrival_notices.filter((t) => t.work_date === url.searchParams.get("work_date")) },
        "/arrival-notices#post": tinGio({ arrival_notice_id: 30 }),
        "/attendance-days#post": congMai,
        "/leave-notices/5/acknowledge#post": { ...baoNghi, acknowledged_at: LUC.truoc },
        "/quick-reminders": { reminders: cauNhac, read_at: LUC.truoc },
        "/quick-reminders#post": { ...cauNhac[0], quick_reminder_id: 13, body: (g.body as { body?: string } | undefined)?.body },
        "/quick-reminders/11/hiding#post": cauNhac[0],
        "/quick-reminders/11/sendings#post": { quick_reminder_send_id: 51, quick_reminder_id: 11,
          submission_code: (g.body as { submission_code?: string } | undefined)?.submission_code, sent_at: "2026-12-12T01:20:00Z",
          messages: [tinNhac(3), tinNhac(4)] },
        "/day-rhythm": nhip(),
        [`/daily-minimums/${congNgay(NGAY, 1)}`]: { sale_date: congNgay(NGAY, 1), daily_minimum: null, read_at: LUC.truoc },
        "/quick-notes": { sale_date: NGAY, notes: [ghiMo, ghiXong], read_at: LUC.truoc },
        "/quick-notes/end-of-day": { sale_date: NGAY, notes: [ghiMo], read_at: LUC.truoc },
        "/quick-notes#post": ghiNhanh({ quick_note_id: 43, body: (g.body as { body?: string } | undefined)?.body }),
        "/quick-notes/41/done#post": ghiNhanh({ done_at: "2026-12-12T04:20:00Z", done_by_person_id: 1 }),
        "/quick-notes/41/hiding#post": ghiMo,
        "/quick-notes/43/recording#post": ghiNhanh({ quick_note_id: 43, body: "Ghi âm", has_recording: true }),
      };
      r = { status: req.method === "GET" || req.method === "PUT" ? 200 : 201, body: bodies[req.method === "GET" ? path : `${path}#post`] };
      // QLN-12: thời tiết — mặc định chưa ghi ngày nào; PUT trả đúng điều đã gửi.
      if (path.startsWith("/weather-days/")) {
        const d = path.split("/")[2];
        r = req.method === "GET" ? { status: 200, body: { sale_date: d, weather_day: null, read_at: LUC.truoc } }
          : { status: 200, body: { sale_date: d, ...(g.body as object), person_id: 1, person_name: "Chủ", recorded_at: "2026-12-12T13:15:00Z" } };
      }
    }
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>);
  return calls;
}
const ghi = (calls: Goi[]) => calls.filter((g) => g.method !== "GET");
const doc = (calls: Goi[], path: string) => calls.filter((g) => g.method === "GET" && g.path === path);
/** Mở ngăn bằng nút của khối, trả vùng ngăn. */
async function ngan(nut: RegExp, ten: string) {
  fireEvent.click(await screen.findByRole("button", { name: nut }));
  return within(await screen.findByRole("dialog", { name: ten }));
}
/** HNG-04: phần *Có mặt* thay ngăn *Người làm hôm nay*. */
const coMat = async () => within(await screen.findByRole("region", { name: /^Có mặt/ }));
const hangCua = async (ten: string) => (await coMat()).getAllByRole("listitem").find((e) => e.querySelector("b")?.textContent === ten)!;
/** HNG-07: phần *Chuẩn bị ngày mai* có sẵn form và ô giờ; 2026-12-13 là Chủ nhật. */
const chuanBi = async () => within(await screen.findByRole("region", { name: "Chuẩn bị chủ nhật 13/12" }));
const thuTuTieuDe = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("QLN-10 — Quản lý hôm nay", () => {
  it.each(["truoc", "dang", "cuoi"] as const)("HNG-01 A1: pha %s — hai khối tạm, rồi đúng sáu khối theo thứ tự cố định", async (pha) => {
    mo({ lucDoc: LUC[pha] });
    await screen.findByRole("region", { name: "Cuối buổi" });
    expect(thuTuTieuDe()).toEqual(["Cần làm bây giờ", "Đề xuất", "Nguyên liệu", "Người và việc", "Bán hàng", "Lời lãi", "Cuối buổi, ngày mai", "Tuần này, tháng này"]);
  });

  it("T-551: mọi lối nhảy trong trang dẫn tới khối có thật", async () => {
    mo({ lucDoc: LUC.cuoi });
    await screen.findByText("1 ghi nhanh chưa xong");
    const neo = screen.getAllByRole("link").map((a) => a.getAttribute("href")!).filter((h) => h.startsWith("#"));
    expect(neo.length).toBeGreaterThan(5);
    for (const h of neo) expect(document.getElementById(h.slice(1)), h).toBeTruthy();
  });

  it.each([["", "week"], ["ky=ngay", "week"], ["ky=thang", "month"]])("T-551: phần kỳ với ?%s đọc %s, chỉ hai nút, đổi kỳ ở lại trang này", async (url, period) => {
    dieuHuong.ky = url;
    const calls = mo();
    const nhom = within(await screen.findByRole("group", { name: "Chọn kỳ tổng kết" }));
    expect(nhom.getAllByRole("button").map((n) => n.textContent)).toEqual(["Tuần này", "Tháng này"]);
    await waitFor(() => expect(doc(calls, "/owner-period-summary").map((g) => g.url.searchParams.get("period")).sort()).toEqual(["day", period].sort()));
    fireEvent.click(nhom.getByRole("button", { name: "Tháng này" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/hom-nay?ky=thang", { scroll: false });
  });

  it("T-551: nút đọc lại đọc lại cả nguồn riêng của trang, bấm liền hai lần chỉ một lượt", async () => {
    const calls = mo();
    const nut = await screen.findByRole("button", { name: "Đọc lại số liệu" });
    const nguon = ["/owner-overview", "/service-board", "/attendance-days", "/arrival-notices", "/day-rhythm", "/quick-notes", "/quick-notes/end-of-day",
      "/quick-reminders", "/wage-book", "/assigned-tasks", `/weather-days/${NGAY}`, "/next-day-prep", "/owner-day-proposals", `/daily-minimums/${congNgay(NGAY, 1)}`];
    // Tin giờ đến và nhịp ngày đọc cho hai ngày: hôm nay và ngày mai (TQ3-14).
    const luot = (n: string) => ["/arrival-notices", "/day-rhythm"].includes(n) ? 2 : 1;
    await waitFor(() => { for (const n of nguon) expect(doc(calls, n), n).toHaveLength(luot(n)); });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => { for (const n of nguon) expect(doc(calls, n), n).toHaveLength(2 * luot(n)); });
  });

  it("đọc ngày bán từ backend: chấm công và báo nghỉ theo sale_date", async () => {
    const calls = mo();
    await waitFor(() => expect(doc(calls, "/leave-notices")).toHaveLength(1));
    expect([...doc(calls, "/attendance-days")[0].url.searchParams]).toEqual([["from", NGAY], ["to", NGAY]]);
    expect(doc(calls, "/leave-notices")[0].url.searchParams.get("from")).toBe(NGAY);
    expect(doc(calls, "/owner-period-summary")[0].url.searchParams.get("period")).toBe("day");
  });

  it("HNG-07 A5: báo nghỉ chưa xem báo ở khối Cuối buổi, ngày mai mọi pha; mua cho mai chỉ từ 11:00; Cần làm bây giờ không nhắc lại", async () => {
    const mat = async () => (await screen.findByRole("region", { name: "Cuối buổi, ngày mai" })).firstElementChild!;
    mo({ lucDoc: LUC.truoc });
    await waitFor(async () => expect((await mat()).textContent).toContain("1 báo nghỉ chưa xem"));
    expect((await mat()).textContent).not.toMatch(/Mua \d+ thứ/);
    cleanup();
    mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === "/owner-period-summary" ? { status: 200, body: { ...tongKet, purchase_total: { item_count: 5, total_vnd: 1, unpriced_count: 0, uncomputed_count: 0 } } } : undefined });
    await waitFor(async () => expect((await mat()).textContent).toContain("Mua 5 thứ cho ngày mai"));
    await screen.findByRole("region", { name: "Có mặt 1/2" });
    expect(screen.getByRole("region", { name: "Cần làm bây giờ" }).textContent).not.toMatch(/tick|xác nhận giờ đến|việc hạn|mưa|báo nghỉ|mua/i);
  });

  it("tick có đi làm: hai lần gửi nhanh chỉ một lời ghi, rồi đọc lại chấm công", async () => {
    const calls = mo();
    fireEvent.click(await (await coMat()).findByRole("checkbox", { name: "Tick có đi làm Hoa hôm nay" }));
    const form = screen.getByRole("form", { name: "Tick có đi làm Hoa ngày 12/12/2026" });
    const truoc = doc(calls, "/attendance-days").length;
    fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(doc(calls, "/attendance-days").length).toBeGreaterThan(truoc));
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ path: "/attendance-days", body: { worker_person_id: 3, work_date: NGAY } });
  });

  it("TQ3-22: ghi giờ về một lời; sửa giờ đã ghi phải có lý do; giờ về sai gắn vào ô", async () => {
    let daVe: string | null = null;
    const calls = mo({ doc: (g) => g.path === "/attendance-days" ? { status: 200, body: { attendance_days: [{ ...congMai, left_at: daVe }] } } : undefined,
      ghi: (g) => { if (g.path !== "/attendance-days/9/left-at") return undefined;
        const { left_at } = g.body as { left_at: string };
        if (left_at.includes("05:00")) return { status: 400, body: { code: "invalid_request", field: "left_at", message: "x" } };
        daVe = left_at; return { status: 200, body: { ...congMai, left_at } }; } });
    const n = await coMat();
    fireEvent.click(await n.findByRole("button", { name: "Ghi giờ về của Mai" }));
    let form = await screen.findByRole("form", { name: "Ghi giờ về của Mai" });
    expect(within(form).queryByLabelText("Lý do sửa")).toBeNull();
    const o = within(form).getByLabelText("Giờ về");
    fireEvent.change(o, { target: { value: "05:00" } }); fireEvent.submit(form);
    expect((await within(form).findByText("Giờ về phải sau giờ đến, trong ngày làm và không ở sau bây giờ.")).id).toBe(o.getAttribute("aria-describedby"));
    fireEvent.change(o, { target: { value: "11:12" } }); fireEvent.submit(form); fireEvent.submit(form);
    fireEvent.click(await n.findByRole("button", { name: "Sửa giờ về của Mai" }));
    form = await screen.findByRole("form", { name: "Sửa giờ về của Mai" });
    fireEvent.submit(form);
    expect(await within(form).findByText("Không được để trống.")).toBeTruthy();
    expect(ghi(calls).map((g) => [g.method, g.path, g.body])).toEqual(["05:00", "11:12"].map((h) => ["PUT", "/attendance-days/9/left-at", { left_at: `${NGAY}T${h}:00+07:00` }]));
  });

  it("Đã biết báo nghỉ: một lời ghi rồi đọc lại báo nghỉ", async () => {
    const calls = mo();
    const nut = await (await chuanBi()).findByRole("button", { name: "Đã biết báo nghỉ của Hoa ngày 15/12/2026" });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(doc(calls, "/leave-notices")).toHaveLength(2));
    expect(ghi(calls).map((g) => g.path)).toEqual(["/leave-notices/5/acknowledge"]);
  });

  it("đọc lại lỗi thì giữ bản cũ kèm mốc và nút Đọc lại", async () => {
    mo({ doc: (g, lan) => g.path === "/owner-overview" && lan > 1
      ? { status: 500, body: { code: "internal", message: "x" } } : undefined });
    await screen.findByRole("heading", { level: 1, name: "Quản lý hôm nay" });
    await waitFor(() => expect((screen.getByRole("button", { name: "Đọc lại số liệu" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại số liệu" }));
    const bao = (await screen.findByText(/Chưa đọc lại được ngày bán/)).closest("[role=alert]")!;
    expect(bao.textContent).toContain("Đang giữ bản đọc lúc");
    expect(screen.getByRole("region", { name: /^Có mặt/ })).toBeTruthy();
  });

  it("không có khối Xin tạm ứng, Bố trí trạm chỉ câu luật không tên người", async () => {
    mo();
    const vung = await coMat();
    const luat = vung.getByText(/Người đứng quầy không đi giao/);
    expect(luat.textContent).not.toMatch(/Hoa|Mai/);
    expect(screen.queryByText(/tạm ứng/i)).toBeNull();
  });
});

describe("QLN-11 — giờ đến phía chủ quán", () => {
  it("hàng của từng người đọc tin giờ đến của ngày bán: chưa xác nhận kèm Nhắc lại, đã xác nhận thì không", async () => {
    const calls = mo();
    const vung = await coMat();
    await waitFor(async () => expect((await hangCua("Hoa")).textContent).toContain("Hẹn 05:30, chưa xác nhận"));
    expect((await hangCua("Mai")).textContent).toMatch(/Hẹn \d\d:\d\d, đã xác nhận lúc 21:00/);
    expect(vung.getByRole("button", { name: "Nhắc lại giờ đến cho Hoa" })).toBeTruthy();
    expect(vung.queryByRole("button", { name: "Nhắc lại giờ đến cho Mai" })).toBeNull();
    expect(doc(calls, "/arrival-notices").map((g) => g.url.searchParams.get("work_date"))).toContain(NGAY);
  });

  it("Nhắc lại: bấm hai lần chỉ một lời gọi, gửi lại đúng giờ hẹn với dấu mới, rồi đọc lại", async () => {
    const calls = mo();
    const nut = await (await coMat()).findByRole("button", { name: "Nhắc lại giờ đến cho Hoa" });
    const truoc = doc(calls, "/arrival-notices").length;
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(doc(calls, "/arrival-notices").length).toBeGreaterThan(truoc));
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ path: "/arrival-notices",
      body: { worker_person_id: 3, work_date: NGAY, arrive_at: "2026-12-11T22:30:00Z" } });
    expect((ghi(calls)[0].body as { submission_code: string }).submission_code).toMatch(/^[0-9a-f-]{36}$/);
    expect(await screen.findByText("Đã nhắc lại giờ đến cho Hoa.")).toBeTruthy();
  });

  it("ngăn Gửi giờ đến chỉ cho hôm nay: gửi đúng người đã tick, xong thì đóng và nói ở Có mặt", async () => {
    const calls = mo();
    const n = await coMat();
    fireEvent.click(await n.findByRole("button", { name: "Gửi giờ đến hôm nay" }));
    const hop = within(await screen.findByRole("dialog", { name: "Gửi giờ đến hôm nay" }));
    expect(hop.queryByRole("combobox")).toBeNull();
    fireEvent.change(hop.getByLabelText("Giờ đến của Hoa"), { target: { value: "06:15" } });
    const nut = hop.getByRole("button", { name: "Gửi cho 1 người" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await n.findByText("Đã gửi giờ đến ngày 12/12/2026 cho 1 người.")).toBeTruthy();
    expect(ghi(calls).map((g) => g.body)).toMatchObject([{ worker_person_id: 3, work_date: NGAY, arrive_at: `${NGAY}T06:15:00+07:00` }]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  const guiMai = async (nut: string) => fireEvent.click(await (await chuanBi()).findByRole("button", { name: nut }));
  const o = async (ten: string) => await (await chuanBi()).findByLabelText(ten) as HTMLInputElement;

  it("HNG-07 A4: ngày mai điền sẵn giờ hẹn hôm nay, mỗi người một lời gọi có dấu riêng, bấm lặp không gửi thêm, rồi đọc lại", async () => {
    const calls = mo();
    await waitFor(async () => expect((await o("Giờ đến của Hoa")).value).toBe("05:30"));
    expect(ghi(calls)).toHaveLength(0);
    fireEvent.change(await o("Giờ đến của Mai"), { target: { value: "05:45" } });
    const nut = (await chuanBi()).getByRole("button", { name: "Gửi cho 2 người" });
    const truoc = doc(calls, "/arrival-notices").length;
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã gửi giờ đến ngày 13/12/2026 cho 2 người.")).toBeTruthy();
    expect(ghi(calls).map((g) => g.body)).toMatchObject([
      { worker_person_id: 3, work_date: "2026-12-13", arrive_at: "2026-12-13T05:30:00+07:00" },
      { worker_person_id: 4, work_date: "2026-12-13", arrive_at: "2026-12-13T05:45:00+07:00" },
    ]);
    expect(new Set(ghi(calls).map((g) => (g.body as { submission_code: string }).submission_code)).size).toBe(2);
    expect(doc(calls, "/arrival-notices").length).toBeGreaterThan(truoc);
  });

  it("HNG-07 A4: xoá giờ đến của ai thì không gửi cho người ấy", async () => {
    const calls = mo();
    await waitFor(async () => expect((await o("Giờ đến của Hoa")).value).toBe("05:30"));
    fireEvent.change(await o("Giờ đến của Hoa"), { target: { value: "" } });
    await guiMai("Gửi cho 1 người");
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toMatchObject({ worker_person_id: 4 });
  });

  it("HNG-07 A4: có tin của ngày mai thì điền theo tin ấy; chỉ gửi người vừa sửa; không ai sửa thì Gửi lại cho người chưa xác nhận", async () => {
    const mai = [tinGio({ work_date: "2026-12-13", arrive_at: "2026-12-12T22:00:00Z", leave_at: "2026-12-13T04:00:00Z" }),
      tinGio({ arrival_notice_id: 22, worker_person_id: 4, worker_name: "Mai", work_date: "2026-12-13", arrive_at: "2026-12-12T23:00:00Z", confirmed_at: "2026-12-12T03:00:00Z" })];
    const calls = mo({ doc: (g) => g.path === "/arrival-notices" && g.url.searchParams.get("work_date") === "2026-12-13" ? { status: 200, body: { ...gioDen, arrival_notices: mai } } : undefined });
    await waitFor(async () => expect([(await o("Giờ đến của Hoa")).value, (await o("Giờ về của Hoa")).value, (await o("Giờ đến của Mai")).value]).toEqual(["05:00", "11:00", "06:00"]));
    await guiMai("Gửi lại cho 1 người chưa xác nhận");
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toMatchObject({ worker_person_id: 3, arrive_at: "2026-12-13T05:00:00+07:00", leave_at: "2026-12-13T11:00:00+07:00" });
    await waitFor(async () => expect((await o("Giờ đến của Mai")).disabled).toBe(false));
    fireEvent.change(await o("Giờ đến của Mai"), { target: { value: "06:30" } });
    await guiMai("Gửi cho 1 người");
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[1].body).toMatchObject({ worker_person_id: 4, arrive_at: "2026-12-13T06:30:00+07:00" });
  });

  it("TQ3-22: giờ về không bắt buộc, gửi kèm khi có; không sau giờ đến thì không gửi; nhắc lại giữ giờ về cũ", async () => {
    const calls = mo({ doc: (g) => g.path === "/arrival-notices" && g.url.searchParams.get("work_date") === NGAY ? { status: 200, body: { ...gioDen, arrival_notices: [tinGio({ leave_at: "2026-12-12T04:00:00Z" })] } } : undefined });
    fireEvent.click(await (await coMat()).findByRole("button", { name: "Nhắc lại giờ đến cho Hoa" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toMatchObject({ worker_person_id: 3, leave_at: "2026-12-12T04:00:00Z" });
    fireEvent.change(await o("Giờ đến của Hoa"), { target: { value: "" } });
    fireEvent.change(await o("Giờ đến của Mai"), { target: { value: "05:30" } });
    fireEvent.change(await o("Giờ về của Mai"), { target: { value: "05:00" } });
    await guiMai("Gửi cho 1 người");
    const loi = await screen.findByText("Giờ về phải sau giờ đến.");
    expect((await o("Giờ về của Mai")).getAttribute("aria-describedby")).toBe(loi.id);
    expect(ghi(calls)).toHaveLength(1);
    await waitFor(async () => expect((await o("Giờ về của Mai")).disabled).toBe(false));
    fireEvent.change(await o("Giờ về của Mai"), { target: { value: "11:00" } });
    await guiMai("Gửi cho 1 người");
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[1].body).toMatchObject({ worker_person_id: 4, arrive_at: "2026-12-13T05:30:00+07:00", leave_at: "2026-12-13T11:00:00+07:00" });
  });

  it("mất phản hồi: báo chưa rõ, không gửi lại ngầm; Gửi lại dùng đúng dấu cũ cho đúng người", async () => {
    let lan = 0;
    const calls = mo({ ghi: () => (++lan === 1 ? "mat" : undefined) });
    await waitFor(async () => expect((await o("Giờ đến của Mai")).value).toBe("05:30"));
    fireEvent.change(await o("Giờ đến của Mai"), { target: { value: "" } });
    await guiMai("Gửi cho 1 người");
    expect(await screen.findByText("Chưa rõ tin đã tới chưa. Bấm Gửi lại để gửi đúng tin này.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
    await guiMai("Gửi lại");
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[1].body).toEqual(ghi(calls)[0].body);
  });

  it("lời từ chối có field gắn đúng ô giờ của người ấy", async () => {
    mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", message: "x", field: "work_date" } }) });
    await waitFor(async () => expect((await o("Giờ đến của Mai")).value).toBe("05:30"));
    fireEvent.change(await o("Giờ đến của Mai"), { target: { value: "" } });
    await guiMai("Gửi cho 1 người");
    const loi = await screen.findByText("Ngày này đã qua, không gửi giờ đến được.");
    expect((await o("Giờ đến của Hoa")).getAttribute("aria-describedby")).toBe(loi.id);
  });

  it("thông báo mỗi giờ: báo khi reminder_count tăng so với số đã báo trên máy, không báo lại cùng số", async () => {
    mo();
    expect(await screen.findByText(/Hoa chưa xác nhận giờ đến 05:30 ngày 12\/12\/2026 — đã gửi 2 giờ trước/, undefined, { timeout: 4000 })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("gio-den-da-bao")!)).toEqual({ 21: 2 });
    cleanup();
    mo();
    await (await coMat()).findByRole("button", { name: "Nhắc lại giờ đến cho Hoa" });
    expect(screen.queryByText(/chưa xác nhận giờ đến 05:30/)).toBeNull();
    cleanup();
    mo({ doc: (g) => g.path === "/arrival-notices" ? { status: 200, body: { ...gioDen, arrival_notices: [tinGio({ reminder_count: 3 })] } } : undefined });
    expect(await screen.findByText(/đã gửi 3 giờ trước/, undefined, { timeout: 4000 })).toBeTruthy();
  }, 15_000);
});

describe("QLN-12 — thời tiết", () => {
  const ngayCo = (d: string, w: Record<string, unknown>) => ({ status: 200, body: { sale_date: d, read_at: LUC.truoc,
    weather_day: { sale_date: d, person_id: 1, person_name: "Chủ", recorded_at: "2026-12-11T13:15:00Z", note: null, ...w } } });

  it("tick nhiều ô và ghi thêm: bấm Lưu hai lần chỉ một PUT cho ngày mai, đúng tập theo thứ tự cố định, rồi đọc lại", async () => {
    const calls = mo();
    const form = within(await (await chuanBi()).findByRole("form", { name: "Thời tiết ngày mai" }));
    expect(form.getByText("Mai 13/12/2026 trời thế nào?")).toBeTruthy();
    fireEvent.click(form.getByRole("checkbox", { name: "Rét" }));
    fireEvent.click(form.getByRole("checkbox", { name: "Mưa" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "Mưa nhẹ buổi sáng" } });
    const truoc = doc(calls, "/weather-days/2026-12-13").length;
    const nut = form.getByRole("button", { name: "Lưu thời tiết" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await form.findByText(/Đã ghi thời tiết ngày 13\/12\/2026 lúc 20:15/)).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ method: "PUT", path: "/weather-days/2026-12-13",
      body: { codes: ["mua", "ret"], note: "Mưa nhẹ buổi sáng" } });
    expect(doc(calls, "/weather-days/2026-12-13").length).toBeGreaterThan(truoc);
  });

  it("form hiện đúng điều đã ghi cho mai; bỏ hết ô và xoá ghi thêm thì gửi tập rỗng và note null", async () => {
    const calls = mo({ doc: (g) => g.path === "/weather-days/2026-12-13" ? ngayCo("2026-12-13", { codes: ["nom"], note: "ẩm" }) : undefined });
    const form = within(await (await chuanBi()).findByRole("form", { name: "Thời tiết ngày mai" }));
    await waitFor(() => expect(form.getByRole("checkbox", { name: "Nồm" }).getAttribute("aria-checked")).toBe("true"));
    expect((form.getByLabelText("Ghi thêm (không bắt buộc)") as HTMLInputElement).value).toBe("ẩm");
    fireEvent.click(form.getByRole("checkbox", { name: "Nồm" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "  " } });
    fireEvent.click(form.getByRole("button", { name: "Lưu thời tiết" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toEqual({ codes: [], note: null });
  });

  it("lời từ chối field note gắn vào ô Ghi thêm", async () => {
    mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", message: "x", field: "note" } }) });
    const form = within(await (await chuanBi()).findByRole("form", { name: "Thời tiết ngày mai" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "x" } });
    fireEvent.click(form.getByRole("button", { name: "Lưu thời tiết" }));
    const loi = await form.findByText("Ghi thêm cần có chữ, tối đa 200 ký tự.");
    expect(form.getByLabelText("Ghi thêm (không bắt buộc)").getAttribute("aria-describedby")).toBe(loi.id);
  });

  it("dải Hôm nay đầu Việc giao hiện điều đã tick hôm qua cho ngày bán hiện tại; chưa ghi thì không hiện", async () => {
    mo({ doc: (g) => g.path === "/weather-days/" + NGAY ? ngayCo(NGAY, { codes: ["mua", "gio_to"], note: "mưa nhẹ" }) : undefined });
    const viec = within(await screen.findByRole("region", { name: /^Việc giao/ }));
    const dai = await viec.findByRole("group", { name: "Thời tiết hôm nay" });
    expect(dai.textContent).toContain("Hôm nay: Mưa, Gió to");
    expect(dai.textContent).toContain("Chủ quán ghi lúc 20:15 ngày 11/12/2026 · “mưa nhẹ”");
    cleanup();
    const calls = mo();
    await waitFor(() => expect(doc(calls, "/weather-days/" + NGAY)).toHaveLength(1));
    expect(within(screen.getByRole("region", { name: /^Việc giao/ })).queryByRole("group", { name: "Thời tiết hôm nay" })).toBeNull();
  });
});

describe("QLN-13 — Nhắc nhanh và Ghi nhanh", () => {
  const viecGiao = async () => within(await screen.findByRole("region", { name: "Nhắc nhanh cả quán" }));
  const sendings = (calls: Goi[]) => ghi(calls).filter((g) => g.path === "/quick-reminders/11/sendings");

  it("bấm một câu gửi một lần: hai lần bấm nhanh chỉ một lời gọi có dấu, rồi báo số người nhận", async () => {
    const calls = mo();
    const nut = await (await viecGiao()).findByRole("button", { name: "Gửi câu nhắc: Ngâm thêm mộc nhĩ" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText(/Đã gửi “Ngâm thêm mộc nhĩ” tới 2 người lúc/)).toBeTruthy();
    expect(sendings(calls)).toHaveLength(1);
    expect((sendings(calls)[0].body as { submission_code: string }).submission_code).toMatch(/^[0-9a-f-]{36}$/);
    expect(ghi(calls)).toHaveLength(1);
  });

  it("mất phản hồi khi gửi: báo chưa rõ, không gửi lại ngầm; Gửi lại dùng đúng dấu cũ", async () => {
    let lan = 0;
    const calls = mo({ ghi: (g) => g.path === "/quick-reminders/11/sendings" && ++lan === 1 ? "mat" : undefined });
    fireEvent.click(await (await viecGiao()).findByRole("button", { name: "Gửi câu nhắc: Ngâm thêm mộc nhĩ" }));
    expect((await screen.findByText(/Chưa rõ câu nhắc đã tới mọi người chưa/)).closest("[role=alert]")).toBeTruthy();
    expect(sendings(calls)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Gửi lại" }));
    await screen.findByText(/Đã gửi “Ngâm thêm mộc nhĩ” tới 2 người/);
    const [a, b] = sendings(calls).map((g) => (g.body as { submission_code: string }).submission_code);
    expect(b).toBe(a);
  });

  it("Sửa danh sách: thêm câu một lời gọi, ẩn câu một lời gọi, mỗi lần rồi đọc lại sổ câu", async () => {
    const calls = mo();
    const vung = await viecGiao();
    fireEvent.click(await vung.findByRole("button", { name: "Sửa danh sách" }));
    expect(vung.getByRole("button", { name: "Xong sửa" }).getAttribute("aria-pressed")).toBe("true");
    expect(vung.queryByRole("button", { name: /^Gửi câu nhắc/ })).toBeNull();
    fireEvent.change(vung.getByLabelText("Câu nhắc mới"), { target: { value: "Đeo găng khi gấp bánh" } });
    const form = vung.getByRole("form", { name: "Thêm câu nhắc" });
    fireEvent.submit(form); fireEvent.submit(form);
    await vung.findByText("Đã thêm câu nhắc.");
    expect(ghi(calls).map((g) => [g.path, g.body])).toEqual([["/quick-reminders", { body: "Đeo găng khi gấp bánh" }]]);
    const docTruoc = doc(calls, "/quick-reminders").length;
    fireEvent.click(vung.getByRole("button", { name: "Ẩn câu nhắc: Ngâm thêm mộc nhĩ" }));
    await vung.findByText("Đã ẩn câu nhắc.");
    expect(ghi(calls).map((g) => g.path)).toEqual(["/quick-reminders", "/quick-reminders/11/hiding"]);
    expect(doc(calls, "/quick-reminders").length).toBeGreaterThan(docTruoc);
  });

  it("ghi chú chưa xong hiện lại ở Cuối buổi, ghi chú đã xong thì không; Cần làm bây giờ nhắc ở pha Cuối buổi", async () => {
    const calls = mo({ lucDoc: LUC.cuoi });
    const cuoi = within(await screen.findByRole("region", { name: "Cuối buổi" }));
    expect(await cuoi.findByText("Gọi thợ sửa bếp ga")).toBeTruthy();
    expect(cuoi.queryByText("Trả tiền gas")).toBeNull();
    expect(doc(calls, "/quick-notes/end-of-day")[0].url.searchParams.get("sale_date")).toBe(NGAY);
    const now = within(screen.getByRole("region", { name: "Cần làm bây giờ" }));
    expect((await now.findByRole("link", { name: "Xem: 1 ghi nhanh chưa xong" })).getAttribute("href")).toBe("#s-cuoi");
    // Khối Ghi nhanh vẫn hiện cả ghi chú đã xong, gạch ngang.
    const ghiVung = within(screen.getByRole("region", { name: "Ghi nhanh" }));
    expect((await ghiVung.findByText("Trả tiền gas")).className).toMatch(/line-through/);
  });

  it("pha khác không có dòng nhắc ghi nhanh ở Cần làm bây giờ", async () => {
    mo({ lucDoc: LUC.dang });
    const now = within(await screen.findByRole("region", { name: "Cần làm bây giờ" }));
    await now.findByText("Chưa có việc cần làm ngay.");
    expect(now.queryByText(/ghi nhanh chưa xong/)).toBeNull();
  });

  it("Lưu ghi chú: bấm hai lần chỉ một lời gọi, rồi đọc lại cả ghi nhanh và cuối buổi", async () => {
    const calls = mo();
    const vung = within(await screen.findByRole("region", { name: "Ghi nhanh" }));
    await vung.findByText("Gọi thợ sửa bếp ga");
    fireEvent.change(vung.getByLabelText("Ghi chú nhanh"), { target: { value: "Đặt thêm 5 kg bột gạo" } });
    const truoc = [doc(calls, "/quick-notes").length, doc(calls, "/quick-notes/end-of-day").length];
    const form = vung.getByRole("form", { name: "Ghi nhanh" });
    fireEvent.submit(form); fireEvent.submit(form);
    await vung.findByText("Đã lưu — sẽ nhắc lại ở bước Cuối buổi.");
    expect(ghi(calls).map((g) => [g.path, g.body])).toEqual([["/quick-notes", { body: "Đặt thêm 5 kg bột gạo" }]]);
    expect(doc(calls, "/quick-notes").length).toBeGreaterThan(truoc[0]);
    expect(doc(calls, "/quick-notes/end-of-day").length).toBeGreaterThan(truoc[1]);
    expect((vung.getByLabelText("Ghi chú nhanh") as HTMLTextAreaElement).value).toBe("");
  });

  it("đánh dấu xong ngay ở Cuối buổi: một PUT done true rồi đọc lại", async () => {
    const calls = mo({ lucDoc: LUC.cuoi });
    const cuoi = within(await screen.findByRole("region", { name: "Cuối buổi" }));
    fireEvent.click(await cuoi.findByRole("checkbox", { name: "Đánh dấu xong: Gọi thợ sửa bếp ga" }));
    await cuoi.findByText("Đã đánh dấu xong.");
    expect(ghi(calls).map((g) => [g.method, g.path, g.body])).toEqual([["PUT", "/quick-notes/41/done", { done: true }]]);
  });

  it("ẩn ghi chú đã bị ẩn ở máy khác: báo theo mã quick_note_not_found", async () => {
    mo({ ghi: (g) => g.path === "/quick-notes/41/hiding" ? { status: 404, body: { code: "quick_note_not_found", message: "x" } } : undefined });
    const vung = within(await screen.findByRole("region", { name: "Ghi nhanh" }));
    fireEvent.click(await vung.findByRole("button", { name: "Ẩn ghi chú: Gọi thợ sửa bếp ga" }));
    expect((await vung.findByRole("alert")).textContent).toBe("Ghi chú này đã bị ẩn hoặc không còn. Đã đọc lại danh sách.");
  });
});

// Bảng số, Đông nhất, Vắng từ, chưa có ngày mẫu: dời sang gio-co-khach.test.tsx (TQ3-13).
describe("QLN-15 — Nhịp ngày", () => {
  const vungNhip = async () => within(await screen.findByRole("region", { name: /^(Đông nhất|Giờ có khách)/ }));

  it("đọc nhịp của ngày bán và ngày mai, mỗi ngày một lần; mở ngăn không đọc lại", async () => {
    const calls = mo();
    await vungNhip();
    const ngayDoc = () => doc(calls, "/day-rhythm").map((g) => g.url.searchParams.get("sale_date")).sort();
    await waitFor(() => expect(ngayDoc()).toEqual([NGAY, congNgay(NGAY, 1)]));
    fireEvent.click(await screen.findByRole("button", { name: "Bảng số từng nửa giờ" }));
    expect(ngayDoc()).toEqual([NGAY, congNgay(NGAY, 1)]);
  });

  it("đọc lỗi: báo theo mã, các khối khác vẫn hiện", async () => {
    mo({ doc: (g) => g.path === "/day-rhythm" ? { status: 403, body: { code: "owner_only", message: "x" } } : undefined });
    const v = await vungNhip();
    expect((await v.findByRole("alert")).textContent).toContain("Chưa đọc được nhịp ngày");
    expect(screen.getByRole("region", { name: /^Có mặt/ })).toBeTruthy();
  });
});

describe("QLN-14 — các bước đóng ngày ở Cuối buổi, tiền công ở Người và việc (HNG-04)", () => {
  const vungCuoi = async () => within(await screen.findByRole("region", { name: "Cuối buổi" }));
  const vungTien = async () => within(await within(await screen.findByRole("region", { name: "Tiền công" })).findByRole("group", { name: "Tiền công — chủ quán tự điền" }));

  it("đọc sổ tiền công đúng ngày bán backend", async () => {
    const calls = mo({ lucDoc: LUC.cuoi });
    await waitFor(() => expect(doc(calls, "/wage-book")).toHaveLength(1));
    expect([...doc(calls, "/wage-book")[0].url.searchParams]).toEqual([["from", NGAY], ["to", NGAY]]);
  });

  it("thứ Bảy: điền số gửi đúng kỳ — người trả ngày và người trả tháng đều gửi period_date là ngày bán, rồi đọc lại sổ", async () => {
    const calls = mo({ lucDoc: LUC.cuoi });
    const v = await vungTien();
    expect(v.getByText(/trả theo ngày/)).toBeTruthy();
    fireEvent.change(await v.findByLabelText("Tiền công hôm nay của Hoa, đồng"), { target: { value: "250.000" } });
    fireEvent.click(v.getByRole("button", { name: "Lưu tiền công của Hoa" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0]).toMatchObject({ method: "POST", path: "/wage-entries", body: { worker_person_id: 3, period_date: NGAY, amount_vnd: 250000 } });
    await waitFor(() => expect(doc(calls, "/wage-book")).toHaveLength(2));
    fireEvent.change(v.getByLabelText("Tiền công tuần này của Mai, đồng"), { target: { value: "1500000" } });
    fireEvent.click(v.getByRole("button", { name: "Lưu tiền công của Mai" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[1].body).toEqual({ worker_person_id: 4, period_date: NGAY, amount_vnd: 1500000 });
  });

  it("HNG-04 A3: trước 11:00 bấm Điền mới ra ô; số đã điền thắng số gợi ý", async () => {
    mo({ lucDoc: LUC.dang });
    const v = await vungTien();
    const nut = await v.findByRole("button", { name: "Điền tiền công của Hoa" });
    expect(v.queryByLabelText("Tiền công hôm nay của Hoa, đồng")).toBeNull();
    fireEvent.click(nut);
    expect((v.getByLabelText("Tiền công hôm nay của Hoa, đồng") as HTMLInputElement).value).toBe("");
    expect(v.getByRole("button", { name: "Điền tiền công của Mai" })).toBeTruthy();
  });

  it("người trả tháng không có ô vào ngày khác thứ Bảy; người trả ngày vẫn có ô", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, ngayBan: THU_SAU, doc: (g) => g.path === "/wage-book"
      ? { status: 200, body: soTien({ from: THU_SAU, to: THU_SAU }) } : undefined });
    const v = await vungTien();
    expect(await v.findByLabelText("Tiền công hôm nay của Hoa, đồng")).toBeTruthy();
    expect(v.queryByLabelText("Tiền công tuần này của Mai, đồng")).toBeNull();
    expect(v.getByText("trả theo tháng · thứ Bảy điền số của tuần · lần tới 12/12")).toBeTruthy();
    expect(doc(calls, "/wage-book")[0].url.searchParams.get("from")).toBe(THU_SAU);
  });

  it("người không phải chủ quán không thấy phần tiền công, và trang không đọc sổ tiền công", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === "/sessions/current"
      ? { status: 200, body: { person_id: 3, display_name: "Hoa", role_code: "quay", is_owner: false, must_change_password: false } } : undefined });
    const v = await vungCuoi();
    await v.findByText(/Tick có đi làm cho từng người/);
    await waitFor(() => expect(doc(calls, "/sessions/current")).toHaveLength(1));
    expect(document.getElementById("ng-cong")).toBeNull();
    expect(screen.queryByText(/Tiền công hôm nay của/)).toBeNull();
    expect(doc(calls, "/wage-book")).toHaveLength(0);
  });

  it("TQ3-22: số gợi ý đứng cạnh ô điền, ô vẫn trống; thiếu mức thì có nút đặt mức, gửi đúng một lời", async () => {
    const nguoiCong = (id: number, p: object) => ({ worker_person_id: id, worker_name: "", attendance_day_id: id, arrive_at: null, arrived_at: null, leave_at: null, left_at: null,
      worked_minutes: null, overtime_minutes: null, hourly_rate_vnd: null, suggested_wage_vnd: null, is_provisional: false, recorded_wage: null, missing: [], ...p });
    const calls = mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === `/day-wages/${NGAY}` ? { status: 200, body: { work_date: NGAY, read_at: LUC.cuoi, suggested_total_vnd: 203000,
      uncounted_count: 1, people: [nguoiCong(3, { worked_minutes: 348, hourly_rate_vnd: 35000, suggested_wage_vnd: 203000 }), nguoiCong(4, { missing: ["hourly_rate"] })] } }
      : g.path === `/sale-days/${NGAY}/profit` ? { status: 200, body: loiLai({ sale_date: NGAY }) } : undefined,
    ghi: (g) => g.path === "/hourly-rates" ? { status: 201, body: { hourly_rate_id: 1, worker_name: "Mai", created_by_person_id: 1, created_at: LUC.cuoi, voided_at: null, ...(g.body as object) } } : undefined });
    const v = await vungTien();
    expect((await v.findByText("203.000đ", { selector: "li b" })).parentElement!.textContent).toBe("Gợi ý 203.000đ · 5 giờ 48 phút, mỗi giờ 35.000đ");
    expect((v.getByLabelText("Tiền công hôm nay của Hoa, đồng") as HTMLInputElement).value).toBe("");
    expect(v.getByText("Chưa gợi ý được: chưa đặt mức giờ.")).toBeTruthy();
    const truoc = doc(calls, `/day-wages/${NGAY}`).length;
    const nut = v.getByRole("button", { name: "Đặt mức mỗi giờ của Mai" }); nut.focus(); fireEvent.click(nut);
    const form = await screen.findByRole("form", { name: "Đặt mức mỗi giờ của Mai" });
    fireEvent.change(within(form).getByLabelText("Mức mỗi giờ (đồng)"), { target: { value: "35.000" } });
    fireEvent.submit(form); fireEvent.submit(form);
    expect(await v.findByText("Đã đặt mức 35.000đ mỗi giờ của Mai từ 12/12/2026.")).toBeTruthy();
    expect(ghi(calls).map((g) => [g.method, g.path, g.body])).toEqual([["POST", "/hourly-rates", { worker_person_id: 4, effective_date: NGAY, amount_vnd: 35000 }]]);
    expect(doc(calls, `/day-wages/${NGAY}`).length).toBeGreaterThan(truoc);
  });

  it("số đã ghi chỉ hiện nguyên số backend, không còn ô điền; sửa gửi số mới kèm lý do", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === "/wage-book" ? { status: 200, body: soTien({ entries: [dongTien()] }) } : undefined,
      ghi: (g) => g.path === "/wage-entries/61" ? { status: 200, body: dongTien({ amount_vnd: 260000 }) } : undefined });
    const v = await vungTien();
    expect(await v.findByText("Đã ghi 250.000đ")).toBeTruthy();
    expect(v.queryByLabelText("Tiền công hôm nay của Hoa, đồng")).toBeNull();
    fireEvent.click(v.getByRole("button", { name: "Sửa tiền công của Hoa" }));
    fireEvent.change(v.getByLabelText("Số mới của Hoa, đồng"), { target: { value: "260000" } });
    fireEvent.change(v.getByLabelText("Lý do sửa tiền công của Hoa"), { target: { value: "Ghi nhầm" } });
    fireEvent.click(v.getByRole("button", { name: "Lưu sửa tiền công của Hoa" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0]).toMatchObject({ method: "PUT", path: "/wage-entries/61", body: { amount_vnd: 260000, reason: "Ghi nhầm" } });
  });

  it("bỏ một dòng gửi lý do tới cửa voiding", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === "/wage-book" ? { status: 200, body: soTien({ entries: [dongTien()] }) } : undefined,
      ghi: (g) => g.path === "/wage-entries/61/voiding" ? { status: 200, body: dongTien({ voided_at: LUC.cuoi }) } : undefined });
    const v = await vungTien();
    fireEvent.click(await v.findByRole("button", { name: "Sửa tiền công của Hoa" }));
    fireEvent.change(v.getByLabelText("Lý do sửa tiền công của Hoa"), { target: { value: "Hoa nghỉ" } });
    fireEvent.click(v.getByRole("button", { name: "Bỏ dòng tiền công của Hoa" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0]).toMatchObject({ method: "POST", path: "/wage-entries/61/voiding", body: { reason: "Hoa nghỉ" } });
  });

  it("số không hợp lệ không gửi; số trùng kỳ báo đã có và đọc lại; bấm hai lần chỉ một lời gọi", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, ghi: (g) => g.path === "/wage-entries"
      ? { status: 409, body: { code: "wage_entry_exists", message: "x" } } : undefined });
    const v = await vungTien();
    const o = await v.findByLabelText("Tiền công hôm nay của Hoa, đồng");
    fireEvent.change(o, { target: { value: "0" } });
    fireEvent.click(v.getByRole("button", { name: "Lưu tiền công của Hoa" }));
    expect(await v.findByText("Nhập số tiền là số nguyên lớn hơn 0.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
    fireEvent.change(o, { target: { value: "250000" } });
    const nut = v.getByRole("button", { name: "Lưu tiền công của Hoa" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await v.findByText("Kỳ này đã có số tiền công. Đã đọc lại sổ.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
    await waitFor(() => expect(doc(calls, "/wage-book")).toHaveLength(2));
  });

  it("mất phản hồi: báo chưa rõ, đọc lại sổ, không tự gửi lại", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, ghi: (g) => g.path === "/wage-entries" ? "mat" : undefined });
    const v = await vungTien();
    fireEvent.change(await v.findByLabelText("Tiền công hôm nay của Hoa, đồng"), { target: { value: "250000" } });
    fireEvent.click(v.getByRole("button", { name: "Lưu tiền công của Hoa" }));
    expect(await v.findByText("Chưa rõ đã lưu chưa. Đã đọc lại sổ; kiểm tra trước khi lưu lần nữa.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
  });

  it("người chưa có nhịp trả: chọn nhịp gửi PUT /pay-rhythms rồi đọc lại sổ", async () => {
    const calls = mo({ lucDoc: LUC.cuoi, doc: (g) => g.path === "/wage-book" ? { status: 200, body: soTien({ people: [
      { person_id: 3, display_name: "Hoa", pay_rhythm: null }] }) } : undefined,
      ghi: (g) => g.path === "/pay-rhythms/3" ? { status: 200, body: { person_id: 3, display_name: "Hoa", pay_rhythm: "theo_ngay" } } : undefined });
    const v = await vungTien();
    expect(await v.findByText("chưa đặt nhịp trả")).toBeTruthy();
    expect(v.queryByLabelText("Tiền công hôm nay của Hoa, đồng")).toBeNull();
    fireEvent.click(v.getByRole("button", { name: "Hoa trả theo ngày" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0]).toMatchObject({ method: "PUT", path: "/pay-rhythms/3", body: { pay_rhythm: "theo_ngay" } });
    await waitFor(() => expect(doc(calls, "/wage-book")).toHaveLength(2));
  });

  it("các bước đóng ngày: dấu xong chỉ ở bước có số backend, đếm trên các bước ấy", async () => {
    mo({ lucDoc: LUC.cuoi, doc: (g) => {
      if (g.path === "/quick-notes/end-of-day") return { status: 200, body: { sale_date: NGAY, notes: [], read_at: LUC.cuoi } };
      if (g.path === "/wage-book") return { status: 200, body: soTien({ entries: [dongTien(), dongTien({ wage_entry_id: 62, worker_person_id: 4,
        worker_name: "Mai", period_kind: "tuan", amount_vnd: 1500000 })] }) };
      return undefined;
    } });
    const v = await vungCuoi();
    const ds = within(await v.findByRole("list", { name: "Các bước đóng ngày" }));
    await waitFor(() => expect(v.getByText("2/7 bước có dấu đã xong")).toBeTruthy());
    const buoc = ds.getAllByRole("listitem");
    expect(buoc).toHaveLength(9);
    const trangThai = (ten: string) => within(buoc.find((b) => b.textContent?.includes(ten))!);
    expect(trangThai("Tick có đi làm").getByText("Chưa xong")).toBeTruthy();
    expect(trangThai("Đánh dấu việc giao").getByText("Chưa xong")).toBeTruthy();
    expect(trangThai("Xem lại ghi nhanh").getByText("Đã xong")).toBeTruthy();
    expect(trangThai("Điền tiền công").getByText("Đã xong")).toBeTruthy();
    expect(trangThai("Ghi thời tiết ngày mai").getByText("Chưa xong")).toBeTruthy();
    // HNG-02: việc gửi giờ đến biết được từ tin của ngày mai.
    expect(trangThai("Gửi giờ đến ngày mai").getByText("Chưa xong")).toBeTruthy();
    expect(trangThai("Đếm két").queryByText(/xong/)).toBeNull();
    expect(trangThai("Đếm két").getByRole("link").getAttribute("href")).toBe("/chu-quan/tong-ket");
    // TQ3-14 A4: đọc được số của ngày mai nên biết xong hay chưa.
    expect(trangThai("Đặt số tối thiểu cho mai").getByRole("link").getAttribute("href")).toBe("#cuoi-mai");
    expect(await trangThai("Đặt số tối thiểu cho mai").findByText("Chưa xong")).toBeTruthy();
    expect(document.getElementById("cuoi-mai")).toBeTruthy();
  });
});

describe("QLN-08 — ghi âm của ghi nhanh", () => {
  // MediaRecorder giả: dừng thì trả một mẩu WebM rồi gọi onstop, như trình duyệt.
  class GhiGia {
    state = "inactive"; mimeType = "audio/webm";
    ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null;
    constructor(public stream: { getTracks: () => { stop: () => void }[] }) {}
    start() { this.state = "recording"; }
    stop() {
      this.state = "inactive";
      this.ondataavailable?.({ data: new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1])], { type: "audio/webm" }) });
      this.onstop?.();
    }
  }
  const datMay = (coMic: boolean) => {
    Object.defineProperty(window, "MediaRecorder", { value: coMic ? GhiGia : undefined, configurable: true, writable: true });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, writable: true,
      value: coMic ? { getUserMedia: async () => ({ getTracks: () => [{ stop: () => {} }] }) } : undefined });
    Object.defineProperty(URL, "createObjectURL", { value: () => "blob:ghi-am-gia", configurable: true, writable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: () => {}, configurable: true, writable: true });
  };
  afterEach(() => datMay(false));
  const vungGhi = async () => within(await screen.findByRole("region", { name: "Ghi nhanh" }));

  it("ghi chú có ghi âm hiện trình phát đọc cửa nghe; ghi chú không có ghi âm thì không", async () => {
    mo({ doc: (g) => g.path === "/quick-notes" ? { status: 200, body: { sale_date: NGAY, read_at: LUC.truoc,
      notes: [{ ...ghiMo, has_recording: true }, { ...ghiXong, has_recording: false }] } } : undefined });
    const v = await vungGhi();
    const am = await v.findByLabelText("Ghi âm: Gọi thợ sửa bếp ga");
    expect(am.tagName).toBe("AUDIO");
    expect(am.getAttribute("src")).toBe("/api/quick-notes/41/recording");
    expect(v.queryByLabelText("Ghi âm: Trả tiền gas")).toBeNull();
  });

  it("máy không ghi âm được thì không có nút Ghi âm, vẫn ghi chữ", async () => {
    datMay(false);
    mo();
    const v = await vungGhi();
    expect(await v.findByText("Máy này không ghi âm được trong trình duyệt; vẫn ghi chữ được.")).toBeTruthy();
    expect(v.queryByRole("button", { name: "Ghi âm" })).toBeNull();
  });

  it("ghi âm không gõ chữ: lưu ghi chú chữ thay rồi gắn tệp vào đúng ghi chú, mỗi bước một lời gọi", async () => {
    datMay(true);
    const calls = mo();
    const v = await vungGhi();
    expect((v.getByRole("button", { name: "Lưu ghi chú" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(await v.findByRole("button", { name: "Ghi âm" }));
    expect(await v.findByText("Đang ghi âm… (tự dừng sau 5 phút)")).toBeTruthy();
    fireEvent.click(v.getByRole("button", { name: "Dừng ghi" }));
    expect(await v.findByLabelText("Nghe thử ghi âm vừa ghi")).toBeTruthy();
    const luu = v.getByRole("button", { name: "Lưu ghi chú" });
    fireEvent.click(luu); fireEvent.click(luu);
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[0]).toMatchObject({ method: "POST", path: "/quick-notes", body: { body: "Ghi âm" } });
    expect(ghi(calls)[1]).toMatchObject({ method: "POST", path: "/quick-notes/43/recording" });
    expect(String(ghi(calls)[1].body)).toContain('name="file"');
    expect(await v.findByText("Đã lưu — sẽ nhắc lại ở bước Cuối buổi.")).toBeTruthy();
    expect(v.queryByLabelText("Nghe thử ghi âm vừa ghi")).toBeNull();
  });

  it("tệp tải lên lỗi: báo chữ đã lưu, giữ bản ghi, Gửi lại ghi âm gửi vào đúng ghi chú", async () => {
    datMay(true);
    let lan = 0;
    const calls = mo({ ghi: (g) => g.path === "/quick-notes/43/recording" && lan++ === 0
      ? { status: 413, body: { code: "file_too_large", message: "x" } } : undefined });
    const v = await vungGhi();
    fireEvent.change(v.getByLabelText("Ghi chú nhanh"), { target: { value: "Bếp kêu lạ" } });
    fireEvent.click(await v.findByRole("button", { name: "Ghi âm" }));
    fireEvent.click(await v.findByRole("button", { name: "Dừng ghi" }));
    await v.findByLabelText("Nghe thử ghi âm vừa ghi");
    fireEvent.click(v.getByRole("button", { name: "Lưu ghi chú" }));
    expect(await v.findByText("Đã lưu chữ của ghi chú. Ghi âm quá 10 MB, chưa tải lên được.")).toBeTruthy();
    expect(ghi(calls)[0].body).toEqual({ body: "Bếp kêu lạ" });
    fireEvent.click(v.getByRole("button", { name: "Gửi lại ghi âm" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(3));
    expect(ghi(calls)[2].path).toBe("/quick-notes/43/recording");
    expect(await v.findByText("Đã tải ghi âm lên.")).toBeTruthy();
    expect(v.getByRole("button", { name: "Lưu ghi chú" })).toBeTruthy();
  });
});

describe("QLN-17 — các phần của bản thiết kế còn dùng", () => {
  it("(3) HNG-04 A5: chưa xác nhận giờ đến ở nhãn, tên người và thời tiết ở tóm tắt khối Người và việc", async () => {
    mo({ doc: (g) => g.path === `/weather-days/${NGAY}` ? { status: 200, body: { sale_date: NGAY, read_at: LUC.truoc, weather_day: {
      sale_date: NGAY, codes: ["mua"], note: "Dựng bạt hiên trước 06:30", person_id: 1, person_name: "Chủ", recorded_at: "2026-12-11T13:15:00Z" } } } : undefined });
    const vung = within(await screen.findByRole("region", { name: "Cần làm bây giờ" }));
    await vung.findByText("Chưa có việc cần làm ngay.");
    // HNG-03: thứ sắp hết báo ở nhãn khối Nguyên liệu và phần Mua ngay, không nhắc lại ở đây.
    expect(vung.queryByText(/chỉ đủ dưới 1 ngày|nguyên liệu cần kiểm tra/)).toBeNull();
    const nl = within(await screen.findByRole("region", { name: "Mua ngay · 1 thứ" })).getByRole("listitem");
    expect(nl.textContent).toContain("Còn 0,1 kg, dùng được khoảng 0,1 ngày");
    expect(vung.queryByText(/Hôm nay mưa|chưa xác nhận|Chưa tick/)).toBeNull();
    const ng = screen.getByRole("region", { name: "Người và việc" });
    await waitFor(() => expect(ng.textContent).toContain("Hoa chưa xác nhận giờ đến"));
    expect(ng.firstElementChild!.textContent).toContain("hôm nay mưa");
    const viec = within(screen.getByRole("region", { name: /^Việc giao/ }));
    expect((await viec.findByRole("group", { name: "Thời tiết hôm nay" })).textContent).toContain("Dựng bạt hiên trước 06:30");
  });

  it("(4) đầu trang ghi thứ, ngày và giờ đọc backend trả", async () => {
    mo();
    expect(await screen.findByText("Thứ Bảy 12/12/2026, đọc lúc 05:30")).toBeTruthy();
  });

  it("(4) chưa đọc được lần nào thì đầu trang không bịa giờ đọc", async () => {
    mo({ doc: (g) => g.path === "/owner-overview" ? { status: 500, body: { code: "internal_error" } } : undefined });
    await screen.findByText(/Chưa đọc được ngày bán\. /);
    expect(screen.queryByText(/đọc lúc/)).toBeNull();
  });

  it("(5) hàng của từng người: giờ hẹn, giờ đến và lệch, ô Có đi làm; đã tick thì hết ô, câu chỉ chỗ huỷ vẫn có", async () => {
    mo();
    const vung = await coMat();
    await vung.findByRole("checkbox", { name: "Tick có đi làm Hoa hôm nay" });
    await screen.findByRole("region", { name: "Có mặt 1/2" });
    expect((await hangCua("Mai")).textContent).toContain("Đến 05:50");
    expect(vung.queryByRole("checkbox", { name: "Tick có đi làm Mai hôm nay" })).toBeNull();
    expect(vung.getByRole("button", { name: "Ghi giờ về của Mai" })).toBeTruthy();
    expect(vung.getByText(/Huỷ tick cần ghi chú, ở trang Nhân viên\./)).toBeTruthy();
    expect(vung.getByRole("checkbox", { name: "Tick có đi làm Hoa hôm nay" }).getAttribute("aria-checked")).toBe("false");
  });

  it("(6) việc giao chia nhóm theo lúc; tick ngay trên trang: bấm hai lần chỉ một lời ghi, rồi đọc lại", async () => {
    expect(nhomViec("2026-12-11T22:50:00Z", "09:30")).toBe("truoc");
    expect(nhomViec("2026-12-12T00:00:00Z", "09:30")).toBe("ban");
    expect(nhomViec("2026-12-12T02:30:00Z", "09:30")).toBe("vang");
    expect(nhomViec("2026-12-12T03:00:00Z", null)).toBe("ban");
    const calls = mo();
    const vung = within(await screen.findByRole("region", { name: /^Việc giao/ }));
    const nhom = within(await vung.findByRole("region", { name: "Lúc vắng · sau 09:30" }));
    const o = nhom.getByRole("checkbox", { name: "Đánh dấu xong: Lau bàn" });
    const truoc = doc(calls, "/assigned-tasks").length;
    fireEvent.click(o); fireEvent.click(o);
    await waitFor(() => expect(doc(calls, "/assigned-tasks").length).toBeGreaterThan(truoc));
    expect(ghi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/assigned-tasks/7/marks", body: { mark: "done" } })]);
  });

  it("(7) ngưỡng đủ mấy ngày của bản thiết kế; lượng đã dùng hôm nay và lượng cần mua của từng thứ ở ngăn Nguyên liệu", async () => {
    expect(mucDu({ status: "ready", days_left: "0.9" })).toBe("duoi1");
    expect(mucDu({ status: "ready", days_left: "1.0" })).toBe("duoi2");
    expect(mucDu({ status: "ready", days_left: "1.9" })).toBe("duoi2");
    expect(mucDu({ status: "ready", days_left: "2.0" })).toBe("du");
    expect(mucDu({ status: "out_by_ledger", days_left: null })).toBe("het");
    expect(mucDu({ status: "no_usage", days_left: null })).toBe("chua-co");
    mo();
    const vung = await ngan(/^Mọi thứ, đặt số ngày/, "Nguyên liệu");
    const the = (await vung.findByText("Thịt")).closest("li")!;
    expect(the.textContent).toContain("Đã dùng hôm nay 3,1 kg");
    expect(the.textContent).toContain("Gợi ý mua 6,2 kg");
  });

  it("(8) hiệu quả: thẻ từng người với ba số; đánh giá hôm nay — chọn, đổi, bấm lại để bỏ; mỗi lần một lời ghi rồi đọc lại", async () => {
    let co: Record<string, unknown> | null = null;
    const calls = mo({ doc: (g) => g.path === "/staff-reviews" ? { status: 200, body: { staff_reviews: co ? [danhGia(co)] : [] } } : undefined });
    const vung = within(await screen.findByRole("region", { name: "Kết quả từng người" }));
    const nhom = await vung.findByRole("group", { name: "Đánh giá hôm nay của Mai" });
    const the = nhom.closest("li")!;
    expect(the.textContent).toContain("5đơn ghi khi đứng quầy");
    expect(the.textContent).toContain("0 · 0huỷ · hoàn tiền");
    expect(doc(calls, "/staff-reviews")[0].url.searchParams.get("period_code")).toBe("day");
    await waitFor(() => expect((within(nhom).getByRole("button", { name: "Tốt" }) as HTMLButtonElement).disabled).toBe(false));
    co = {};
    fireEvent.click(within(nhom).getByRole("button", { name: "Tốt" })); fireEvent.click(within(nhom).getByRole("button", { name: "Tốt" }));
    await waitFor(() => expect(within(nhom).getByRole("button", { name: "Tốt" }).getAttribute("aria-pressed")).toBe("true"));
    expect(ghi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/staff-reviews",
      body: { worker_person_id: 4, period_code: "day", period_start_date: NGAY, rating_code: "good", remark: null } })]);
    co = { rating_code: "ok" };
    fireEvent.click(within(nhom).getByRole("button", { name: "Đạt" }));
    await waitFor(() => expect(within(nhom).getByRole("button", { name: "Đạt" }).getAttribute("aria-pressed")).toBe("true"));
    expect(ghi(calls)[1]).toMatchObject({ method: "PUT", path: "/staff-reviews/71", body: { rating_code: "ok", remark: null } });
    co = null;
    fireEvent.click(within(nhom).getByRole("button", { name: "Đạt" }));
    await waitFor(() => expect(within(nhom).getByRole("button", { name: "Đạt" }).getAttribute("aria-pressed")).toBe("false"));
    expect(ghi(calls)[2]).toMatchObject({ method: "POST", path: "/staff-reviews/71/hiding" });
  });
});
