// VDB-12 (ADR-191) — bỏ từng suất và đánh dấu gói mang về trên thẻ bàn. Claude, 2026-12-30.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
type Phien = BangVanHanh["sessions"][number];
type Dong = Phien["rounds"][number]["lines"][number];
type TraLoi = { status: number; body?: unknown } | "mat-mang";
const DOC = "2026-12-30T01:40:00Z", NAY = "2026-12-30T01:10:00Z";
const thit = (ordered: number, served: number): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], options: [], extra_filling: false, ordered, served, missing: ordered - served });
const dong = (ma: number, ten: string, so: number, chuaRa: number, them: Partial<Dong> = {}): Dong => ({ menu_item_id: ma, item_name: ten, quantity: so, unit_price_vnd: 35000, line_total_vnd: 35000 * so, components: [], options: [],
  order_line_id: ma, is_takeaway: false, unserved_quantity: chuaRa, unfinished_quantity: chuaRa, uniform_portions: true, ...them });
const bot = { order_line_cut_id: 1, table_session_id: 5, sales_order_id: 51, table_labels: ["5"], item_name: "Giò", quantity: 1, served_quantity: 1, reason: "Gọi nhầm", person_name: "Chị Lan", cut_at: "2026-12-30T01:20:00Z" };
const phien = (lines: Dong[], them: Partial<Phien> = {}): Phien => ({ table_session_id: 5, session_status: "serving", service_group: "serving", tables: [{ dining_table_id: 5, label: "5" }], order_total_vnd: 70000, served_amount_vnd: 35000,
  items: [thit(4, 2)], lines: [], lines_total_vnd: 70000, first_ordered_at: NAY, rounds: [{ sales_order_id: 51, round_no: 1, created_at: NAY, status: "in_kitchen", urgent_since: null, lines, items: [thit(4, 2)], total_vnd: 70000 }],
  opened_at: NAY, arrived_at: NAY, unserved_since: NAY, awaiting_payment_since: null, cuts: [], ...them });
function mo({ ds, ca = 3 as number | null, chuQuan = false, ghi = (): TraLoi => ({ status: 201, body: { table_session_id: 5, lines: [] } }) }: { ds: () => Phien[]; ca?: number | null; chuQuan?: boolean; ghi?: (g: GoiDen) => TraLoi }) {
  return voiBackend(<Page />, (g: GoiDen) => {
    if (g.method === "POST" || g.method === "PUT") { const r = ghi(g); if (r === "mat-mang") throw new TypeError("fetch failed"); return r; }
    switch (g.path) {
      case "/counter/queue": return { status: 200, body: { read_at: DOC, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] } };
      case "/order-callbacks": return { status: 200, body: { callbacks: [] } };
      case "/sessions/current": return { status: 200, body: { person_id: 7, display_name: "Quầy", role_code: "nhan_vien", is_owner: chuQuan, must_change_password: false, counter_duty_id: ca } };
      case "/service-board": return { status: 200, body: { sale_date: "2026-12-30", read_at: DOC, sessions: ds(), empty_tables: [], queue: [], cleaning_tables: [], serve_history: [] } };
      case "/production-board": return { status: 200, body: { read_at: DOC, poll_interval_seconds: 20, rows: [] } };
      case "/counter/station-jobs": return { status: 200, body: { jobs: [] } };
      case "/dining-tables": return { status: 200, body: { tables: [] } };
      default: return { status: 404, body: { code: "not_found" } };
    }
  });
}
const ghiCua = (g: GoiDen[]) => g.filter((x) => x.method === "POST" || x.method === "PUT");
const ngan = async (ten: string) => within(await screen.findByRole("dialog", { name: ten }));
async function moViec(chu: RegExp, ten: string) {
  fireEvent.click(await screen.findByRole("button", { name: "Việc khác của Bàn 05" }));
  fireEvent.click((await ngan("Bàn 05 · việc khác")).getByRole("button", { name: chu }));
  return ngan(`Bàn 05 · ${ten}`);
}
const moBot = () => moViec(/^Bỏ hoặc bớt món/, "bỏ hoặc bớt món");
type Ngan = Awaited<ReturnType<typeof ngan>>;
const them = (n: Ngan, ten: string) => fireEvent.click(n.getByRole("button", { name: `Bỏ thêm: ${ten}, lượt 1` }));
const chot = (n: Ngan, chu: string | RegExp) => n.getByRole("button", { name: chu }) as HTMLButtonElement;

describe("VDB-12: bỏ hoặc bớt món", () => {
  it("bỏ một suất: bắt buộc lý do, gửi số đang thấy, bấm đôi chỉ một lần gửi, thẻ báo kết quả và đọc lại bảng", async () => {
    let xong = false;
    const g = mo({ ds: () => [xong ? phien([dong(11, "Bánh cuốn thịt", 1, 1)], { cuts: [bot] }) : phien([dong(11, "Bánh cuốn thịt", 2, 2), dong(12, "Giò", 1, 1)])], ghi: () => { xong = true; return { status: 201, body: { table_session_id: 5, lines: [] } }; } });
    const n = await moBot();
    expect(chot(n, "Bỏ món").disabled).toBe(true);
    them(n, "Bánh cuốn thịt");
    expect(chot(n, "Bỏ 1 suất").disabled).toBe(true);
    expect(n.queryByText("Có suất đã bưng ra")).toBeNull();
    fireEvent.click(n.getByRole("button", { name: "Khách đổi ý" }));
    const nut = chot(n, "Bỏ 1 suất"); fireEvent.click(nut); fireEvent.click(nut);
    expect((await screen.findByRole("status", { name: "Kết quả ở Bàn 05" })).textContent).toBe("Đã bỏ 1 suất của Bàn 05. Màn bếp và điện thoại khách tự đổi theo.");
    expect(ghiCua(g)).toHaveLength(1);
    expect(ghiCua(g)[0]).toMatchObject({ path: "/table-sessions/5/order-line-cuts", body: { submission_code: expect.stringMatching(/^[0-9a-f-]{36}$/), reason: "Khách đổi ý", includes_served: false, lines: [{ order_line_id: 11, quantity: 1, expected_quantity: 2 }] } });
    fireEvent.click(screen.getByRole("button", { name: "Hiện chi tiết Bàn 05" }));
    expect(within(await screen.findByRole("list", { name: "Món đã bỏ" })).getByRole("listitem").textContent).toBe("1 Giò: Gọi nhầm. Chị Lan, 08:20. 1 suất đã bưng ra");
  });
  it("chạm suất đã bưng thì báo khách không trả tiền phần ấy, và gửi kèm lời đã biết", async () => {
    const g = mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", 2, 1)])] });
    const n = await moBot();
    expect(n.getByText(/1 đã bưng, 1 chưa/)).toBeTruthy();
    them(n, "Bánh cuốn thịt"); expect(n.queryByText("Có suất đã bưng ra")).toBeNull();
    them(n, "Bánh cuốn thịt"); expect(n.getByText("Có suất đã bưng ra")).toBeTruthy();
    expect(chot(n, "Bỏ thêm: Bánh cuốn thịt, lượt 1").disabled).toBe(true);
    fireEvent.click(n.getByRole("button", { name: "Gọi nhầm" })); fireEvent.click(chot(n, "Bỏ 2 suất"));
    await waitFor(() => expect(ghiCua(g)[0]?.body).toMatchObject({ includes_served: true, lines: [{ quantity: 2 }] }));
  });
  it("U-179: combo chọn khác nhau chỉ bỏ được cả dòng", async () => {
    mo({ ds: () => [phien([dong(11, "Combo", 2, 2, { uniform_portions: false })])] });
    const n = await moBot();
    expect(n.getByText("Các combo chọn khác nhau nên chỉ bỏ được cả dòng.")).toBeTruthy();
    them(n, "Combo"); expect(chot(n, "Bỏ 2 suất")).toBeTruthy();
    fireEvent.click(n.getByRole("button", { name: "Bỏ ít đi: Combo, lượt 1" })); expect(chot(n, "Bỏ món").disabled).toBe(true);
  });
  it("mất phản hồi: nói chưa rõ, không tự gửi lại; bấm Gửi lại gửi đúng dấu và thân cũ", async () => {
    let lan = 0;
    const g = mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", 2, 2)])], ghi: () => lan++ ? { status: 200, body: { table_session_id: 5, lines: [] } } : "mat-mang" });
    const n = await moBot(); them(n, "Bánh cuốn thịt"); fireEvent.click(n.getByRole("button", { name: "Hết món" })); fireEvent.click(chot(n, "Bỏ 1 suất"));
    expect((await n.findByRole("alert")).textContent).toMatch(/^Chưa rõ máy chủ đã ghi hay chưa/);
    expect(ghiCua(g)).toHaveLength(1);
    fireEvent.click(chot(n, "Gửi lại"));
    await waitFor(() => expect(ghiCua(g)).toHaveLength(2));
    expect(ghiCua(g)[1].body).toEqual(ghiCua(g)[0].body);
  });
  it("máy khác vừa đổi: nói rõ, giữ ngăn, số chọn không vượt phần còn lại mới", async () => {
    let con = 3;
    mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", con, con)])], ghi: () => { con = 1; return { status: 409, body: { code: "order_line_quantity_changed" } }; } });
    const n = await moBot(); them(n, "Bánh cuốn thịt"); them(n, "Bánh cuốn thịt"); fireEvent.click(n.getByRole("button", { name: "Hết món" })); fireEvent.click(chot(n, "Bỏ 2 suất"));
    expect((await n.findByRole("alert")).textContent).toMatch(/vừa đổi ở máy khác/);
    await waitFor(() => expect(chot(n, "Bỏ 1 suất").disabled).toBe(false));
  });
  it("L5: chủ quán không có ca quầy được nhắc nhận ca, không gửi gì", async () => {
    const g = mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", 2, 2)])], ca: null, chuQuan: true });
    const n = await moBot();
    expect(n.getByRole("alert").textContent).toMatch(/Hãy nhận ca quầy/); expect(n.queryByRole("button", { name: /^Bỏ/ })).toBeNull();
    expect(ghiCua(g)).toHaveLength(0);
  });
  it("bàn chỉ có lượt chờ duyệt hay chưa gọi thì không có hai việc này", async () => {
    const p = phien([dong(11, "Bánh cuốn thịt", 2, 2)]);
    mo({ ds: () => [{ ...p, rounds: [{ ...p.rounds[0], status: "awaiting_counter" }] }] });
    fireEvent.click(await screen.findByRole("button", { name: "Việc khác của Bàn 05" }));
    const k = await ngan("Bàn 05 · việc khác");
    expect(k.queryByRole("button", { name: /^Bỏ hoặc bớt món/ })).toBeNull(); expect(k.queryByRole("button", { name: /^Gói mang về/ })).toBeNull();
  });
});

describe("VDB-12: gói mang về", () => {
  it("suất mới bưng ra một phần vẫn gói được phần còn lại, và ngăn nói bưng dở chứ không nói đã bưng hết", async () => {
    mo({ ds: () => [phien([dong(11, "Suất trứng", 1, 0, { unfinished_quantity: 1 }), dong(12, "Giò", 1, 0)])] });
    const n = await moViec(/^Gói mang về/, "gói mang về");
    const nut = within(n.getByRole("group", { name: "Món cần gói mang về" })).getAllByRole("button");
    expect(nut).toHaveLength(1); expect(nut[0].textContent).toBe("1 Suất trứngLượt 1, 1 bưng dở, ăn tại bàn");
  });
  it("chạm một dòng là đổi dấu; chỉ kê dòng còn suất chưa bưng; dấu theo số đọc lại", async () => {
    let ve = false;
    const g = mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", 2, 1, { is_takeaway: ve }), dong(12, "Giò", 1, 0)])], ghi: () => { ve = true; return { status: 200, body: { order_line_id: 11, is_takeaway: true } }; } });
    const n = await moViec(/^Gói mang về/, "gói mang về");
    const nut = within(n.getByRole("group", { name: "Món cần gói mang về" })).getAllByRole("button");
    expect(nut).toHaveLength(1); expect(nut[0].getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(nut[0]); fireEvent.click(nut[0]);
    await waitFor(() => expect(n.getByRole("button", { name: /Bánh cuốn thịt/ }).getAttribute("aria-pressed")).toBe("true"));
    expect(ghiCua(g).map((x) => [x.method, x.path, x.body])).toEqual([["PUT", "/order-lines/11/takeaway", { is_takeaway: true }]]);
    expect(n.getByRole("status").textContent).toBe("Bánh cuốn thịt, lượt 1: gói mang về.");
  });
  it("mất phản hồi: nói chưa rõ, không tự gửi lại", async () => {
    const g = mo({ ds: () => [phien([dong(11, "Bánh cuốn thịt", 2, 2)])], ghi: () => "mat-mang" });
    const n = await moViec(/^Gói mang về/, "gói mang về");
    fireEvent.click(n.getByRole("button", { name: /Bánh cuốn thịt/ }));
    expect((await n.findByRole("alert")).textContent).toMatch(/^Chưa rõ máy chủ đã ghi hay chưa/);
    expect(ghiCua(g)).toHaveLength(1);
  });
});
