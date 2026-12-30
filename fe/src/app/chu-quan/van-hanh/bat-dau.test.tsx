// T-514 — nút Bắt đầu phục vụ cho bàn sắp phục vụ: bếp làm xong (một mẻ mỗi nhóm) rồi mở ngăn đem ra. Claude, 2026-12-21.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(() => { cleanup(); xong = false; });
const thit: ThuVanHanh = { menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11],
  options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered: 2, served: 0, missing: 2 };
const phien = (id: number, tables: { dining_table_id: number; label: string }[]): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status: "serving", service_group: "waiting", tables, order_total_vnd: 20000, served_amount_vnd: 0,
  items: [thit], lines: [], lines_total_vnd: 20000, first_ordered_at: null, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null, cuts: [],
});
const data: BangVanHanh = { sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  sessions: [phien(21, [{ dining_table_id: 2, label: "2" }]), phien(22, [{ dining_table_id: 5, label: "5" }, { dining_table_id: 6, label: "6" }])],
  empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] };
const viec = (station_job_id: number, station_code: string, dining_table_id: number, status = "pending") => ({
  station_job_id, station_code, dining_table_id, status, order_status: "in_progress", transferable: false, component_name: "Bánh cuốn",
  sales_order_id: 9, menu_component_id: 81, filling_option_ids: [11], wrong_make_note_id: null, production_batch_id: null });
const jobs = { jobs: [viec(101, "trang_banh", 2), viec(102, "trang_banh", 2), viec(103, "gap_banh", 2), viec(104, "gap_banh", 2),
  viec(105, "gap_banh", 2, "made"), viec(106, "trang_banh", 7)] };
const part = (made: number) => ({ dining_table_id: 2, sales_order_id: null, ordered: 2, pending: 0, made, served: 0, missing: 2 , takeaway_missing: 0});
// Bếp chưa xong gì thì thẻ có *Bắt đầu phục vụ*; `xong` là bếp đã xong đủ.
let xong = false;
const board = { read_at: "2025-02-03T03:17:30Z", poll_interval_seconds: 20 as const, rows: [
  { station_code: "trang_banh", menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], ordered: 2, pending: 0, made: 2, served: 0, missing: 2, parts: [part(2)] },
  { station_code: "gap_banh", menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11], ordered: 2, pending: 0, made: 2, served: 0, missing: 2, parts: [part(2)] },
] };
type TraLoi = { status: number; body?: unknown };
function mo({ quay = 3 as number | null, chu = true, me = (): TraLoi => ({ status: 201, body: { production_batch_id: 50, made_at: "2025-02-03T03:18:00Z", station_job_ids: [101, 102] } }) } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.path === "/production-batches") { const r = me(); xong = r.status === 201; return r; }
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "Chủ", role_code: "chu_quan", is_owner: chu, must_change_password: false, counter_duty_id: quay } };
    if (g.path === "/service-board") return { status: 200, body: data };
    if (g.path === "/counter/station-jobs") return { status: 200, body: jobs };
    if (g.path === "/production-board") return { status: 200, body: xong ? board : { ...board, rows: [] } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [] } };
    return { status: 404, body: { code: "not_found" } };
  });
}
// VH3-06: nút Bắt đầu phục vụ dời từ Cộng thử ghép đơn sang thẻ bàn sắp phục vụ ở khung Từng bàn.
const congThu = async () => within(await screen.findByRole("region", { name: "Từng bàn" }));
const ngan = () => screen.findByRole("dialog", { name: "Bàn 02 · bắt đầu phục vụ" });
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");

describe("Vận hành — Bắt đầu phục vụ bàn sắp phục vụ (T-514)", () => {
  it("A1 · VDB-08: bàn một mã có nút; bàn ghép có khi biết lượt của nó; người chỉ được xem không có", async () => {
    mo(); const c = await congThu();
    expect(await c.findByRole("button", { name: "Bắt đầu phục vụ Bàn 02" })).toBeTruthy();
    expect(c.queryByRole("button", { name: /Bắt đầu phục vụ Bàn 05/ })).toBeNull();
    cleanup();
    const goc = data.sessions[1].rounds;
    data.sessions[1].rounds = [{ sales_order_id: 12, round_no: 1, created_at: data.read_at, status: "in_kitchen", urgent_since: null, lines: [], items: [thit], total_vnd: 20000 }];
    mo(); expect(await (await congThu()).findByRole("button", { name: /Bắt đầu phục vụ Bàn 05/ })).toBeTruthy();
    data.sessions[1].rounds = goc;
    cleanup();
    mo({ chu: false, quay: null }); const c2 = await congThu();
    await c2.findByRole("group", { name: "Bàn 02 · sắp phục vụ" });
    expect(c2.queryByRole("button", { name: /Bắt đầu phục vụ/ })).toBeNull();
  });
  it("A2: ngăn gom việc chờ đúng của bàn theo trạm; Xong gửi một mẻ đúng id, bấm lặp không gửi hai lần", async () => {
    const g = mo(); const c = await congThu();
    fireEvent.click(await c.findByRole("button", { name: "Bắt đầu phục vụ Bàn 02" }));
    const h = within(await ngan());
    const ds = await h.findByRole("list", { name: "Việc bếp đang chờ" });
    expect([...ds.querySelectorAll("li")].map((li) => li.querySelector("small")!.textContent)).toEqual(["Tráng bánh · chờ 2", "Gấp bánh · chờ 2"]);
    const nut = h.getByRole("button", { name: "Bếp xong 2 Thịt · Tráng bánh" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect((await h.findByRole("status", { name: "Kết quả bếp làm xong" })).textContent).toBe("Đã ghi bếp làm xong 2 Thịt (Tráng bánh).");
    expect(posts(g)).toEqual([{ method: "POST", path: "/production-batches", body: { station_job_ids: [101, 102] } }]);
    await waitFor(() => expect(g.filter((x) => x.path === "/counter/station-jobs").length).toBeGreaterThan(1));
  });
  // VH3-04 A4: phần Đem ra của ngăn này mở ngăn Chọn số của cả bàn (thay ngăn Đem ra từng thứ).
  it("A3: Đem ra trong ngăn mở ngăn Chọn số của đúng bàn", async () => {
    mo(); const c = await congThu();
    fireEvent.click(await c.findByRole("button", { name: "Bắt đầu phục vụ Bàn 02" }));
    const h = within(await ngan());
    fireEvent.click(await h.findByRole("button", { name: "Bếp xong 2 Thịt · Tráng bánh" }));
    await h.findByRole("status", { name: "Kết quả bếp làm xong" });
    fireEvent.click(h.getByRole("button", { name: "Đem ra Bàn 02 · Thịt" }));
    const dem = await screen.findByRole("dialog", { name: "Bàn 02 · chọn số đem ra" });
    expect(await within(within(dem).getByRole("group", { name: "Thịt: số đem ra" })).findByRole("button", { name: "2" })).toBeTruthy();
    expect(screen.queryByRole("dialog", { name: "Bàn 02 · bắt đầu phục vụ" })).toBeNull();
  });
  it("T-515: chủ quán không nhận ca vẫn thấy nút Xong và gửi được một mẻ", async () => {
    const g = mo({ chu: true, quay: null }); const c = await congThu();
    fireEvent.click(await c.findByRole("button", { name: "Bắt đầu phục vụ Bàn 02" }));
    const h = within(await ngan());
    fireEvent.click(await h.findByRole("button", { name: "Bếp xong 2 Thịt · Tráng bánh" }));
    expect((await h.findByRole("status", { name: "Kết quả bếp làm xong" })).textContent).toBe("Đã ghi bếp làm xong 2 Thịt (Tráng bánh).");
    expect(posts(g)).toEqual([{ method: "POST", path: "/production-batches", body: { station_job_ids: [101, 102] } }]);
  });
  it.each([
    [{ status: 403, body: { code: "not_on_counter_duty", message: "x" } }, /chưa đứng quầy/],
    [{ status: 409, body: { code: "station_job_transition_not_allowed", message: "x" } }, /trạng thái đã đổi/],
  ])("A4: bấm mẻ bị từ chối %# → lời tiếng Việt", async (tl, chu) => {
    mo({ me: () => tl }); const c = await congThu();
    fireEvent.click(await c.findByRole("button", { name: "Bắt đầu phục vụ Bàn 02" }));
    const h = within(await ngan());
    fireEvent.click(await h.findByRole("button", { name: "Bếp xong 2 Thịt · Tráng bánh" }));
    expect((await h.findByRole("alert")).textContent).toMatch(chu);
  });
});
