import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { HangChoChuQuan } from "../_components/du-lieu-van-hanh";
import { buocCuaDon } from "../_components/trao-don";
import Page from "./page";

// VDB-05: đơn không bàn kết thúc được trên trang Vận hành — đưa món, rời quán, trao hay giao xong kèm thu tiền, huỷ.
afterEach(cleanup);
type Don = HangChoChuQuan["active_orders"][number];
type TraLoi = { status: number; body?: unknown };
const READ = "2025-02-03T03:17:00Z";
const don = (id: number, extra: Partial<Don> = {}): Don => ({ sales_order_id: id, channel_code: "pickup", handover_code: "shop_pickup", status: "in_progress", created_at: "2025-02-03T02:05:00Z",
  urgent_since: null, customer_phone: "0900", customer_name: null, delivery_address: null, customer_needed_at: null, contact_note: null, total_vnd: 41000, lines: [], unserved_jobs: 0, pending_jobs: 0,
  made_items: [], prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0, remaining_due_vnd: 41000, prepaid_surplus_vnd: 0, ...extra });
const giao = { channel_code: "delivery", handover_code: "door_delivery" } as const;
const hangSX = (id: number, made: number) => ({ station_code: "banh", menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], ordered: 9, pending: 0, made: 9, served: 0, missing: 9,
  parts: [{ dining_table_id: null, sales_order_id: id, ordered: made, pending: 0, made, served: 0, missing: made , takeaway_missing: 0}, { dining_table_id: 3, sales_order_id: null, ordered: 2, pending: 0, made: 2, served: 0, missing: 2 , takeaway_missing: 0}] });
/** Backend giả có trạng thái: ghi xong thì đơn rời hàng chờ (`mat`). */
function mo(ds: Don[], { ghi, chu = false, quay = 3 as number | null, mat = true, rows = [] as unknown[] }: { ghi?: (g: GoiDen) => TraLoi; chu?: boolean; quay?: number | null; mat?: boolean; rows?: unknown[] } = {}) {
  let xong = false;
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") {
      const r = ghi ? ghi(g) : { status: g.path.endsWith("/handover") || g.path.endsWith("/delivered") ? 201 : 200, body: { bill_id: 5, sales_order_id: 12, due_vnd: 41000, status: "completed" } };
      if (r.status < 300 && mat) xong = true;
      return r;
    }
    if (g.path === "/counter/queue") return { status: 200, body: { read_at: READ, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: xong ? [] : ds } };
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "A", role_code: chu ? "chu_quan" : "nhan_vien", is_owner: chu, must_change_password: false, counter_duty_id: quay } };
    if (g.path === "/service-board") return { status: 200, body: { sale_date: "2025-02-03", read_at: READ, sessions: [], empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [] } };
    if (g.path === "/production-board") return { status: 200, body: { read_at: READ, poll_interval_seconds: 20, rows } };
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    return { status: 404, body: { code: "not_found" } };
  });
}
const nut = (name: string) => screen.findByRole("button", { name }) as Promise<HTMLButtonElement>;
const ngan = async (name: string) => within(await screen.findByRole("dialog", { name }));
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST").map(({ path, body }) => ({ path, body }));

describe("VDB-05 A1: bước kế tiếp của đơn", () => {
  it.each([
    ["đến lấy, bếp chưa xong", don(1, { pending_jobs: 2, unserved_jobs: 3 }), "trao", "Bếp còn 2 việc chưa xong"],
    ["đến lấy, bếp xong chưa đưa", don(1, { unserved_jobs: 3 }), "dua", null],
    ["đến lấy, đã đưa đủ", don(1), "trao", null],
    ["điện thoại đến lấy", don(1, { channel_code: "phone_preorder" }), "trao", null],
    ["giao, bếp chưa xong", don(1, { ...giao, pending_jobs: 1, unserved_jobs: 1 }), "roi", "Bếp còn 1 việc chưa xong"],
    ["giao, bếp xong", don(1, { ...giao, unserved_jobs: 1 }), "roi", null],
    ["đang giao", don(1, { ...giao, status: "delivering" }), "giao", null],
  ] as const)("%s", (_, d, viec, vi) => { expect(buocCuaDon(d)).toMatchObject({ viec, vi }); });
  it("đơn chưa xuống bếp chưa có bước nào", () => { expect(buocCuaDon(don(1, { status: "confirmed" }))).toBeNull(); });
  it("bếp chưa xong thì nút khoá và nói vì sao", async () => {
    mo([don(12, { pending_jobs: 2, unserved_jobs: 3 }), don(13, { ...giao, pending_jobs: 1, unserved_jobs: 1 })]);
    const b = await nut("Trao và thu tiền đơn 12");
    expect(b.disabled).toBe(true);
    expect(document.getElementById(b.getAttribute("aria-describedby")!)!.textContent).toBe("Bếp còn 2 việc chưa xong");
    expect((await nut("Rời quán đơn 13")).disabled).toBe(true);
  });
  it("đưa đủ món gửi đúng hàng trạm của đơn ấy, không lẫn phần của bàn", async () => {
    const g = mo([don(12, { unserved_jobs: 4 })], { rows: [hangSX(12, 4), hangSX(99, 5)], mat: false, ghi: () => ({ status: 200, body: { station_job_ids: [1], completed_order_ids: [] } }) });
    const b = await nut("Đã đưa đủ món đơn 12");
    await waitFor(() => expect(g.some((x) => x.path === "/production-board")).toBe(true));
    fireEvent.click(b); fireEvent.click(b);
    expect(await screen.findByText("Đã đưa đủ món đơn 12. Giờ thu tiền được.")).toBeTruthy();
    expect(posts(g)).toEqual([{ path: "/served-marks", body: { sales_order_id: 12, items: [{ station_code: "banh", menu_component_id: 81, filling_option_ids: [11], quantity: 4 }] } }]);
  });
  it("Rời quán gọi cửa departure một lần", async () => {
    const g = mo([don(13, { ...giao, unserved_jobs: 1 })], { mat: false });
    const b = await nut("Rời quán đơn 13"); fireEvent.click(b); fireEvent.click(b);
    expect(await screen.findByText("Đơn 13 đã rời quán, đang giao.")).toBeTruthy();
    expect(posts(g).map((x) => x.path)).toEqual(["/orders/13/departure"]);
  });
});

describe("VDB-05 A2, A4, A5: thu tiền", () => {
  it("tiền mặt: gửi số backend trả, bấm hai lần một lời gọi, xong thì đơn rời nhóm", async () => {
    const g = mo([don(12)]);
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền");
    expect(h.queryByLabelText(/Giảm cả đơn/)).toBeNull();
    fireEvent.click(h.getByRole("button", { name: "Tất cả tiền mặt" }));
    const xn = h.getByRole("button", { name: "Xác nhận đã thu" }); fireEvent.click(xn); fireEvent.click(xn);
    expect(await screen.findByText(/^Đã trao đơn 12, hoá đơn 41\.000đ\.$/)).toBeTruthy();
    expect(posts(g)).toEqual([{ path: "/orders/12/handover", body: { cash_vnd: 41000, transfer_vnd: 0, debt_vnd: 0, prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0 } }]);
    await waitFor(() => expect(screen.queryByRole("listitem", { name: "Đơn 12" })).toBeNull());
  });
  it("đơn đang giao, đã trả trước một phần: hiện phần đã trả, chỉ thu phần còn lại, gửi kèm hai phần trả trước", async () => {
    const g = mo([don(12, { ...giao, status: "delivering", prepaid_cash_vnd: 1000, prepaid_transfer_vnd: 20000, remaining_due_vnd: 20000 })]);
    fireEvent.click(await nut("Giao xong, thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · giao xong");
    expect(h.getByText(/Khách đã trả trước 1\.000đ tiền mặt và 20\.000đ chuyển khoản, chỉ thu phần còn lại/)).toBeTruthy();
    fireEvent.click(h.getByRole("button", { name: "Tất cả chuyển khoản" }));
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    await waitFor(() => expect(posts(g)).toEqual([{ path: "/orders/12/delivered", body: { cash_vnd: 0, transfer_vnd: 20000, debt_vnd: 0, prepaid_cash_vnd: 1000, prepaid_transfer_vnd: 20000 } }]));
  });
  it("đã trả đủ thì không có ô tiền nào, chỉ xác nhận đã trao", async () => {
    const g = mo([don(12, { prepaid_transfer_vnd: 41000, remaining_due_vnd: 0 })]);
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền");
    expect(h.queryAllByRole("textbox")).toEqual([]);
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã trao" }));
    await waitFor(() => expect(posts(g)[0]?.body).toEqual({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: 0, prepaid_cash_vnd: 0, prepaid_transfer_vnd: 41000 }));
  });
  it("khách trả trước nhiều hơn tổng đơn: nói số quán phải trả lại, chỉ gửi phần dùng cho đơn", async () => {
    const g = mo([don(12, { prepaid_cash_vnd: 40000, prepaid_transfer_vnd: 1000, remaining_due_vnd: 0, prepaid_surplus_vnd: 2000 })]);
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền");
    expect(h.getByText("Khách trả dư 2.000đ").closest("p")!.textContent).toBe("Khách trả dư 2.000đ, phần ấy không vào hoá đơn, quán còn phải trả lại khách.");
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã trao" }));
    await waitFor(() => expect(posts(g)[0]?.body).toEqual({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: 0, prepaid_cash_vnd: 40000, prepaid_transfer_vnd: 1000 }));
  });
  it("chia hai cách, nợ có tên và ghi chú; chủ quán giảm giá", async () => {
    const g = mo([don(12)], { chu: true });
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền"), go = (nhan: string, value: string) => fireEvent.change(h.getByLabelText(nhan), { target: { value } });
    go("Tiền mặt (đồng)", "10.000"); go("Chuyển khoản (đồng)", "20000"); go("Cho nợ (đồng)", "10000"); go("Tên người nợ", " Anh Tư "); go("Ghi chú khoản nợ", " mai trả ");
    go("Giảm cả đơn (đồng) — chỉ chủ quán", "1000"); go("Tên khách được giảm", "Chị Lan");
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    await waitFor(() => expect(posts(g)[0]?.body).toEqual({ cash_vnd: 10000, transfer_vnd: 20000, debt_vnd: 10000, debtor_name: "Anh Tư", debt_note: "mai trả", discount_vnd: 1000,
      discount_customer_name: "Chị Lan", prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0 }));
    expect(await screen.findByText("Đã trao đơn 12, hoá đơn 41.000đ, thu 10.000đ tiền mặt và 20.000đ chuyển khoản, ghi nợ 10.000đ, giảm 1.000đ.")).toBeTruthy();
  });
  it("T-595: đơn trả trước một phần rồi nợ phần còn lại thì câu báo nói cả hai", async () => {
    mo([don(12, { prepaid_transfer_vnd: 20000, remaining_due_vnd: 21000 })]);
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền"), go = (nhan: string, value: string) => fireEvent.change(h.getByLabelText(nhan), { target: { value } });
    go("Cho nợ (đồng)", "21000"); go("Tên người nợ", "Anh Tư"); go("Ghi chú khoản nợ", "mai trả");
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    expect(await screen.findByText("Đã trao đơn 12, hoá đơn 41.000đ, trả trước 20.000đ chuyển khoản, ghi nợ 21.000đ.")).toBeTruthy();
  });
  it.each([
    ["chưa nhận ca", { status: 403, body: { code: "not_on_counter_duty" } }, /Hãy nhận ca quầy/],
    ["người khác vừa thu", { status: 409, body: { code: "order_transition_not_allowed" } }, /có thể người khác vừa thu xong/],
    ["chưa đủ tiền", { status: 422, body: { code: "payment_parts_mismatch" } }, /chưa bằng số phải thu/],
  ])("%s: ngăn ở lại, nói lý do, không tự gửi lại", async (_, tra, cau) => {
    const g = mo([don(12)], { chu: true, quay: null, ghi: () => tra });
    fireEvent.click(await nut("Trao và thu tiền đơn 12"));
    const h = await ngan("Đơn 12 · trao và thu tiền");
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    expect((await h.findByRole("alert")).textContent).toMatch(cau);
    expect(posts(g)).toHaveLength(1);
  });
});

describe("VDB-05 A3: huỷ đơn", () => {
  it("hỏi lại, nêu món đã làm và tiền trả trước; Giữ đơn thì không gửi; Huỷ đơn này gửi một lần", async () => {
    const g = mo([don(12, { made_items: [{ component_name: "Bánh cuốn", quantity: 4 }, { component_name: "Giò", quantity: 1 }], prepaid_cash_vnd: 1000, remaining_due_vnd: 40000 })]);
    fireEvent.click(await nut("Huỷ đơn 12"));
    let h = await ngan("Huỷ đơn 12?");
    expect(h.getByText("Bếp đã làm 4 bánh cuốn, 1 giò. Huỷ thì phần ấy không thu được tiền.")).toBeTruthy();
    expect(h.getByText("Khách đã trả trước")).toBeTruthy(); expect(h.getByText(/hiện ở Cần gọi lại/)).toBeTruthy();
    fireEvent.click(h.getByRole("button", { name: "Giữ đơn" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(posts(g)).toEqual([]);
    fireEvent.click(await nut("Huỷ đơn 12")); h = await ngan("Huỷ đơn 12?");
    const b = h.getByRole("button", { name: "Huỷ đơn này" }); fireEvent.click(b); fireEvent.click(b);
    expect(await screen.findByText("Đã huỷ đơn 12.")).toBeTruthy();
    expect(posts(g).map((x) => x.path)).toEqual(["/orders/12/cancellation"]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("đơn điện thoại không hứa Cần gọi lại; đơn đang giao không có nút huỷ", async () => {
    mo([don(12, { channel_code: "phone_preorder" }), don(13, { ...giao, status: "delivering" })]);
    fireEvent.click(await nut("Huỷ đơn 12"));
    const h = await ngan("Huỷ đơn 12?");
    expect(h.queryByText(/Cần gọi lại/)).toBeNull(); expect(h.getByText("Bếp chưa làm món nào của đơn này.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Huỷ đơn 13" })).toBeNull();
  });
});
