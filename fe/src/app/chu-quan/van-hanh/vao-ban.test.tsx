import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { HangChoChuQuan } from "../_components/du-lieu-van-hanh";
import Page from "./page";

// VDB-13 (ADR-192): khách đặt trước tới nơi muốn ngồi, quầy chuyển đơn vào bàn.
afterEach(cleanup);
type Don = HangChoChuQuan["active_orders"][number];
type TraLoi = { status: number; body?: unknown } | "mat";
const READ = "2025-02-03T03:17:00Z";
const don = (extra: Partial<Don> = {}): Don => ({ sales_order_id: 12, channel_code: "pickup", handover_code: "shop_pickup", status: "in_progress", created_at: "2025-02-03T02:05:00Z",
  urgent_since: null, customer_phone: "0900", customer_name: null, delivery_address: null, customer_needed_at: null, contact_note: null, total_vnd: 41000,
  lines: [{ item_name: "Bánh cuốn", quantity: 2, unit_price_vnd: 20500, line_total_vnd: 41000, options: [], components: [] }] as unknown as Don["lines"], unserved_jobs: 2, pending_jobs: 2,
  made_items: [], prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0, remaining_due_vnd: 41000, prepaid_surplus_vnd: 0, ...extra });
const DA_VAO = { sales_order_id: 30, table_session_id: 8, dining_table_id: 5, channel_code: "staff_pos", status: "in_progress", total_vnd: 41000, lines: [] };
function mo(d: Don, tra: (lan: number) => TraLoi = () => ({ status: 201, body: DA_VAO }), bangHong = false) {
  let xong = false, lan = 0;
  return voiBackend(<Page />, (g: GoiDen) => {
    if (g.method === "POST") {
      const r = tra(++lan);
      if (r === "mat") throw new TypeError("mất mạng");
      if (r.status < 300) xong = true;
      return r;
    }
    if (g.path === "/counter/queue") return { status: 200, body: { read_at: READ, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: xong ? [] : [d] } };
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "A", role_code: "nhan_vien", is_owner: false, must_change_password: false, counter_duty_id: 3 } };
    if (bangHong && g.path === "/service-board") return { status: 500, body: { code: "internal_error" } };
    if (g.path === "/service-board") return { status: 200, body: { sale_date: "2025-02-03", read_at: READ, sessions: [], empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [{ dining_table_id: 5, label: "5", state: "empty" }, { dining_table_id: 6, label: "6", state: "in_session" }, { dining_table_id: 7, label: "7", state: "needs_cleaning" }] } };
    if (g.path === "/production-board") return { status: 200, body: { read_at: READ, poll_interval_seconds: 20, rows: [] } };
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    return { status: 404, body: { code: "not_found" } };
  });
}
const moNgan = async () => {
  fireEvent.click(await screen.findByRole("button", { name: "Tới ăn tại quán, đơn 12" }));
  return within(await screen.findByRole("dialog", { name: "Đơn 12: tới ăn tại quán" }));
};
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST") as { path: string; body: { submission_code: string; dining_table_id: number } }[];

describe("VDB-13: tới ăn tại quán", () => {
  it("chọn bàn trống hay bàn đang có khách, không bày bàn chờ dọn; bấm hai lần một lời gọi", async () => {
    const g = mo(don()), h = await moNgan();
    expect(h.getByText(/2 Bánh cuốn/)).toBeTruthy();
    const nut = h.getByRole<HTMLButtonElement>("button", { name: "Chuyển vào bàn" });
    expect(nut.disabled).toBe(true);
    fireEvent.click(await within(await h.findByRole("group", { name: "Bàn trống" })).findByRole("button", { name: "Bàn 05" }));
    expect(within(h.getByRole("group", { name: /Bàn đang có khách/ })).getByRole("button", { name: "Bàn 06" })).toBeTruthy();
    expect(h.queryByRole("button", { name: "Bàn 07" })).toBeNull();
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Món của đơn 12 đã vào Bàn 05, 41.000đ. Khách trả tiền ở bàn.")).toBeTruthy();
    expect(posts(g)).toHaveLength(1);
    expect(posts(g)[0]).toMatchObject({ path: "/orders/12/seating", body: { dining_table_id: 5, submission_code: expect.stringMatching(/^[0-9a-f-]{36}$/) } });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("mất phản hồi: giữ ngăn, gửi lại đúng dấu và bàn cũ", async () => {
    const g = mo(don(), (lan) => lan === 1 ? "mat" : { status: 200, body: DA_VAO }), h = await moNgan();
    fireEvent.click(await h.findByRole("button", { name: "Bàn 05" }));
    fireEvent.click(h.getByRole("button", { name: "Chuyển vào bàn" }));
    fireEvent.click(await h.findByRole("button", { name: "Gửi lại" }));
    expect(await screen.findByText(/đã vào Bàn 05/)).toBeTruthy();
    expect(posts(g)).toHaveLength(2);
    expect(posts(g)[1].body).toEqual(posts(g)[0].body);
  });
  it("khách đã trả trước: nói số phải trả lại, chưa cho chuyển", async () => {
    mo(don({ prepaid_transfer_vnd: 41000 }));
    const h = await moNgan();
    expect(h.getByRole("alert").textContent).toMatch(/Khách đã trả trước 41\.000đ chuyển khoản/);
    expect(h.getByRole<HTMLButtonElement>("button", { name: "Chuyển vào bàn" }).disabled).toBe(true);
  });
  it.each([["dining_table_needs_cleaning", /chờ dọn/], ["not_on_counter_duty", /nhận ca quầy/], ["order_transition_not_allowed", /đổi trạng thái/], ["order_prepayment_not_refunded", /trả lại tiền/]])("từ chối %s có lời rõ, đơn vẫn còn", async (code, cau) => {
    mo(don(), () => ({ status: 409, body: { code } }));
    const h = await moNgan();
    fireEvent.click(await h.findByRole("button", { name: "Bàn 05" }));
    fireEvent.click(h.getByRole("button", { name: "Chuyển vào bàn" }));
    expect((await h.findByRole("alert")).textContent).toMatch(cau);
    expect(screen.getByRole("listitem", { name: "Đơn 12", hidden: true })).toBeTruthy();
  });
  it("chưa đọc được bảng bàn thì chỉ mời bàn trống, vì không biết bàn nào còn khách từ hôm trước", async () => {
    mo(don(), undefined, true);
    const h = await moNgan();
    expect(await h.findByRole("button", { name: "Bàn 05" })).toBeTruthy();
    expect(h.queryByRole("button", { name: "Bàn 06" })).toBeNull();
    expect(h.getByText(/chỉ chọn được bàn trống/)).toBeTruthy();
  });
  it("hiện ghi chú của khách trước lúc bấm, vì ghi chú ở lại đơn cũ", async () => {
    mo(don({ contact_note: "Dị ứng mộc nhĩ" }));
    expect((await moNgan()).getByText("Dị ứng mộc nhĩ", { exact: false }).textContent).toBe("Khách ghi: Dị ứng mộc nhĩ");
  });
  it("đơn đang giao thì không có nút", async () => {
    mo(don({ channel_code: "delivery", handover_code: "door_delivery", status: "delivering" }));
    await screen.findByRole("button", { name: "Giao xong, thu tiền đơn 12" });
    expect(screen.queryByRole("button", { name: /Tới ăn tại quán/ })).toBeNull();
  });
});
