import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { components } from "@/lib/api/schema";
import { ApiProvider } from "@/lib/api/provider";
import type { GoiDen } from "@/components/tai-khoan/test-utils";
import Page from "./page";

// T-463 (ADR-159 điểm 3–5): nhóm *Cần gọi lại* đứng đầu Việc tiếp theo.
afterEach(cleanup);
type Muc = components["schemas"]["OrderCallbackEntry"];
type TraLoi = { status: number; body?: unknown };
const READ = "2025-02-03T03:17:00Z"; // 10:17 giờ quán
const muc = (id: number, extra: Partial<Muc> = {}): Muc => ({ sales_order_id: id, channel_code: "delivery", cancel_kind: "rejected",
  listed_at: "2025-02-03T02:05:00Z", customer_phone: "0900000001", customer_name: null, customer_needed_at: null, ...extra });
const cho: components["schemas"]["CounterQueue"]["orders"][number] = { sales_order_id: 77, channel_code: "pickup", dining_table_id: null,
  created_at: READ, customer_phone: "0900", customer_needed_at: null, total_vnd: 8000, lines: [], items: [] };
function mo(doc: (n: number) => TraLoi, { ghi = async () => ({ status: 200, body: {} }), quay = 3 as number | null, chu = false, hong = false }: { hong?: boolean; ghi?: () => Promise<TraLoi>; quay?: number | null; chu?: boolean } = {}) {
  let n = 0;
  const goi: GoiDen[] = [];
  const traLoi = (g: GoiDen): TraLoi | Promise<TraLoi> => {
    if (g.method === "POST") return ghi();
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "Lan", role_code: "quay", is_owner: chu, must_change_password: false, counter_duty_id: quay } };
    if (g.path === "/order-callbacks") return doc(++n);
    if (hong && (g.path === "/service-board" || g.path === "/counter/queue")) return { status: 500, body: { code: "internal" } };
    if (g.path === "/service-board") return { status: 200, body: { sale_date: "2025-02-03", read_at: READ, sessions: [], empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] } };
    if (g.path === "/counter/queue") return { status: 200, body: { read_at: READ, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [cho], active_orders: [] } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [] } };
    return { status: 404, body: { code: "not_found" } };
  };
  const fetch = async (req: Request) => {
    const text = await req.text();
    const g = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: text ? JSON.parse(text) : undefined };
    goi.push(g);
    const r = await traLoi(g);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
const co = (...callbacks: Muc[]) => () => ({ status: 200, body: { callbacks } });
const nhom = async () => within(await screen.findByRole("listitem", { name: "Cần gọi lại" }));
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const moNgan = async (id: number) => {
  fireEvent.click(await screen.findByRole("button", { name: `Đã gọi đơn ${id}` }));
  return within(await screen.findByRole("dialog", { name: `Đã gọi đơn ${id}` }));
};

describe("T-463 cần gọi lại", () => {
  it("đứng trước Duyệt, đúng thứ tự backend; đủ mã, kênh, loại bỏ, lúc vào, tên và số tel:", async () => {
    mo(co(muc(9, { customer_name: "Khách thử", listed_at: "2025-02-02T03:00:00Z" }), muc(5, { channel_code: "pickup", cancel_kind: "cancelled", customer_phone: "0900000002" })));
    const g = await nhom();
    await screen.findByRole("listitem", { name: "Đơn chờ duyệt" });
    const ten = screen.getAllByRole("listitem").map((x) => x.getAttribute("aria-label"));
    expect(ten.indexOf("Cần gọi lại")).toBeLessThan(ten.indexOf("Đơn chờ duyệt"));
    const [a, b] = g.getAllByRole("listitem");
    expect(a.textContent).toContain("Đơn 9 · Giao tận nơi · Từ chối");
    expect(a.textContent).toContain("10:00 ngày 02/02");
    expect(a.textContent).toContain("Khách thử");
    expect(within(a).getByRole("link").getAttribute("href")).toBe("tel:0900000001");
    expect(within(a).getByRole("link").textContent).toContain("0900000001");
    expect(b.textContent).toContain("Đơn 5 · Khách đến lấy · Huỷ");
    expect(b.textContent).toContain("09:05");
    expect(b.textContent).not.toContain("ngày 03/02");
  });
  it.each([["Nói được với khách", "reached"], ["Không nghe máy", "no_answer"]])("%s gửi %s đúng một lần dù bấm lặp, rồi đọc lại", async (nhan, outcome) => {
    let tha!: (r: TraLoi) => void;
    const goi = mo((n) => ({ status: 200, body: { callbacks: n === 1 ? [muc(9)] : [] } }), { ghi: () => new Promise((r) => { tha = r; }) });
    const ngan = await moNgan(9);
    expect(posts(goi)).toHaveLength(0);
    const b = ngan.getByRole("button", { name: nhan });
    fireEvent.click(b); fireEvent.click(b);
    fireEvent.click(ngan.getByRole("button", { name: nhan === "Không nghe máy" ? "Nói được với khách" : "Không nghe máy" }));
    await waitFor(() => expect(posts(goi)).toHaveLength(1));
    expect(posts(goi)[0]).toMatchObject({ path: "/orders/9/callback", body: { outcome } });
    tha({ status: 200, body: {} });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByText("Không có đơn cần gọi lại.")).toBeTruthy();
    expect(posts(goi)).toHaveLength(1);
  });
  it.each([
    ["order_callback_not_found", 404, "không có trong danh sách cần gọi lại"],
    ["not_on_counter_duty", 403, "Bạn chưa đứng quầy"],
  ])("lời từ chối %s hiện tiếng Việt trong ngăn", async (code, status, cau) => {
    mo(co(muc(9)), { ghi: async () => ({ status, body: { code } }) });
    const ngan = await moNgan(9);
    fireEvent.click(ngan.getByRole("button", { name: "Không nghe máy" }));
    expect((await ngan.findByRole("alert")).textContent).toContain(cau);
  });
  it("hàng chờ và bảng bàn chưa đọc được: vẫn bày danh sách, lúc vào kèm ngày", async () => {
    mo(co(muc(9)), { hong: true });
    expect((await nhom()).getByRole("listitem", { name: "Đơn 9" }).textContent).toContain("09:05 ngày 03/02");
  });
  it("rỗng thì một câu", async () => {
    mo(co());
    expect(await screen.findByText("Không có đơn cần gọi lại.")).toBeTruthy();
  });
  it("đọc lỗi thì báo và đọc lại được, không nói là rỗng", async () => {
    mo((n) => n === 1 ? { status: 500, body: { code: "internal" } } : co(muc(9))());
    const b = await screen.findByRole("button", { name: "Đọc lại đơn cần gọi" });
    expect(screen.queryByText("Không có đơn cần gọi lại.")).toBeNull();
    fireEvent.click(b);
    await nhom();
  });
  it("người không đứng quầy, không phải chủ: không gọi cửa đọc", async () => {
    const goi = mo(co(muc(9)), { quay: null });
    await screen.findByRole("listitem", { name: "Đơn chờ duyệt" });
    expect(goi.some((g) => g.path === "/order-callbacks")).toBe(false);
    expect(screen.queryByText("Không có đơn cần gọi lại.")).toBeNull();
  });
  it("chủ quán không đứng quầy vẫn thấy và ghi được", async () => {
    const goi = mo(co(muc(9)), { quay: null, chu: true });
    fireEvent.click((await moNgan(9)).getByRole("button", { name: "Nói được với khách" }));
    await waitFor(() => expect(posts(goi)).toHaveLength(1));
  });
});
