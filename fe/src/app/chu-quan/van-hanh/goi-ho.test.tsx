// VDB-11 (ADR-188) — gọi hộ khách ngay trên trang Vận hành. Claude, 2026-12-30.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
type Phien = BangVanHanh["sessions"][number];
type TraLoi = { status: number; body?: unknown };
const DOC = "2026-12-29T01:40:00Z", NAY = "2026-12-29T01:10:00Z", XUA = "2026-12-15T01:00:00Z";
const thit = (ordered: number, served: number): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered, served, missing: ordered - served });
const phien = (id: number, them: Partial<Phien> = {}): Phien => ({ table_session_id: id, session_status: "serving", service_group: "serving", tables: [{ dining_table_id: id, label: String(id) }], order_total_vnd: 35000, served_amount_vnd: 35000,
  items: [thit(4, 2)], lines: [], lines_total_vnd: 35000, first_ordered_at: NAY, rounds: [{ sales_order_id: id * 10 + 1, round_no: 1, created_at: NAY, status: "in_kitchen", urgent_since: null, lines: [], items: [thit(4, 2)], total_vnd: 35000 }], opened_at: NAY, arrived_at: NAY, unserved_since: NAY, awaiting_payment_since: null, cuts: [], ...them });
const chuaGoi = (id: number) => phien(id, { session_status: "open", service_group: "no_order", items: [], rounds: [], first_ordered_at: null, unserved_since: null, arrived_at: null });
const MENU = { items: [
  { menu_item_id: 1, item_name: "Bánh cuốn", option_groups: [{ option_group_id: 5, option_group_name: "Nhân", prerequisite_option_ids: [], options: [{ menu_option_id: 11, option_name: "Thịt", is_default: true }, { menu_option_id: 12, option_name: "Chay", is_default: false }] }],
    prices: [{ option_ids: [11], unit_price_vnd: 35000 }, { option_ids: [12], unit_price_vnd: 30000 }] }],
  combos: [{ menu_combo_id: 9, name: "Đầy đủ", price_vnd: 50000, items: [{ menu_item_id: 2, item_name: "Canh", quantity: 1, option_groups: [] }] }] };
const daNhan = (id: number, ban: number): TraLoi => ({ status: 201, body: { sales_order_id: 70, table_session_id: id, dining_table_id: ban, channel_code: "staff_pos", status: "in_progress", total_vnd: 71000, lines: [] } });
function mo({ ds = () => [phien(5)], trong = [2, 4, 10], chuQuan = false, ca = 3 as number | null, ghi = (): TraLoi | "mat-mang" => daNhan(5, 5), menu = 200, bang = (): number => 200 } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.path === "/price-quotes") return { status: 200, body: { lines: [{ line_total_vnd: 50000 }], total_vnd: 50000 } };
    if (g.method === "POST") { const r = ghi(); if (r === "mat-mang") throw new TypeError("fetch failed"); return r; }
    switch (g.path) {
      case "/counter/queue": return { status: 200, body: { read_at: DOC, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] } };
      case "/order-callbacks": return { status: 200, body: { callbacks: [] } };
      case "/sessions/current": return { status: 200, body: { person_id: 7, display_name: "Quầy", role_code: "nhan_vien", is_owner: chuQuan, must_change_password: false, counter_duty_id: ca } };
      case "/service-board": return bang() === 200 ? { status: 200, body: { sale_date: "2026-12-29", read_at: DOC, sessions: ds(), empty_tables: trong.map((i) => ({ dining_table_id: i, label: String(i) })), queue: [], cleaning_tables: [], serve_history: [] } } : { status: 500, body: { code: "internal_error" } };
      case "/production-board": return { status: 200, body: { read_at: DOC, poll_interval_seconds: 20, rows: [] } };
      case "/counter/station-jobs": return { status: 200, body: { jobs: [] } };
      case "/dining-tables": return { status: 200, body: { tables: [{ dining_table_id: 10, label: "10", state: "needs_cleaning" }] } };
      case "/menu": return menu === 200 ? { status: 200, body: MENU } : { status: 500, body: { code: "internal_error" } };
      default: return { status: 404, body: { code: "not_found" } };
    }
  });
}
const goi = (g: GoiDen[]) => g.filter((x) => x.path === "/table-orders");
const ngan = async (ten: string) => within(await screen.findByRole("dialog", { name: ten }));
const moMoi = async () => { fireEvent.click(await screen.findByRole("button", { name: "Gọi hộ khách mới" })); return ngan("Gọi hộ khách mới"); };
const moKhac = async (ban: string) => { fireEvent.click(await screen.findByRole("button", { name: `Việc khác của ${ban}` })); fireEvent.click((await ngan(`${ban} · việc khác`)).getByRole("button", { name: /^Gọi hộ thêm món/ })); return ngan(`${ban} · gọi hộ`); };
type Ngan = Awaited<ReturnType<typeof ngan>>;
const nutGoi = (n: Ngan) => n.getByRole("button", { name: /^Gọi món/ }) as HTMLButtonElement;
const them = async (n: Ngan, ten = "Thêm Bánh cuốn") => fireEvent.click(await n.findByRole("button", { name: ten }));

describe("VDB-11: Gọi hộ", () => {
  it("A1: khách mới — chỉ kê bàn trống, bàn chờ dọn không có; chưa chọn bàn hay chưa chọn món thì chưa gửi được; đơn mang đúng bàn, lựa chọn, Mang về", async () => {
    let co = false;
    const g = mo({ ds: () => co ? [phien(5), phien(44, { tables: [{ dining_table_id: 4, label: "4" }] })] : [phien(5)], ghi: () => { co = true; return daNhan(44, 4); } });
    const n = await moMoi(), ban = within(n.getByRole("group", { name: "Chọn bàn trống" }));
    await waitFor(() => expect(ban.getAllByRole("button").map((b) => b.textContent)).toEqual(["02", "04"]));
    await them(n); expect(nutGoi(n).disabled).toBe(true);
    fireEvent.click(ban.getByRole("button", { name: "Bàn 04" })); expect(nutGoi(n).disabled).toBe(false);
    fireEvent.click(n.getByRole("radio", { name: "Chay" })); fireEvent.change(n.getByRole("spinbutton"), { target: { value: "2" } }); fireEvent.click(n.getByRole("checkbox", { name: "Mang về" }));
    const nut = nutGoi(n); fireEvent.click(nut); fireEvent.click(nut);
    const the = within(await screen.findByRole("group", { name: "Bàn 04" }));
    expect((await the.findByRole("status")).textContent).toBe("Đã gọi hộ Bàn 04, tổng 71.000đ. Bếp thấy ngay.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(goi(g).map((x) => x.body)).toEqual([{ submission_code: expect.stringMatching(/^[0-9a-f-]{36}$/), dining_table_id: 4, lines: [{ menu_item_id: 1, quantity: 2, option_ids: [12], is_takeaway: true }] }]);
  });
  it("A1: bàn đang mở — bàn chọn sẵn, gọi được combo; bàn chưa gọi món thì Gọi hộ là nút chính; bàn đủ món, chờ trả tiền vẫn gọi hộ được", async () => {
    const g = mo({ ds: () => [phien(5), chuaGoi(6), phien(7, { items: [thit(4, 4)] }), phien(8, { session_status: "awaiting_payment", items: [thit(4, 4)] })] });
    const n = await moKhac("Bàn 05");
    expect(n.queryByRole("group", { name: "Chọn bàn trống" })).toBeNull();
    await them(n, "Thêm combo Đầy đủ"); await waitFor(() => expect(nutGoi(n).disabled).toBe(false)); fireEvent.click(nutGoi(n));
    await waitFor(() => expect(goi(g)).toHaveLength(1));
    expect(goi(g)[0].body).toMatchObject({ dining_table_id: 5, lines: [{ menu_combo_id: 9, quantity: 1, is_takeaway: false }] });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Gọi hộ Bàn 06" })); fireEvent.click((await ngan("Bàn 06 · gọi hộ")).getByRole("button", { name: "Huỷ" }));
    for (const b of ["Bàn 07", "Bàn 08"]) fireEvent.click((await moKhac(b)).getByRole("button", { name: "Huỷ" }));
  });
  it("bàn bỏ quên chưa xử lý thì không gọi hộ được, để món khách mới không vào hoá đơn cũ", async () => {
    mo({ ds: () => [phien(3, { first_ordered_at: XUA, opened_at: XUA }), chuaGoi(6)] });
    await screen.findByRole("button", { name: "Xử lý phiên cũ của Bàn 03" });
    fireEvent.click(screen.getByRole("button", { name: "Việc khác của Bàn 03" }));
    const k = await ngan("Bàn 03 · việc khác"); expect(k.queryByRole("button", { name: /^Gọi hộ/ })).toBeNull(); expect(k.getByRole("button", { name: /^Chọn số đem ra/ })).toBeTruthy();
    fireEvent.click(within(k.getByRole("group", { name: "Đóng việc khác" })).getByRole("button", { name: "Đóng" }));
    fireEvent.click(screen.getByRole("button", { name: "Danh sách" }));
    expect(screen.getByRole("button", { name: "Gọi hộ Bàn 06" })).toBeTruthy();
  });
  it("A2: mất phản hồi — đóng rồi mở lại từ bàn khác vẫn ra đúng phiếu cũ, gửi lại cùng dấu cùng thân", async () => {
    let lan = 0;
    const g = mo({ ds: () => [phien(5), chuaGoi(6)], ghi: () => lan++ ? { ...daNhan(5, 5), status: 200 } : "mat-mang" });
    const n = await moKhac("Bàn 05"); await them(n); fireEvent.click(nutGoi(n));
    expect((await n.findByRole("alert")).textContent).toMatch(/Chưa rõ máy chủ đã nhận.*không thành hai đơn/);
    expect((n.getByRole("button", { name: "Thêm Bánh cuốn" }) as HTMLButtonElement).matches(":disabled")).toBe(true);
    fireEvent.click(within(n.getByRole("group", { name: "Gọi hộ" })).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Gọi hộ Bàn 06" }));
    fireEvent.click((await ngan("Bàn 05 · gọi hộ")).getByRole("button", { name: "Gửi lại" }));
    await waitFor(() => expect(goi(g)).toHaveLength(2)); expect(goi(g)[1].body).toEqual(goi(g)[0].body);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Gọi hộ Bàn 06" })); expect(await ngan("Bàn 06 · gọi hộ")).toBeTruthy();
  });
  it.each([["dining_table_needs_cleaning", /đang chờ dọn/], ["menu_item_discontinued", /ngừng bán/], ["outside_selling_hours", /ngoài giờ bán/], ["not_on_counter_duty", /Đăng nhập tại quầy/]])("A2: bị từ chối %s — nói rõ, phiếu còn nguyên, gửi lần sau là dấu mới", async (code, cau) => {
    const g = mo({ ghi: () => ({ status: 409, body: { code, message: "x" } }) });
    const n = await moKhac("Bàn 05"); await them(n); fireEvent.click(nutGoi(n));
    expect((await n.findByRole("alert")).textContent).toMatch(cau);
    expect(n.getByRole("region", { name: "Dòng 1" })).toBeTruthy();
    await waitFor(() => expect(g.filter((x) => x.path === "/menu").length).toBeGreaterThan(1));
    await waitFor(() => expect(nutGoi(n).disabled).toBe(false)); fireEvent.click(nutGoi(n));
    await waitFor(() => expect(goi(g)).toHaveLength(2));
    expect((goi(g)[1].body as { submission_code: string }).submission_code).not.toBe((goi(g)[0].body as { submission_code: string }).submission_code);
  });
  it("A2: đã ghi mà đọc lại bảng lỗi thì nói đã gọi, chưa đọc lại được", async () => {
    let hong = false;
    mo({ bang: () => hong ? 500 : 200, ghi: () => { hong = true; return daNhan(5, 5); } });
    const n = await moKhac("Bàn 05"); await them(n); fireEvent.click(nutGoi(n));
    expect((await screen.findByRole("status", { name: "Kết quả gọi hộ" }, { timeout: 5000 })).textContent).toMatch(/^Đã gọi hộ Bàn 05.*Chưa đọc lại được bảng bàn/);
  });
  it.each([0, null])("A3: chủ quán chưa nhận ca (%s) — thấy câu bảo nhận ca ngay khi mở, chưa có gì để soạn", async (ca) => {
    const g = mo({ chuQuan: true, ca });
    const n = await moMoi();
    expect(n.getByRole("alert").textContent).toMatch(/chưa đứng quầy.*Đăng nhập tại quầy/);
    expect(n.queryByRole("button", { name: /^(Thêm|Gọi món)/ })).toBeNull(); expect(goi(g)).toEqual([]);
  });
  it("người chỉ được xem không có nút; hết bàn trống và menu lỗi đều nói rõ", async () => {
    mo({ ca: null }); await screen.findByRole("group", { name: "Bàn 05" });
    expect(screen.queryByRole("button", { name: /Gọi hộ/ })).toBeNull();
    cleanup(); mo({ trong: [], menu: 500 }); const n = await moMoi();
    expect(n.getByText(/Hết bàn trống/)).toBeTruthy(); expect(await n.findByRole("button", { name: "Đọc lại menu" }, { timeout: 5000 })).toBeTruthy();
  });
});
