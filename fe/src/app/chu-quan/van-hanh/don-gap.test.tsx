import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { BangVanHanh, HangChoChuQuan } from "../_components/du-lieu-van-hanh";
import Page from "./page";

// T-449 (ADR-158): nhóm *Đơn đang làm* của Việc tiếp theo — nhãn và nút Gấp, Khách tới — làm gấp, đổi giờ hẹn.
afterEach(cleanup);
type Don = HangChoChuQuan["active_orders"][number];
const READ = "2025-02-03T03:17:00Z"; // 10:17 giờ quán
const don = (id: number, extra: Partial<Don> = {}): Don => ({
  sales_order_id: id, channel_code: "pickup", handover_code: "shop_pickup", status: "in_progress", created_at: "2025-02-03T02:05:00Z",
  urgent_since: null, customer_phone: "0900", customer_name: null, delivery_address: null, customer_needed_at: null, contact_note: null,
  total_vnd: 41000, unserved_jobs: 4, pending_jobs: 4, made_items: [], prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0, remaining_due_vnd: 41000, prepaid_surplus_vnd: 0, lines: [], ...extra,
});
const bang: BangVanHanh = { sale_date: "2025-02-03", read_at: READ, sessions: [], empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] };
type TraLoi = { status: number; body: unknown };
function mo(active: Don[] | ((n: number) => Don[]), { ghi = () => ({ status: 200, body: {} }), ghiDuoc = true }: { ghi?: () => TraLoi | Promise<TraLoi>; ghiDuoc?: boolean } = {}) {
  let hn = 0;
  const goi: { method: string; path: string; body: unknown }[] = [];
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const raw = await req.text();
    goi.push({ method: req.method, path, body: raw ? JSON.parse(raw) : undefined });
    if (path === "/counter/events") return new Response(new ReadableStream(), { status: 200, headers: { "content-type": "text/event-stream" } });
    const r: TraLoi = req.method === "POST" ? await ghi()
      : path === "/sessions/current" ? ghiDuoc ? { status: 200, body: { is_owner: false, counter_duty_id: 7 } } : { status: 401, body: { code: "unauthenticated" } }
      : path === "/counter/queue" ? { status: 200, body: { read_at: READ, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: typeof active === "function" ? active(++hn) : active } }
      : path === "/dining-tables" ? { status: 200, body: { tables: [] } }
      : path === "/production-board" ? { status: 200, body: { read_at: READ, poll_interval_seconds: 20, rows: [] } }
      : path === "/order-callbacks" ? { status: 200, body: { callbacks: [] } }
      : path === "/table-sessions/feedback" ? { status: 200, body: { sale_date: "2025-02-03", read_at: READ, sessions: [] } }
      : { status: 200, body: bang };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  const ghiRa = () => goi.filter((g) => g.method === "POST");
  const soLanDoc = () => goi.filter((g) => g.path === "/counter/queue").length;
  return { ghiRa, soLanDoc };
}
const nhom = async () => within(await screen.findByRole("listitem", { name: "Đơn đang làm" }));
const nut = (name: string) => screen.findByRole("button", { name });

describe("T-449 đơn đang làm", () => {
  it("bày đơn đã duyệt đúng thứ tự backend trả; nhãn Gấp bằng chữ; đơn đang giao chỉ còn nút Giao xong", async () => {
    mo([don(41, { urgent_since: READ, channel_code: "delivery", handover_code: "door_delivery" }), don(12), don(40, { status: "delivering", channel_code: "delivery", handover_code: "door_delivery" })]);
    const g = await nhom();
    const dong = g.getAllByRole("listitem");
    expect(dong.map((d) => d.getAttribute("aria-label"))).toEqual(["Đơn 41", "Đơn 12", "Đơn 40"]);
    expect(within(dong[0]).getByText("Gấp")).toBeTruthy();
    expect(dong[0].textContent).toContain("Giao tận nơi");
    expect(within(dong[1]).queryByText("Bỏ gấp")).toBeNull();
    await nut("Bỏ gấp đơn 41"); await nut("Gấp đơn 12");
    expect(within(dong[2]).getAllByRole("button").map((b) => b.textContent)).toEqual(["Giao xong, thu tiền"]);
  });
  it("Gấp gửi reason staff đúng một lần dù bấm lặp, rồi đọc lại hàng chờ", async () => {
    let tha!: (r: TraLoi) => void;
    const { ghiRa, soLanDoc } = mo((n) => [don(12, { urgent_since: n > 1 ? READ : null })], { ghi: () => new Promise((r) => { tha = r; }) });
    const b = await nut("Gấp đơn 12");
    fireEvent.click(b); fireEvent.click(b);
    await waitFor(() => expect(ghiRa()).toHaveLength(1));
    expect(ghiRa()[0]).toEqual({ method: "POST", path: "/orders/12/urgency", body: { reason: "staff" } });
    const truoc = soLanDoc();
    tha({ status: 200, body: { sales_order_id: 12, urgent_since: READ } });
    await nut("Bỏ gấp đơn 12");
    expect(soLanDoc()).toBe(truoc + 1);
    expect(ghiRa()).toHaveLength(1);
  });
  it("Bỏ gấp gọi cửa clearing không thân", async () => {
    const { ghiRa } = mo([don(12, { urgent_since: READ })]);
    fireEvent.click(await nut("Bỏ gấp đơn 12"));
    await waitFor(() => expect(ghiRa()).toEqual([{ method: "POST", path: "/orders/12/urgency/clearing", body: undefined }]));
    expect(await screen.findByText("Đã bỏ gấp đơn 12.")).toBeTruthy();
  });
  it("Khách tới — làm gấp chỉ hiện khi khách tự lấy, giờ hẹn đã qua theo read_at và chưa gấp; gửi late_pickup", async () => {
    const { ghiRa } = mo([
      don(1, { customer_needed_at: "2025-02-03T03:16:00Z" }), don(2, { customer_needed_at: "2025-02-03T03:18:00Z" }),
      don(3, { customer_needed_at: "2025-02-03T03:16:00Z", urgent_since: READ }), don(4),
      don(5, { customer_needed_at: "2025-02-03T03:16:00Z", channel_code: "phone_preorder", handover_code: "door_delivery" }),
    ]);
    const b = await nut("Khách tới — làm gấp đơn 1");
    expect(screen.getAllByRole("button", { name: /^Khách tới/ })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Gấp đơn 1" })).toBeNull();
    await nut("Gấp đơn 2"); await nut("Bỏ gấp đơn 3"); await nut("Gấp đơn 5");
    expect((await nhom()).getByRole("listitem", { name: "Đơn 1" }).textContent).toContain("đã qua giờ hẹn");
    fireEvent.click(b);
    await waitFor(() => expect(ghiRa()).toEqual([{ method: "POST", path: "/orders/1/urgency", body: { reason: "late_pickup" } }]));
  });
  it.each([
    ["order_transition_not_allowed", 409, "Đơn đã đổi trạng thái"],
    ["not_on_counter_duty", 403, "Bạn chưa đứng quầy"],
  ])("lời từ chối %s hiện tiếng Việt", async (code, status, cau) => {
    mo([don(12)], { ghi: () => ({ status, body: { code } }) });
    fireEvent.click(await nut("Gấp đơn 12"));
    expect(await screen.findByText(new RegExp(cau))).toBeTruthy();
  });
  it("đổi giờ hẹn chỉ có ở đơn chưa xuống bếp; ô mở sẵn giờ quán; gửi +07:00 một lần", async () => {
    const { ghiRa } = mo([don(44, { status: "confirmed", unserved_jobs: 0, customer_needed_at: "2025-02-03T23:30:00Z" }), don(12, { customer_needed_at: "2025-02-03T05:00:00Z" })]);
    const b = await nut("Đổi giờ hẹn đơn 44");
    expect((await nhom()).getByRole("listitem", { name: "Đơn 44" }).textContent).toContain("hẹn 06:30 ngày 04/02");
    expect(screen.queryByRole("button", { name: "Đổi giờ hẹn đơn 12" })).toBeNull();
    fireEvent.click(b);
    const ngan = within(await screen.findByRole("dialog", { name: "Đổi giờ hẹn đơn 44" }));
    const o = ngan.getByLabelText("Giờ hẹn mới") as HTMLInputElement;
    expect(o.value).toBe("2025-02-04T06:30");
    fireEvent.change(o, { target: { value: "2025-02-04T07:15" } });
    const luu = ngan.getByRole("button", { name: "Lưu giờ hẹn" });
    fireEvent.click(luu); fireEvent.click(luu);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(ghiRa()).toEqual([{ method: "POST", path: "/orders/44/needed-at", body: { customer_needed_at: "2025-02-04T07:15:00+07:00" } }]);
  });
  it("đổi giờ hẹn bị từ chối thì ngăn giữ nguyên và nói lý do", async () => {
    mo([don(44, { status: "confirmed", unserved_jobs: 0, customer_needed_at: "2025-02-03T05:00:00Z" })], { ghi: () => ({ status: 409, body: { code: "order_transition_not_allowed" } }) });
    fireEvent.click(await nut("Đổi giờ hẹn đơn 44"));
    const ngan = within(await screen.findByRole("dialog"));
    fireEvent.click(ngan.getByRole("button", { name: "Lưu giờ hẹn" }));
    expect((await ngan.findByRole("alert")).textContent).toContain("Đơn đã đổi trạng thái");
  });
  it("người chỉ được xem thấy nhãn mà không có nút ghi", async () => {
    mo([don(12, { urgent_since: READ }), don(44, { status: "confirmed", unserved_jobs: 0, customer_needed_at: READ })], { ghiDuoc: false });
    const g = await nhom();
    expect(g.getByText("Gấp")).toBeTruthy();
    expect(g.queryAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Ẩn các đơn đang làm"]);
  });
});
