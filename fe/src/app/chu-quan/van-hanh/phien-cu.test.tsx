// VDB-10 (ADR-188 điểm 6) — nút *Xử lý phiên cũ* của bàn bỏ quên. Claude, 2026-12-29.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
type Phien = BangVanHanh["sessions"][number];
type TraLoi = { status: number; body?: unknown };
const DOC = "2026-12-29T01:40:00Z", XUA = "2026-12-15T01:00:00Z", NAY = "2026-12-29T01:10:00Z";
const thit = (ordered: number, served: number): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered, served, missing: ordered - served });
const luot = (id: number, so: number, luc: string, them: Partial<Phien["rounds"][number]> = {}): Phien["rounds"][number] => ({ sales_order_id: id, round_no: so, created_at: luc, status: "in_kitchen", urgent_since: null, lines: [], items: [thit(4, 0)], total_vnd: 20000, ...them });
const phien = (id: number, luc: string, them: Partial<Phien> = {}): Phien => ({ table_session_id: id, session_status: "serving", service_group: "serving", tables: [{ dining_table_id: id, label: String(id) }], order_total_vnd: 480000, served_amount_vnd: 111000,
  items: [thit(40, 28)], lines: [], lines_total_vnd: 480000, first_ordered_at: luc, rounds: [luot(id * 10 + 1, 1, luc)], opened_at: luc, arrived_at: luc, unserved_since: luc, awaiting_payment_since: null, cuts: [], ...them });
const loi = (status: number, code: string): TraLoi => ({ status, body: { code, message: "x" } });
function mo({ ds = [phien(3, XUA), phien(5, NAY)], quyen = true, cho = [] as unknown[], hang = 200, made = 0, ghi = (g: GoiDen): TraLoi => g.path.endsWith("/bill-request")
  ? { status: 200, body: { table_session_id: 3, status: "awaiting_payment", due_vnd: 111000 } } : { status: 201, body: { bill_id: 9, table_session_id: 3, due_vnd: 111000 } } } = {}) {
  const doc = { read_at: DOC, poll_interval_seconds: 20 };
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") return ghi(g);
    switch (g.path) {
      case "/counter/queue": return hang === 200 ? { status: 200, body: { ...doc, paused_since: null, blind_since: null, orders: cho, active_orders: [] } } : { status: hang, body: { code: "internal_error" } };
      case "/order-callbacks": return { status: 200, body: { callbacks: [] } };
      case "/sessions/current": return { status: 200, body: { person_id: 7, display_name: "Chủ", role_code: "chu_quan", is_owner: quyen, must_change_password: false, counter_duty_id: null } };
      case "/service-board": return { status: 200, body: { sale_date: "2026-12-29", read_at: DOC, sessions: ds, empty_tables: [], queue: [], cleaning_tables: [], serve_history: [] } };
      case "/production-board": return { status: 200, body: { ...doc, rows: made ? [{ station_code: "trang_banh", menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], ordered: 12, pending: 12 - made, made, served: 0, missing: 12, parts: [{ dining_table_id: 3, sales_order_id: null, ordered: 12, pending: 12 - made, made, served: 0, missing: 12 , takeaway_missing: 0}] }] : [] } };
      case "/counter/station-jobs": return { status: 200, body: { jobs: [] } };
      case "/dining-tables": return { status: 200, body: { tables: [] } };
      default: return { status: 404, body: { code: "not_found" } };
    }
  });
}
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const the = (ban = "Bàn 03") => screen.findByRole("group", { name: ban });
const moNgan = async () => { fireEvent.click(await screen.findByRole("button", { name: "Xử lý phiên cũ của Bàn 03" })); return within(await screen.findByRole("dialog", { name: "Bàn 03 · phiên từ 15/12" })); };
const ngan = async (duoi: string) => within(await screen.findByRole("dialog", { name: `Bàn 03 · ${duoi}` }));
const docXong = (g: GoiDen[]) => waitFor(() => expect(g.some((x) => x.path === "/counter/queue")).toBe(true));
const ket = async () => (await screen.findByRole("status", { name: "Kết quả thu tiền" })).textContent;

describe("VDB-10: Xử lý phiên cũ", () => {
  it("A1: chỉ bàn bỏ quên có nút, ở cả bốn trạng thái có món; bàn trong ngày không có; người chỉ xem không có", async () => {
    mo({ ds: [phien(3, XUA), phien(4, XUA, { items: [thit(4, 4)] }), phien(6, XUA, { session_status: "awaiting_payment" }), phien(7, XUA, { service_group: "waiting", items: [thit(4, 0)], served_amount_vnd: 0 }), phien(5, NAY)] });
    await the();
    const nut = () => screen.queryAllByRole("button", { name: /^Xử lý phiên cũ của Bàn/ }).map((b) => b.getAttribute("aria-label")!.slice(-2)).sort();
    expect(nut()).toEqual(["03", "04", "06", "07"]);
    expect(within(await the()).queryByRole("button", { name: /^Đem ra/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Danh sách" }));
    expect(new Set(nut())).toEqual(new Set(["03", "04", "06", "07"]));
    cleanup(); mo({ quyen: false }); expect(within(await the()).getByText(/Mở từ 15\/12, chưa đóng/)).toBeTruthy();
    expect(nut()).toEqual([]);
  });
  it("A2: khách đã trả — chưa chọn cách trả thì chưa gửi được; gửi tính tiền rồi đóng kèm paid_earlier, bấm lặp chỉ một lần", async () => {
    const g = mo(); await docXong(g);
    fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách đã trả, quên bấm/ }));
    const h = await ngan("khách đã trả"), nut = h.getByRole("button", { name: "Ghi đã trả 111.000đ" }) as HTMLButtonElement;
    expect(nut.disabled).toBe(true);
    fireEvent.click(h.getByRole("button", { name: "Tiền mặt" }));
    expect(h.getByText(/Két hôm nay không có 111\.000đ này/)).toBeTruthy();
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Đã ghi khách trả 111.000đ từ ngày 15/12. Bàn 03 chờ dọn.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/3/bill-request", body: undefined },
      { method: "POST", path: "/table-sessions/3/closing", body: { cash_vnd: 111000, transfer_vnd: 0, debt_vnd: 0, paid_earlier: true } }]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("A2: bàn đã chờ thanh toán thì chỉ gửi đóng; chuyển khoản vào đúng ô", async () => {
    const g = mo({ ds: [phien(3, XUA, { session_status: "awaiting_payment" })] }); await docXong(g);
    fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách đã trả/ }));
    const h = await ngan("khách đã trả");
    fireEvent.click(h.getByRole("button", { name: "Chuyển khoản" })); fireEvent.click(h.getByRole("button", { name: /^Ghi đã trả/ }));
    await ket();
    expect(posts(g).map((x) => [x.path, x.body])).toEqual([["/table-sessions/3/closing", { cash_vnd: 0, transfer_vnd: 111000, debt_vnd: 0, paid_earlier: true }]]);
  });
  it("A3: khách chưa trả — phải có tên, tên toàn dấu cách không gửi được; ghi nợ không kèm ghi chú đã trả", async () => {
    const g = mo(); await docXong(g);
    fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách chưa trả/ }));
    const h = await ngan("ghi nợ"), nut = h.getByRole("button", { name: "Ghi nợ 111.000đ" }) as HTMLButtonElement, o = h.getByLabelText("Tên người nợ");
    fireEvent.change(o, { target: { value: "   " } }); expect(nut.disabled).toBe(true);
    fireEvent.change(o, { target: { value: " Anh Tư " } }); fireEvent.click(nut);
    expect(await ket()).toBe("Đã ghi Anh Tư nợ 111.000đ. Bàn 03 chờ dọn.");
    expect(posts(g)[1].body).toEqual({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: 111000, debtor_name: "Anh Tư" });
  });
  it("A5: khách vẫn ngồi — không gửi gì, thẻ vẫn báo đỏ, nút về việc thường; Việc khác mở lại được", async () => {
    const g = mo(); await docXong(g);
    fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách vẫn đang ngồi/ }));
    const t = within(await the());
    await waitFor(() => expect(t.queryByRole("button", { name: /^Xử lý phiên cũ/ })).toBeNull());
    expect(t.getByText(/Mở từ 15\/12, chưa đóng/)).toBeTruthy();
    expect(t.getByRole("button", { name: "Báo bếp xong Bàn 03" })).toBeTruthy();
    expect(posts(g)).toEqual([]);
    fireEvent.click(t.getByRole("button", { name: "Việc khác của Bàn 03" }));
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Bàn 03 · việc khác" })).getByRole("button", { name: /^Xử lý phiên cũ/ }));
    expect(await ngan("phiên từ 15/12")).toBeTruthy();
  });
  it("bàn cũ có khách hôm nay: không đóng gộp được; phục vụ tiếp thì Đem ra mở đúng lượt hôm nay chứ không gom món cũ", async () => {
    const g = mo({ made: 6, ds: [phien(3, XUA, { rounds: [luot(31, 1, XUA), luot(32, 2, NAY)] })] }); await docXong(g);
    const h = await moNgan();
    expect(h.getByRole("alert").textContent).toContain("Hôm nay đã có khách gọi món ở bàn này");
    for (const ten of [/^Khách đã trả/, /^Khách chưa trả/]) expect((h.getByRole("button", { name: ten }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(h.getByRole("button", { name: /^Khách vẫn đang ngồi/ }));
    fireEvent.click(await within(await the()).findByRole("button", { name: "Đem ra Bàn 03" }));
    const c = within(await screen.findByRole("dialog", { name: "Bàn 03 · chọn số đem ra" }));
    expect(c.getByRole("button", { name: "Lượt 2" }).getAttribute("aria-pressed")).toBe("true");
    expect(posts(g)).toEqual([]);
  });
  it("còn lượt chưa duyệt thì khoá; chưa đọc được hàng chờ thì nói ra", async () => {
    const don = { sales_order_id: 91, channel_code: "qr_table", dining_table_id: 3, created_at: XUA, customer_phone: null, customer_needed_at: null, total_vnd: 0, items: [], lines: [] };
    mo({ cho: [don] }); await screen.findByRole("button", { name: /^Từ chối.*91|^Từ chối/ });
    const h = await moNgan();
    expect(h.getByRole("alert").textContent).toContain("Bàn còn 1 lượt chưa duyệt");
    expect((h.getByRole("button", { name: /^Khách đã trả/ }) as HTMLButtonElement).disabled).toBe(true);
    cleanup(); const g = mo({ hang: 500 }); await docXong(g);
    expect((await moNgan()).getByRole("alert").textContent).toContain("Chưa đọc được đơn chờ duyệt");
  });
  it("chưa ra món nào: một nút Đóng bàn, không hỏi tiền", async () => {
    const g = mo({ ds: [phien(3, XUA, { service_group: "waiting", items: [thit(4, 0)], served_amount_vnd: 0 })] }); await docXong(g);
    const h = await moNgan();
    expect(h.queryByRole("button", { name: /^Khách (đã|chưa) trả/ })).toBeNull();
    fireEvent.click(h.getByRole("button", { name: /^Đóng bàn/ }));
    expect(await ket()).toBe("Đã đóng phiên từ ngày 15/12. Bàn 03 chờ dọn.");
    expect(posts(g)[1].body).toEqual({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: 0 });
  });
  it("đang ghi nợ mà bảng đọc lại có khách hôm nay: nút khoá và nói vì sao ngay ở bước ấy", async () => {
    const ds = [phien(3, XUA)];
    const g = mo({ ds, ghi: (x) => { if (x.path.endsWith("/bill-request")) ds[0] = phien(3, XUA, { rounds: [luot(31, 1, XUA), luot(32, 2, NAY)] }); return loi(409, "table_session_transition_not_allowed"); } });
    await docXong(g); fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách chưa trả/ }));
    const h = await ngan("ghi nợ"); fireEvent.change(h.getByLabelText("Tên người nợ"), { target: { value: "Anh Tư" } });
    fireEvent.click(h.getByRole("button", { name: /^Ghi nợ/ }));
    expect(await h.findByText(/Hôm nay đã có khách gọi món ở bàn này/)).toBeTruthy();
    expect((h.getByRole("button", { name: /^Ghi nợ/ }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("đóng bị từ chối thì ngăn ở lại, nói lý do; bấm lại không gửi tính tiền lần hai", async () => {
    let lan = 0;
    const g = mo({ ghi: (x) => x.path.endsWith("/bill-request") ? { status: 200, body: { table_session_id: 3, status: "awaiting_payment", due_vnd: 111000 } } : lan++ ? { status: 201, body: { bill_id: 9, table_session_id: 3, due_vnd: 111000 } } : loi(409, "table_session_not_from_earlier_day") });
    await docXong(g);
    fireEvent.click((await moNgan()).getByRole("button", { name: /^Khách đã trả/ }));
    const h = await ngan("khách đã trả"); fireEvent.click(h.getByRole("button", { name: "Tiền mặt" }));
    const nut = h.getByRole("button", { name: /^Ghi đã trả/ }) as HTMLButtonElement; fireEvent.click(nut);
    expect((await h.findByRole("alert")).textContent).toMatch(/không còn là bàn của hôm trước/);
    await waitFor(() => expect(g.filter((x) => x.path === "/service-board").length).toBeGreaterThan(1)); // bị từ chối thì đọc lại bảng
    await waitFor(() => expect(nut.disabled).toBe(false)); fireEvent.click(nut); await ket();
    expect(posts(g).map((x) => x.path.split("/").pop())).toEqual(["bill-request", "closing", "closing"]);
  });
});
