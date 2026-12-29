// T-517 — đem ra nước chấm ở Vận hành. Claude, 2026-12-24.
// Dữ liệu giả theo backend (bang_van_hanh.sql, gom.sql): nước chấm là một hàng riêng của trạm canh, `menu_component_id` null,
// tên 'nước chấm', `filling_option_ids` rỗng, mỗi đơn đúng một cái.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);

// Bàn 01 đã ra đủ 4 bánh; chỉ còn nước chấm (mỗi đơn một cái).
const thit: ThuVanHanh = { menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11],
  options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered: 4, served: 4, missing: 0 };
const nuocCham = (ordered: number, served: number): ThuVanHanh => ({ menu_component_id: null, component_name: "nước chấm",
  filling_option_ids: [], options: [], extra_filling: false, ordered, served, missing: ordered - served });
const bang = (session_status: string, nuoc: ThuVanHanh): BangVanHanh => ({
  sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z", empty_tables: [], serve_history: [], queue: [], cleaning_tables: [],
  sessions: [{ table_session_id: 11, session_status, service_group: "serving", tables: [{ dining_table_id: 21, label: "Bàn 01" }],
    order_total_vnd: 40000, served_amount_vnd: 40000, items: [thit, nuoc], lines: [], lines_total_vnd: 40000, first_ordered_at: null, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null }],
});
// Một hàng của bảng nhu cầu: phần của Bàn 01 và phần của một bàn khác (đã làm sẵn, không được lẫn vào).
const hangCanh = (ordered: number, made: number): components["schemas"]["ProductionRow"] => ({
  station_code: "canh", menu_component_id: null, component_name: "nước chấm", filling_option_ids: [],
  ordered: ordered + 1, pending: ordered - made, made: made + 1, served: 0, missing: ordered + 1,
  parts: [
    { dining_table_id: 21, sales_order_id: null, ordered, pending: ordered - made, made, served: 0, missing: ordered },
    { dining_table_id: 22, sales_order_id: null, ordered: 1, pending: 0, made: 1, served: 0, missing: 1 },
  ],
});

// Backend giả có trạng thái: ghi đem ra hay tính tiền xong thì lần đọc sau trả bảng mới.
function mo({ trangThai = "serving", donHang = 1, daLam = 1, items }: { trangThai?: string; donHang?: number; daLam?: number; items?: ThuVanHanh[] } = {}) {
  let phien = trangThai, daRa = 0;
  return voiBackend(<Page />, (g: GoiDen) => {
    if (g.path === "/counter/queue") return { status: 200, body: { read_at: "2025-02-03T03:17:29Z", poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] } };
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "Chủ", role_code: "chu_quan", is_owner: true, must_change_password: false, counter_duty_id: 3 } };
    if (g.path === "/service-board") {
      const b = bang(phien, nuocCham(donHang, daRa));
      return { status: 200, body: items ? { ...b, sessions: b.sessions.map((p) => ({ ...p, items })) } : b };
    }
    if (g.path === "/production-board") return { status: 200, body: { read_at: "2025-02-03T03:17:30Z", poll_interval_seconds: 20, rows: daRa < donHang ? [hangCanh(donHang, daLam)] : [] } };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [] } };
    if (g.path === "/served-marks") {
      daRa += (g.body as { items: { quantity: number }[] }).items[0].quantity;
      return { status: 200, body: { station_job_ids: [1], completed_order_ids: [] } };
    }
    if (g.path === "/table-sessions/11/bill-request") {
      phien = "awaiting_payment";
      return { status: 200, body: { table_session_id: 11, status: phien, due_vnd: 40000 } };
    }
    return { status: 404, body: { code: "not_found" } };
  });
}

const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const dangPhucVu = async () => within(await screen.findByRole("listitem", { name: "Bàn đang phục vụ" }));
const thuTien = async () => within(await screen.findByRole("listitem", { name: "Thu tiền" }));
const theBan = () => within(screen.getByRole("region", { name: "Từng bàn" })).getByRole("group", { name: "Bàn 01" });
const gui = { method: "POST", path: "/served-marks", body: { dining_table_id: 21, items: [
  { station_code: "canh", menu_component_id: null, filling_option_ids: [], quantity: 1 },
] } };
async function moNgan() {
  fireEvent.click(await (await dangPhucVu()).findByRole("button", { name: "Chọn số đem ra cho Bàn 01" }));
  const ngan = await screen.findByRole("dialog", { name: "Bàn 01 · chọn số đem ra" });
  const so = within(await within(ngan).findByRole("group", { name: "nước chấm: số đem ra" }));
  return { ngan, so };
}

describe("Vận hành — đem ra nước chấm (T-517)", () => {
  it("A1: nút Đem ra 1 cái ở Bàn đang phục vụ gửi đúng hàng canh của nước chấm; bấm lặp một lần", async () => {
    const g = mo();
    const nut = await (await dangPhucVu()).findByRole("button", { name: "Đem ra 1 cái cho Bàn 01: 1 nước chấm" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect((await screen.findByRole("status", { name: "Kết quả đem ra" })).textContent).toBe("Đã ghi đem ra 1 cái cho Bàn 01: 1 nước chấm.");
    expect(posts(g)).toEqual([gui]);
  });
  it("A1: ngăn Chọn số có hàng nước chấm, gửi đúng một mục; bấm lặp một lần", async () => {
    const g = mo();
    const { ngan, so } = await moNgan();
    fireEvent.click(so.getByRole("button", { name: "1" }));
    const nut = within(ngan).getByRole("button", { name: "Đem ra 1 cái" });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(posts(g)).toEqual([gui]);
  });
  it("A2: đem ra nước chấm xong thì bàn đủ món, dòng Thu tiền và ngăn thu tiền hết câu còn món chưa ra", async () => {
    mo();
    fireEvent.click(await (await dangPhucVu()).findByRole("button", { name: "Đem ra 1 cái cho Bàn 01: 1 nước chấm" }));
    await waitFor(() => expect(theBan().querySelector(".vh-badge")!.textContent).toBe("✓ Đủ món"));
    expect(screen.queryByRole("listitem", { name: "Bàn đang phục vụ" })).toBeNull();
    const k = await thuTien();
    expect(k.getByRole("listitem", { name: "Bàn 01" }).textContent).toContain("Đủ món 4 cái · 1 nước chấm · chưa tính tiền");
    fireEvent.click(k.getByRole("button", { name: "Tính tiền Bàn 01" }));
    await waitFor(() => expect(k.getByRole("listitem", { name: "Bàn 01" }).textContent).toContain("Chờ thanh toán · đã ra đủ 4 cái · 1 nước chấm"));
    expect(theBan().textContent).not.toMatch(/chưa ra/);
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 01" }));
    const ngan = await screen.findByRole("dialog", { name: "Bàn 01 · thu tiền" });
    expect(ngan.textContent).not.toMatch(/còn món chưa ra|huỷ phần chưa ra/);
  });
  it("A2: nước chấm chưa ra thì dòng Thu tiền, thẻ bàn và ngăn thu tiền vẫn báo", async () => {
    mo({ trangThai: "awaiting_payment" });
    const k = await thuTien();
    expect(k.getByRole("listitem", { name: "Bàn 01" }).textContent).toContain("còn thiếu 1 nước chấm, thu tiền sẽ huỷ phần ấy");
    expect(theBan().textContent).toContain("Còn thiếu 1 nước chấm chưa ra; thu tiền sẽ huỷ phần chưa ra");
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 01" }));
    const ngan = await screen.findByRole("dialog", { name: "Bàn 01 · thu tiền" });
    expect(ngan.textContent).toContain("Bàn còn món chưa ra. Thu tiền sẽ huỷ phần chưa ra");
  });
  it("A3: bếp chưa làm nước chấm thì ngăn nói còn chờ bếp, chỉ chọn được 0", async () => {
    const g = mo({ daLam: 0 });
    const { ngan, so } = await moNgan();
    expect(so.getAllByRole("button").map((x) => x.textContent)).toEqual(["0"]);
    expect(ngan.textContent).toContain("còn thiếu 1 · bếp xong 0");
    expect(ngan.textContent).toContain("Còn 1 cái bếp chưa làm xong.");
    expect((within(ngan).getByRole("button", { name: "Chọn số để đem ra" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(within(ngan).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect((await dangPhucVu()).queryByRole("button", { name: /^Đem ra / })).toBeNull();
    expect(posts(g)).toHaveLength(0);
  });
  it("A3: hai đơn mà bếp mới làm một phần nước chấm thì không chọn được quá 1", async () => {
    mo({ donHang: 2, daLam: 1 });
    const { ngan, so } = await moNgan();
    expect(so.getAllByRole("button").map((x) => x.textContent)).toEqual(["0", "1"]);
    expect(ngan.textContent).toContain("còn thiếu 2 · bếp xong 1");
    expect(ngan.textContent).toContain("Còn 1 cái bếp chưa làm xong.");
  });
});

describe("Vận hành — thẻ bàn nói thứ còn thiếu mà không có ô (T-546)", () => {
  const canh = (ordered: number, served: number): ThuVanHanh => ({ menu_component_id: 90, component_name: "Canh bánh cuốn", filling_option_ids: [], options: [], extra_filling: false, ordered, served, missing: ordered - served });
  const gio: ThuVanHanh = { ...canh(2, 0), menu_component_id: 95, component_name: "Giò" };
  const dong = async () => {
    await screen.findByRole("region", { name: "Từng bàn" });
    expect(theBan().querySelectorAll(".vh-o")).toHaveLength(5);
    return theBan().querySelector(".vh-ngoai-o")?.textContent;
  };
  it.each(["serving", "awaiting_payment"])("A1: chỉ còn nước chấm (%s): năm ô đều 0 và có dòng nêu tên, số", async (trangThai) => {
    mo({ trangThai });
    expect(await dong()).toBe("Còn 1 nước chấm");
    expect([...theBan().querySelectorAll(".vh-o strong")].map((x) => x.textContent)).toEqual(["0", "0", "0", "0", "0"]);
  });
  it("A1: thiếu cả canh lẫn nước chấm: đếm số còn thiếu, không đếm số đặt; thứ đã có ô không lặp", async () => {
    mo({ items: [{ ...thit, served: 1, missing: 3 }, gio, canh(5, 3), nuocCham(2, 1)] });
    expect(await dong()).toBe("Còn 2 canh · 1 nước chấm");
  });
  it("A1: chỉ thiếu thứ có ô, canh và nước chấm đã ra đủ: không có dòng ấy", async () => {
    mo({ items: [{ ...thit, served: 1, missing: 3 }, gio, canh(2, 2), nuocCham(1, 1)] });
    expect(await dong()).toBeUndefined();
  });
});
