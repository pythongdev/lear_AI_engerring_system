// VDB-08 (ADR-188 điểm 2): mỗi lượt gọi một dòng, nút của bàn chỉ ở thẻ, dòng *Làm trước*, *Theo lượt gọi*. Claude, 2026-12-29.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh, HangChoChuQuan } from "../_components/du-lieu-van-hanh";
import { mucBan } from "../_components/buoc-ban";
import { lamTruoc } from "../_components/lam-truoc";
import Page from "./page";

afterEach(cleanup);
type Phien = BangVanHanh["sessions"][number];
type Luot = Phien["rounds"][number];
type DonCho = HangChoChuQuan["orders"][number];
const NGAY = "2026-12-29", LUC = "2026-12-29T01:40:00Z"; // 08:40 giờ quán
const luc = (phut: number) => new Date(Date.parse(LUC) - phut * 60_000).toISOString().replace(".000", "");
const thit = (ordered: number, served = 0): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered, served, missing: ordered - served });
const dong = (item_name: string, quantity: number, is_takeaway = false): Luot["lines"][number] => ({ item_name, quantity, unit_price_vnd: 5000, line_total_vnd: 5000 * quantity, components: [], options: [], is_takeaway });
const luot = (id: number, round_no: number, phut: number, them: Partial<Luot> = {}): Luot => ({ sales_order_id: id, round_no, created_at: luc(phut), status: "in_kitchen", urgent_since: null, lines: [dong("Bánh cuốn thịt", 4)], items: [thit(4)], total_vnd: 20000, ...them });
const phien = (id: number, rounds: Luot[], them: Partial<Phien> = {}): Phien => {
  const items = rounds.filter((r) => r.status !== "awaiting_counter").flatMap((r) => r.items);
  const gom = items.length ? [thit(items.reduce((n, i) => n + i.ordered, 0), items.reduce((n, i) => n + i.served, 0))] : [];
  return { table_session_id: id, session_status: gom.length ? "serving" : "open", service_group: !gom.length ? "no_order" : gom[0].served ? "serving" : "waiting", tables: [{ dining_table_id: id, label: String(id) }],
    order_total_vnd: 40000, served_amount_vnd: 40000, items: gom, lines: [], lines_total_vnd: 40000, first_ordered_at: gom.length ? rounds[0].created_at : null, rounds, opened_at: luc(60), arrived_at: rounds[0]?.created_at ?? null, unserved_since: null, awaiting_payment_since: null, cuts: [], ...them };
};
const cho = (id: number, ban: number | null, phut: number, them: Partial<DonCho> = {}): DonCho => ({ sales_order_id: id, channel_code: ban === null ? "pickup" : "qr_table", dining_table_id: ban, created_at: luc(phut), customer_phone: null, customer_needed_at: null, total_vnd: 21000,
  lines: [dong("Bánh cuốn trứng", 3)], items: [thit(3)], ...them });
const xep = (sales_order_id: number, table_session_id: number | null, phut: number, them: Partial<BangVanHanh["queue"][number]> = {}): BangVanHanh["queue"][number] => ({ sales_order_id, channel_code: table_session_id ? "qr_table" : "pickup", table_session_id, round_no: table_session_id ? 1 : null, arrived_at: luc(phut), sent_at: luc(phut), urgent_since: null, ...them });
const bang = (sessions: Phien[], them: Partial<BangVanHanh> = {}): BangVanHanh => ({ sale_date: NGAY, read_at: LUC, sessions, empty_tables: [], queue: [], cleaning_tables: [], serve_history: [], ...them });
const viecTram = (id: number, don: number, status: string, tram = "trang_banh", ban: number | null = 1) => ({ station_job_id: id, station_code: tram, dining_table_id: ban, status, order_status: "in_kitchen", transferable: false, component_name: "Bánh cuốn", sales_order_id: don, menu_component_id: 81, filling_option_ids: [11], wrong_make_note_id: null, production_batch_id: null });
const hangSX = (ban: number, made: number, missing = made) => ({ station_code: "trang_banh", menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], ordered: missing, pending: missing - made, made, served: 0, missing, parts: [{ dining_table_id: ban, sales_order_id: null, ordered: missing, pending: missing - made, made, served: 0, missing, takeaway_missing: 0 }] });
type TraLoi = { status: number; body?: unknown };
function mo({ b, don = [], lam = [], viec = [], sx = [], ban = [], ghi = () => ({ status: 200, body: {} }), quyen = true }: {
  b: () => BangVanHanh | null; don?: DonCho[] | (() => DonCho[]); lam?: unknown[]; viec?: unknown[] | (() => unknown[]); sx?: unknown[] | (() => unknown[]); ban?: unknown[] | (() => unknown[]); ghi?: (g: GoiDen) => TraLoi; quyen?: boolean;
}) {
  const lay = <T,>(x: T[] | (() => T[])) => typeof x === "function" ? x() : x;
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") return ghi(g);
    if (g.path === "/counter/queue") return { status: 200, body: { read_at: LUC, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: lay(don), active_orders: lam } };
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "Quầy", role_code: "nhan_vien", is_owner: false, must_change_password: false, counter_duty_id: quyen ? 3 : null } };
    if (g.path === "/service-board") { const x = b(); return x ? { status: 200, body: x } : { status: 500, body: { code: "internal" } }; }
    if (g.path === "/counter/station-jobs") return { status: 200, body: { jobs: lay(viec) } };
    if (g.path === "/production-board") return { status: 200, body: { read_at: LUC, poll_interval_seconds: 20, rows: lay(sx) } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: lay(ban) } };
    return { status: 404, body: { code: "not_found" } };
  });
}
const vung = async () => within(await screen.findByRole("region", { name: "Từng bàn" }));
const the = async (ten: string | RegExp) => within(await (await vung()).findByRole("group", { name: ten }));
const cacLuot = async (ban: string) => (await the(new RegExp(`^${ban}`))).getByRole("list", { name: `Các lượt gọi của ${ban}` });
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const viecKhac = async (ban: string) => { fireEvent.click(await (await vung()).findByRole("button", { name: `Việc khác của ${ban}` })); return within(await screen.findByRole("dialog", { name: `${ban} · việc khác` })); };
const tenViec = (d: ReturnType<typeof within>) => d.getAllByRole("listitem").map((x: HTMLElement) => x.querySelector("b")!.textContent);

describe("VDB-08 A1: mỗi lượt một dòng trên thẻ bàn", () => {
  const p = () => phien(1, [luot(11, 1, 30, { items: [thit(4, 1)], lines: [dong("Bánh cuốn thịt", 4, true)], urgent_since: luc(3) }), luot(12, 2, 9, { status: "awaiting_counter", items: [thit(3)] })]);
  it("lượt chờ duyệt đứng trên có Duyệt, Cộng thử, Từ chối; lượt đã duyệt nói còn thiếu gì; đủ chữ Gọi thêm, Gói mang về, Gấp và giờ gửi", async () => {
    mo({ b: () => bang([p()]), don: [cho(12, 1, 9)] });
    await screen.findByRole("button", { name: "Duyệt lượt 2 của Bàn 01" });
    const [hai, mot] = within(await cacLuot("Bàn 01")).getAllByRole("listitem");
    expect(hai.textContent).toContain("Lượt 2, 08:31"); expect(hai.textContent).toContain("Gọi thêm"); expect(hai.textContent).toContain("Chờ duyệt");
    expect(hai.textContent).toContain("21.000đ"); expect(hai.textContent).toContain("3 bánh cuốn trứng");
    expect(within(hai).getAllByRole("button").map((x) => x.textContent)).toEqual(["Duyệt", "Cộng thử", "Từ chối"]);
    expect(mot.textContent).toContain("Lượt 1, 08:10"); expect(mot.textContent).toContain("Lượt đầu"); expect(mot.textContent).toContain("Gấp");
    expect(mot.textContent).toContain("Gói mang về"); expect(mot.textContent).toContain("còn 3 cái"); expect(mot.textContent).toContain("Còn thiếu: 3 thịt");
    expect(within(mot).queryAllByRole("button")).toHaveLength(0);
  });
  it("chỉ một món gói mang về thì ghi ngay món ấy, không dán nhãn cả lượt", async () => {
    mo({ b: () => bang([phien(1, [luot(11, 1, 30, { lines: [dong("Bánh cuốn thịt", 2), dong("Giò", 1, true)] })])]) });
    const l = await cacLuot("Bàn 01");
    expect(l.textContent).toContain("1 giò (gói mang về)"); expect(l.querySelector(".vh-badge + .vh-badge")).toBeNull();
  });
  it("ba lượt còn thiếu hiện hai, nói còn mấy lượt; Hiện chi tiết bày đủ cả lượt đã ra đủ", async () => {
    mo({ b: () => bang([phien(1, [luot(11, 1, 30, { items: [thit(4, 4)] }), luot(12, 2, 20), luot(13, 3, 10), luot(14, 4, 5)])]) });
    const t = await the("Bàn 01");
    expect(within(await cacLuot("Bàn 01")).getAllByRole("listitem").map((x) => x.getAttribute("aria-label"))).toEqual(["Lượt 2 của Bàn 01", "Lượt 3 của Bàn 01"]);
    expect(t.getByText("Còn 1 lượt nữa chưa ra đủ · Lượt 1 đã ra đủ")).toBeTruthy();
    fireEvent.click(t.getByRole("button", { name: "Hiện chi tiết Bàn 01" }));
    expect(within(await cacLuot("Bàn 01")).getAllByRole("listitem")).toHaveLength(4);
  });
  it("Từ chối hỏi lại, xác nhận thì gửi đúng đơn một lần; kết quả hiện ở thẻ. Người chỉ được xem chỉ có Cộng thử", async () => {
    const g = mo({ b: () => bang([p()]), don: [cho(12, 1, 9)] });
    fireEvent.click(await screen.findByRole("button", { name: "Từ chối lượt 2 của Bàn 01" }));
    const d = within(await screen.findByRole("dialog", { name: "Từ chối lượt 2 của Bàn 01" }));
    expect(posts(g)).toEqual([]);
    const nut = d.getByRole("button", { name: "Xác nhận từ chối" }); fireEvent.click(nut); fireEvent.click(nut);
    expect((await screen.findByRole("status", { name: "Kết quả ở Bàn 01" })).textContent).toBe("Đã từ chối lượt 2 của Bàn 01.");
    expect(posts(g).map((x) => x.path)).toEqual(["/orders/12/rejection"]);
    cleanup();
    mo({ b: () => bang([p()]), don: [cho(12, 1, 9)], quyen: false });
    await screen.findByRole("button", { name: "Cộng thử lượt 2 của Bàn 01" });
    expect((await the("Bàn 01")).getAllByRole("button").map((x) => x.textContent!.replace(/ · .*/, ""))).toEqual(["Cộng thử", "Hiện chi tiết"]);
  });
});

describe("VDB-08 A2, A3: một nút chính, việc ít gặp ở Việc khác, đem ra cả bàn hay một lượt", () => {
  const hai = (them: Partial<Phien> = {}) => phien(1, [luot(11, 1, 30, { items: [thit(4, 1)] }), luot(12, 2, 9, { urgent_since: luc(2) })], them);
  it("Việc khác chỉ kê việc đã có cửa ghi, đúng từng việc của bàn đang ra món", async () => {
    mo({ b: () => bang([hai()]), sx: [hangSX(1, 2, 7)] });
    await screen.findByRole("button", { name: "Đem ra 2 cái cho Bàn 01: 2 thịt" });
    expect(tenViec(await viecKhac("Bàn 01"))).toEqual(["Chọn số đem ra", "Báo bếp xong", "Gọi hộ thêm món", "Làm gấp lượt 1", "Bỏ gấp lượt 2", "Tính tiền"]);
  });
  it("Báo bếp xong từ Việc khác mở ngăn báo bếp của đúng bàn, đóng thì focus về nút Việc khác", async () => {
    mo({ b: () => bang([hai()]), sx: [hangSX(1, 2, 7)] });
    await screen.findByRole("button", { name: /^Đem ra 2 cái/ });
    fireEvent.click((await viecKhac("Bàn 01")).getByRole("button", { name: /^Báo bếp xong/ }));
    const d = within(await screen.findByRole("dialog", { name: "Bàn 01 · báo bếp xong" }));
    fireEvent.click(d.getAllByRole("button", { name: "Đóng" })[0]);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Việc khác của Bàn 01" })));
  });
  it("đem ra đúng một lượt: số bếp xong lấy từ việc của lượt ấy, gửi sales_order_id, không gửi mã bàn", async () => {
    const g = mo({ b: () => bang([hai()]), viec: [viecTram(1, 11, "made"), viecTram(2, 12, "made"), viecTram(3, 12, "made"), viecTram(4, 12, "pending"), viecTram(5, 12, "pending")], sx: [hangSX(1, 3, 7)] });
    fireEvent.click((await viecKhac("Bàn 01")).getByRole("button", { name: /^Chọn số đem ra/ }));
    const d = within(await screen.findByRole("dialog", { name: "Bàn 01 · chọn số đem ra" }));
    expect(within(d.getByRole("group", { name: "Đem ra cho" })).getAllByRole("button").map((x) => [x.textContent, x.getAttribute("aria-pressed")])).toEqual([["Cả bàn", "true"], ["Lượt 1", "false"], ["Lượt 2", "false"]]);
    fireEvent.click(d.getByRole("button", { name: "Lượt 2" }));
    const so = within(await d.findByRole("group", { name: "Thịt: số đem ra" }));
    expect(so.getAllByRole("button").map((x) => x.textContent)).toEqual(["0", "1", "2"]);
    fireEvent.click(so.getByRole("button", { name: "2" })); const nut = d.getByRole("button", { name: "Đem ra 2 cái" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect((await screen.findByRole("status", { name: "Kết quả đem ra" })).textContent).toBe("Đã ghi đem ra 2 cái cho Bàn 01, lượt 2: 2 thịt.");
    await waitFor(() => { const i = g.findIndex((x) => x.path === "/served-marks"); for (const duong of ["/counter/station-jobs", "/production-board", "/service-board"]) expect(g.slice(i).some((x) => x.path === duong)).toBe(true); });
    expect(posts(g)).toEqual([{ method: "POST", path: "/served-marks", body: { sales_order_id: 12, items: [{ station_code: "trang_banh", menu_component_id: 81, filling_option_ids: [11], quantity: 2 }] } }]);
  });
  it("bàn ghép ghi theo từng lượt ngay ở thẻ: không có Cả bàn, mở sẵn lượt đầu còn thiếu", async () => {
    const g = mo({ b: () => bang([hai({ tables: [{ dining_table_id: 1, label: "1" }, { dining_table_id: 2, label: "2" }] })]), viec: [viecTram(1, 11, "made", "trang_banh", 2)], sx: [hangSX(2, 1, 7)] });
    fireEvent.click(await (await vung()).findByRole("button", { name: "Đem ra Bàn 01 + 02" }));
    const d = within(await screen.findByRole("dialog", { name: "Bàn 01 + 02 · chọn số đem ra" }));
    expect(d.queryByRole("button", { name: "Cả bàn" })).toBeNull();
    fireEvent.click(within(await d.findByRole("group", { name: "Thịt: số đem ra" })).getByRole("button", { name: "1" }));
    fireEvent.click(d.getByRole("button", { name: "Đem ra 1 cái" }));
    await waitFor(() => expect(posts(g).map((x) => (x.body as { sales_order_id: number }).sales_order_id)).toEqual([11]));
  });
  it("Làm gấp và Bỏ gấp một lượt của bàn gọi đúng cửa của đúng đơn (A5)", async () => {
    const g = mo({ b: () => bang([hai()]) });
    fireEvent.click((await viecKhac("Bàn 01")).getByRole("button", { name: /^Làm gấp lượt 1/ }));
    expect((await screen.findByRole("status", { name: "Kết quả đánh dấu gấp" })).textContent).toBe("Đã đánh dấu gấp lượt 1 của Bàn 01.");
    fireEvent.click((await viecKhac("Bàn 01")).getByRole("button", { name: /^Bỏ gấp lượt 2/ }));
    await waitFor(() => expect(screen.getByRole("status", { name: "Kết quả đánh dấu gấp" }).textContent).toBe("Đã bỏ gấp lượt 2 của Bàn 01."));
    expect(posts(g)).toEqual([{ method: "POST", path: "/orders/11/urgency", body: { reason: "staff" } }, { method: "POST", path: "/orders/12/urgency/clearing", body: undefined }]);
  });
  it("cửa đem ra từ chối khi bấm Đem ra N ở thẻ: lời hiện ngay ở thẻ, không báo đã ghi", async () => {
    mo({ b: () => bang([hai()]), sx: [hangSX(1, 2, 7)], ghi: () => ({ status: 409, body: { code: "served_quantity_exceeds_made", message: "x" } }) });
    fireEvent.click(await screen.findByRole("button", { name: /^Đem ra 2 cái/ }));
    expect((await screen.findByRole("status", { name: "Kết quả ở Bàn 01" })).textContent).toContain("Số ra bàn vượt số đã làm");
    expect(screen.queryByRole("status", { name: "Kết quả đem ra" })).toBeNull();
  });
  it("bảng bàn mới hơn hàng chờ và thẻ đang bày lượt chờ duyệt: Tính tiền phải hỏi, chưa gửi gì", async () => {
    const p = phien(1, [luot(11, 1, 30, { items: [thit(4, 4)] }), luot(12, 2, 1, { status: "awaiting_counter" })]);
    const g = mo({ b: () => bang([p], { read_at: luc(-1) }), don: [] });
    await screen.findByRole("button", { name: "Duyệt lượt 2 của Bàn 01" });
    fireEvent.click(await screen.findByRole("button", { name: "Tính tiền Bàn 01" }));
    const d = within(await screen.findByRole("dialog", { name: "Bàn 01 · tính tiền" }));
    expect(d.getByText("Còn 1 lượt khách gửi mà quán chưa trả lời.")).toBeTruthy(); expect(posts(g)).toEqual([]);
    fireEvent.click(d.getByRole("button", { name: "Không nhận, tính tiền luôn" }));
    await waitFor(() => expect(posts(g).map((x) => x.path)).toEqual(["/orders/12/rejection", "/table-sessions/1/bill-request"]));
  });
  it("Danh sách có lượt chờ thì nút nhanh là Xem đơn, đưa tới thẻ chứ không duyệt", async () => {
    const g = mo({ b: () => bang([hai()]), don: [cho(13, 1, 2)] });
    await screen.findByRole("button", { name: "Duyệt đơn 13 của Bàn 01" });
    fireEvent.click((await vung()).getByRole("button", { name: "Danh sách" }));
    fireEvent.click((await vung()).getByRole("button", { name: "Xem đơn của Bàn 01" }));
    await waitFor(() => expect(document.activeElement?.id).toBe("vh-ban-1"));
    expect(posts(g)).toEqual([]);
  });
});

describe("VDB-08 A4: Làm trước", () => {
  const lam = (...ds: [number, number][]) => ds.flatMap(([don, n]) => Array.from({ length: n }, (_, i) => viecTram(don * 10 + i, don, "made"))) as unknown as Parameters<typeof lamTruoc>[2];
  const muc = (ds: Phien[], don: DonCho[] = [], donDep: { ban: number; phut: number }[] = []) => mucBan(ds, donDep.map((x) => ({ dining_table_id: x.ban, label: String(x.ban), state: "needs_cleaning" })) as Parameters<typeof mucBan>[1], don, NGAY, { donDep: donDep.map((x) => ({ dining_table_id: x.ban, closed_at: luc(x.phut) })) });
  const gon = (x: ReturnType<typeof lamTruoc>) => x && [x.m.nhan, x.viec, x.bam];
  const hai = [phien(1, [luot(11, 1, 30)]), phien(2, [luot(21, 1, 20)])];
  it("theo đầu hàng chờ: lượt đầu hàng có món bếp đã xong, bếp chưa xong gì thì sang lượt sau", () => {
    const q = [xep(11, 1, 30), xep(21, 2, 20)];
    expect(gon(lamTruoc(muc(hai), q, lam([11, 3], [21, 4]), NGAY))).toEqual(["Bàn 01", "đem ra 3 cái của lượt 1", true]);
    expect(gon(lamTruoc(muc(hai), q, lam([21, 4]), NGAY))).toEqual(["Bàn 02", "đem ra 4 cái của lượt 1", true]);
    expect(gon(lamTruoc(muc(hai), q, [], NGAY))).toEqual(["Bàn 01", "lượt 1 chờ bếp, còn 4 cái", false]);
    expect(gon(lamTruoc(muc(hai), q, undefined, NGAY))).toEqual(["Bàn 01", "lượt 1, chưa đọc được bếp xong mấy cái", false]);
  });
  it("so với duyệt, thu tiền, dọn bàn thì ai đợi lâu hơn đứng trước; lượt gấp có món bếp xong đứng đầu", () => {
    const thu = phien(3, [luot(31, 1, 50, { items: [thit(4, 4)] })], { session_status: "awaiting_payment", awaiting_payment_since: luc(25) });
    const m = muc([...hai, thu], [cho(22, 2, 22)], [{ ban: 4, phut: 24 }]), q = [xep(11, 1, 23), xep(21, 2, 20)];
    expect(gon(lamTruoc(m, q, lam([11, 3]), NGAY))).toEqual(["Bàn 03", "thu tiền", true]);
    const m2 = muc(hai, [cho(22, 2, 22)], [{ ban: 4, phut: 24 }]);
    expect(gon(lamTruoc(m2, q, lam([11, 3]), NGAY))).toEqual(["Bàn 04", "dọn bàn", true]);
    expect(gon(lamTruoc(muc(hai, [cho(22, 2, 22)]), q, [], NGAY))).toEqual(["Bàn 02", "duyệt đơn 22, 3 cái", true]);
    expect(gon(lamTruoc(m, [xep(21, 2, 20, { urgent_since: luc(1) }), xep(11, 1, 23)], lam([11, 3], [21, 4]), NGAY))).toEqual(["Bàn 02", "đem ra 4 cái của lượt 1", true]);
  });
  it("lượt gấp bếp chưa làm xong gì thì không kéo lượt khác của cùng bàn lên đầu", () => {
    const b1 = phien(1, [luot(11, 1, 30), luot(12, 2, 5, { urgent_since: luc(1) })]), thu = phien(2, [luot(21, 1, 60, { items: [thit(4, 4)] })], { session_status: "awaiting_payment", awaiting_payment_since: luc(40) });
    const q = [xep(12, 1, 5, { round_no: 2, urgent_since: luc(1) }), xep(11, 1, 30)];
    expect(gon(lamTruoc(muc([b1, thu]), q, lam([11, 4]), NGAY))).toEqual(["Bàn 02", "thu tiền", true]);
    const x = lamTruoc(muc([b1]), q, lam([11, 4]), NGAY)!;
    expect(gon(x)).toEqual(["Bàn 01", "đem ra 4 cái của lượt 1", true]); expect(x.tu).toBe(luc(30));
  });
  it("bỏ qua việc cũ của bàn bỏ quên và đơn web; không còn gì thì null", () => {
    const lau = 3 * 24 * 60, cu = phien(5, [luot(51, 1, lau)]);
    expect(lamTruoc(muc([cu], [cho(52, 5, lau - 5)]), [xep(90, null, 40)], lam([51, 4]), NGAY)).toBeNull();
    const cuThu = phien(6, [luot(61, 1, lau, { items: [thit(4, 4)] })], { session_status: "awaiting_payment", awaiting_payment_since: luc(lau) });
    expect(lamTruoc(muc([cuThu]), [], [], NGAY)).toBeNull();
    expect(lamTruoc([], [], undefined, NGAY)).toBeNull();
  });
  it("khách mới ngồi vào bàn bỏ quên: lượt chờ duyệt hôm nay và lượt hôm nay trong hàng vẫn được nêu", () => {
    const lau = 14 * 24 * 60;
    expect(gon(lamTruoc(muc([phien(3, [luot(31, 1, lau)])], [cho(32, 3, 9)]), [], [], NGAY))).toEqual(["Bàn 03", "duyệt đơn 32, 3 cái", true]);
    const ban = phien(3, [luot(31, 1, lau), luot(32, 2, 9)]);
    expect(gon(lamTruoc(muc([ban]), [xep(32, 3, 9, { round_no: 2 })], lam([31, 4], [32, 2]), NGAY))).toEqual(["Bàn 03", "đem ra 2 cái của lượt 2", true]);
  });
  it("chưa đọc được bàn chờ dọn thì không nói là hết việc; người chỉ xem không có dòng này", async () => {
    mo({ b: () => bang([]), ban: () => { throw new TypeError("Failed to fetch"); } });
    expect(await screen.findByText("Chưa đọc được bàn chờ dọn, nên chưa biết còn việc không.", undefined, { timeout: 9000 })).toBeTruthy();
    cleanup();
    const g = mo({ b: () => bang(hai, { queue: [xep(11, 1, 30)] }), quyen: false });
    await the(/^Bàn 01/); expect(document.querySelector(".vh-lam-truoc")).toBeNull();
    expect(g.some((x) => x.path === "/counter/station-jobs")).toBe(false);
  }, 12000);
  it("trên trang: nêu bàn, việc, số cái, đã đợi; chạm là tới thẻ; làm xong thì sang việc kế tiếp, hết thì nói hết", async () => {
    let buoc = 0;
    const g = mo({ b: () => bang(buoc ? [phien(1, [luot(11, 1, 30, { items: [thit(4, 4)] })]), ...(buoc === 1 ? [hai[1]] : [])] : hai, { queue: buoc === 0 ? [xep(11, 1, 30), xep(21, 2, 20)] : buoc === 1 ? [xep(21, 2, 20)] : [] }),
      viec: () => [...(buoc === 0 ? [11] : []), ...(buoc < 2 ? [21] : [])].flatMap((d) => [1, 2, 3, 4].map((i) => viecTram(d * 10 + i, d, "made"))), sx: () => buoc === 0 ? [hangSX(1, 4), hangSX(2, 4)] : buoc === 1 ? [hangSX(2, 4)] : [], ghi: () => { buoc += 1; return { status: 200, body: { station_job_ids: [], completed_order_ids: [] } }; } });
    const nut = await screen.findByRole("button", { name: /^Làm trước: Bàn 01/ });
    expect(nut.textContent).toBe("Làm trước: Bàn 01đem ra 4 cái của lượt 1, đã đợi 30 phút");
    fireEvent.click(nut); await waitFor(() => expect(document.activeElement?.id).toBe("vh-ban-1"));
    fireEvent.click(screen.getByRole("button", { name: /^Đem ra 4 cái cho Bàn 01/ }));
    expect((await screen.findByRole("button", { name: /^Làm trước: Bàn 02/ })).textContent).toContain("đem ra 4 cái của lượt 1, đã đợi 20 phút");
    await waitFor(() => expect((screen.getByRole("button", { name: /^Đem ra 4 cái cho Bàn 02/ }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: /^Đem ra 4 cái cho Bàn 02/ }));
    expect(await screen.findByText("Không bàn nào đang chờ quán.")).toBeTruthy();
    expect(posts(g)).toHaveLength(2);
  });
});

describe("VDB-08 A5: Theo lượt gọi", () => {
  const b = () => bang([phien(1, [luot(11, 1, 30, { items: [thit(4, 1)] }), luot(12, 2, 9)]), phien(2, [luot(21, 1, 20, { urgent_since: luc(1) })])],
    { queue: [xep(21, 2, 20, { urgent_since: luc(1) }), xep(11, 1, 30), xep(12, 1, 9, { round_no: 2 }), xep(90, null, 15)] });
  const lam = [{ sales_order_id: 90, channel_code: "pickup", status: "in_kitchen", customer_needed_at: null, urgent_since: null, unserved_jobs: 2, pending_jobs: 2, created_at: luc(15), customer_phone: null, total_vnd: 7000, prepaid_vnd: 0, lines: [], items: [] }];
  const moHang = async () => { fireEvent.click(await (await vung()).findByRole("button", { name: /^Theo lượt gọi/ })); return within(await screen.findByRole("list", { name: "Hàng chờ theo lượt gọi" })); };
  it("đúng thứ tự backend, có cả đơn web; lượt bếp xong thì Đem ra, chưa xong thì Chờ bếp", async () => {
    const g = mo({ b, lam, viec: [viecTram(1, 11, "made"), viecTram(2, 12, "pending")] });
    const h = await moHang();
    expect((await vung()).getByRole("button", { name: /^Theo lượt gọi/ }).textContent).toBe("Theo lượt gọi 4");
    expect(h.getAllByRole("listitem").map((x) => x.getAttribute("aria-label"))).toEqual(["lượt 1 của Bàn 02", "lượt 1 của Bàn 01", "lượt 2 của Bàn 01", "đơn 90"]);
    await h.findByRole("button", { name: "Đem ra lượt 1 của Bàn 01" });
    expect((h.getByRole("button", { name: "lượt 2 của Bàn 01: chờ bếp" }) as HTMLButtonElement).disabled).toBe(true);
    const web = h.getAllByRole("listitem")[3];
    expect(web.textContent).toContain("Khách đến lấy"); expect(web.textContent).toContain("bếp còn 2 việc");
    expect(within(web).getAllByRole("button").map((x) => x.getAttribute("aria-label"))).toEqual(["Tới đơn 90"]);
    fireEvent.click(h.getByRole("button", { name: "Đem ra lượt 1 của Bàn 01" }));
    const d = within(await screen.findByRole("dialog", { name: "Bàn 01 · chọn số đem ra" }));
    expect(d.getByRole("button", { name: "Lượt 1" }).getAttribute("aria-pressed")).toBe("true");
    expect(posts(g)).toEqual([]);
  });
  it("Tới đơn của đơn web đưa focus tới đơn ấy ở Đơn đang làm, nhóm đang ẩn thì tới đầu khối", async () => {
    mo({ b, lam }); const h = await moHang();
    fireEvent.click(h.getByRole("button", { name: "Tới đơn 90" }));
    // jsdom không tính bố cục nên `offsetParent` luôn null: đi nhánh nhóm đang ẩn.
    await waitFor(() => expect(document.activeElement?.id).toBe("vh-viec"));
  });
  it("bàn bỏ quên có khách mới: lượt hôm nay ở trong hàng, chỉ đếm lượt cũ là đứng ngoài", async () => {
    mo({ b: () => bang([phien(5, [luot(51, 1, 3 * 24 * 60), luot(52, 2, 9)])], { queue: [xep(52, 5, 9, { round_no: 2 })] }) });
    const h = await moHang();
    expect(h.getAllByRole("listitem").map((x) => x.getAttribute("aria-label"))).toEqual(["lượt 2 của Bàn 05"]);
    expect((await vung()).getByRole("button", { name: /^Lượt cũ của Bàn 05/ }).textContent).toContain("Còn 1 lượt chưa ra đủ từ 26/12");
  });
  it("Gấp và Bỏ gấp ngay trong hàng", async () => {
    const g = mo({ b, lam }); const h = await moHang();
    fireEvent.click(h.getByRole("button", { name: "Bỏ gấp lượt 1 của Bàn 02" }));
    await waitFor(() => expect(posts(g).map((x) => x.path)).toEqual(["/orders/21/urgency/clearing"]));
    await waitFor(() => expect((h.getByRole("button", { name: "Gấp lượt 2 của Bàn 01" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(h.getByRole("button", { name: "Gấp lượt 2 của Bàn 01" }));
    await waitFor(() => expect(posts(g)[1]).toEqual({ method: "POST", path: "/orders/12/urgency", body: { reason: "staff" } }));
  });
  it("hàng rỗng thì nói mọi lượt đã ra đủ; bàn bỏ quên còn thiếu đứng ngoài hàng và dẫn tới thẻ", async () => {
    mo({ b: () => bang([phien(5, [luot(51, 1, 3 * 24 * 60)])], { queue: [] }) });
    fireEvent.click(await (await vung()).findByRole("button", { name: /^Theo bàn/ }));
    const v = await vung(); const nut = v.queryByRole("button", { name: /^Theo lượt gọi/ })!; fireEvent.click(nut);
    expect(v.getByText("Mọi lượt đã ra đủ.")).toBeTruthy();
    fireEvent.click(v.getByRole("button", { name: /^Lượt cũ của Bàn 05 không xếp vào hàng/ }));
    await waitFor(() => expect(document.activeElement?.id).toBe("vh-ban-5"));
  });
});

describe("VDB-08 A6", () => {
  it("bảng bàn lỗi mà hàng chờ đọc được: vẫn duyệt được lượt của bàn và vẫn báo dọn bàn được", async () => {
    const g = mo({ b: () => null, don: [cho(12, 1, 9)], ban: [{ dining_table_id: 1, label: "1", state: "in_session" }, { dining_table_id: 4, label: "4", state: "needs_cleaning" }] });
    fireEvent.click(await screen.findByRole("button", { name: "Duyệt đơn 12" }));
    await waitFor(() => expect(posts(g).map((x) => x.path)).toEqual(["/orders/12/approval"]));
    fireEvent.click(await screen.findByRole("button", { name: "Đã dọn Bàn 04" }));
    expect((await screen.findByRole("status", { name: "Kết quả dọn bàn" })).textContent).toBe("Bàn 04 đã dọn, bàn trống lại.");
    expect(posts(g)[1].path).toBe("/dining-tables/4/cleaning");
  });
  it("một bàn từ duyệt tới dọn, mọi nút đều bấm ở thẻ và ngăn của thẻ", async () => {
    let b = 0; // 0 chờ duyệt · 1 đã duyệt · 2 bếp xong · 3 đủ món · 4 chờ trả tiền · 5 chờ dọn · 6 trống
    const cua: [RegExp, number][] = [[/approval$/, 1], [/production-batches$/, 2], [/served-marks$/, 3], [/bill-request$/, 4], [/closing$/, 5], [/cleaning$/, 6]];
    const p = () => phien(1, [luot(11, 1, 9, b === 0 ? { status: "awaiting_counter" } : { items: [thit(4, b >= 3 ? 4 : 0)] })], b === 4 ? { session_status: "awaiting_payment", awaiting_payment_since: luc(0) } : {});
    const g = mo({ b: () => bang(b < 5 ? [p()] : [], { empty_tables: b < 5 ? [] : [{ dining_table_id: 1, label: "1" }], cleaning_tables: b === 5 ? [{ dining_table_id: 1, closed_at: luc(0) }] : [], queue: b === 1 || b === 2 ? [xep(11, 1, 9)] : [] }),
      don: () => b === 0 ? [cho(11, 1, 9)] : [], viec: () => [1, 2, 3, 4].map((i) => viecTram(i, 11, b >= 2 ? "made" : "pending")), sx: () => b === 2 ? [hangSX(1, 4)] : [], ban: () => [{ dining_table_id: 1, label: "1", state: b === 5 ? "needs_cleaning" : b === 6 ? "empty" : "in_session" }],
      ghi: (x) => { b = cua.find(([k]) => k.test(x.path))![1]; return { status: 200, body: { due_vnd: 20000, station_job_ids: [], completed_order_ids: [] } }; } });
    const bam = async (ten: RegExp) => { const n = () => within(document.getElementById("vh-tung-ban")!).getByRole("button", { name: ten }) as HTMLButtonElement; await waitFor(() => expect(n().disabled).toBe(false)); fireEvent.click(n()); };
    await screen.findByRole("region", { name: "Từng bàn" });
    await bam(/^Duyệt lượt 1 của Bàn 01$/);
    await bam(/^Bắt đầu phục vụ Bàn 01$/);
    const bep = within(await screen.findByRole("dialog", { name: "Bàn 01 · bắt đầu phục vụ" }));
    fireEvent.click(await bep.findByRole("button", { name: "Bếp xong 4 Thịt · Tráng bánh" }));
    await bep.findByRole("status", { name: "Kết quả bếp làm xong" });
    fireEvent.click(bep.getAllByRole("button", { name: "Đóng" })[0]);
    await bam(/^Đem ra 4 cái cho Bàn 01/);
    await bam(/^Tính tiền Bàn 01$/);
    await bam(/^Thu tiền Bàn 01$/);
    const thu = within(await screen.findByRole("dialog", { name: "Bàn 01 · thu tiền" }));
    fireEvent.click(thu.getByRole("button", { name: "Tất cả tiền mặt" })); fireEvent.click(thu.getByRole("button", { name: "Xác nhận đã thu" }));
    await bam(/^Đã dọn Bàn 01$/);
    expect(await screen.findByText("Chưa có bàn nào đang mở.")).toBeTruthy();
    expect(posts(g).map((x) => x.path)).toEqual(["/orders/11/approval", "/production-batches", "/served-marks", "/table-sessions/1/bill-request", "/table-sessions/1/closing", "/dining-tables/1/cleaning"]);
  });
});
