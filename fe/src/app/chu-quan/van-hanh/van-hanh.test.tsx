import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { cotVanHanh, type ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh, HangChoChuQuan } from "../_components/du-lieu-van-hanh";
import Page, { metadata } from "./page";

type Luong = { gui: (event: string) => void; dong: () => void; signal: AbortSignal };
let luong: Luong[] = [];
afterEach(() => { cleanup(); vi.restoreAllMocks(); luong = []; });
const thu = (component_name: string, nhan?: string, extra: Partial<ThuVanHanh> = {}): ThuVanHanh => ({
  menu_component_id: 81, component_name, filling_option_ids: [], options: nhan ? [{ option_group_name: "Nhân", option_name: nhan }] : [],
  extra_filling: false, ordered: 13, served: 6, missing: 7, ...extra,
});
const items = [thu("Bánh cuốn", "Thịt", { extra_filling: true }), thu("Bánh cuốn", "Thịt + mộc nhĩ"), thu("Bánh cuốn", "Chay"), thu("Trứng tái"), thu("Trứng chín"), thu("Canh bánh cuốn"), thu("Giò")];
// VH3-07: phiên đang phục vụ mang session_status "serving" như backend (bàn đủ món mới lên Đủ món).
const phien = (id: number, service_group: BangVanHanh["sessions"][number]["service_group"], label: string, its = [items[0]]): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status: service_group === "serving" ? "serving" : "open", service_group, tables: [{ dining_table_id: id, label }], order_total_vnd: 79123, served_amount_vnd: service_group === "serving" ? 23123 : 0, items: its, lines: [], lines_total_vnd: 91123, first_ordered_at: null, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null, cuts: [],
});
type Dong = BangVanHanh["sessions"][number]["lines"][number];
const dong = (item_name: string, extra: Partial<Dong> = {}): Dong => ({
  menu_item_id: 1, item_name, quantity: 1, unit_price_vnd: 7000, line_total_vnd: 7000, components: [], options: [], ...extra,
});
// Ba dòng gốc từ nhiều đơn nối tiếp. Như dữ liệu thật: dòng combo chỉ mang giá combo × số lượng, phụ thu nằm ở suất;
// tổng là lines_total_vnd backend cộng (63.000đ), khác cộng dòng gốc (61.000đ) — FE không tự cộng (ADR-102 điểm 3).
const dongCuaBan: Dong[] = [
  { menu_combo_id: 9, item_name: "Combo bữa sáng", quantity: 2, unit_price_vnd: 20000, line_total_vnd: 40000, components: [], options: [],
    portions: [dong("Bánh cuốn thịt", { quantity: 2, unit_price_vnd: 1000, line_total_vnd: 2000,
      options: [{ menu_option_id: 15, option_group_name: "Lượng nhân", option_name: "Nhiều nhân", surcharge_vnd: 1000 }] }), dong("Canh combo", { quantity: 2, unit_price_vnd: 0, line_total_vnd: 0 })] },
  dong("Trứng chín"), dong("Canh thêm", { quantity: 2, line_total_vnd: 14000 }),
];
const hist = (served_at: string, name: string): BangVanHanh["serve_history"][number] => ({ served_at, dining_table_id: 21, table_label: "A", person_id: 91, person_name: "Người thử", station_code: "banh", menu_component_id: 81, component_name: name, filling_option_ids: [], options: [], quantity: 9 });
const data: BangVanHanh = {
  sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  sessions: [phien(28, "serving", "D"), { ...phien(21, "serving", "A", items), tables: [{ dining_table_id: 21, label: "A" }, { dining_table_id: 22, label: "B" }] }, phien(31, "waiting", "C", [thu("Bánh cuốn", "Thịt", { ordered: 11, served: 0, missing: 11 })]), phien(41, "no_order", "E", [])],
  empty_tables: [{ dining_table_id: 51, label: "F" }],
  queue: [], cleaning_tables: [], serve_history: [hist("2025-02-03T03:16:12Z", "Món mới"), hist("2025-02-03T03:16:12Z", "Món cùng lần"), hist("2025-02-03T02:11:03Z", "Món cũ")],
};
const hangRong: HangChoChuQuan = { read_at: data.read_at, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] };
type TraLoi = { status: number; body: unknown };
function mo(doc: (n: number) => TraLoi | Promise<TraLoi> = () => ({ status: 200, body: data }),
  docHang: (n: number) => { status: number; body: unknown } = () => ({ status: 200, body: hangRong }), chu = false,
  ghi?: (path: string) => TraLoi | Promise<TraLoi>, sx: () => TraLoi = () => ({ status: 200, body: { read_at: data.read_at, poll_interval_seconds: 20, rows: [] } }),
  banQuan: () => TraLoi = () => ({ status: 200, body: { tables: [] } })) {
  let n = 0, hn = 0;
  const goi: { method: string; path: string; body: unknown }[] = [];
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const raw = await req.text();
    goi.push({ method: req.method, path, body: raw ? JSON.parse(raw) : undefined });
    if (path === "/counter/events") {
      let controller!: ReadableStreamDefaultController<Uint8Array>;
      const stream = new ReadableStream<Uint8Array>({ start(c) { controller = c; } });
      luong.push({
        signal: req.signal,
        gui(event) { controller.enqueue(new TextEncoder().encode(`event: ${event}\ndata: {"read_at":"2025-02-03T03:17:29Z"}\n\n`)); },
        dong() { controller.close(); },
      });
      return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    const r = await (path === "/sessions/current" ? chu ? { status: 200, body: { is_owner: true, counter_duty_id: null } } : { status: 401, body: { code: "unauthenticated" } }
      : path === "/counter/queue" ? docHang(++hn)
        // T-512: trạng thái bàn (chờ dọn) đọc riêng, không tính vào số lần đọc bảng.
        : path === "/dining-tables" ? banQuan()
        // VH3-04: bảng sản xuất (bếp làm xong chưa đem ra) đọc riêng, kéo theo chu kỳ; mặc định chưa làm gì.
        : path === "/production-board" ? sx()
        // VDB-08: việc từng trạm (đếm phần bếp xong của một lượt) đọc riêng, chỉ khi mở Theo lượt gọi hay chọn số một lượt.
        : path === "/counter/station-jobs" ? { status: 200, body: { jobs: [] } }
        // T-463: danh sách cần gọi lại đọc riêng, không tính vào số lần đọc bảng.
        : path === "/order-callbacks" ? { status: 200, body: { callbacks: [] } }
        // T-523: nhận xét phiên bàn đọc riêng, không tính vào số lần đọc bảng.
        : path === "/table-sessions/feedback" ? { status: 200, body: { sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z", sessions: [] } }
        : req.method === "POST" ? ghi ? ghi(path) : { status: 200, body: {} } : doc(++n));
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
// VH3-06: thẻ bàn dời từ *Tổng thiếu theo bàn* sang khung *Từng bàn*; cộng thử ở *Bếp cần làm*.
const bang = async () => within(await screen.findByRole("region", { name: "Từng bàn" }));
const bep = async () => within(await screen.findByRole("region", { name: "Bếp cần làm" }));
// VH3-06: nút *Thử thêm bàn sắp phục vụ* (bật/tắt, aria-pressed) thay ô tick *Bàn · tiền* của Cộng thử ghép đơn.
const tenThuThem = (ban: string) => new RegExp(`^${ban.replace(/[+]/g, "\\+")} · \\d+ cái`);
const thuThem = (ban: string) => screen.getByRole("button", { name: tenThuThem(ban) });
const soSanh = () => screen.getByRole("table", { name: "So sánh khi cộng thử" });
const hangSS = () => within(soSanh()).getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell").map((x) => x.textContent));
// VH-05: Tổng thiếu là thẻ năm ô — ô theo data-cot, số lớn trong <strong>, dòng nhỏ trong <small>, cộng thử trong <em>.
const o = (g: HTMLElement, cot: string) => g.querySelector(`[data-cot="${cot}"]`) as HTMLElement;
const so = (g: HTMLElement, cot: string) => o(g, cot).querySelector("strong")?.textContent;
const nut = (name: string) => screen.getByRole("button", { name });

describe("Vận hành", () => {
  it("chủ quán không đứng quầy thấy đơn QR, duyệt rồi đọc lại; luồng nhận đơn là counter/events", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 77, channel_code: "qr_table", dining_table_id: 3,
      created_at: data.read_at, customer_phone: null, customer_needed_at: null, total_vnd: 8000, items: [],
      lines: [{ menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, unit_price_vnd: 4000, line_total_vnd: 8000, components: [], options: [] }] };
    const ban3 = { ...data, sessions: [...data.sessions, phien(3, "waiting", "3")] };
    const goi = mo(() => ({ status: 200, body: ban3 }), (n) => ({ status: 200, body: n === 1 ? { ...hangRong, orders: [don] } : hangRong }), true);
    await bang();
    // VDB-08: lượt của bàn duyệt ở thẻ bàn, không còn ở nhóm Duyệt của Việc tiếp theo.
    const vung = within(await screen.findByRole("region", { name: "Việc tiếp theo" }));
    expect(screen.queryByRole("region", { name: "Đơn chờ chủ quán xử lý" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Cộng thử ghép đơn" })).toBeNull();
    const luot = await screen.findByRole("listitem", { name: "đơn 77 của Bàn 03, chờ duyệt" });
    expect(luot.textContent).toContain("8.000đ"); expect(luot.textContent).toContain("2 bánh cuốn");
    expect(vung.queryByRole("listitem", { name: "Đơn 77" })).toBeNull();
    await waitFor(() => expect(luong).toHaveLength(1));
    expect(goi.some((g) => g.path === "/counter/events")).toBe(true);
    fireEvent.click(within(luot).getByRole("button", { name: "Duyệt đơn 77 của Bàn 03" }));
    await waitFor(() => expect(goi.some((g) => g.method === "POST" && g.path === "/orders/77/approval")).toBe(true));
    await waitFor(() => expect(screen.queryByRole("listitem", { name: /^đơn 77/ })).toBeNull());
    expect((await screen.findByRole("status", { name: "Kết quả ở Bàn 03" })).textContent).toBe("Đã duyệt đơn 77 của Bàn 03.");
    expect(thuThem("Bàn 03")).toBeTruthy();
  });
  it("chủ quán mở lại trạng thái mù bằng nút và từ chối đơn qua bước xác nhận", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 78, channel_code: "pickup", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [], items: [] };
    const goi = mo(undefined, (n) => ({ status: 200, body: n === 1 ? { ...hangRong, blind_since: data.read_at, orders: [don] } : { ...hangRong, orders: [don] } }), true);
    await bang();
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    expect((await vung.findByRole("listitem", { name: "Đơn 78" })).textContent).toContain("Khách đến lấy");
    fireEvent.click(await screen.findByRole("button", { name: "Mở lại nhận đơn" }));
    await waitFor(() => expect(goi.some((g) => g.path === "/shop-blind/reopening" && g.method === "POST")).toBe(true));
    fireEvent.click(vung.getByRole("button", { name: "Từ chối đơn 78" }));
    expect(goi.some((g) => g.path === "/orders/78/rejection")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận từ chối" }));
    await waitFor(() => expect(goi.some((g) => g.path === "/orders/78/rejection" && g.method === "POST")).toBe(true));
  });
  it("VH-07: Từ chối đơn là ngăn đáy — Giữ đơn đóng không gửi, focus về nút Từ chối; nút xác nhận mang lớp đỏ", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 80, channel_code: "delivery", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [], items: [] };
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don] } }), true);
    await bang();
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    const nutTc = await vung.findByRole("button", { name: "Từ chối đơn 80" });
    nutTc.focus(); fireEvent.click(nutTc);
    const ngan = await screen.findByRole("dialog", { name: "Từ chối đơn 80" });
    expect(ngan.getAttribute("data-component")).toBe("NganDay");
    expect(ngan.textContent).toContain("Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?");
    expect(within(ngan).getByRole("button", { name: "Xác nhận từ chối" }).className).toContain("vh-danger");
    fireEvent.click(within(ngan).getByRole("button", { name: "Giữ đơn" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(nutTc));
    expect(goi.some((g) => g.path === "/orders/80/rejection")).toBe(false);
  });
  it("VH3-11 A1: bảng phục vụ lỗi thì đơn QR vẫn mang nhãn bàn từ /dining-tables, ở dòng và ở ngăn; không hiện mã bàn", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 81, channel_code: "qr_table", dining_table_id: 140,
      created_at: data.read_at, customer_phone: null, customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: [] };
    mo(() => ({ status: 500, body: { code: "internal" } }), () => ({ status: 200, body: { ...hangRong, orders: [don] } }), true, undefined, undefined,
      () => ({ status: 200, body: { tables: [{ dining_table_id: 140, label: "14", state: "in_session" }] } }));
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    const dongDon = await vung.findByRole("listitem", { name: "Đơn 81" });
    await waitFor(() => expect(dongDon.textContent).toContain("Đơn 81 · Bàn 14 ·"));
    fireEvent.click(vung.getByRole("button", { name: "Xem chi tiết từng đơn" }));
    expect((await screen.findByRole("dialog")).textContent).toContain("Đơn 81 · Bàn 14");
    expect(document.body.textContent).not.toContain("#140");
  });
  it("VH3-11 A2: nhãn lấy từ bảng phục vụ trước; cả hai nguồn không có bàn thì mới ghi mã bàn", async () => {
    const co = (id: number, ban: number): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "qr_table", dining_table_id: ban,
      created_at: data.read_at, customer_phone: null, customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: [] });
    const b = data.sessions[0].tables[0];
    // VDB-08: đơn 82 của bàn có thẻ nên nằm ở thẻ; đơn 83 của bàn chưa có phiên trong bảng nên vẫn trả lời được ở Việc tiếp theo.
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [co(82, b.dining_table_id), co(83, 999)] } }), true, undefined, undefined,
      () => ({ status: 200, body: { tables: [{ dining_table_id: b.dining_table_id, label: "77", state: "in_session" }] } }));
    await bang();
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    expect((await vung.findByRole("listitem", { name: "Đơn 83" })).textContent).toContain("Bàn #999");
    expect(vung.getByRole("button", { name: "Duyệt đơn 83" })).toBeTruthy();
    expect(vung.queryByRole("listitem", { name: "Đơn 82" })).toBeNull();
    expect(screen.getByRole("listitem", { name: "đơn 82 của Bàn D, chờ duyệt" })).toBeTruthy();
  });
  it("T-595: đơn web chờ duyệt ghi giờ khách hẹn ở dòng và ở ngăn chi tiết; khác ngày thì kèm ngày, không hẹn thì không ghi", async () => {
    const d = (id: number, customer_needed_at: string | null): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "pickup", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: [] });
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [d(71, "2025-02-03T06:48:00Z"), d(72, "2025-02-04T02:30:00Z"), d(73, null)] } }), true);
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    expect((await vung.findByRole("listitem", { name: "Đơn 71" })).textContent).toContain("hẹn 13:48 ·");
    expect(vung.getByRole("listitem", { name: "Đơn 72" }).textContent).toContain("hẹn 09:30 ngày 04/02");
    expect(vung.getByRole("listitem", { name: "Đơn 73" }).textContent).not.toContain("hẹn");
    fireEvent.click(vung.getByRole("button", { name: "Xem chi tiết từng đơn" }));
    expect((await screen.findByRole("article", { name: "Đơn 72" })).textContent).toContain("Hẹn 09:30 ngày 04/02");
    expect(screen.getByRole("article", { name: "Đơn 73" }).textContent).not.toContain("Hẹn");
  });
  it("bảng phục vụ lỗi vẫn duyệt được đơn chờ trong nhóm Duyệt (T-334, dời ở VH3-03)", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 79, channel_code: "delivery", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: [] };
    const goi = mo(() => ({ status: 403, body: { code: "not_on_counter_duty" } }),
      () => ({ status: 200, body: { ...hangRong, orders: [don] } }), true);
    const vung = within(screen.getByRole("region", { name: "Việc tiếp theo" }));
    expect((await vung.findByRole("listitem", { name: "Đơn 79" })).textContent).toContain("Giao tận nơi");
    expect(screen.queryByRole("region", { name: "Bảng tổng thiếu" })).toBeNull();
    fireEvent.click(vung.getByRole("button", { name: "Duyệt đơn 79" }));
    await waitFor(() => expect(goi.some((g) => g.method === "POST" && g.path === "/orders/79/approval")).toBe(true));
  });
  it("đơn QR mới phát changed thì đọc lại service-board và hiện bàn cùng số món; heartbeat không đọc", async () => {
    const moi = { ...data, sessions: [...data.sessions, { ...phien(3, "waiting", "3", [thu("Bánh cuốn", "Thịt", { ordered: 2, served: 0, missing: 2 })]), lines: [dong("Bánh cuốn", { quantity: 2, line_total_vnd: 14000 })], lines_total_vnd: 14000 }] };
    const goi = mo((n) => ({ status: 200, body: n === 1 ? data : moi }));
    await bang();
    await waitFor(() => expect(luong).toHaveLength(1));
    const soDoc = () => goi.filter((g) => g.path === "/service-board").length;
    expect(soDoc()).toBe(1);
    await act(async () => luong[0].gui("heartbeat"));
    expect(soDoc()).toBe(1);
    await act(async () => luong[0].gui("changed"));
    await waitFor(() => expect(soDoc()).toBe(2));
    // VH3-06: bàn sắp phục vụ mới hiện ở khung Từng bàn (thẻ) và nút Thử thêm ở Bếp cần làm.
    expect((await bang()).getByRole("group", { name: "Bàn 03 · sắp phục vụ" }).textContent).toContain("2 thịt");
    expect(thuThem("Bàn 03")).toBeTruthy();
    expect(goi.every((g) => g.method === "GET")).toBe(true);
  });
  it("VH-03: báo khoảng mù và tạm dừng đứng đầu trang, trước Bếp cần làm; mở lại gọi đúng một lần", async () => {
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, blind_since: data.read_at, paused_since: data.read_at } }), true);
    const tongThieu = (await bang(), screen.getByRole("region", { name: "Bếp cần làm" }));
    const nutMo = await screen.findByRole("button", { name: "Mở lại nhận đơn" });
    const tamDung = screen.getByText("Quán đang tạm dừng nhận đơn từ 10:17");
    for (const el of [nutMo, tamDung]) expect(el.compareDocumentPosition(tongThieu) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Việc tiếp theo" })).queryByRole("button", { name: "Mở lại nhận đơn" })).toBeNull();
    fireEvent.click(nutMo); fireEvent.click(nutMo);
    await screen.findByText("Đã mở lại nhận đơn.");
    expect(goi.filter((g) => g.path === "/shop-blind/reopening" && g.method === "POST")).toHaveLength(1);
  });
  it("VH-03: chữ trạng thái luồng theo tín hiệu; nút đọc lại bận và tắt khi đang đọc", async () => {
    let tra!: () => void;
    mo((n) => n < 3 ? { status: 200, body: data } : new Promise<TraLoi>((r) => { tra = () => r({ status: 200, body: data }); }));
    await bang();
    expect(screen.getByText("Đang nối…")).toBeTruthy();
    await waitFor(() => expect(luong).toHaveLength(1));
    await act(async () => luong[0].gui("hello"));
    expect(await screen.findByText("Đang nhận tín hiệu")).toBeTruthy();
    const btn = nut("Đọc lại tình hình bàn");
    await waitFor(() => expect(btn.getAttribute("aria-busy")).toBe("false")); // lần đọc lại do hello đã xong
    fireEvent.click(btn);
    await waitFor(() => expect(btn.getAttribute("aria-busy")).toBe("true"));
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    await act(async () => tra());
    await waitFor(() => expect(btn.getAttribute("aria-busy")).toBe("false"));
  });
  // VH3-02 (thay hai ca VH-04 của bốn thẻ số và thanh nhảy, ADR-176): ca *số đơn chờ* và *bàn đang phục vụ* về nhóm của
  // Việc tiếp theo ở VH3-03 · VH3-04; ca *hàng chờ lỗi không hiện 0* giữ ở ca dưới cho thanh còn thiếu khi bảng lỗi.
  it("VH3-02: thanh còn thiếu năm ô — missing bàn đang phục vụ, đặt N, N nhiều bằng chữ, ô 0 mờ; cộng thử +N; mọi ô trỏ khối tồn tại", async () => {
    mo(); await bang();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect(Array.from(thanh.querySelectorAll("[data-cot]")).map((x) => x.getAttribute("data-cot"))).toEqual(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"]);
    expect(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"].map((c) => so(thanh, c))).toEqual(["14", "7", "14", "7", "7"]);
    expect(o(thanh, "Thịt").querySelector("small")!.textContent).toBe("đặt 26");
    expect(o(thanh, "Thịt").querySelector(".pill-nhieu")!.textContent).toBe("14 nhiều");
    expect(thanh.textContent).not.toContain("*");
    expect(o(thanh, "Thịt").getAttribute("aria-label")).toBe("Thịt: còn thiếu 14, đặt 26, 14 cái nhiều nhân — xem Bếp cần làm");
    for (const a of within(thanh).getAllByRole("link")) expect(document.getElementById(a.getAttribute("href")!.slice(1))).toBeTruthy();
    fireEvent.click(thuThem("Bàn C"));
    expect(so(thanh, "Thịt")).toBe("25"); expect(o(thanh, "Thịt").querySelector("em")!.textContent).toBe("+11");
    expect(o(thanh, "Thịt").getAttribute("aria-label")).toContain("còn thiếu 25, gồm 11 cộng thử");
    expect(o(thanh, "Mộc nhĩ").querySelector("small")!.textContent).toBe("đặt 13");
    fireEvent.click(thuThem("Bàn C"));
    expect(so(thanh, "Thịt")).toBe("14");
  });
  it("VDB-01 A1: 12 bánh nhân Mộc nhĩ vào ô ấy ở thanh còn thiếu và thẻ bàn; nhân lạ có tên ở thẻ và Bếp cần làm", async () => {
    const p = phien(3, "serving", "03", [thu("Bánh cuốn", "Mộc nhĩ", { ordered: 12, served: 0, missing: 12 }), thu("Bánh cuốn", "Tôm", { ordered: 2, served: 0, missing: 2 })]);
    mo(() => ({ status: 200, body: { ...data, sessions: [p] } }));
    await bang();
    expect(so(screen.getByRole("navigation", { name: /^Còn thiếu/ }), "Mộc nhĩ")).toBe("12");
    const the = within(screen.getByRole("region", { name: "Từng bàn" })).getByRole("group", { name: "Bàn 03" });
    expect(so(the, "Mộc nhĩ")).toBe("12");
    expect(the.textContent).toContain("Đã ra 0 / khách đặt 14 cái · còn thiếu 14");
    expect(the.textContent).toContain("Còn 2 bánh cuốn tôm");
    expect(screen.getByRole("region", { name: "Bếp cần làm" }).textContent).toContain("Khác còn thiếu: 2 bánh cuốn tôm");
  });
  it("SMN-18 A2: nhân vừa đổi tên không còn ô riêng mà vẫn nằm trong tổng thiếu, cộng thử và dòng nhiều nhân", async () => {
    const p = phien(3, "serving", "03", [thu("Bánh cuốn", "Mộc nhĩ", { ordered: 4, served: 0, missing: 4 }), thu("Bánh cuốn", "Thịt băm", { ordered: 6, served: 0, missing: 6, extra_filling: true })]);
    const c = phien(31, "waiting", "C", [thu("Bánh cuốn", "Thịt băm", { ordered: 5, served: 0, missing: 5 }), thu("Canh bánh cuốn", undefined, { ordered: 1, served: 0, missing: 1 })]);
    mo(() => ({ status: 200, body: { ...data, sessions: [p, c] } }), undefined, true);
    await bang();
    fireEvent.click(thuThem("Bàn C"));
    expect(ketQua().querySelector("p")!.textContent).toBe("Cộng thử C: bếp thiếu từ 10 lên 15 (+5).");
    const bep = screen.getByRole("region", { name: "Bếp cần làm" }).textContent;
    expect(bep).toContain("tổng thiếu từ 10 lên 15 (+5)");
    expect(bep).toMatch(/Nhiều nhân còn thiếu:.*6 bánh cuốn thịt băm/);
  });
  it("VDB-04 A1, A3: bàn bỏ quên — dòng đỏ ở đầu Từng bàn chạm là tới thẻ, thẻ khung đỏ; 12 cái của nó không vào thanh còn thiếu, Bếp cần làm, Bàn đang phục vụ", async () => {
    const cu = new Date(Date.parse(data.read_at) - 13 * 86_400_000).toISOString();
    const quen = { ...phien(3, "serving", "03", [thu("Bánh cuốn", "Mộc nhĩ", { ordered: 12, served: 0, missing: 12 })]), first_ordered_at: cu };
    const nay = { ...phien(5, "serving", "05", [thu("Bánh cuốn", "Thịt", { ordered: 4, served: 1, missing: 3 })]), first_ordered_at: data.read_at };
    mo(() => ({ status: 200, body: { ...data, sessions: [quen, nay] } }));
    await bang();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect([so(thanh, "Mộc nhĩ"), so(thanh, "Thịt")]).toEqual(["0", "3"]);
    const bep = screen.getByRole("region", { name: "Bếp cần làm" });
    expect(bep.textContent).toContain("Chưa cộng 12 cái của Bàn 03, mở từ 21/01.");
    const dang = screen.queryByRole("listitem", { name: "Bàn đang phục vụ" });
    expect(dang?.textContent ?? "").not.toContain("Bàn 03");
    const khoi = within(screen.getByRole("region", { name: "Từng bàn" })), the = khoi.getByRole("group", { name: "Bàn 03" });
    expect(the.className).toContain("cu");
    expect(the.textContent).toContain("Mở từ 21/01, chưa đóng"); expect(the.textContent).toMatch(/Mở 21\/01 lúc \d\d:\d\d, 13 ngày trước/);
    fireEvent.click(khoi.getByRole("button", { name: /^Bàn 03 còn mở từ 21\/01/ }));
    await waitFor(() => expect(document.activeElement).toBe(the));
  });
  it("VDB-04 A2: mở trang bằng liên kết #vh-ban-{phiên} thì tới đúng thẻ", async () => {
    history.replaceState(null, "", "#vh-ban-5");
    try {
      mo(() => ({ status: 200, body: { ...data, sessions: [phien(3, "serving", "03", [thu("Giò")]), phien(5, "serving", "05", [thu("Giò")])] } }));
      await bang();
      await waitFor(() => expect(document.activeElement).toBe(document.getElementById("vh-ban-5")));
    } finally { history.replaceState(null, "", location.pathname); }
  });
  it("VH3-02: ô 0 mờ; không còn bốn thẻ số và thanh nhảy", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [phien(28, "serving", "D", [thu("Giò", undefined, { missing: 0, served: 13 })])] } }));
    await bang();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect(o(thanh, "Giò").className).toBe("zero"); expect(so(thanh, "Giò")).toBe("0");
    expect(o(thanh, "Thịt").className).toBe("zero");
    expect(screen.queryByRole("group", { name: "Tóm tắt lúc này" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Đi tới khối" })).toBeNull();
  });
  it("VH3-02: bảng phục vụ lỗi thì năm ô hiện –, hàng chờ vẫn đọc và hiện đơn (T-334)", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 80, channel_code: "pickup", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [], items: [] };
    mo(() => ({ status: 403, body: { code: "not_on_counter_duty" } }), () => ({ status: 200, body: { ...hangRong, orders: [don] } }));
    expect(await screen.findByRole("listitem", { name: "Đơn 80" })).toBeTruthy();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    await screen.findByText(/Chưa đọc được tình hình bàn/);
    expect(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"].map((c) => so(thanh, c))).toEqual(["–", "–", "–", "–", "–"]);
  });
  // VH3-03 (ADR-176): khối Việc tiếp theo và nhóm Duyệt.
  const donCho = (id: number, created_at: string, extra: Partial<HangChoChuQuan["orders"][number]> = {}): HangChoChuQuan["orders"][number] => ({
    sales_order_id: id, channel_code: "delivery", dining_table_id: null, created_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 7000, items: [],
    lines: [dong("Bánh cuốn", { quantity: 2, options: [{ menu_option_id: 1, option_group_name: "Nhân", option_name: "Thịt", surcharge_vnd: 0 }] })], ...extra });
  const viec = () => within(screen.getByRole("region", { name: "Việc tiếp theo" }));
  it("VH3-03 A1: Việc tiếp theo đếm nhóm, nhóm Duyệt xếp theo giờ nhận, Ẩn/Hiện cả khối và từng nhóm, mặc định mở", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCho(91, "2025-02-03T04:50:00Z"), donCho(90, "2025-02-03T04:40:00Z")] } }), true);
    const nhom = await viec().findByRole("listitem", { name: "Đơn chờ duyệt" });
    // VDB-08: một nhóm — hai đơn giao chờ duyệt; bàn đang phục vụ không còn ở đây.
    expect(viec().getByRole("heading", { level: 2 }).textContent).toBe("Việc tiếp theo · 1");
    expect(nhom.querySelector(".than")!.textContent).toBe("2 đơn chờ duyệt" + "Sớm nhất nhận lúc 11:40 · bếp chưa làm khi chưa duyệt");
    expect(within(nhom).getAllByRole("listitem").slice(0, 2).map((l) => l.getAttribute("aria-label"))).toEqual(["Đơn 90", "Đơn 91"]);
    const anNhom = within(nhom).getByRole("button", { name: "Ẩn các đơn chờ duyệt" });
    expect(anNhom.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(anNhom);
    expect(document.getElementById(anNhom.getAttribute("aria-controls")!)!.hidden).toBe(true);
    const anKhoi = viec().getByRole("button", { name: "Ẩn việc tiếp theo" });
    fireEvent.click(anKhoi);
    expect(document.getElementById(anKhoi.getAttribute("aria-controls")!)!.hidden).toBe(true);
    expect(viec().getByRole("button", { name: "Hiện việc tiếp theo" }).getAttribute("aria-expanded")).toBe("false");
  });
  it("VH3-03 A1 · VH3-05: không có việc thì đúng một câu (mọi bàn còn thiếu đã thuộc một nhóm nên không kèm số bếp còn thiếu)", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [data.sessions[2], data.sessions[3]] } }), undefined, true);
    expect((await viec().findByText(/Không có việc chờ\./)).textContent).toBe("Không có việc chờ.");
    expect(viec().getByRole("heading", { level: 2 }).textContent).toBe("Việc tiếp theo");
  });
  it("VH3-03 A2: dòng đơn có kênh, bàn, tiền nguyên, giờ, món gọn; người chỉ được xem không có nút ghi", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCho(92, "2025-02-03T04:40:00Z", { channel_code: "pickup", total_vnd: 70123 })] } }));
    const d = await viec().findByRole("listitem", { name: "Đơn 92" });
    expect(d.querySelector(".than b")!.textContent).toBe("Đơn 92 · Khách đến lấy · 70.123đ");
    expect(d.querySelector(".than small")!.textContent).toBe("Nhận 11:40 · 2 bánh cuốn thịt");
    expect(d.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(within(d).queryByRole("button")).toBeNull();
  });
  it("VH3-03 A2: Duyệt bấm lặp chỉ gửi một lần; mất phản hồi báo chưa rõ, không gửi lại; mã từ chối có lời tiếng Việt", async () => {
    let tra!: (t: TraLoi) => void;
    let lan = 0;
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCho(93, "2025-02-03T04:40:00Z")] } }), true,
      () => { lan++; if (lan === 1) return new Promise<TraLoi>((r) => { tra = r; }); if (lan === 2) throw new TypeError("Failed to fetch"); return { status: 403, body: { code: "not_on_counter_duty" } }; });
    const nutDuyet = await viec().findByRole("button", { name: "Duyệt đơn 93" });
    fireEvent.click(nutDuyet); fireEvent.click(nutDuyet);
    const soGui = () => goi.filter((g) => g.method === "POST" && g.path === "/orders/93/approval").length;
    await waitFor(() => expect(soGui()).toBe(1));
    expect((nutDuyet as HTMLButtonElement).disabled).toBe(true);
    tra({ status: 500, body: { code: "internal" } });
    await waitFor(() => expect((nutDuyet as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(nutDuyet);
    expect(await viec().findByText("Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại hàng chờ trước khi bấm lại.")).toBeTruthy();
    expect(soGui()).toBe(2);
    await waitFor(() => expect((nutDuyet as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(nutDuyet);
    expect(await viec().findByText("Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi duyệt đơn.")).toBeTruthy();
  });
  it("VH3-03 A3: Xem chi tiết từng đơn mở ngăn thẻ đầy đủ; từ chối trong ngăn rồi Giữ đơn quay về ngăn; Đóng trả focus", async () => {
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCho(94, "2025-02-03T04:40:00Z"), donCho(95, "2025-02-03T04:45:00Z")] } }), true);
    const mo_ = await viec().findByRole("button", { name: "Xem chi tiết từng đơn" });
    mo_.focus(); fireEvent.click(mo_);
    const ngan = await screen.findByRole("dialog", { name: "Đơn chờ duyệt · 2" });
    expect(within(ngan).getAllByRole("article").map((a) => a.getAttribute("aria-label"))).toEqual(["Đơn 94", "Đơn 95"]);
    expect(within(ngan).getByRole("article", { name: "Đơn 94" }).textContent).toContain("Số liên hệ 0900");
    fireEvent.click(within(ngan).getByRole("button", { name: "Từ chối đơn 95" }));
    const tc = await screen.findByRole("dialog", { name: "Từ chối đơn 95" });
    fireEvent.click(within(tc).getByRole("button", { name: "Giữ đơn" }));
    const lai = await screen.findByRole("dialog", { name: "Đơn chờ duyệt · 2" });
    expect(goi.some((g) => g.path === "/orders/95/rejection")).toBe(false);
    fireEvent.click(within(lai).getByRole("button", { name: "Đóng" })); // nút Đóng ở đầu ngăn (NganDay)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(mo_));
  });
  const ketQua = () => screen.getAllByRole("status").find((x) => x.classList.contains("vh-viec-thu"))!;
  it("VH3-03 A4: cộng thử một bàn hiện dòng kết quả dính dưới thanh còn thiếu; Bỏ cộng thử bỏ tick; không ghi gì", async () => {
    const goi = mo(undefined, undefined, true);
    await bang();
    fireEvent.click(thuThem("Bàn C"));
    const kq = ketQua();
    expect(kq.querySelector("p")!.textContent).toBe("Cộng thử C: bếp thiếu từ 49 lên 60 (+11).");
    expect(within(kq).getByRole("link", { name: "Xem Bếp cần làm" }).getAttribute("href")).toBe("#vh-bep");
    fireEvent.click(within(kq).getByRole("button", { name: "Bỏ cộng thử" }));
    expect(kq.textContent).toBe("");
    expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("false");
    expect(goi.filter((g) => g.method !== "GET")).toEqual([]);
  });
  // VH3-10 (ADR-174): Cộng thử một đơn chờ có bàn — số cái do backend đếm ở orders[].items, FE chỉ cộng.
  const cho = (n: number) => ({ ordered: n, served: 0, missing: n });
  const donBan = (id: number, ban: number, its: ThuVanHanh[], created_at = "2025-02-03T03:10:00Z") =>
    donCho(id, created_at, { channel_code: "qr_table", dining_table_id: ban, customer_phone: null, items: its });
  const don96 = donBan(96, 28, [thu("Bánh cuốn", "Thịt", cho(2)), thu("Trứng chín", undefined, cho(1)), thu("nước chấm", undefined, { menu_component_id: null, ...cho(1) })]);
  const don97 = donBan(97, 31, [thu("Bánh cuốn", "Thịt + mộc nhĩ", cho(4))], "2025-02-03T03:12:00Z");
  // VDB-08: Cộng thử nằm ở dòng của lượt trên thẻ bàn; dòng kết quả ra ngoài khối Việc tiếp theo.
  const congThuDon = (id: number) => screen.findByRole("button", { name: new RegExp(`^Cộng thử đơn ${id} của `) });
  const luotCho = (id: number) => screen.getByRole("listitem", { name: new RegExp(`^đơn ${id} của .*chờ duyệt$`) });
  it("VH3-10 A2: đơn có bàn cộng thử vào thanh còn thiếu, dòng kết quả và hàng Thêm đơn; đơn giao không có nút; không ghi gì", async () => {
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don96, donCho(98, "2025-02-03T03:14:00Z", { items: [thu("Giò", undefined, cho(3))] })] } }), true);
    await bang();
    const nutThu = await congThuDon(96);
    expect(nutThu.getAttribute("aria-pressed")).toBe("false");
    expect(within(luotCho(96)).getAllByRole("button").map((b) => b.textContent)).toEqual(["Duyệt", "Cộng thử", "Từ chối"]);
    expect(within(viec().getByRole("listitem", { name: "Đơn 98" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Duyệt", "Từ chối"]);
    fireEvent.click(nutThu);
    expect(nutThu.getAttribute("aria-pressed")).toBe("true");
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect(so(thanh, "Thịt")).toBe("16"); expect(o(thanh, "Thịt").querySelector("em")!.textContent).toBe("+2");
    expect(so(thanh, "Trứng")).toBe("15"); expect(so(thanh, "Giò")).toBe("7");
    expect(ketQua().querySelector("p")!.textContent).toBe("Cộng thử đơn 96 (Bàn D): bếp thiếu từ 49 lên 52 (+3).");
    const hang = within(soSanh()).getAllByRole("row")[2];
    expect(within(hang).getByRole("rowheader").textContent).toBe("Thêm đơn 96" + "D · nhận 10:10");
    expect(hangSS()[1]).toEqual(["+2", "–", "+1", "–", "–"]);
    // Bàn D đang ra món sẵn nên nhận đơn này vẫn hai bàn cùng ra món.
    expect((await bep()).getByText(/^Nếu nhận/).textContent).toBe("Nếu nhận đơn 96 (Bàn D): 2 bàn cùng ra món, tổng thiếu từ 49 lên 52 (+3).");
    fireEvent.click(nutThu);
    expect(ketQua().textContent).toBe(""); expect(so(thanh, "Thịt")).toBe("14");
    expect(goi.filter((g) => g.method !== "GET")).toEqual([]);
  });
  it("VH3-10 A2: cộng thử cả bàn lẫn đơn của chính bàn ấy — bàn đếm một lần, Bỏ cộng thử bỏ cả hai", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don97, don96] } }), true);
    await bang();
    fireEvent.click(thuThem("Bàn C")); fireEvent.click(await congThuDon(97)); fireEvent.click(await congThuDon(96));
    // Bàn trước, đơn sau; đơn theo giờ nhận như nhóm Duyệt.
    expect(ketQua().querySelector("p")!.textContent).toBe("Cộng thử C, đơn 96 (Bàn D), đơn 97 (Bàn C): bếp thiếu từ 49 lên 67 (+18).");
    expect((await bep()).getByText(/^Nếu nhận/).textContent).toContain(": 3 bàn cùng ra món, tổng thiếu từ 49 lên 67 (+18).");
    fireEvent.click(within(ketQua()).getByRole("button", { name: "Bỏ cộng thử" }));
    expect(ketQua().textContent).toBe("");
    expect((await congThuDon(96)).getAttribute("aria-pressed")).toBe("false");
    expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("false");
  });
  it("VH3-10 A2: người chỉ được xem chỉ còn Cộng thử; bảng phục vụ lỗi thì không có nút vì chưa có số để cộng vào", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don96] } }));
    await bang(); await congThuDon(96);
    expect(within(luotCho(96)).getAllByRole("button").map((b) => b.textContent)).toEqual(["Cộng thử"]);
    cleanup();
    mo(() => ({ status: 403, body: { code: "not_on_counter_duty" } }), () => ({ status: 200, body: { ...hangRong, orders: [don96] } }), true);
    await screen.findByText(/Chưa đọc được tình hình bàn/);
    expect(await viec().findByRole("button", { name: "Duyệt đơn 96" })).toBeTruthy();
    expect(viec().queryByRole("button", { name: /^Cộng thử đơn/ })).toBeNull();
  });
  it("VH3-10 A2: đơn đang cộng thử rời hàng chờ (đã duyệt) thì thôi cộng", async () => {
    mo(undefined, (n) => ({ status: 200, body: n === 1 ? { ...hangRong, orders: [don96] } : hangRong }), true);
    await bang();
    fireEvent.click(await congThuDon(96));
    expect(ketQua().textContent).toContain("đơn 96");
    fireEvent.click(screen.getByRole("button", { name: "Duyệt đơn 96 của Bàn D" }));
    await waitFor(() => expect(screen.queryByRole("listitem", { name: /^đơn 96 của/ })).toBeNull());
    expect(ketQua().textContent).toBe("");
    expect(so(screen.getByRole("navigation", { name: /^Còn thiếu/ }), "Thịt")).toBe("14");
  });
  it("VH3-10: ngăn Đơn chờ duyệt có Cộng thử cho đơn của bàn chưa có thẻ, cùng trạng thái với nhóm Duyệt, đầu ngăn báo kết quả", async () => {
    const don95 = donBan(95, 999, don96.items);
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don95, donCho(98, "2025-02-03T03:14:00Z")] } }), true);
    await bang(); await viec().findByRole("button", { name: "Cộng thử đơn 95" });
    fireEvent.click(viec().getByRole("button", { name: "Xem chi tiết từng đơn" }));
    const ngan = within(await screen.findByRole("dialog", { name: "Đơn chờ duyệt · 2" }));
    expect(ngan.getByRole("status").textContent).toBe("Bếp đang thiếu 49 cái. Chạm Cộng thử ở một đơn có bàn để xem tổng thiếu nếu nhận đơn ấy.");
    expect(ngan.queryByRole("button", { name: "Cộng thử đơn 98" })).toBeNull();
    fireEvent.click(ngan.getByRole("button", { name: "Cộng thử đơn 95" }));
    expect(ngan.getByRole("button", { name: "Cộng thử đơn 95" }).getAttribute("aria-pressed")).toBe("true");
    expect(ngan.getByRole("status").textContent).toMatch(/^Cộng thử đơn 95 \(.*\): bếp thiếu từ 49 lên 52 \(\+3\)\.$/);
  });
  it("luồng đứt báo mất kết nối; nối lại nhận hello thì đọc bảng mới", async () => {
    const moi = { ...data, sessions: [...data.sessions, phien(3, "waiting", "3")] };
    const goi = mo((n) => ({ status: 200, body: n === 1 ? data : moi }));
    await bang();
    await waitFor(() => expect(luong).toHaveLength(1));
    await act(async () => luong[0].dong());
    expect((await screen.findByRole("alert")).textContent).toContain("Mất kết nối — đang hiện bản đọc lúc 10:17");
    expect(screen.getByText("Đang nối lại…")).toBeTruthy();
    await waitFor(() => expect(luong).toHaveLength(2), { timeout: 2500 });
    await act(async () => luong[1].gui("hello"));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(thuThem("Bàn 03")).toBeTruthy();
    expect(goi.filter((g) => g.path === "/service-board")).toHaveLength(2);
  });
  it("rời trang huỷ luồng và không tạo lời gọi ghi đơn", async () => {
    const goi = mo();
    await bang();
    await waitFor(() => expect(luong).toHaveLength(1));
    const signal = luong[0].signal;
    cleanup();
    expect(signal.aborted).toBe(true);
    expect(goi.every((g) => g.method === "GET")).toBe(true);
  });
  it("VH3-04 · VDB-08 A2: thẻ bàn đang ra món có nút chính và Việc khác; bàn ghép chưa biết lượt thì không có nút bếp; bàn cộng thử không thành bàn đang ra món", async () => {
    mo(undefined, undefined, true);
    const b = await bang();
    await b.findByRole("button", { name: "Báo bếp xong Bàn D" });
    const nutCua = (ten: string) => within(b.getByRole("group", { name: ten })).getAllByRole("button").map((x) => x.textContent!.replace(/ · .*/, ""));
    expect(nutCua("Bàn D")).toEqual(["Báo bếp xong", "Việc khác", "Hiện chi tiết"]);
    expect(nutCua("Bàn A + B")).toEqual(["Việc khác", "Hiện chi tiết"]);
    fireEvent.click(thuThem("Bàn C"));
    expect(nutCua("Bàn C · sắp phục vụ")).toEqual(["Cộng thử", "Bắt đầu phục vụ", "Việc khác", "Hiện chi tiết"]);
    expect(screen.queryAllByRole("button", { name: /^Báo đem ra/ })).toHaveLength(0);
  });
  it("VH3-06 A3 (dời từ VH-05): Bếp cần làm ghi trứng theo loại và nhiều nhân theo bàn; thẻ bàn ở Từng bàn giữ tiền nguyên và ô nhiều nhân", async () => {
    mo(); const b = await bang();
    const k = await bep();
    // Thẻ *Tổng còn thiếu* và dòng *Khách đặt … · còn thiếu …* bỏ (VH3-06 A4); tổng năm cột chỉ ở thanh còn thiếu (ca VH3-02).
    expect(screen.queryByRole("group", { name: "Tổng còn thiếu" })).toBeNull();
    expect(k.getByText("Trứng còn thiếu:").parentElement!.textContent).toBe("Trứng còn thiếu: tái 7 · chín 7");
    expect(k.getByText("Nhiều nhân còn thiếu:").parentElement!.textContent).toBe("Nhiều nhân còn thiếu: Bàn A + B: 7 thịt · Bàn D: 7 thịt");
    expect(metadata.title).toBe("Vận hành"); expect(screen.getByText(/Ngày bán 03\/02\/2025 · đọc lúc/).textContent).toContain("10:17:29");
    const ab = b.getByRole("group", { name: "Bàn A + B" });
    expect(ab.textContent).toContain("Thu lúc này 23.123đ · cả đơn 91.123đ");
    expect(o(ab, "Thịt").className).toContain("nhieu");
    expect(o(ab, "Trứng").textContent).toContain("tái 7 · chín 7");
  });
  it("VH-05 (T-326 A2) · VH3-07 A2: ô Giò chỉ đếm thành phần tên đúng Giò; bàn hết thiếu có Đủ món, Đã ra đủ, không nút Báo đem ra", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [
      phien(21, "serving", "A", [thu("Giò"), thu("Canh bánh cuốn", undefined, { missing: 19 }), thu("Nước chấm"), thu("Giò bán rời"), thu("Giò "), thu("giò")]),
      phien(22, "serving", "B", [thu("Giò", undefined, { ordered: 2, served: 0, missing: 2 })]),
      phien(23, "serving", "C", [thu("Giò", undefined, { served: 13, missing: 0 })]),
      phien(31, "waiting", "E", [thu("Giò", undefined, { ordered: 3, served: 0, missing: 3 }), thu("Canh bánh cuốn")]),
      phien(41, "no_order", "F", [thu("Giò")]),
    ] } }), undefined, true);
    const b = await bang();
    for (const [ten, n] of [["A", "7"], ["B", "2"]]) expect(so(b.getByRole("group", { name: `Bàn ${ten}` }), "Giò")).toBe(n);
    const c = b.getByRole("group", { name: "Bàn C" });
    expect(c.querySelector(".vh-badge")!.textContent).toBe("✓ Đủ món");
    expect(c.textContent).toContain("Đã ra đủ 13 cái: 13 giò");
    expect(c.querySelector(".vh-o")).toBeNull();
    expect(within(c).queryByRole("button", { name: /Báo đem ra/ })).toBeNull();
    // VH3-06: tổng Giò ở thanh còn thiếu; bàn cộng thử là một hàng *Thêm* của bảng so sánh ở Bếp cần làm.
    const tong = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect(so(tong, "Giò")).toBe("9");
    fireEvent.click(thuThem("Bàn E"));
    expect(so(tong, "Giò")).toBe("12"); expect(o(tong, "Giò").querySelector("em")!.textContent).toBe("+3");
    expect(hangSS()[1]).toEqual(["–", "–", "–", "–", "+3"]);
  });
  it("VH-06: Hiện món đã đặt có ba phần — Khách gọi (dòng gốc, combo có gồm), Tách theo thành phần khớp items, Đã đem ra của bàn", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: data.sessions.map((p) => ({ ...p, lines: dongCuaBan, lines_total_vnd: 63000,
      first_ordered_at: p.table_session_id === 21 ? "2025-02-03T02:05:00Z" : null })) } }));
    const b = await bang();
    const ab = b.getByRole("group", { name: "Bàn A + B" });
    const truoc = so(ab, "Thịt");
    const btn = within(ab).getByRole("button", { name: "Hiện chi tiết Bàn A + B" });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(btn.textContent).toBe("Hiện chi tiết · 2 lần đem ra");
    fireEvent.click(btn);
    const vung = document.getElementById(btn.getAttribute("aria-controls")!)!;
    expect(Array.from(vung.querySelectorAll("h4")).map((h) => h.textContent)).toEqual(["Khách gọi · lúc 09:05", "Tách theo thành phần · để theo dõi đã ra", "Đã đem ra · 2 lần"]);
    expect(Array.from(vung.querySelectorAll(".mon-goc li")).map((li) => li.textContent)).toEqual([
      "2Combo bữa sánggồm 2 bánh cuốn thịt nhiều nhân + 2 canh combo", "1Trứng chín", "2Canh thêm"]);
    expect(vung.querySelector(".mon-goc strong")!.textContent).toBe("Combo bữa sáng");
    // Không hiện tiền trong khối này (bản thiết kế không có), không tự cộng.
    expect(vung.textContent).not.toMatch(/\d+\.?\d*đ/);
    const tach = Array.from(vung.querySelectorAll(".mon-list li")).map((li) => li.textContent);
    expect(tach).toEqual(items.map((i) => `13${[i.component_name, ...i.options.map((o) => o.option_name.toLowerCase())].join(" · ")}đã ra 6 · còn 7◆ Còn 7`));
    expect(Array.from(vung.querySelectorAll(".mon-ra li")).map((li) => li.textContent)).toEqual([
      "10:16 · 9 món mới · Người thử (lần 2)", "10:16 · 9 món cùng lần · Người thử (lần 2)", "09:11 · 9 món cũ · Người thử (lần 1)"]);
    const d = within(b.getByRole("group", { name: "Bàn D" })).getByRole("button", { name: "Hiện chi tiết Bàn D" });
    expect(d.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(d.getAttribute("aria-controls")!)).toBeNull();
    expect(so(ab, "Thịt")).toBe(truoc);
    fireEvent.click(d);
    const vd = document.getElementById(d.getAttribute("aria-controls")!)!;
    expect(vd.textContent).toContain("Chưa đem ra lần nào.");
    expect(vd.querySelector("h4")!.textContent).toBe("Khách gọi");
    expect(vd.querySelectorAll(".mon-list li")).toHaveLength(1);
    fireEvent.click(within(ab).getByRole("button", { name: "Ẩn chi tiết Bàn A + B" }));
    expect(document.getElementById(btn.getAttribute("aria-controls")!)).toBeNull();
    expect(d.getAttribute("aria-expanded")).toBe("true");
  });
  it("VH-06: thành phần đã đủ có nhãn Đủ, thành phần không đặt không hiện; món có nhiều thành phần ghi gồm", async () => {
    const its = [thu("Bánh cuốn", "Chay", { ordered: 4, served: 4, missing: 0 }), thu("Giò", undefined, { ordered: 0, served: 0, missing: 0 })];
    const lines = [dong("Suất giò", { components: [{ menu_component_id: 1, component_name: "Giò", quantity: 1, takes_filling: false, base_price_vnd: 0 },
      { menu_component_id: 2, component_name: "Bánh cuốn", quantity: 4, takes_filling: true, base_price_vnd: 0 }],
      options: [{ menu_option_id: 3, option_group_name: "Nhân", option_name: "Chay", surcharge_vnd: 0 }] })];
    mo(() => ({ status: 200, body: { ...data, sessions: [{ ...phien(28, "serving", "D", its), lines }] } }));
    const b = await bang();
    fireEvent.click(within(b.getByRole("group", { name: "Bàn D" })).getByRole("button", { name: "Hiện chi tiết Bàn D" }));
    const vung = within(b.getByRole("group", { name: "Bàn D" }));
    expect(vung.getByText("gồm 1 giò + 4 bánh cuốn")).toBeTruthy();
    expect(document.querySelector(".mon-goc li")!.textContent).toBe("1Suất giò · chaygồm 1 giò + 4 bánh cuốn");
    expect(Array.from(document.querySelectorAll(".mon-list li")).map((li) => li.textContent)).toEqual(["4Bánh cuốn · chayđã ra 4✓ Đủ"]);
  });
  it.each(["nút Đọc lại", "tín hiệu changed"])("VH-05 (T-314, VH3-04): %s giữ tick bàn cộng thử, số ô và dòng bàn theo bản đọc mới", async (cachDoc) => {
    const goi = mo((n) => ({ status: 200, body: n === 1 ? data : { ...data, sessions: data.sessions.map((p) => ({
      ...p, items: p.items.map((i) => ({ ...i, missing: 3 })),
    })) } }), undefined, true);
    const b = await bang();
    fireEvent.click(thuThem("Bàn C"));
    if (cachDoc === "nút Đọc lại") fireEvent.click(nut("Đọc lại tình hình bàn"));
    else {
      await waitFor(() => expect(luong).toHaveLength(1));
      await act(async () => luong[0].gui("changed"));
    }
    await waitFor(() => expect(b.getByRole("group", { name: "Bàn D" }).querySelector(".vh-tien-do small")!.textContent).toContain("còn thiếu 3"));
    expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("true");
    expect(b.getByRole("group", { name: "Bàn C · sắp phục vụ" })).toBeTruthy();
    expect(hangSS()[1][0]).toBe("+3");
    expect(goi.filter((g) => g.path === "/service-board")).toHaveLength(2);
  });
  it("VH-05: tick bàn chờ chỉ đọc, không ghi trình duyệt hay gọi ghi", async () => {
    const set = vi.spyOn(Storage.prototype, "setItem"); const remove = vi.spyOn(Storage.prototype, "removeItem");
    const g = mo(); await bang();
    fireEvent.click(thuThem("Bàn C")); expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(thuThem("Bàn C")); expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("false");
    expect(g.every((x) => x.method === "GET")).toBe(true);
    expect(set).not.toHaveBeenCalled(); expect(remove).not.toHaveBeenCalled();
  });
  it("ánh xạ mỗi thứ đúng một cột, giữ chính xác tên; Khác không ở Bếp cần làm (T-318); khối Bàn đang phục vụ bỏ (VH3-07 A5)", async () => {
    expect(items.map(cotVanHanh)).toEqual([{ cot: "Thịt", dong: "" }, { cot: "Mộc nhĩ", dong: "" }, { cot: "Chay", dong: "" }, { cot: "Trứng", dong: "tái" }, { cot: "Trứng", dong: "chín" }, { cot: "Canh", dong: "" }, { cot: "Khác", dong: "Giò" }]);
    for (const i of [thu("Bánh cuốn ", "Thịt"), thu("Bánh cuốn", "Thit"), thu("Bánh cuốn", " Thịt"), thu("Món đổi tên"), thu("Nước chấm")]) expect(cotVanHanh(i).cot).toBe("Khác");
    mo((n) => ({ status: 200, body: n === 1 ? data : { ...data, sessions: data.sessions.map((p) => ({ ...p, items: p.items.filter((i) => i.component_name !== "Giò") })) } }));
    await bang();
    expect(document.querySelector('#vh-bep [data-cot="Khác"]')).toBeNull();
    expect(document.querySelector("#vh-phuc-vu")).toBeNull();
    fireEvent.click(nut("Đọc lại tình hình bàn"));
    await waitFor(() => expect(document.querySelector('#vh-tung-ban [data-cot="Giò"]')).toBeTruthy());
    expect(document.querySelector('#vh-bep [data-cot="Khác"]')).toBeNull();
  });
  it("VH-08 · VH3-06 A1/A2: thẻ bàn sắp phục vụ có Bàn, Cả đơn và dòng gọn (VH3-07 A2); Thử thêm hai bàn ra Trước khi cộng và mỗi bàn một hàng Thêm, câu Nếu nhận", async () => {
    const c2 = { ...phien(32, "waiting", "G", [thu("Bánh cuốn", "Chay", { ordered: 5, served: 0, missing: 5 }), thu("Giò", undefined, { ordered: 1, served: 0, missing: 1 }),
      thu("Canh bánh cuốn", undefined, { ordered: 2, served: 0, missing: 2 }), thu("Trứng chín", undefined, { ordered: 2, served: 0, missing: 2 })]), first_ordered_at: "2025-02-03T03:05:00Z" };
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, c2] } }));
    const b = await bang();
    expect(screen.queryByRole("region", { name: "Cộng thử ghép đơn" })).toBeNull();
    expect(screen.queryByText(/Hàng chờ kéo lại/)).toBeNull(); // VH3-06 A4
    const theG = b.getByRole("group", { name: "Bàn G · sắp phục vụ" });
    expect(theG.querySelector("h3")!.textContent).toBe("Bàn G");
    expect(theG.querySelector(".vh-ban-tien")!.textContent).toBe("Chưa tính tiềnCả đơn 91.123đ");
    expect(theG.querySelector(".vh-gon")!.textContent).toBe("2 trứng chín · 5 chay · 1 giò");
    expect(b.getByRole("group", { name: "Bàn C · sắp phục vụ" }).querySelector(".vh-gon")!.textContent).toBe("11 thịt");
    // A1: mỗi bàn sắp phục vụ một nút, theo giờ gọi (G gọi 10:05, C chưa có giờ nên sau); chờ N phút = read_at − first_ordered_at.
    const k = await bep();
    expect(within(k.getByRole("group", { name: "Thử thêm bàn vào Tổng còn thiếu" })).getAllByRole("button").map((x) => x.textContent))
      .toEqual(["Bàn G · 8 cái · 2 canh · chờ 12 phút", "Bàn C · 11 cái"]);
    expect(screen.queryByRole("table", { name: "So sánh khi cộng thử" })).toBeNull();
    fireEvent.click(thuThem("Bàn C")); fireEvent.click(thuThem("Bàn G"));
    expect(thuThem("Bàn G").getAttribute("aria-pressed")).toBe("true");
    // A2: Trước khi cộng (D thịt nhiều 7 + A+B) rồi mỗi bàn một hàng Thêm (VH-13); không có hàng Sau khi cộng (ở thanh còn thiếu).
    expect(within(soSanh()).getAllByRole("rowheader").map((x) => x.textContent)).toEqual(["Trước khi cộng2 bàn", "Thêm C", "Thêm Ggọi 10:05"]);
    expect(hangSS()).toEqual([["14", "7", "14", "7", "7"], ["+11", "–", "–", "–", "–"], ["–", "–", "+2", "+5", "+1"]]);
    expect(k.getByText(/^Nếu nhận/).textContent).toBe("Nếu nhận Bàn C, Bàn G: 4 bàn cùng ra món, tổng thiếu từ 49 lên 68 (+19).");
    expect(so(screen.getByRole("navigation", { name: /^Còn thiếu/ }), "Thịt")).toBe("25");
    fireEvent.click(thuThem("Bàn C")); fireEvent.click(thuThem("Bàn G"));
    expect(screen.queryByRole("table", { name: "So sánh khi cộng thử" })).toBeNull();
  });
  it("VH-16: nhãn số một chữ số đệm thành Bàn 03 ở ô tick, hàng so sánh dùng dạng ngắn B03", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, phien(3, "waiting", "3", [thu("Bánh cuốn", "Thịt", { ordered: 2, served: 0, missing: 2 })])] } }));
    await bang();
    fireEvent.click(thuThem("Bàn 03"));
    expect(within(soSanh()).getAllByRole("rowheader").map((x) => x.textContent)).toContain("Thêm B03");
    expect(screen.getByRole("group", { name: "Bàn 03 · sắp phục vụ" })).toBeTruthy();
  });
  it("VH-14 · VH3-06: Ẩn/Hiện của khung Từng bàn mặc định mở, ẩn không bỏ cộng thử; nút Ẩn của Tổng thiếu và Cộng thử ghép đơn bỏ", async () => {
    mo(() => ({ status: 200, body: data }));
    await bang();
    const vung = document.getElementById("vh-tung-ban-than")!;
    const an = nut("Ẩn từng bàn");
    expect(an.getAttribute("aria-expanded")).toBe("true");
    expect(an.getAttribute("aria-controls")).toBe("vh-tung-ban-than");
    expect(vung.hidden).toBe(false);
    fireEvent.click(thuThem("Bàn C"));
    fireEvent.click(an);
    const hien = nut("Hiện từng bàn");
    expect(hien.getAttribute("aria-expanded")).toBe("false");
    expect(hien.textContent).toBe("Hiện");
    expect(vung.hidden).toBe(true);
    fireEvent.click(hien);
    expect(vung.hidden).toBe(false);
    expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("true");
    for (const ten of ["bàn đang phục vụ", "bàn sắp phục vụ", "Cộng thử ghép đơn"]) expect(screen.queryByRole("button", { name: `Ẩn ${ten}` })).toBeNull();
  });
  it("VH-08: thẻ đơn chờ có kênh, Chờ duyệt, Nhận lúc, số liên hệ đủ, dòng món, Tổng đơn từ backend; hàng chờ rỗng có câu riêng", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 81, channel_code: "delivery", dining_table_id: null,
      created_at: "2025-02-03T04:40:00Z", customer_phone: "0901234812", customer_needed_at: null, total_vnd: 70123, items: [], lines: [dong("Bánh cuốn", { quantity: 10, options: [{ menu_option_id: 1, option_group_name: "Nhân", option_name: "Thịt + mộc nhĩ", surcharge_vnd: 0 }] })] };
    mo(undefined, (n) => ({ status: 200, body: n === 1 ? { ...hangRong, orders: [don] } : hangRong }), true);
    await bang();
    // VH3-03: thẻ đơn đầy đủ nằm trong ngăn *Đơn chờ duyệt*, mở từ *Xem chi tiết từng đơn*.
    fireEvent.click(await screen.findByRole("button", { name: "Xem chi tiết từng đơn" }));
    const the = await within(await screen.findByRole("dialog", { name: "Đơn chờ duyệt · 1" })).findByRole("article", { name: "Đơn 81" });
    expect(the.querySelector("h3")!.textContent).toBe("Đơn 81 · Giao tận nơi");
    expect(the.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(the.textContent).toContain("◆ Chờ duyệt");
    expect(the.textContent).toContain("Nhận lúc 11:40 · Số liên hệ 0901234812");
    expect(the.querySelector(".vh-don-mon li")!.textContent).toBe("10Bánh cuốn thịt + mộc nhĩ");
    expect(the.querySelector(".vh-don-tong")!.textContent).toBe("Tổng đơn70.123đ");
    expect(within(the).getByRole("button", { name: "Duyệt đơn 81" }).textContent).toBe("Duyệt đơn");
    expect(within(the).getByRole("button", { name: "Từ chối đơn 81" }).textContent).toBe("Từ chối");
  });
  it("đọc lại bỏ tick phiên hết waiting và không tự chọn lại khi nó quay về", async () => {
    mo((n) => ({ status: 200, body: n === 2 ? { ...data, sessions: data.sessions.map((p) => p.table_session_id === 31 ? { ...p, service_group: "serving" } : p) } : data }));
    await bang(); fireEvent.click(thuThem("Bàn C")); fireEvent.click(nut("Đọc lại tình hình bàn"));
    await waitFor(() => expect(screen.queryByRole("button", { name: tenThuThem("Bàn C") })).toBeNull());
    expect(screen.queryByRole("table", { name: "So sánh khi cộng thử" })).toBeNull();
    fireEvent.click(nut("Đọc lại tình hình bàn")); expect((await screen.findByRole("button", { name: tenThuThem("Bàn C") })).getAttribute("aria-pressed")).toBe("false");
  });
  const thePhai = () => Array.from(document.querySelectorAll("#vh-tung-ban-than .vh-ban")).map((x) => x.getAttribute("aria-label"));
  const donCuaBan = (id: number, ban: number, created_at = "2025-02-03T03:10:00Z", its: ThuVanHanh[] = []): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "qr_table",
    dining_table_id: ban, created_at, customer_phone: null, customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: its });
  it("VDB-02 A1/A6 (thay sáu ô lọc của VH3-07): năm nhóm đúng trình tự, năm ô cộng bằng số bàn, ô 0 tắt; Đợi quán lọc đúng; bàn trống ở tiêu đề", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, phien(29, "serving", "H", [thu("Bánh cuốn", "Chay", { ordered: 2, served: 2, missing: 0 })])] } }),
      () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28)] } }));
    const b = await bang();
    await waitFor(() => expect(b.getAllByRole("heading", { level: 2 })[0].textContent).toBe("Từng bàn · 6 bàn đang mở, 1 bàn trống"));
    const o = within(b.getByRole("group", { name: "Lọc bàn theo bước" })).getAllByRole("button");
    await waitFor(() => expect(o.map((x) => x.textContent)).toEqual(["1Gọi món", "1Duyệt đơn", "3Ra món", "1Thu tiền", "0Dọn bàn"]));
    expect(o.map((x) => x.hasAttribute("disabled"))).toEqual([false, false, false, false, true]);
    expect(b.getAllByRole("region", { name: /^Bước / }).map((x) => x.querySelector("h3")!.textContent)).toEqual(["1Gọi món1 bàn", "2Duyệt đơn1 bàn", "3Ra món3 bàn", "4Thu tiền1 bàn"]);
    expect(thePhai()).toEqual(["Bàn E", "Bàn D", "Bàn A + B", "Bàn C · sắp phục vụ", "Bàn H"]);
    fireEvent.click(o[2]); expect(o[2].getAttribute("aria-pressed")).toBe("true"); expect(thePhai()).toEqual(["Bàn A + B", "Bàn C · sắp phục vụ"]);
    fireEvent.click(b.getByRole("button", { name: "! Đợi quán 1" })); expect(thePhai()).toEqual(["Bàn D"]);
    fireEvent.click(b.getByRole("button", { name: "Tất cả 6" })); expect(thePhai()).toHaveLength(5);
  });
  it("VDB-02 A3: thanh năm bước sáng đúng bước của nhóm, có chữ và trạng thái cho trình đọc màn hình", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28)] } })); const b = await bang();
    const d = b.getByRole("group", { name: "Bàn D" });
    await waitFor(() => expect(within(d).getByRole("list", { name: "Vòng đời của Bàn D" }).querySelector('[aria-current="step"]')!.textContent).toBe("2Duyệt đơn, đang ở bước này1 chờ"));
    expect(Array.from(within(d).getByRole("list", { name: "Vòng đời của Bàn D" }).querySelectorAll("li")).map((x) => x.className)).toEqual(["xong", "dang", "do-dang", "", ""]);
    expect(within(b.getByRole("group", { name: "Bàn A + B" })).getByRole("list", { name: "Vòng đời của Bàn A + B" }).querySelector('[aria-current="step"]')!.textContent).toBe("3Ra món, đang ở bước này36/78");
  });
  it("VDB-02 A4/A7: Cộng thử ở thẻ bàn ra đúng số của Thử thêm bàn, bấm lại về số cũ, không gọi cửa ghi, thẻ không đổi chỗ", async () => {
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28, undefined, [thu("Bánh cuốn", "Thịt", { ordered: 3, served: 0, missing: 3 })])] } }));
    const b = await bang(); const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    const nutC = b.getByRole("button", { name: "Cộng thử Bàn C" }), truoc = await waitFor(() => { expect(thePhai()[1]).toBe("Bàn D"); return thePhai(); });
    fireEvent.click(thuThem("Bàn C")); const theoBep = so(thanh, "Thịt"); fireEvent.click(thuThem("Bàn C")); expect(so(thanh, "Thịt")).toBe("14");
    fireEvent.click(nutC); expect(so(thanh, "Thịt")).toBe(theoBep); expect(theoBep).toBe("25");
    expect(nutC.getAttribute("aria-pressed")).toBe("true"); expect(thuThem("Bàn C").getAttribute("aria-pressed")).toBe("true");
    const nutD = b.getByRole("button", { name: "Cộng thử đơn 90 của Bàn D" });
    fireEvent.click(nutD); expect(so(thanh, "Thịt")).toBe("28");
    expect(nutD.getAttribute("aria-pressed")).toBe("true");
    expect(thePhai()).toEqual(truoc);
    fireEvent.click(nutC); fireEvent.click(nutD); expect(so(thanh, "Thịt")).toBe("14");
    expect(b.queryByRole("button", { name: "Cộng thử Bàn A + B" })).toBeNull();
    expect(goi.filter((x) => x.method !== "GET")).toEqual([]);
  });
  it("VDB-02 A5: lượt chờ duyệt quá 7 phút báo vàng, quá 15 phút báo đỏ, kèm số phút ở Thẻ, Danh sách, Gọn, Sơ đồ", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28, "2025-02-03T03:09:00Z"), donCuaBan(91, 41, "2025-02-03T03:00:00Z")] } }));
    const b = await bang();
    const nhan = () => Array.from(document.querySelectorAll("#vh-tung-ban .vh-doi")).map((x) => `${x.className}|${x.textContent}`);
    const du = ["vh-doi do|Đã đợi 17 phút", "vh-doi vang|Đã đợi 8 phút"];
    await waitFor(() => expect(nhan()).toEqual(du));
    for (const dang of ["Danh sách", "Gọn"]) { fireEvent.click(b.getByRole("button", { name: dang })); expect(nhan()).toEqual(du); }
    fireEvent.click(b.getByRole("button", { name: "Sơ đồ" }));
    expect(b.getByRole("button", { name: /^Bàn E, .*đợi 17 phút, quá 15 phút, đang đợi quán$/ }).className).toContain(" do");
    expect(b.getByRole("button", { name: /^Bàn D, .*đợi 8 phút, quá 7 phút, đang đợi quán$/ }).className).toContain(" vang");
  });
  it("VDB-02 A6: hết bàn trống thì có khung nhắc kèm bàn gần xong nhất, chạm là về thẻ", async () => {
    mo(() => ({ status: 200, body: { ...data, empty_tables: [], sessions: [...data.sessions, phien(29, "serving", "H", [thu("Bánh cuốn", "Chay", { ordered: 2, served: 2, missing: 0 })])] } }));
    const b = await bang(); const khung = within(await b.findByRole("note"));
    expect(khung.getByText("Hết bàn trống")).toBeTruthy();
    fireEvent.click(b.getByRole("button", { name: "Gọn" })); fireEvent.click(khung.getByRole("button", { name: "Bàn H, đủ món" }));
    expect(b.getByRole("button", { name: "Thẻ" }).getAttribute("aria-pressed")).toBe("true");
  });
  const cacO = (goc: ParentNode) => Array.from(goc.querySelectorAll(".vh-so-do section")).map((x) => [x.getAttribute("aria-label"), Array.from(x.querySelectorAll(".table-tile")).map((t) => t.textContent)]);
  const BON_NHOM = [["Chưa có đơn, 2 bàn", ["Echưa gọi", "Ftrống"]], ["Chờ duyệt, 1 bàn", ["!Dgọi thêm8 phút"]], ["Đang phục vụ, 3 bàn", ["Athiếu 42", "Bghép A", "Cchưa có gì"]]];
  const khoiDon = () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28, "2025-02-03T03:09:00Z")] } });
  it("VH3-08 A1 · VDB-03 A5: bốn nút dạng, mặc định Thẻ; dạng Sơ đồ chia bốn nhóm, mỗi bàn một ô; chạm ô về Thẻ", async () => {
    mo(undefined, khoiDon); const b = await bang();
    const dang = within(b.getByRole("group", { name: "Dạng hiển thị từng bàn" })).getAllByRole("button");
    expect(dang.map((x) => x.textContent)).toEqual(["Thẻ", "Danh sách", "Gọn", "Sơ đồ"]);
    expect(dang.map((x) => x.getAttribute("aria-pressed"))).toEqual(["true", "false", "false", "false"]);
    fireEvent.click(dang[3]);
    await waitFor(() => expect(cacO(document.getElementById("vh-tung-ban")!)).toEqual(BON_NHOM));
    expect(b.getByRole("img", { name: "Bàn F, trống" }).tagName).toBe("DIV");
    expect(b.getByLabelText("Chú giải").textContent).toBe("quá 7 phútquá 15 phút! đợi quán");
    expect(document.querySelector("#vh-tung-ban-than .vh-ban")).toBeNull();
    fireEvent.click(b.getByRole("button", { name: /^Bàn C, / }));
    expect(dang[0].getAttribute("aria-pressed")).toBe("true");
    expect(b.getByRole("group", { name: "Bàn C · sắp phục vụ" })).toBeTruthy();
  });
  it("VDB-03 A2/A4/A5: nút tròn mở ngăn đủ mọi bàn, số bàn lấy từ dữ liệu; Esc đóng thì focus về nút; chạm ô thì ngăn đóng và focus tới thẻ", async () => {
    mo(undefined, khoiDon); const b = await bang();
    const nutTron = await screen.findByRole("button", { name: "Mở sơ đồ 6 bàn, 1 bàn đang đợi quán" });
    expect(nutTron.querySelector("b")!.textContent).toBe("1"); expect(nutTron.querySelector("b")!.className).toBe("");
    fireEvent.click(b.getByRole("button", { name: "Gọn" }));
    nutTron.focus(); fireEvent.click(nutTron);
    const ngan = await screen.findByRole("dialog", { name: "Sơ đồ bàn" });
    expect(cacO(ngan)).toEqual(BON_NHOM);
    fireEvent.keyDown(ngan, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(nutTron));
    expect(b.getByRole("button", { name: "Gọn" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(nutTron);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /^Bàn D, / }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(b.getByRole("group", { name: "Bàn D" })));
  });
  it("VDB-03 A4: có bàn đợi quá 15 phút thì số trên nút tròn đỏ và nút nói ra bằng chữ", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCuaBan(90, 28, "2025-02-03T03:00:00Z")] } })); await bang();
    const n = await screen.findByRole("button", { name: "Mở sơ đồ 6 bàn, 1 bàn đang đợi quán, 1 bàn đợi quá 15 phút" });
    expect(n.querySelector("b")!.className).toBe("tre");
  });
  it("VH3-08 A2: Danh sách mỗi bàn một dòng mở thẻ tại chỗ, có nút nhanh; Gọn nhóm theo bước, chạm tên về Thẻ", async () => {
    mo(undefined, undefined, true); const b = await bang();
    fireEvent.click(b.getByRole("button", { name: "Danh sách" }));
    const ds = b.getByRole("list", { name: "Danh sách bàn, Ra món" });
    const mo1 = within(ds).getAllByRole("button", { expanded: false });
    expect(mo1[0].getAttribute("aria-label")).toBe("Bàn A + B, Đang ra món, thiếu 42 · 7 canh · chưa tính tiền");
    expect(mo1.map((x) => x.textContent)).toEqual([
      "●Bàn A + BĐang ra mónthiếu 42 · 7 canh · chưa tính tiền", "●Bàn DĐang ra mónthiếu 7 · chưa tính tiền",
      "◆Bàn CSắp phục vụ11 cái"]);
    expect(b.getByRole("list", { name: "Danh sách bàn, Gọi món" }).textContent).toBe("◌Bàn EChưa gọi mónchưa gọi mónGọi hộ");
    expect(within(ds).getAllByRole("button").filter((x) => !x.hasAttribute("aria-expanded")).map((x) => x.getAttribute("aria-label")))
      .toEqual(["Đem ra Bàn D", "Bắt đầu phục vụ Bàn C", "Cộng thử Bàn C"]);
    expect(b.queryByRole("group", { name: "Bàn D" })).toBeNull();
    fireEvent.click(mo1[1]);
    expect(mo1[1].getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(mo1[1].getAttribute("aria-controls")!)!.querySelector('[aria-label="Bàn D"]')).toBeTruthy();
    fireEvent.click(b.getByRole("button", { name: "Gọn" }));
    expect(Array.from(document.querySelectorAll(".vh-nhom-b h3")).map((h) => h.textContent)).toEqual(["1Gọi món1 bàn", "3Ra món4 bàn"]);
    const ra = b.getByRole("list", { name: "Ra món" });
    expect(Array.from(ra.querySelectorAll("li")).map((li) => li.querySelector(".vh-gon-ten")!.textContent + "|" + li.querySelector(".vh-gon-so")!.textContent))
      .toEqual(["Bàn A + B|thiếu 42 · 7 canh", "Bàn D|thiếu 7", "Bàn C|11 cái"]);
    fireEvent.click(within(ra).getByRole("button", { name: "Mở thẻ Bàn D" }));
    expect(b.getByRole("button", { name: "Thẻ" }).getAttribute("aria-pressed")).toBe("true");
    expect(b.getByRole("group", { name: "Bàn D" })).toBeTruthy();
  });
  it("VH3-07 A2/A3: đơn gọi thêm chờ duyệt có nút ngay ở thẻ bàn đang mở; bàn chưa gọi có đơn chờ cũng vậy (VDB-08 bỏ Xem đơn ở thẻ)", async () => {
    const don = (id: number, ban: number): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "qr_table", dining_table_id: ban,
      created_at: "2025-02-03T03:10:00Z", customer_phone: null, customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")], items: [] });
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [don(90, 28), don(91, 41)] } }), true);
    const b = await bang();
    const nutCua = (ban: string) => within(within(b.getByRole("group", { name: ban })).getByRole("list", { name: `Các lượt gọi của ${ban}` })).getAllByRole("button").map((x) => x.getAttribute("aria-label"));
    await b.findByRole("button", { name: "Duyệt đơn 90 của Bàn D" });
    expect(nutCua("Bàn D")).toEqual(["Duyệt đơn 90 của Bàn D", "Cộng thử đơn 90 của Bàn D", "Từ chối đơn 90 của Bàn D"]);
    expect(nutCua("Bàn E")).toEqual(["Duyệt đơn 91 của Bàn E", "Cộng thử đơn 91 của Bàn E", "Từ chối đơn 91 của Bàn E"]);
    expect(b.getByRole("group", { name: "Bàn E" }).querySelector(".vh-badge")!.textContent).toBe("◌ Chờ duyệt");
    expect(b.queryByRole("button", { name: /^Xem đơn của/ })).toBeNull();
  });
  it("VH3-07 A4 (dời Lịch sử): khối Lịch sử phục vụ bỏ; lần đem ra của bàn ở Hiện chi tiết, giữ thứ tự backend, lần thứ theo mốc, người", async () => {
    mo(); const b = await bang();
    expect(screen.queryByRole("region", { name: "Lịch sử phục vụ" })).toBeNull();
    const btn = within(b.getByRole("group", { name: "Bàn A + B" })).getByRole("button", { name: "Hiện chi tiết Bàn A + B" });
    expect(btn.textContent).toBe("Hiện chi tiết · 2 lần đem ra");
    expect(within(b.getByRole("group", { name: "Bàn D" })).getByRole("button", { name: "Hiện chi tiết Bàn D" }).textContent).toBe("Hiện chi tiết · 0 lần đem ra");
    fireEvent.click(btn);
    expect(Array.from(document.querySelectorAll(".mon-ra li")).map((li) => li.textContent)).toEqual([
      "10:16 · 9 món mới · Người thử (lần 2)", "10:16 · 9 món cùng lần · Người thử (lần 2)", "09:11 · 9 món cũ · Người thử (lần 1)"]);
  });
  it("VH-24 (dời vào Hiện chi tiết ở VH3-07): lần đem ra ghi lựa chọn backend trả, không có lựa chọn thì ghi tên thành phần", async () => {
    const thit = { ...hist("2025-02-03T03:16:40Z", "Bánh cuốn"), filling_option_ids: [7], options: [{ option_group_name: "Nhân", option_name: "Thịt" }] };
    mo(() => ({ status: 200, body: { ...data, serve_history: [thit, hist("2025-02-03T03:16:05Z", "Canh")] } })); await bang();
    fireEvent.click(nut("Hiện chi tiết Bàn A + B"));
    expect(Array.from(document.querySelectorAll(".mon-ra li")).map((li) => li.textContent)).toEqual(
      ["10:16 · 9 thịt · Người thử (lần 2)", "10:16 · 9 canh · Người thử (lần 1)"]);
  });
  it("VH-23 (dời vào Hiện chi tiết ở VH3-07): hai lần đem ra cùng phút của một bàn vẫn là hai lần, giờ chỉ HH:MM", async () => {
    mo(() => ({ status: 200, body: { ...data, serve_history: [hist("2025-02-03T03:16:40Z", "Lần sau"), hist("2025-02-03T03:16:05Z", "Lần trước")] } })); await bang();
    const btn = nut("Hiện chi tiết Bàn A + B");
    expect(btn.textContent).toBe("Hiện chi tiết · 2 lần đem ra");
    fireEvent.click(btn);
    expect(Array.from(document.querySelectorAll(".mon-ra li")).map((li) => li.textContent)).toEqual(
      ["10:16 · 9 lần sau · Người thử (lần 2)", "10:16 · 9 lần trước · Người thử (lần 1)"]);
  });
  it.each([['unauthenticated', 'đăng nhập lại'], ['not_on_counter_duty', 'Bạn chưa đứng quầy. Hãy nhận ca quầy rồi đọc lại.']])("lỗi đầu %s có Alert, không khối dữ liệu", async (code, text) => {
    mo(() => ({ status: 403, body: { code } })); const a = await screen.findByRole("alert");
    expect(a.textContent).toContain("Chưa đọc được tình hình bàn"); expect(a.textContent).toContain(text); expect(a.textContent).not.toContain(code);
    expect(screen.queryByRole("region", { name: "Bảng tổng thiếu" })).toBeNull();
  });
  it("VH-10: tải lần đầu chỉ có câu đang đọc, chưa có khối dữ liệu hay câu rỗng", async () => {
    mo(() => new Promise<TraLoi>(() => undefined));
    expect((await screen.findByText("Đang đọc tình hình bàn…")).getAttribute("role")).toBe("status");
    expect(screen.queryByRole("region", { name: "Tổng thiếu theo bàn" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Bàn đang phục vụ" })).toBeNull();
    expect(screen.queryByText("Chưa bàn nào đang phục vụ.")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("dữ liệu rỗng có ba câu rỗng, không lỗi (VH3-07: Lịch sử bỏ cùng câu rỗng của nó)", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [], empty_tables: [], serve_history: [] } }));
    // VH3-06: Từng bàn và Bếp cần làm thay câu rỗng của Tổng thiếu và Cộng thử ghép đơn.
    expect(await screen.findByText("Chưa có bàn nào đang mở.")).toBeTruthy(); expect(await screen.findByText("Không có việc chờ.")).toBeTruthy(); expect(screen.getByText("Bếp không thiếu gì.")).toBeTruthy(); expect(screen.queryByRole("alert")).toBeNull();
  });
  it("lỗi đọc lại giữ bản cũ và giờ read_at backend", async () => {
    mo((n) => n === 1 ? { status: 200, body: data } : { status: 403, body: { code: "not_on_counter_duty" } }); await bang(); fireEvent.click(nut("Đọc lại tình hình bàn"));
    expect((await screen.findByRole("alert")).textContent).toContain(`lúc ${new Date(data.read_at).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false })}.`); expect(screen.getByRole("group", { name: "Bàn A + B" })).toBeTruthy();
  });
  it("tiền lấy từ backend hoặc tổng dòng đã chụp, số thành phần đổi không đổi tiền, số tiền không là nút", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: data.sessions.map((p) => ({ ...p, items: p.items.map((i) => ({ ...i, ordered: 107, served: 101, missing: 6 })) })) } }));
    await bang(); fireEvent.click(nut("Hiện chi tiết Bàn A + B"));
    const values = Array.from(document.querySelectorAll("td, p, label, dd")).flatMap((el) => el.children.length && el.tagName === "TD" ? [] : el.textContent!.match(/[\d.]+đ/g) ?? []);
    // VH3-07: lưới tiền của Bàn đang phục vụ bỏ; tiền còn ở thẻ bàn (Thu lúc này · cả đơn) và ngăn, vẫn nguyên backend.
    expect(values.length).toBeGreaterThanOrEqual(4);
    expect(values.every((v) => ["23.123đ", "91.123đ", "0đ"].includes(v))).toBe(true);
    expect(screen.getAllByRole("button").every((b) => !/[\d.]+đ/.test(b.textContent!))).toBe(true);
    // VH3-04: người chỉ xem không có nút ghi ở nhóm Bàn đang phục vụ; câu giải thích ô chỉ để xem bỏ cùng chế độ Báo đem ra.
    expect(screen.queryAllByRole("button", { name: /^(Chọn số|Đem ra )/ })).toHaveLength(0);
  });
  it("T-326 A4 · VH3-07 A5: khối Bàn đang phục vụ bỏ; Canh và Giò của bàn vẫn hiện ở Tách theo thành phần (đặt / đã ra)", async () => {
    mo(); const b = await bang();
    expect(screen.queryByRole("region", { name: "Bàn đang phục vụ" })).toBeNull();
    fireEvent.click(within(b.getByRole("group", { name: "Bàn A + B" })).getByRole("button", { name: "Hiện chi tiết Bàn A + B" }));
    const tach = Array.from(document.querySelectorAll(".mon-list li")).map((li) => li.textContent!);
    expect(tach.filter((t) => /^13(Canh|Giò)/.test(t))).toEqual(["13Canh bánh cuốnđã ra 6 · còn 7◆ Còn 7", "13Giòđã ra 6 · còn 7◆ Còn 7"]);
  });
});
