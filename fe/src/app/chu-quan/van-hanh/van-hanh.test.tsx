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
const phien = (id: number, service_group: BangVanHanh["sessions"][number]["service_group"], label: string, its = [items[0]]): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status: "open", service_group, tables: [{ dining_table_id: id, label }], order_total_vnd: 79123, served_amount_vnd: service_group === "serving" ? 23123 : 0, items: its, lines: [], lines_total_vnd: 0, first_ordered_at: null,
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
  serve_history: [hist("2025-02-03T03:16:12Z", "Món mới"), hist("2025-02-03T03:16:12Z", "Món cùng lần"), hist("2025-02-03T02:11:03Z", "Món cũ")],
};
const hangRong: HangChoChuQuan = { read_at: data.read_at, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] };
type TraLoi = { status: number; body: unknown };
function mo(doc: (n: number) => TraLoi | Promise<TraLoi> = () => ({ status: 200, body: data }),
  docHang: (n: number) => { status: number; body: unknown } = () => ({ status: 200, body: hangRong }), chu = false,
  ghi?: (path: string) => TraLoi | Promise<TraLoi>, sx: () => TraLoi = () => ({ status: 200, body: { read_at: data.read_at, poll_interval_seconds: 20, rows: [] } })) {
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
        : path === "/dining-tables" ? { status: 200, body: { tables: [] } }
        // VH3-04: bảng sản xuất (bếp làm xong chưa đem ra) đọc riêng, kéo theo chu kỳ; mặc định chưa làm gì.
        : path === "/production-board" ? sx()
        : req.method === "POST" ? ghi ? ghi(path) : { status: 200, body: {} } : doc(++n));
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
const bang = async () => within(await screen.findByRole("region", { name: "Tổng thiếu theo bàn" }));
// VH-05: Tổng thiếu là thẻ năm ô — ô theo data-cot, số lớn trong <strong>, dòng nhỏ trong <small>, cộng thử trong <em>.
const o = (g: HTMLElement, cot: string) => g.querySelector(`[data-cot="${cot}"]`) as HTMLElement;
const so = (g: HTMLElement, cot: string) => o(g, cot).querySelector("strong")?.textContent;
const nut = (name: string) => screen.getByRole("button", { name });

describe("Vận hành", () => {
  it("chủ quán không đứng quầy thấy đơn QR, duyệt rồi đọc lại; luồng nhận đơn là counter/events", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 77, channel_code: "qr_table", dining_table_id: 3,
      created_at: data.read_at, customer_phone: null, customer_needed_at: null, total_vnd: 8000,
      lines: [{ menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, unit_price_vnd: 4000, line_total_vnd: 8000, components: [], options: [] }] };
    const ban3 = { ...data, sessions: [...data.sessions, phien(3, "waiting", "3")] };
    const goi = mo(() => ({ status: 200, body: ban3 }), (n) => ({ status: 200, body: n === 1 ? { ...hangRong, orders: [don] } : hangRong }), true);
    await bang();
    // VH3-03: hàng chờ dời từ Cộng thử ghép đơn sang nhóm Duyệt của Việc tiếp theo; mỗi đơn một dòng gọn.
    const vung = within(await screen.findByRole("region", { name: "Việc tiếp theo" }));
    expect(screen.queryByRole("region", { name: "Đơn chờ chủ quán xử lý" })).toBeNull();
    expect(within(screen.getByRole("region", { name: "Cộng thử ghép đơn" })).queryByRole("listitem", { name: "Đơn 77" })).toBeNull();
    expect((await vung.findByRole("listitem", { name: "Đơn 77" })).textContent).toContain("Đơn 77 · Bàn 03 · 8.000đ");
    expect(vung.getByRole("listitem", { name: "Đơn 77" }).textContent).toContain("2 bánh cuốn");
    await waitFor(() => expect(luong).toHaveLength(1));
    expect(goi.some((g) => g.path === "/counter/events")).toBe(true);
    fireEvent.click(vung.getByRole("button", { name: "Duyệt đơn 77" }));
    await waitFor(() => expect(goi.some((g) => g.method === "POST" && g.path === "/orders/77/approval")).toBe(true));
    await waitFor(() => expect(vung.queryByRole("listitem", { name: "Đơn 77" })).toBeNull());
    expect(screen.getByRole("checkbox", { name: "Bàn 03 · 79.123đ" })).toBeTruthy();
    // VH3-04: ghi đem ra mở từ nhóm Bàn đang phục vụ (ngăn Chọn số), không còn chế độ Báo đem ra ở thẻ bàn.
    expect(vung.getByRole("button", { name: "Chọn số đem ra cho Bàn D" })).toBeTruthy();
  });
  it("chủ quán mở lại trạng thái mù bằng nút và từ chối đơn qua bước xác nhận", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 78, channel_code: "pickup", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [] };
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
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [] };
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
  it("bảng phục vụ lỗi vẫn duyệt được đơn chờ trong nhóm Duyệt (T-334, dời ở VH3-03)", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 79, channel_code: "delivery", dining_table_id: null,
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 7000, lines: [dong("Canh bánh cuốn")] };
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
    const b = within(screen.getByRole("region", { name: "Cộng thử ghép đơn" }));
    const banMoi = b.getByRole("checkbox", { name: "Bàn 03 · 79.123đ" }).closest(".choice");
    expect(banMoi?.textContent).toContain("2 thịt");
    expect(goi.every((g) => g.method === "GET")).toBe(true);
  });
  it("VH-03: báo khoảng mù và tạm dừng đứng đầu trang, trước Tổng thiếu; mở lại gọi đúng một lần", async () => {
    const goi = mo(undefined, () => ({ status: 200, body: { ...hangRong, blind_since: data.read_at, paused_since: data.read_at } }), true);
    const tongThieu = (await bang(), screen.getByRole("region", { name: "Tổng thiếu theo bàn" }));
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
  // VH3-02 (thay hai ca VH-04 của bốn thẻ số và thanh nhảy, ADR-172): ca *số đơn chờ* và *bàn đang phục vụ* về nhóm của
  // Việc tiếp theo ở VH3-03 · VH3-04; ca *hàng chờ lỗi không hiện 0* giữ ở ca dưới cho thanh còn thiếu khi bảng lỗi.
  it("VH3-02: thanh còn thiếu năm ô — missing bàn đang phục vụ, đặt N, N nhiều bằng chữ, ô 0 mờ; cộng thử +N; mọi ô trỏ khối tồn tại", async () => {
    mo(); await bang();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    expect(Array.from(thanh.querySelectorAll("[data-cot]")).map((x) => x.getAttribute("data-cot"))).toEqual(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"]);
    expect(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"].map((c) => so(thanh, c))).toEqual(["14", "7", "14", "7", "7"]);
    expect(o(thanh, "Thịt").querySelector("small")!.textContent).toBe("đặt 26");
    expect(o(thanh, "Thịt").querySelector(".pill-nhieu")!.textContent).toBe("14 nhiều");
    expect(thanh.textContent).not.toContain("*");
    expect(o(thanh, "Thịt").getAttribute("aria-label")).toBe("Thịt: còn thiếu 14, đặt 26, 14 cái nhiều nhân — xem Tổng thiếu theo bàn");
    for (const a of within(thanh).getAllByRole("link")) expect(document.getElementById(a.getAttribute("href")!.slice(1))).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    expect(so(thanh, "Thịt")).toBe("25"); expect(o(thanh, "Thịt").querySelector("em")!.textContent).toBe("+11");
    expect(o(thanh, "Thịt").getAttribute("aria-label")).toContain("còn thiếu 25, gồm 11 cộng thử");
    expect(o(thanh, "Mộc nhĩ").querySelector("small")!.textContent).toBe("đặt 13");
    fireEvent.click(nut("Bỏ chọn hết"));
    expect(so(thanh, "Thịt")).toBe("14");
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
      created_at: data.read_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 0, lines: [] };
    mo(() => ({ status: 403, body: { code: "not_on_counter_duty" } }), () => ({ status: 200, body: { ...hangRong, orders: [don] } }));
    expect(await screen.findByRole("listitem", { name: "Đơn 80" })).toBeTruthy();
    const thanh = screen.getByRole("navigation", { name: /^Còn thiếu/ });
    await screen.findByText(/Chưa đọc được tình hình bàn/);
    expect(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"].map((c) => so(thanh, c))).toEqual(["–", "–", "–", "–", "–"]);
  });
  // VH3-03 (ADR-172): khối Việc tiếp theo và nhóm Duyệt.
  const donCho = (id: number, created_at: string, extra: Partial<HangChoChuQuan["orders"][number]> = {}): HangChoChuQuan["orders"][number] => ({
    sales_order_id: id, channel_code: "delivery", dining_table_id: null, created_at, customer_phone: "0900", customer_needed_at: null, total_vnd: 7000,
    lines: [dong("Bánh cuốn", { quantity: 2, options: [{ menu_option_id: 1, option_group_name: "Nhân", option_name: "Thịt", surcharge_vnd: 0 }] })], ...extra });
  const viec = () => within(screen.getByRole("region", { name: "Việc tiếp theo" }));
  it("VH3-03 A1: Việc tiếp theo đếm nhóm, nhóm Duyệt xếp theo giờ nhận, Ẩn/Hiện cả khối và từng nhóm, mặc định mở", async () => {
    mo(undefined, () => ({ status: 200, body: { ...hangRong, orders: [donCho(91, "2025-02-03T04:50:00Z"), donCho(90, "2025-02-03T04:40:00Z")] } }), true);
    const nhom = await viec().findByRole("listitem", { name: "Đơn chờ duyệt" });
    // VH3-04: hai nhóm — Đơn chờ duyệt và Bàn đang phục vụ (D, A + B còn thiếu).
    expect(viec().getByRole("heading", { level: 2 }).textContent).toBe("Việc tiếp theo · 2");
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
  it("VH3-03 A1: không có đơn chờ thì một câu, kèm số bếp còn thiếu", async () => {
    // VH3-04: bàn chờ thanh toán không vào nhóm Bàn đang phục vụ, nên khối chỉ còn một câu.
    const choTra = { ...data, sessions: [{ ...phien(28, "serving", "D"), session_status: "awaiting_payment" as const }, data.sessions[2]] };
    mo(() => ({ status: 200, body: choTra }), undefined, true);
    expect((await viec().findByText(/Không có việc chờ\./)).textContent).toBe("Không có việc chờ. Bếp còn thiếu 7 cái cho 1 bàn.");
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
  it("VH3-03 A4: cộng thử một bàn hiện dòng kết quả ở đầu khối; Bỏ cộng thử bỏ tick; không ghi gì", async () => {
    const goi = mo(undefined, undefined, true);
    await bang();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    const kq = viec().getAllByRole("status").find((x) => x.classList.contains("vh-viec-thu"))!;
    expect(kq.querySelector("p")!.textContent).toBe("Cộng thử C: bếp thiếu từ 49 lên 60 (+11).");
    expect(within(kq).getByRole("link", { name: "Xem Tổng thiếu" }).getAttribute("href")).toBe("#vh-thieu");
    fireEvent.click(within(kq).getByRole("button", { name: "Bỏ cộng thử" }));
    expect(kq.textContent).toBe("");
    expect((screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }) as HTMLElement).getAttribute("aria-checked")).toBe("false");
    expect(goi.filter((g) => g.method !== "GET")).toEqual([]);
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
    expect(screen.getByRole("checkbox", { name: "Bàn 03 · 79.123đ" })).toBeTruthy();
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
  it("VH3-04 (dời từ VH-05): nhóm Bàn đang phục vụ theo giờ gọi; bàn ghép chỉ Xem bàn kèm câu chỉ sang Sản xuất; bàn cộng thử không có nút ghi", async () => {
    mo(undefined, undefined, true);
    const nhom = within(await viec().findByRole("listitem", { name: "Bàn đang phục vụ" }));
    expect(nhom.getAllByRole("listitem").map((l) => l.getAttribute("aria-label"))).toEqual(["Bàn D", "Bàn A + B"]);
    const d = within(nhom.getByRole("listitem", { name: "Bàn D" }));
    expect(d.getAllByRole("button").map((x) => x.getAttribute("aria-label") ?? x.textContent)).toEqual(["Chọn số đem ra cho Bàn D", "Xem bàn Bàn D"]);
    const ab = nhom.getByRole("listitem", { name: "Bàn A + B" });
    expect(within(ab).getAllByRole("button").map((x) => x.textContent)).toEqual(["Xem bàn Bàn A + B"]);
    expect(ab.textContent).toContain("Bàn ghép: ghi đem ra ở màn Sản xuất của quầy.");
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    expect(screen.queryByRole("button", { name: /^(Chọn số|Đem ra ).*Bàn C$/ })).toBeNull();
    expect(screen.queryAllByRole("button", { name: /^(Báo đem ra|Đem ra )/ })).toHaveLength(0);
  });
  it("VH-05: Tổng còn thiếu cộng missing theo năm cột cố định, dòng nhỏ là đặt, trứng theo loại, cộng thử +N; không Canh, Khác, không cộng tiền", async () => {
    mo(); const b = await bang();
    const tong = b.getByRole("group", { name: "Tổng còn thiếu" });
    expect(Array.from(tong.querySelectorAll("[data-cot]")).map((x) => x.getAttribute("data-cot"))).toEqual(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"]);
    expect(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"].map((c) => so(tong, c))).toEqual(["14*", "7", "14", "7", "7"]);
    expect(o(tong, "Thịt").textContent).toContain("đặt 26");
    expect(o(tong, "Trứng").textContent).toContain("tái 7 · chín 7");
    expect(tong.textContent).toContain("Khách đặt 91 · đã ra 42 · còn thiếu 49");
    expect(tong.textContent).toContain("2 bàn đang phục vụ");
    expect(metadata.title).toBe("Vận hành"); expect(screen.getByText(/Ngày bán 03\/02\/2025 · đọc lúc/).textContent).toContain("10:17:29");
    expect(tong.textContent).not.toMatch(/\dđ(?!ặ)/);
    const ab = b.getByRole("group", { name: "Bàn A + B" });
    expect(ab.textContent).toContain("Tiền đơn 79.123đ · bánh đã ra 23.123đ");
    expect(o(ab, "Thịt").className).toContain("nhieu");
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    expect(so(tong, "Thịt")).toBe("25*"); expect(o(tong, "Thịt").querySelector("em")!.textContent).toBe("+11");
    expect(tong.textContent).toContain("cộng thử 1 bàn");
    fireEvent.click(nut("Bỏ chọn hết"));
    expect(so(tong, "Thịt")).toBe("14*"); expect(o(tong, "Thịt").querySelector("em")).toBeNull();
  });
  it("VH-05 (T-326 A2): ô Giò chỉ đếm thành phần tên đúng Giò; bàn hết thiếu có Đủ món và không nút Báo đem ra", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [
      phien(21, "serving", "A", [thu("Giò"), thu("Canh bánh cuốn", undefined, { missing: 19 }), thu("Nước chấm"), thu("Giò bán rời"), thu("Giò "), thu("giò")]),
      phien(22, "serving", "B", [thu("Giò", undefined, { ordered: 2, served: 0, missing: 2 })]),
      phien(23, "serving", "C", [thu("Giò", undefined, { served: 13, missing: 0 })]),
      phien(31, "waiting", "E", [thu("Giò", undefined, { ordered: 3, served: 0, missing: 3 }), thu("Canh bánh cuốn")]),
      phien(41, "no_order", "F", [thu("Giò")]),
    ] } }), undefined, true);
    const b = await bang();
    for (const [ten, n] of [["A", "7"], ["B", "2"], ["C", "0"]]) expect(so(b.getByRole("group", { name: `Bàn ${ten}` }), "Giò")).toBe(n);
    const c = b.getByRole("group", { name: "Bàn C" });
    expect(within(c).getByText("✓ Đủ món")).toBeTruthy();
    expect(within(c).queryByRole("button", { name: /Báo đem ra/ })).toBeNull();
    const tong = b.getByRole("group", { name: "Tổng còn thiếu" });
    expect(so(tong, "Giò")).toBe("9");
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn E · 79.123đ" }));
    expect(so(tong, "Giò")).toBe("12"); expect(o(tong, "Giò").querySelector("em")!.textContent).toBe("+3");
    expect(so(b.getByRole("group", { name: "Bàn E · cộng thử" }), "Giò")).toBe("3");
  });
  it("VH-06: Hiện món đã đặt có ba phần — Khách gọi (dòng gốc, combo có gồm), Tách theo thành phần khớp items, Đã đem ra của bàn", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: data.sessions.map((p) => ({ ...p, lines: dongCuaBan, lines_total_vnd: 63000,
      first_ordered_at: p.table_session_id === 21 ? "2025-02-03T02:05:00Z" : null })) } }));
    const b = await bang();
    const ab = b.getByRole("group", { name: "Bàn A + B" });
    const truoc = so(ab, "Thịt");
    const btn = within(ab).getByRole("button", { name: "Hiện món đã đặt Bàn A + B" });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(btn);
    const vung = document.getElementById(btn.getAttribute("aria-controls")!)!;
    expect(Array.from(vung.querySelectorAll("h4")).map((h) => h.textContent)).toEqual(["Khách gọi · lúc 09:05", "Tách theo thành phần · để theo dõi đã ra", "Đã đem ra"]);
    expect(Array.from(vung.querySelectorAll(".mon-goc li")).map((li) => li.textContent)).toEqual([
      "2Combo bữa sánggồm 2 bánh cuốn thịt nhiều nhân + 2 canh combo", "1Trứng chín", "2Canh thêm"]);
    expect(vung.querySelector(".mon-goc strong")!.textContent).toBe("Combo bữa sáng");
    // Không hiện tiền trong khối này (bản thiết kế không có), không tự cộng.
    expect(vung.textContent).not.toMatch(/\d+\.?\d*đ/);
    const tach = Array.from(vung.querySelectorAll(".mon-list li")).map((li) => li.textContent);
    expect(tach).toEqual(items.map((i) => `13${[i.component_name, ...i.options.map((o) => o.option_name.toLowerCase())].join(" · ")}đã ra 6 · còn 7◆ Còn 7`));
    expect(Array.from(vung.querySelectorAll(".mon-ra li")).map((li) => li.textContent)).toEqual([
      "10:16 · 9 món mới · Người thử (lần 2)", "10:16 · 9 món cùng lần · Người thử (lần 2)", "09:11 · 9 món cũ · Người thử (lần 1)"]);
    const d = within(b.getByRole("group", { name: "Bàn D" })).getByRole("button", { name: "Hiện món đã đặt Bàn D" });
    expect(d.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(d.getAttribute("aria-controls")!)).toBeNull();
    expect(so(ab, "Thịt")).toBe(truoc);
    fireEvent.click(d);
    const vd = document.getElementById(d.getAttribute("aria-controls")!)!;
    expect(vd.textContent).toContain("Chưa đem ra lần nào.");
    expect(vd.querySelector("h4")!.textContent).toBe("Khách gọi");
    expect(vd.querySelectorAll(".mon-list li")).toHaveLength(1);
    fireEvent.click(within(ab).getByRole("button", { name: "Ẩn món đã đặt Bàn A + B" }));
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
    fireEvent.click(within(b.getByRole("group", { name: "Bàn D" })).getByRole("button", { name: "Hiện món đã đặt Bàn D" }));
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
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    if (cachDoc === "nút Đọc lại") fireEvent.click(nut("Đọc lại tình hình bàn"));
    else {
      await waitFor(() => expect(luong).toHaveLength(1));
      await act(async () => luong[0].gui("changed"));
    }
    await waitFor(() => expect(within(viec().getByRole("listitem", { name: "Bàn D" })).getByText(/còn thiếu/).textContent).toBe("Bàn D · còn thiếu 3"));
    expect(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }).getAttribute("aria-checked")).toBe("true");
    expect(so(b.getByRole("group", { name: "Bàn C · cộng thử" }), "Thịt")).toBe("3");
    expect(goi.filter((g) => g.path === "/service-board")).toHaveLength(2);
  });
  it("VH-05: tick bàn chờ chỉ đọc, không ghi trình duyệt hay gọi ghi", async () => {
    const set = vi.spyOn(Storage.prototype, "setItem"); const remove = vi.spyOn(Storage.prototype, "removeItem");
    const g = mo(); await bang();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
    expect(screen.getByText("Đã chọn 1 bàn.")).toBeTruthy();
    fireEvent.click(nut("Bỏ chọn hết")); expect(screen.getByText("Đã chọn 0 bàn.")).toBeTruthy();
    expect(g.every((x) => x.method === "GET")).toBe(true);
    expect(set).not.toHaveBeenCalled(); expect(remove).not.toHaveBeenCalled();
  });
  it("ánh xạ mỗi thứ đúng một cột, giữ chính xác tên; Khác chỉ ở Bàn đang phục vụ, không ở Tổng thiếu (T-318)", async () => {
    expect(items.map(cotVanHanh)).toEqual([{ cot: "Thịt", dong: "" }, { cot: "Mộc nhĩ", dong: "" }, { cot: "Chay", dong: "" }, { cot: "Trứng", dong: "tái" }, { cot: "Trứng", dong: "chín" }, { cot: "Canh", dong: "" }, { cot: "Khác", dong: "Giò" }]);
    for (const i of [thu("Bánh cuốn ", "Thịt"), thu("Bánh cuốn", "Thit"), thu("Bánh cuốn", " Thịt"), thu("Món đổi tên"), thu("Nước chấm")]) expect(cotVanHanh(i).cot).toBe("Khác");
    mo((n) => ({ status: 200, body: n === 1 ? data : { ...data, sessions: data.sessions.map((p) => ({ ...p, items: p.items.filter((i) => i.component_name !== "Giò") })) } }));
    await bang();
    expect(document.querySelector('#vh-thieu [data-cot="Khác"]')).toBeNull();
    expect(document.querySelector('#vh-phuc-vu [data-cot="Khác"]')).toBeTruthy();
    fireEvent.click(nut("Đọc lại tình hình bàn"));
    await waitFor(() => expect(document.querySelector('#vh-phuc-vu [data-cot="Khác"]')).toBeNull());
    expect(document.querySelector('#vh-thieu [data-cot="Khác"]')).toBeNull();
  });
  it("VH-08: thẻ bàn sắp phục vụ có Bàn · tiền và dòng gọn đếm theo cột; tick hai bàn ra mỗi bàn một hàng Thêm và câu từ A lên B", async () => {
    const c2 = { ...phien(32, "waiting", "G", [thu("Bánh cuốn", "Chay", { ordered: 5, served: 0, missing: 5 }), thu("Giò", undefined, { ordered: 1, served: 0, missing: 1 }),
      thu("Canh bánh cuốn", undefined, { ordered: 2, served: 0, missing: 2 }), thu("Trứng chín", undefined, { ordered: 2, served: 0, missing: 2 })]) };
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, c2] } }));
    const b = await bang();
    const congThu = within(screen.getByRole("region", { name: "Cộng thử ghép đơn" }));
    expect(congThu.queryByText(/Hàng chờ kéo lại/)).toBeNull(); // VH3-03: câu ấy bỏ cùng hàng chờ (VH3-06 A4)
    const chonC = congThu.getByRole("checkbox", { name: "Bàn C · 79.123đ" }), chonG = congThu.getByRole("checkbox", { name: "Bàn G · 79.123đ" });
    expect(chonG.getAttribute("aria-describedby") && document.getElementById(chonG.getAttribute("aria-describedby")!)!.textContent).toBe("2 trứng chín · 5 chay · 2 canh · 1 giò");
    expect(document.getElementById(chonC.getAttribute("aria-describedby")!)!.textContent).toBe("11 thịt");
    const ss = () => screen.getByRole("table", { name: "So sánh tổng thiếu khi cộng thử" });
    expect(screen.queryByRole("table", { name: "So sánh tổng thiếu khi cộng thử" })).toBeNull();
    expect(congThu.getByText("Tick một bàn để xem tổng thiếu trước khi cộng, phần thêm vào và tổng sau khi cộng.")).toBeTruthy();
    expect((congThu.getByRole("button", { name: "Bỏ chọn hết" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(chonC); fireEvent.click(chonG);
    const hang = within(ss()).getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell").map((x) => x.textContent));
    // Trước: D (1 thứ, thịt nhiều 7) + A+B (Thịt 7, Mộc nhĩ 7, Trứng 14, Chay 7, Giò 7) — cùng phép đếm với thẻ Tổng còn thiếu.
    expect(within(ss()).getAllByRole("rowheader").map((x) => x.textContent)).toEqual(["Sau khi cộng", "Trước khi cộng", "Thêm C", "Thêm G"]);
    // T-472 (chủ repo 2026-12-14): Sau khi cộng ở đầu, rồi Trước khi cộng, rồi các hàng Thêm.
    // VH-13 (chủ repo 2026-12-10): tick bao nhiêu bàn thì bấy nhiêu hàng Thêm, mỗi hàng chỉ của một bàn.
    expect(hang).toEqual([["25", "7", "16", "12", "8", "68"], ["14", "7", "14", "7", "7", "49"], ["+11", "–", "–", "–", "–", "+11"], ["–", "–", "+2", "+5", "+1", "+8"]]);
    expect(congThu.getByText(/Tổng thiếu từ/).textContent).toBe("Tổng thiếu từ 49 lên 68 (+19) nếu nhận 2 bàn này. Xem ở Tổng thiếu");
    expect(so(b.getByRole("group", { name: "Tổng còn thiếu" }), "Thịt")).toBe("25*");
    expect(congThu.getByText("Đã chọn 2 bàn.")).toBeTruthy();
    fireEvent.click(congThu.getByRole("button", { name: "Bỏ chọn hết" }));
    expect(congThu.getByText("Đã chọn 0 bàn.")).toBeTruthy();
    expect(screen.queryByRole("table", { name: "So sánh tổng thiếu khi cộng thử" })).toBeNull();
    expect(congThu.getByText(/^Tick một bàn/)).toBeTruthy();
  });
  it("VH-16: nhãn số một chữ số đệm thành Bàn 03 ở ô tick, hàng so sánh dùng dạng ngắn B03", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, phien(3, "waiting", "3", [thu("Bánh cuốn", "Thịt", { ordered: 2, served: 0, missing: 2 })])] } }));
    await bang();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bàn 03 · 79.123đ" }));
    const ss = screen.getByRole("table", { name: "So sánh tổng thiếu khi cộng thử" });
    expect(within(ss).getAllByRole("rowheader").map((x) => x.textContent)).toContain("Thêm B03");
    expect(screen.getByRole("group", { name: "Bàn 03 · cộng thử" })).toBeTruthy();
  });
  it("VH-14: ba nút Ẩn/Hiện cho bàn đang phục vụ, cả Cộng thử và bàn sắp phục vụ; mặc định mở, ẩn không bỏ tick", async () => {
    mo(() => ({ status: 200, body: data }));
    await bang();
    const vung = (id: string) => document.getElementById(id)!;
    for (const [ten, id] of [["bàn đang phục vụ", "vh-thieu-ban"], ["bàn sắp phục vụ", "vh-cho-than"], ["Cộng thử ghép đơn", "vh-cong-thu-than"]] as const) {
      const an = nut(`Ẩn ${ten}`);
      expect(an.getAttribute("aria-expanded")).toBe("true");
      expect(an.getAttribute("aria-controls")).toBe(id);
      expect(vung(id).hidden).toBe(false);
      if (id === "vh-cho-than") fireEvent.click(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }));
      fireEvent.click(an);
      const hien = nut(`Hiện ${ten}`);
      expect(hien.getAttribute("aria-expanded")).toBe("false");
      expect(hien.textContent).toBe("Hiện");
      expect(vung(id).hidden).toBe(true);
      fireEvent.click(hien);
      expect(vung(id).hidden).toBe(false);
    }
    expect(screen.getByRole("checkbox", { name: "Bàn C · 79.123đ" }).getAttribute("data-state")).toBe("checked");
    expect(vung("vh-thieu-ban").querySelectorAll("[aria-label]").length).toBeGreaterThan(0);
  });
  it("VH-08: thẻ đơn chờ có kênh, Chờ duyệt, Nhận lúc, số liên hệ đủ, dòng món, Tổng đơn từ backend; hàng chờ rỗng có câu riêng", async () => {
    const don: HangChoChuQuan["orders"][number] = { sales_order_id: 81, channel_code: "delivery", dining_table_id: null,
      created_at: "2025-02-03T04:40:00Z", customer_phone: "0901234812", customer_needed_at: null, total_vnd: 70123, lines: [dong("Bánh cuốn", { quantity: 10, options: [{ menu_option_id: 1, option_group_name: "Nhân", option_name: "Thịt + mộc nhĩ", surcharge_vnd: 0 }] })] };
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
    await bang(); fireEvent.click(screen.getByRole("checkbox")); fireEvent.click(nut("Đọc lại tình hình bàn"));
    await screen.findByText("Chưa có bàn sắp phục vụ."); expect(screen.getByText("Đã chọn 0 bàn.")).toBeTruthy();
    fireEvent.click(nut("Đọc lại tình hình bàn")); expect((await screen.findByRole("checkbox")).getAttribute("aria-checked")).toBe("false");
  });
  it("VH-09: Bàn đang phục vụ là mục gập từng bàn, đóng sẵn; tóm tắt thiếu N / đủ món; lưới đếm từ items, tiền nguyên từng bàn", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [...data.sessions, phien(29, "serving", "H", [thu("Bánh cuốn", "Chay", { ordered: 2, served: 2, missing: 0 })])] } }));
    await bang();
    const khoi = screen.getByRole("region", { name: "Bàn đang phục vụ" });
    expect(khoi.querySelector(".vh-sec-head")!.textContent).toBe("Bàn đang phục vụ3 bàn");
    const muc = Array.from(khoi.querySelectorAll("details"));
    expect(muc.map((d) => d.open)).toEqual([false, false, false]);
    expect(muc.map((d) => d.querySelector("summary")!.textContent)).toEqual(["Bàn A + Bthiếu 49", "Bàn Dthiếu 7", "Bàn Hđủ món"]);
    const ab = muc[0];
    expect(Array.from(ab.querySelectorAll(".vh-svc > div")).map((x) => x.textContent)).toEqual(["Đặt91", "Đã ra42", "Còn thiếu49", "Tiền đơn79.123đ", "Tiền bánh đã ra23.123đ"]);
    expect(khoi.querySelector("table")).toBeNull();
    expect(khoi.textContent).not.toContain("Tổng");
  });
  it("sơ đồ đủ bốn trạng thái có hình và chữ, số ô và thứ tự đúng bàn backend; mục gập ghi số bàn", async () => {
    mo(); await bang();
    const khoi = screen.getByRole("region", { name: "Sơ đồ bàn" });
    const muc = khoi.querySelector("details")!;
    expect(muc.open).toBe(false);
    expect(muc.querySelector("summary")!.textContent).toBe("Sơ đồ bàn6 bàn");
    const list = within(khoi).getByRole("list", { name: "Các bàn", hidden: true });
    const rows = within(list).getAllByRole("listitem", { hidden: true }); expect(rows).toHaveLength(6);
    expect(rows.map((r) => r.querySelector("strong")!.textContent)).toEqual(["A", "B", "D", "C", "E", "F"]);
    expect(rows.map((r) => r.querySelector("i")!.textContent + r.querySelector("span")!.textContent)).toEqual(
      ["●Đang phục vụ", "●Đang phục vụ", "●Đang phục vụ", "◆Sắp phục vụ", "◌Đã mở, chưa gọi", "○Còn trống"]);
    expect(Array.from(khoi.querySelectorAll(".vh-legend span")).map((x) => x.textContent)).toEqual(["● Đang phục vụ", "◆ Sắp phục vụ", "◌ Đã mở, chưa gọi", "△ Chờ dọn", "○ Còn trống"]);
  });
  it("lịch sử giữ thứ tự backend, lần thứ theo mốc khác nhau và có người, giờ Việt Nam; tóm tắt đếm lần và bàn", async () => {
    mo(); await bang();
    const khoi = screen.getByRole("region", { name: "Lịch sử phục vụ" });
    expect(Array.from(khoi.querySelectorAll("summary")).map((x) => x.textContent)).toEqual(["Lịch sử đem ra2 lần", "Lịch sử theo bàn1 bàn"]);
    const rows = Array.from(khoi.querySelectorAll('[aria-label="Lịch sử đem ra"] li')).map((li) => li.textContent);
    expect(rows).toEqual(["10:16Bàn A · Món mớiNgười thử · lần 2 của bàn9 cái", "10:16Bàn A · Món cùng lầnNgười thử · lần 2 của bàn9 cái", "09:11Bàn A · Món cũNgười thử · lần 1 của bàn9 cái"]);
    expect(within(khoi).getByText("Lần 1 · 09:11 · Món cũ · 9 cái · Người thử")).toBeTruthy();
    expect(khoi.querySelector("table")).toBeNull();
  });
  it("VH-24: lịch sử ghi lựa chọn backend trả như bản thiết kế, không có lựa chọn thì ghi tên thành phần", async () => {
    const thit = { ...hist("2025-02-03T03:16:40Z", "Bánh cuốn"), filling_option_ids: [7], options: [{ option_group_name: "Nhân", option_name: "Thịt" }] };
    mo(() => ({ status: 200, body: { ...data, serve_history: [thit, hist("2025-02-03T03:16:05Z", "Canh")] } })); await bang();
    const khoi = screen.getByRole("region", { name: "Lịch sử phục vụ" });
    expect(Array.from(khoi.querySelectorAll('[aria-label="Lịch sử đem ra"] li div')).map((d) => d.textContent)).toEqual(
      ["Bàn A · ThịtNgười thử · lần 2 của bàn", "Bàn A · CanhNgười thử · lần 1 của bàn"]);
    expect(within(khoi).getByText("Lần 2 · 10:16 · Thịt · 9 cái · Người thử")).toBeTruthy();
  });
  it("VH-23: hai lần đem ra cùng phút của một bàn vẫn là hai lần, giờ chỉ HH:MM", async () => {
    mo(() => ({ status: 200, body: { ...data, serve_history: [hist("2025-02-03T03:16:40Z", "Lần sau"), hist("2025-02-03T03:16:05Z", "Lần trước")] } })); await bang();
    const khoi = screen.getByRole("region", { name: "Lịch sử phục vụ" });
    expect(Array.from(khoi.querySelectorAll("summary")).map((x) => x.textContent)).toEqual(["Lịch sử đem ra2 lần", "Lịch sử theo bàn1 bàn"]);
    expect(Array.from(khoi.querySelectorAll('[aria-label="Lịch sử đem ra"] li')).map((li) => li.textContent)).toEqual(
      ["10:16Bàn A · Lần sauNgười thử · lần 2 của bàn9 cái", "10:16Bàn A · Lần trướcNgười thử · lần 1 của bàn9 cái"]);
    expect(within(khoi).getByText("Lần 1 · 10:16 · Lần trước · 9 cái · Người thử")).toBeTruthy();
  });
  it.each([['unauthenticated', 'đăng nhập lại'], ['not_on_counter_duty', 'not_on_counter_duty']])("lỗi đầu %s có Alert, không khối dữ liệu", async (code, text) => {
    mo(() => ({ status: 403, body: { code } })); const a = await screen.findByRole("alert");
    expect(a.textContent).toContain("Chưa đọc được tình hình bàn"); expect(a.textContent).toContain(text);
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
  it("dữ liệu rỗng có ba câu rỗng, không lỗi", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: [], empty_tables: [], serve_history: [] } }));
    expect(await screen.findByText("Chưa bàn nào đang phục vụ.")).toBeTruthy(); expect(await screen.findByText("Không có việc chờ.")).toBeTruthy(); expect(screen.getByText("Chưa có bàn sắp phục vụ.")).toBeTruthy(); expect(screen.getByText("Chưa có lần đem ra nào hôm nay.")).toBeTruthy(); expect(screen.queryByRole("alert")).toBeNull();
  });
  it("lỗi đọc lại giữ bản cũ và giờ read_at backend", async () => {
    mo((n) => n === 1 ? { status: 200, body: data } : { status: 403, body: { code: "not_on_counter_duty" } }); await bang(); fireEvent.click(nut("Đọc lại tình hình bàn"));
    expect((await screen.findByRole("alert")).textContent).toContain(`lúc ${new Date(data.read_at).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false })}.`); expect(screen.getByRole("group", { name: "Bàn A + B" })).toBeTruthy();
  });
  it("tiền lấy từ backend hoặc tổng dòng đã chụp, số thành phần đổi không đổi tiền, số tiền không là nút", async () => {
    mo(() => ({ status: 200, body: { ...data, sessions: data.sessions.map((p) => ({ ...p, items: p.items.map((i) => ({ ...i, ordered: 107, served: 101, missing: 6 })) })) } }));
    await bang(); fireEvent.click(nut("Hiện món đã đặt Bàn A + B"));
    const values = Array.from(document.querySelectorAll("td, p, label, dd")).flatMap((el) => el.children.length && el.tagName === "TD" ? [] : el.textContent!.match(/[\d.]+đ/g) ?? []);
    expect(values.length).toBeGreaterThan(5);
    expect(values.every((v) => ["79.123đ", "23.123đ", "46.246đ", "158.246đ", "0đ"].includes(v))).toBe(true);
    expect(screen.getAllByRole("button").every((b) => !/[\d.]+đ/.test(b.textContent!))).toBe(true);
    // VH3-04: người chỉ xem không có nút ghi ở nhóm Bàn đang phục vụ; câu giải thích ô chỉ để xem bỏ cùng chế độ Báo đem ra.
    expect(screen.queryAllByRole("button", { name: /^(Chọn số|Đem ra )/ })).toHaveLength(0);
  });
  it("T-326 A4: Bàn đang phục vụ giữ Canh và Khác chứa giò (đặt / đã ra), không có cột Giò riêng", async () => {
    mo(); await bang();
    const ab = Array.from(screen.getByRole("region", { name: "Bàn đang phục vụ" }).querySelectorAll("details")).find((d) => d.querySelector("summary h3")!.textContent === "Bàn A + B")!;
    const cot = Object.fromEntries(Array.from(ab.querySelectorAll(".vh-svc-cols li")).map((li) => [li.getAttribute("data-cot"), li.querySelector("b")!.textContent]));
    expect(Object.keys(cot)).toEqual(["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Canh", "Khác"]);
    expect(cot["Canh"]).toBe("13 / 6");
    // VH-15: mỗi thứ một chip một dòng — cột Khác ghi tên thứ làm nhãn, số chỉ "đặt / đã ra".
    expect(cot["Khác"]).toBe("13 / 6");
    expect(ab.querySelector('.vh-svc-cols li[data-cot="Khác"] span')!.textContent).toBe("Giò");
    expect(Array.from(ab.querySelectorAll('.vh-svc-cols li[data-cot="Trứng"] span')).every((x) => /^Trứng (tái|chín)$/.test(x.textContent!))).toBe(true);
    expect(Array.from(ab.querySelectorAll(".vh-svc-cols li b")).every((b) => /^\d+\*? \/ \d+$/.test(b.textContent!))).toBe(true);
    expect(cot["Giò"]).toBeUndefined();
  });
});
