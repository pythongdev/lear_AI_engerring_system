// T-228 — test viết trước bởi Claude (2026-10-21); T-308 mở quyền ghi cho chủ quán không đứng quầy.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
type Hang = components["schemas"]["ProductionRow"];
const thu = (menu_component_id: number, component_name: string, nhan: string | null, extra: Partial<ThuVanHanh> = {}): ThuVanHanh => ({
  menu_component_id, component_name, filling_option_ids: nhan ? [11] : [], options: nhan ? [{ option_group_name: "Nhân", option_name: nhan }] : [],
  extra_filling: false, ordered: 5, served: 1, missing: 4, ...extra,
});
const thit = thu(81, "Bánh cuốn", "Thịt");
const thitNhieu = thu(81, "Bánh cuốn", "Thịt", { filling_option_ids: [11, 15], extra_filling: true, ordered: 2, served: 0, missing: 2 });
const trungTai = thu(83, "Trứng tái", null, { ordered: 1, served: 0, missing: 1 });
const gio = thu(84, "Giò", null);
const phien = (id: number, tables: { dining_table_id: number; label: string }[], items: ThuVanHanh[]): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status: "open", service_group: "serving", tables, order_total_vnd: 50000, served_amount_vnd: 10000, items,
  lines: [{ menu_item_id: 1, item_name: "Bánh cuốn đã ghi", quantity: 5, unit_price_vnd: 10000, line_total_vnd: 50000, components: [], options: [] }],
  lines_total_vnd: 50000, first_ordered_at: null, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null, cuts: [],
});
const data: BangVanHanh = {
  sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  sessions: [phien(1, [{ dining_table_id: 21, label: "Bàn 01" }], [thit, thitNhieu, trungTai, gio]),
    phien(2, [{ dining_table_id: 22, label: "Bàn 02" }, { dining_table_id: 23, label: "Bàn 03" }], [thu(81, "Bánh cuốn", "Thịt"), gio])],
  empty_tables: [], queue: [], cleaning_tables: [], serve_history: [],
};
const part = (dining_table_id: number, made: number) => ({ dining_table_id, sales_order_id: null, ordered: 5, pending: 0, made, served: 1, missing: 4 , takeaway_missing: 0});
const hang = (station_code: string, x: Pick<ThuVanHanh, "menu_component_id" | "component_name" | "filling_option_ids">, parts: Hang["parts"]): Hang => ({
  station_code, menu_component_id: x.menu_component_id, component_name: x.component_name, filling_option_ids: x.filling_option_ids,
  ordered: 5, pending: 0, made: 0, served: 1, missing: 4, parts,
});
// Bánh cuốn thịt của Bàn 01: tráng xong 3, gấp xong 2 ⇒ đem ra được nhiều nhất 2. Hàng nhiều nhân và bàn khác không được lẫn vào.
const board = { read_at: "2025-02-03T03:17:30Z", poll_interval_seconds: 20 as const, rows: [
  hang("trang_banh", thit, [part(21, 3), part(22, 5)]), hang("gap_banh", thit, [part(21, 2)]),
  hang("trang_banh", thitNhieu, [part(21, 2)]), hang("gap_banh", thitNhieu, [part(21, 2)]),
] };
const phienDangNhap = (counter_duty_id: number | null, is_owner: boolean) => ({ person_id: 7, display_name: "Chủ", role_code: "chu_quan", is_owner, must_change_password: false, counter_duty_id });

type TraLoi = { status: number; body?: unknown };
function mo({ quay = 3 as number | null, chu = true, bang = () => ({ status: 200, body: board }) as TraLoi, ghi = () => ({ status: 200, body: { station_job_ids: [1, 2, 3, 4], completed_order_ids: [] } }) as TraLoi } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: phienDangNhap(quay, chu) };
    if (g.path === "/service-board") return { status: 200, body: data };
    if (g.path === "/production-board") return bang();
    if (g.path === "/served-marks") return ghi();
    return { status: 404, body: { code: "not_found" } };
  });
}
// VH3-04 (ADR-176) · VDB-08 (ADR-188 điểm 2): đem ra dời từ nhóm *Bàn đang phục vụ* sang thẻ bàn — *Đem ra N* là nút chính, *Chọn số* nằm trong
// *Việc khác*. Ca của ngăn Đem ra từng ô (T-228, T-308, T-313, T-326, VH-07) giữ nguyên: quyền, bàn ghép, khoá gom, gửi trùng, mã từ chối, focus.
const the = async (ten = "Bàn 01") => (await screen.findByRole("region", { name: "Từng bàn" }), screen.findByRole("group", { name: ten }));
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
async function moChon(ten = "Bàn 01") {
  fireEvent.click(await within(await the(ten)).findByRole("button", { name: `Việc khác của ${ten}` }));
  fireEvent.click(within(await screen.findByRole("dialog", { name: `${ten} · việc khác` })).getByRole("button", { name: /^Chọn số đem ra/ }));
  return screen.findByRole("dialog", { name: `${ten} · chọn số đem ra` });
}
async function moNgan() {
  const ngan = await moChon();
  await within(ngan).findByRole("group", { name: "Thịt: số đem ra" });
  return ngan;
}
const nhomSo = (ngan: HTMLElement, ten: string) => within(within(ngan).getByRole("group", { name: `${ten}: số đem ra` }));

describe("Vận hành — ghi đem ra một lệnh cho cả bàn (VH3-04)", () => {
  it("dòng bàn: còn thiếu, đã đem ra / khách đặt, bếp làm xong M theo min của các trạm; Đem ra M gửi một lệnh mỗi hàng trạm rồi đọc lại", async () => {
    const g = mo();
    const d = await the();
    expect(d.textContent).toContain("Đã ra 2 / khách đặt 13 cái · còn thiếu 11");
    const truoc = g.filter((x) => x.path === "/service-board").length;
    const nut = await within(d).findByRole("button", { name: "Đem ra 4 cái cho Bàn 01: 4 thịt" });
    expect(nut.textContent).toBe("Đem ra 4");
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(posts(g)).toHaveLength(1));
    expect(posts(g)[0]).toEqual({ method: "POST", path: "/served-marks", body: { dining_table_id: 21, items: [
      { station_code: "trang_banh", menu_component_id: 81, filling_option_ids: [11], quantity: 2 },
      { station_code: "gap_banh", menu_component_id: 81, filling_option_ids: [11], quantity: 2 },
      { station_code: "trang_banh", menu_component_id: 81, filling_option_ids: [11, 15], quantity: 2 },
      { station_code: "gap_banh", menu_component_id: 81, filling_option_ids: [11, 15], quantity: 2 },
    ] } });
    expect((await screen.findByRole("status", { name: "Kết quả đem ra" })).textContent).toBe("Đã ghi đem ra 4 cái cho Bàn 01: 4 thịt.");
    await waitFor(() => expect(g.filter((x) => x.path === "/service-board").length).toBe(truoc + 1));
  });
  it("ngăn Chọn số: mỗi thứ còn thiếu một hàng 0…phần bếp làm xong, nói phần chưa làm; xác nhận tắt tới khi chọn; một lệnh cho cả bàn", async () => {
    const g = mo();
    const ngan = await moNgan();
    expect(ngan.getAttribute("data-component")).toBe("NganDay");
    expect(nhomSo(ngan, "Thịt").getAllByRole("button").map((x) => x.textContent)).toEqual(["0", "1", "2"]);
    expect(nhomSo(ngan, "Thịt nhiều").getAllByRole("button").map((x) => x.textContent)).toEqual(["0", "1", "2"]);
    expect(nhomSo(ngan, "Trứng tái").getAllByRole("button").map((x) => x.textContent)).toEqual(["0"]);
    expect(ngan.textContent).toContain("Còn 2 cái bếp chưa làm xong.");
    const xn = within(ngan).getByRole("button", { name: "Chọn số để đem ra" }) as HTMLButtonElement;
    expect(xn.disabled).toBe(true);
    const mot = nhomSo(ngan, "Thịt").getByRole("button", { name: "1" });
    expect(mot.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(mot); fireEvent.click(nhomSo(ngan, "Thịt nhiều").getByRole("button", { name: "2" }));
    expect(mot.getAttribute("aria-pressed")).toBe("true");
    expect(within(ngan).getByRole("status").textContent).toBe("Đem ra 3 cái: 3 thịt.");
    fireEvent.click(within(ngan).getByRole("button", { name: "Đem ra 3 cái" }));
    await waitFor(() => expect(posts(g)).toHaveLength(1));
    expect((posts(g)[0].body as { items: { quantity: number; filling_option_ids: number[] }[] }).items.map((i) => [i.filling_option_ids.join("+"), i.quantity]))
      .toEqual([["11", 1], ["11", 1], ["11+15", 2], ["11+15", 2]]);
    expect((await screen.findByRole("status", { name: "Kết quả đem ra" })).textContent).toBe("Đã ghi đem ra 3 cái cho Bàn 01: 3 thịt.");
  });
  it("T-326 A2: giò gửi đúng hàng trạm của giò", async () => {
    const g = mo({ bang: () => ({ status: 200, body: { ...board, rows: [hang("tram_gio_thu", gio, [part(21, 3)])] } }) });
    const ngan = await moChon();
    fireEvent.click(await within(await within(ngan).findByRole("group", { name: "Giò: số đem ra" })).findByRole("button", { name: "3" }));
    fireEvent.click(within(ngan).getByRole("button", { name: "Đem ra 3 cái" }));
    await waitFor(() => expect(posts(g)).toHaveLength(1));
    expect(posts(g)[0].body).toEqual({ dining_table_id: 21, items: [{ station_code: "tram_gio_thu", menu_component_id: 84, filling_option_ids: [], quantity: 3 }] });
  });
  it("bếp chưa làm gì thì nút chính là Báo bếp xong, mở ngăn báo bếp của đúng bàn; Việc khác không lặp nút ấy", async () => {
    mo({ bang: () => ({ status: 200, body: { ...board, rows: [] } }) });
    const d = await the();
    await waitFor(() => expect(within(d).getAllByRole("button").map((x) => x.textContent)).toEqual(["Báo bếp xong", "Việc khác", "Hiện chi tiết · 0 lần đem ra"]));
    fireEvent.click(within(d).getByRole("button", { name: "Việc khác của Bàn 01" }));
    const khac = await screen.findByRole("dialog", { name: "Bàn 01 · việc khác" });
    expect([...khac.querySelectorAll(".vh-viec-khac b")].map((x) => x.textContent)).toEqual(["Chọn số đem ra", "Gọi hộ thêm món", "Tính tiền"]);
    fireEvent.click(within(khac).getAllByRole("button", { name: /^Đóng/ })[0]);
    fireEvent.click(within(d).getByRole("button", { name: "Báo bếp xong Bàn 01" }));
    expect(await screen.findByRole("dialog", { name: "Bàn 01 · báo bếp xong" })).toBeTruthy();
  });
  it("chủ quán không đứng quầy vẫn có nút ghi đem ra", async () => {
    const g = mo({ quay: null });
    expect(await within(await the()).findByRole("button", { name: /^Đem ra 4 cái cho Bàn 01/ })).toBeTruthy();
    expect(posts(g)).toHaveLength(0);
  });
  it("người không phải chủ quán và không đứng quầy không có nút ghi nào, chỉ xem chi tiết; không đọc việc của bếp", async () => {
    const g = mo({ quay: null, chu: false });
    const d = await the();
    expect(within(d).getAllByRole("button").map((x) => x.getAttribute("aria-label"))).toEqual(["Hiện chi tiết Bàn 01"]);
    fireEvent.click(screen.getByRole("button", { name: /^Theo lượt gọi/ }));
    expect(g.some((x) => x.path === "/counter/station-jobs")).toBe(false);
    expect(posts(g)).toHaveLength(0);
  });
  it("bấm Đem ra N cái hai lần chỉ gửi một lần", async () => {
    const g = mo();
    const ngan = await moNgan();
    fireEvent.click(nhomSo(ngan, "Thịt").getByRole("button", { name: "1" }));
    const nut = within(ngan).getByRole("button", { name: "Đem ra 1 cái" });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(posts(g)).toHaveLength(1);
  });
  it.each([
    ["served_quantity_exceeds_made", 409, "Số ra bàn vượt số đã làm", true],
    ["not_on_counter_duty", 403, "chưa đứng quầy", false],
  ])("cửa từ chối %s: báo theo mã trong ngăn, không báo đã ghi", async (code, status, text, docLai) => {
    const g = mo({ ghi: () => ({ status, body: { code, message: "x" } }) });
    const ngan = await moNgan();
    fireEvent.click(nhomSo(ngan, "Thịt").getByRole("button", { name: "1" }));
    const truoc = g.filter((x) => x.path === "/service-board").length;
    fireEvent.click(within(ngan).getByRole("button", { name: "Đem ra 1 cái" }));
    expect((await within(ngan).findByRole("alert")).textContent).toContain(text);
    expect(screen.queryByText(/^Đã ghi đem ra/)).toBeNull();
    if (docLai) await waitFor(() => expect(g.filter((x) => x.path === "/service-board").length).toBe(truoc + 1));
  });
  it("mất phản hồi: báo chưa xác nhận được, không gửi lại ngầm", async () => {
    const g = mo({ ghi: () => { throw new TypeError("Failed to fetch"); } });
    const ngan = await moNgan();
    fireEvent.click(nhomSo(ngan, "Thịt").getByRole("button", { name: "1" }));
    fireEvent.click(within(ngan).getByRole("button", { name: "Đem ra 1 cái" }));
    expect((await within(ngan).findByRole("alert")).textContent).toContain("Chưa xác nhận được kết quả");
    expect(posts(g)).toHaveLength(1);
  });
  it("Esc đóng ngăn không ghi, trả focus về nút Việc khác đã mở nó; Huỷ cũng không ghi", async () => {
    const g = mo();
    const o = await within(await the()).findByRole("button", { name: "Việc khác của Bàn 01" });
    o.focus();
    const ngan = await moChon();
    fireEvent.keyDown(ngan, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(o));
    const lai = await moNgan();
    fireEvent.click(nhomSo(lai, "Thịt").getByRole("button", { name: "2" }));
    fireEvent.click(within(lai).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(posts(g)).toHaveLength(0);
  });
  it("đọc bảng sản xuất lỗi: ngăn báo lỗi, không có nút số; dòng không có Đem ra M", async () => {
    mo({ bang: () => ({ status: 500, body: { code: "internal", message: "x" } }) });
    const d = await the();
    fireEvent.click(await within(d).findByRole("button", { name: "Đem ra Bàn 01" }));
    const ngan = await screen.findByRole("dialog", { name: "Bàn 01 · chọn số đem ra" });
    expect((await within(ngan).findByRole("alert")).textContent).toContain("Chưa đọc được số bếp đã làm");
    expect(within(ngan).queryByRole("group", { name: /số đem ra$/ })).toBeNull();
    expect(within(d).queryByRole("button", { name: /^Đem ra \d/ })).toBeNull();
  });
  it("T-313 · VH3-07 A4: thẻ bàn mở được chi tiết món đã đặt, không còn nút Báo đem ra", async () => {
    mo();
    const btn = await screen.findByRole("button", { name: "Hiện chi tiết Bàn 01" });
    fireEvent.click(btn);
    expect(document.getElementById(btn.getAttribute("aria-controls")!)!.querySelector(".mon-goc li")!.textContent).toBe("5Bánh cuốn đã ghi");
    expect(screen.queryByRole("button", { name: /^Báo đem ra/ })).toBeNull();
  });
});
