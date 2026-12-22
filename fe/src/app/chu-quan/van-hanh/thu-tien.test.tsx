// T-512 (phần B của T-227) — tính tiền, thu tiền (đóng phiên) và dọn bàn trên trang Vận hành. Claude, 2026-12-20.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
const thit = (missing: number): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11],
  options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered: 4, served: 4 - missing, missing });
const phien = (id: number, ban: number, session_status: string, missing = 0): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status, service_group: "serving", tables: [{ dining_table_id: ban, label: String(ban) }],
  order_total_vnd: 40000, served_amount_vnd: 30000, items: [thit(missing)], lines: [], lines_total_vnd: 40000, first_ordered_at: null,
});
const data: BangVanHanh = { sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  sessions: [phien(11, 1, "serving", 1), phien(12, 2, "awaiting_payment"), phien(13, 3, "open")],
  empty_tables: [{ dining_table_id: 4, label: "4" }, { dining_table_id: 5, label: "5" }], serve_history: [] };
const banQuan = { tables: [
  { dining_table_id: 4, label: "4", state: "needs_cleaning" }, { dining_table_id: 5, label: "5", state: "empty" },
] };
const dangNhap = (counter_duty_id: number | null, is_owner: boolean) => ({ person_id: 7, display_name: "Chủ", role_code: is_owner ? "chu_quan" : "nhan_vien", is_owner, must_change_password: false, counter_duty_id });
type TraLoi = { status: number; body?: unknown };
const loi = (status: number, code: string, field?: string): TraLoi => ({ status, body: { code, message: "x", ...(field ? { field } : {}) } });
function mo({ quay = 3 as number | null, chu = true, ghi = (g: GoiDen): TraLoi => {
  if (g.path.endsWith("/bill-request")) return { status: 200, body: { table_session_id: 11, status: "awaiting_payment", due_vnd: 30000 } };
  if (g.path.endsWith("/closing")) return { status: 201, body: { bill_id: 9, table_session_id: 12, due_vnd: 30000 } };
  return { status: 200, body: { dining_table_id: 4, state: "empty" } };
} } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") return ghi(g);
    if (g.path === "/sessions/current") return { status: 200, body: dangNhap(quay, chu) };
    if (g.path === "/service-board") return { status: 200, body: data };
    if (g.path === "/dining-tables") return { status: 200, body: banQuan };
    return { status: 404, body: { code: "not_found" } };
  });
}
const khoi = async () => within(await screen.findByRole("region", { name: "Thu tiền và dọn bàn" }));
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const ngan = () => screen.findByRole("dialog", { name: "Bàn 02 · thu tiền" });
const ket = async () => (await screen.findByRole("status", { name: "Kết quả thu tiền" })).textContent;

describe("Vận hành — tính tiền, thu tiền, dọn bàn (T-512)", () => {
  it("A1: chỉ phiên serving có Tính tiền, phiên open không có nút; bấm lặp chỉ gửi một lần, báo số backend trả", async () => {
    const g = mo(); const k = await khoi();
    expect(k.queryByRole("button", { name: /Bàn 03/ })).toBeNull();
    const nut = k.getByRole("button", { name: "Tính tiền Bàn 01" });
    expect(k.getByText(/Bánh đã ra 30\.000.*còn món chưa ra/)).toBeTruthy();
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Bàn 01 chờ thanh toán: phải thu 30.000đ.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/11/bill-request", body: undefined }]);
    await waitFor(() => expect(g.filter((x) => x.path === "/service-board").length).toBeGreaterThan(1));
  });
  it("T-525: chủ quán không nhận ca vẫn Tính tiền và Thu tiền được", async () => {
    const g = mo({ quay: null, chu: true }); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Tính tiền Bàn 01" }));
    expect(await ket()).toBe("Bàn 01 chờ thanh toán: phải thu 30.000đ.");
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    fireEvent.click(h.getByRole("button", { name: "Tất cả tiền mặt" }));
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    expect(await ket()).toBe("Đã thu 30.000đ và đóng Bàn 02. Bàn đang chờ dọn.");
    expect(posts(g).map((x) => x.path)).toEqual(["/table-sessions/11/bill-request", "/table-sessions/12/closing"]);
  });
  it("A2: Tất cả tiền mặt gửi đúng ba phần tiền một lần; đóng xong báo chờ dọn", async () => {
    const g = mo(); const k = await khoi();
    expect(k.getByText("◆ Chờ thanh toán")).toBeTruthy();
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    expect(h.getByText("30.000đ")).toBeTruthy();
    fireEvent.click(h.getByRole("button", { name: "Tất cả tiền mặt" }));
    expect((h.getByLabelText("Tiền mặt (đồng)") as HTMLInputElement).value).toBe("30000");
    const xn = h.getByRole("button", { name: "Xác nhận đã thu" });
    fireEvent.click(xn); fireEvent.click(xn);
    expect(await ket()).toBe("Đã thu 30.000đ và đóng Bàn 02. Bàn đang chờ dọn.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/12/closing", body: { cash_vnd: 30000, transfer_vnd: 0, debt_vnd: 0 } }]);
  });
  it("A2: chia chuyển khoản + nợ gửi debtor_name; chủ quán giảm giá gửi discount kèm tên khách", async () => {
    const g = mo(); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    fireEvent.change(h.getByLabelText("Chuyển khoản (đồng)"), { target: { value: "20.000" } });
    fireEvent.change(h.getByLabelText("Cho nợ (đồng)"), { target: { value: "5000" } });
    fireEvent.change(h.getByLabelText("Tên người nợ"), { target: { value: " Anh Tư " } });
    fireEvent.change(h.getByLabelText("Giảm cả đơn (đồng) — chỉ chủ quán"), { target: { value: "5000" } });
    fireEvent.change(h.getByLabelText("Tên khách được giảm"), { target: { value: "Chị Lan" } });
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    await waitFor(() => expect(posts(g)).toHaveLength(1));
    expect(posts(g)[0].body).toEqual({ cash_vnd: 0, transfer_vnd: 20000, debt_vnd: 5000, debtor_name: "Anh Tư", discount_vnd: 5000, discount_customer_name: "Chị Lan" });
  });
  it("A2: người đứng quầy không phải chủ quán không thấy ô giảm giá", async () => {
    mo({ chu: false }); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    expect(h.queryByLabelText(/Giảm cả đơn/)).toBeNull();
    expect(h.getByLabelText("Tiền mặt (đồng)")).toBeTruthy();
  });
  it("A3: bàn chờ dọn hiện ở khối và Sơ đồ; Đã dọn gửi một lần", async () => {
    const g = mo(); const k = await khoi();
    expect(await k.findByText("△ Chờ dọn")).toBeTruthy();
    const tile = [...document.querySelectorAll(".table-tile")].find((t) => t.querySelector("strong")!.textContent === "04")!;
    expect(tile.className).toContain("cleaning");
    expect(tile.textContent).toContain("Chờ dọn");
    const tile5 = [...document.querySelectorAll(".table-tile")].find((t) => t.querySelector("strong")!.textContent === "05")!;
    expect(tile5.textContent).toContain("Còn trống");
    const nut = k.getByRole("button", { name: "Đã dọn Bàn 04" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Bàn 04 đã dọn, bàn trống lại.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/dining-tables/4/cleaning", body: undefined }]);
  });
  it.each([
    ["Tính tiền Bàn 01", loi(403, "not_on_counter_duty"), /chưa đứng quầy/],
    ["Tính tiền Bàn 01", loi(409, "table_session_transition_not_allowed"), /đã đổi trạng thái/],
    ["Đã dọn Bàn 04", loi(409, "dining_table_not_needing_cleaning"), /không còn chờ dọn/],
  ])("A4: %s bị từ chối → lời tiếng Việt", async (ten, tl, chu) => {
    mo({ ghi: () => tl }); const k = await khoi();
    fireEvent.click(await k.findByRole("button", { name: ten }));
    expect(await ket()).toMatch(chu);
  });
  it.each([
    [loi(409, "payment_parts_mismatch"), /chưa bằng số phải thu/],
    [loi(422, "debtor_name_mismatch"), /tên người nợ/],
    [loi(403, "owner_only"), /Chỉ chủ quán/],
    [loi(400, "invalid_request", "discount_customer_name"), /tên khách được giảm/],
  ])("A4: thu tiền bị từ chối %# → lời tiếng Việt trong ngăn, ngăn còn mở", async (tl, chu) => {
    mo({ ghi: () => tl }); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = await ngan();
    fireEvent.click(within(h).getByRole("button", { name: "Xác nhận đã thu" }));
    expect((await within(h).findByRole("alert")).textContent).toMatch(chu);
  });
  it("chỉ được xem (không chủ quán, không đứng quầy): không có nút ghi", async () => {
    mo({ chu: false, quay: null }); const k = await khoi();
    expect(k.getByText("Bàn 01")).toBeTruthy();
    expect(k.queryAllByRole("button")).toHaveLength(0);
  });
});
