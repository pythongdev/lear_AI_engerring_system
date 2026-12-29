// T-512 (phần B của T-227) — tính tiền, thu tiền (đóng phiên) và dọn bàn trên trang Vận hành. Claude, 2026-12-20.
// VH3-05 (ADR-176): khối *Thu tiền và dọn bàn* thành hai nhóm *Thu tiền* và *Dọn bàn* của Việc tiếp theo; ca dời, không xoá.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { ThuVanHanh } from "../_components/cot-van-hanh";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
const thit = (missing: number): ThuVanHanh => ({ menu_component_id: 81, component_name: "Bánh cuốn", filling_option_ids: [11],
  options: [{ option_group_name: "Nhân", option_name: "Thịt" }], extra_filling: false, ordered: 4, served: 4 - missing, missing });
const phien = (id: number, ban: number, session_status: string, missing = 0, first_ordered_at: string | null = null): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status, service_group: "serving", tables: [{ dining_table_id: ban, label: String(ban) }],
  order_total_vnd: 40000, served_amount_vnd: 30000, items: [thit(missing)], lines: [], lines_total_vnd: 40000, first_ordered_at, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null,
});
const data: BangVanHanh = { sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  // Bàn 01 còn thiếu (nhóm Bàn đang phục vụ), Bàn 02 chờ thanh toán, Bàn 03 chưa gọi, Bàn 06 đủ món chưa tính tiền.
  sessions: [phien(11, 1, "serving", 1), phien(12, 2, "awaiting_payment"), phien(13, 3, "open"), phien(14, 6, "serving")],
  empty_tables: [{ dining_table_id: 4, label: "4" }, { dining_table_id: 5, label: "5" }], queue: [], cleaning_tables: [], serve_history: [] };
const banQuan = { tables: [
  { dining_table_id: 4, label: "4", state: "needs_cleaning" }, { dining_table_id: 5, label: "5", state: "empty" },
] };
const dangNhap = (counter_duty_id: number | null, is_owner: boolean) => ({ person_id: 7, display_name: "Chủ", role_code: is_owner ? "chu_quan" : "nhan_vien", is_owner, must_change_password: false, counter_duty_id });
type TraLoi = { status: number; body?: unknown };
const loi = (status: number, code: string, field?: string): TraLoi => ({ status, body: { code, message: "x", ...(field ? { field } : {}) } });
const hangRong = { read_at: "2025-02-03T03:17:29Z", poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] };
const choDuyet = (id: number, ban: number) => ({ sales_order_id: id, channel_code: "qr_table", dining_table_id: ban, created_at: data.read_at, customer_phone: null, customer_needed_at: null,
  total_vnd: 0, items: [], lines: [{ item_name: "Suất trứng", quantity: 2, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [] }] });
function mo({ quay = 3 as number | null, chu = true, bang = data, hang = (): TraLoi => ({ status: 200, body: hangRong }), ghi = (g: GoiDen): TraLoi => {
  if (g.path.endsWith("/bill-request")) return { status: 200, body: { table_session_id: 11, status: "awaiting_payment", due_vnd: 30000 } };
  if (g.path.endsWith("/closing")) return { status: 201, body: { bill_id: 9, table_session_id: 12, due_vnd: 30000 } };
  return { status: 200, body: { dining_table_id: 4, state: "empty" } };
} } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") return ghi(g);
    if (g.path === "/counter/queue") return hang();
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: dangNhap(quay, chu) };
    if (g.path === "/service-board") return { status: 200, body: bang };
    if (g.path === "/dining-tables") return { status: 200, body: banQuan };
    return { status: 404, body: { code: "not_found" } };
  });
}
const viec = async () => within(await screen.findByRole("region", { name: "Việc tiếp theo" }));
const nhom = async (ten: "Thu tiền" | "Dọn bàn") => within(await (await viec()).findByRole("listitem", { name: ten }));
const khoi = () => nhom("Thu tiền");
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const ngan = () => screen.findByRole("dialog", { name: "Bàn 02 · thu tiền" });
const ket = async () => (await screen.findByRole("status", { name: "Kết quả thu tiền" })).textContent;

describe("Vận hành — tính tiền, thu tiền, dọn bàn (T-512)", () => {
  it("VH3-05 A1: nhóm Thu tiền — chờ thanh toán trước, đủ món sau; bàn còn thiếu và bàn chưa gọi không vào; tiền nguyên backend", async () => {
    mo(); const k = await khoi();
    expect(k.getByText("2 bàn cần thanh toán")).toBeTruthy();
    expect(k.getByText("1 chờ thu tiền · 1 đủ món, chưa tính tiền")).toBeTruthy();
    const dong = k.getAllByRole("listitem");
    expect(dong.map((l) => l.getAttribute("aria-label"))).toEqual(["Bàn 02", "Bàn 06"]);
    expect(dong[0].textContent).toBe("Bàn 02 · phải thu 30.000đChờ thanh toán · đã ra đủ 4 cáiThu tiền Bàn 02".replace("Thu tiền Bàn 02", "Thu tiền"));
    expect(dong[1].textContent).toBe("Bàn 06 · thu lúc này 30.000đĐủ món 4 cái · chưa tính tiềnTính tiền");
    const ds = within(screen.getByRole("listitem", { name: "Bàn đang phục vụ" }));
    expect(ds.getByRole("listitem", { name: "Bàn 01" })).toBeTruthy();
    expect(k.queryByRole("button", { name: /^Tính tiền Bàn 0[13]$/ })).toBeNull();
    // VH3-07 A3: bàn còn thiếu tính tiền từ thẻ của nó ở Từng bàn, không từ nhóm Thu tiền.
    expect(within(screen.getByRole("group", { name: "Bàn 01" })).getByRole("button", { name: "Tính tiền Bàn 01" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Thu tiền và dọn bàn" })).toBeNull();
  });
  it("VH3-05 A1: bàn chờ thanh toán còn thiếu nói phần sẽ huỷ; bàn ghép một dòng, một hoá đơn", async () => {
    const ghep = { ...phien(15, 7, "awaiting_payment", 2), tables: [{ dining_table_id: 7, label: "7" }, { dining_table_id: 8, label: "8" }] };
    mo({ bang: { ...data, sessions: [phien(14, 6, "serving", 0, "2025-02-03T03:00:00Z"), ghep, phien(16, 9, "serving", 0, "2025-02-03T02:00:00Z")] } });
    const k = await khoi();
    expect(k.getAllByRole("listitem").map((l) => l.getAttribute("aria-label"))).toEqual(["Bàn 07 + 08", "Bàn 09", "Bàn 06"]);
    expect(k.getByRole("listitem", { name: "Bàn 07 + 08" }).textContent).toContain("Chờ thanh toán · còn thiếu 2 cái, thu tiền sẽ huỷ phần ấy · một hoá đơn cho cả bàn ghép");
  });
  it("A1: Tính tiền bàn đủ món; bấm lặp chỉ gửi một lần, báo số backend trả", async () => {
    const g = mo(); const k = await khoi();
    const nut = k.getByRole("button", { name: "Tính tiền Bàn 06" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Bàn 06 chờ thanh toán: phải thu 30.000đ.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/14/bill-request", body: undefined }]);
    await waitFor(() => expect(g.filter((x) => x.path === "/service-board").length).toBeGreaterThan(1));
  });
  it("T-525: chủ quán không nhận ca vẫn Tính tiền và Thu tiền được", async () => {
    const g = mo({ quay: null, chu: true }); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Tính tiền Bàn 06" }));
    expect(await ket()).toBe("Bàn 06 chờ thanh toán: phải thu 30.000đ.");
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    fireEvent.click(h.getByRole("button", { name: "Tất cả tiền mặt" }));
    fireEvent.click(h.getByRole("button", { name: "Xác nhận đã thu" }));
    expect(await ket()).toBe("Đã thu 30.000đ và đóng Bàn 02. Bàn đang chờ dọn.");
    expect(posts(g).map((x) => x.path)).toEqual(["/table-sessions/14/bill-request", "/table-sessions/12/closing"]);
  });
  it("A2: Tất cả tiền mặt gửi đúng ba phần tiền một lần; đóng xong báo chờ dọn", async () => {
    const g = mo(); const k = await khoi();
    expect(k.getByRole("listitem", { name: "Bàn 02" }).textContent).toContain("Chờ thanh toán");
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
  it("A3 · VH3-05 A2 · VH3-08 A3: bàn chờ dọn hiện ở nhóm Dọn bàn và dạng Sơ đồ; Đã dọn gửi một lần", async () => {
    const g = mo(); const k = await nhom("Dọn bàn");
    fireEvent.click(await screen.findByRole("button", { name: "Sơ đồ" }));
    expect(k.getByText("1 bàn chờ dọn")).toBeTruthy();
    expect(k.getByRole("listitem", { name: "Bàn 04" }).textContent).toBe("Bàn 04 · đã thu tiềnDọn xong bàn mới nhận kháchĐã dọn");
    const tile = [...document.querySelectorAll(".table-tile")].find((t) => t.querySelector("strong")!.textContent === "04")!;
    expect(tile.className).toContain("st-don");
    expect(tile.textContent).toBe("!04chờ dọn");
    const tile5 = [...document.querySelectorAll(".table-tile")].find((t) => t.querySelector("strong")!.textContent === "05")!;
    expect(tile5.textContent).toBe("05trống");
    const nut = k.getByRole("button", { name: "Đã dọn Bàn 04" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Bàn 04 đã dọn, bàn trống lại.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/dining-tables/4/cleaning", body: undefined }]);
  });
  it.each([
    ["Tính tiền Bàn 06", loi(403, "not_on_counter_duty"), /chưa đứng quầy/],
    ["Tính tiền Bàn 06", loi(409, "table_session_transition_not_allowed"), /đã đổi trạng thái/],
    ["Đã dọn Bàn 04", loi(409, "dining_table_not_needing_cleaning"), /không còn chờ dọn/],
  ])("A4: %s bị từ chối → lời tiếng Việt", async (ten, tl, chu) => {
    mo({ ghi: () => tl }); const k = await viec();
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
    mo({ chu: false, quay: null });
    for (const ten of ["Thu tiền", "Dọn bàn"] as const) {
      const k = await nhom(ten);
      expect(k.getAllByRole("listitem").length).toBeGreaterThan(0);
      expect(k.queryAllByRole("button", { name: /^(Thu tiền|Tính tiền|Đã dọn)/ })).toHaveLength(0);
    }
  });
  it("VH3-07 A2/A3: thẻ Từng bàn theo trạng thái — một hàng nút đúng việc; Phải thu ở bàn chờ thanh toán; người chỉ xem không có nút", async () => {
    const g = mo({ bang: { ...data, sessions: data.sessions.map((p) => p.table_session_id === 11 ? { ...p, first_ordered_at: "2025-02-03T03:05:00Z" } : p) } });
    const b = within(await screen.findByRole("region", { name: "Từng bàn" }));
    const the = (ten: string) => b.getByRole("group", { name: ten });
    const nut = (ten: string) => within(the(ten)).queryAllByRole("button").filter((x) => !/chi tiết/.test(x.getAttribute("aria-label") ?? "")).map((x) => x.textContent);
    await b.findByRole("group", { name: "Bàn 04" });
    expect(Array.from(document.querySelectorAll("#vh-tung-ban-than .vh-ban")).map((x) => x.getAttribute("aria-label")))
      .toEqual(["Bàn 03", "Bàn 01", "Bàn 02", "Bàn 06", "Bàn 04"]); // VDB-02: gọi món → ra món → thu tiền → dọn bàn
    // Đang ra món: Gọi lúc · N phút trước, thanh tiến độ, Chưa tính tiền; nút Đem ra (bàn một mã) và Tính tiền.
    expect(the("Bàn 01").querySelector(".vh-badge")!.textContent).toBe("● Đang ra món");
    expect(the("Bàn 01").textContent).toContain("Gọi lúc 10:05 · 12 phút trước");
    expect(the("Bàn 01").querySelector(".vh-tien-do small")!.textContent).toBe("Đã ra 3 / khách đặt 4 cái · còn thiếu 1");
    expect(the("Bàn 01").querySelector(".vh-ban-tien")!.textContent).toBe("Chưa tính tiềnThu lúc này 30.000đ · cả đơn 40.000đ");
    expect(nut("Bàn 01")).toEqual(["Đem ra", "Tính tiền"]);
    // Chờ thanh toán: Phải thu là số backend, nút Thu tiền.
    expect(the("Bàn 02").querySelector(".vh-ban-thu")!.textContent).toBe("Phải thu30.000đ");
    expect(nut("Bàn 02")).toEqual(["Thu tiền"]);
    // Đủ món: Đã ra đủ, nút Tính tiền; bàn chưa gọi không nút; bàn chờ dọn nút Đã dọn.
    expect(the("Bàn 06").textContent).toContain("Đã ra đủ 4 cái: 4 thịt");
    expect(nut("Bàn 06")).toEqual(["Tính tiền"]);
    expect(the("Bàn 03").querySelector(".vh-badge")!.textContent).toBe("◌ Chưa gọi món");
    expect(nut("Bàn 03")).toEqual([]);
    expect(nut("Bàn 04")).toEqual(["Đã dọn"]);
    fireEvent.click(within(the("Bàn 06")).getByRole("button", { name: "Tính tiền Bàn 06" }));
    expect(await ket()).toBe("Bàn 06 chờ thanh toán: phải thu 30.000đ.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/14/bill-request", body: undefined }]);
    fireEvent.click(within(the("Bàn 02")).getByRole("button", { name: "Thu tiền Bàn 02" }));
    expect(await ngan()).toBeTruthy();
    cleanup();
    mo({ chu: false, quay: null });
    const x = within(await screen.findByRole("region", { name: "Từng bàn" }));
    await x.findByRole("group", { name: "Bàn 02" });
    expect(x.queryAllByRole("button", { name: /^(Đem ra|Tính tiền|Thu tiền|Đã dọn|Bắt đầu phục vụ) / })).toHaveLength(0);
  });
});

describe("VDB-04 A4, A5: tính tiền khi còn việc dở thì hỏi trước", () => {
  const hoi = (ban = "Bàn 06") => screen.findByRole("dialog", { name: `${ban} · tính tiền` });
  const hang = (...ds: unknown[]) => () => ({ status: 200, body: { ...hangRong, orders: ds } });
  const bam = async (ban: string) => {
    const nut = within(await screen.findByRole("group", { name: new RegExp(`^${ban}`) })).queryByRole("button", { name: `Tính tiền ${ban}` });
    fireEvent.click(nut ?? (await khoi()).getByRole("button", { name: `Tính tiền ${ban}` }));
  };
  const duong = (g: GoiDen[]) => posts(g).map((x) => x.path);

  it("A4: còn lượt chưa duyệt — hỏi, chưa gửi gì; không nhận thì từ chối từng lượt rồi mới tính tiền", async () => {
    const g = mo({ hang: hang(choDuyet(91, 6), choDuyet(92, 6), choDuyet(93, 1)) });
    await khoi(); await waitFor(() => expect(g.some((x) => x.path === "/counter/queue")).toBe(true));
    await bam("Bàn 06");
    const h = within(await hoi());
    expect(h.getByText("Còn 2 lượt khách gửi mà quán chưa trả lời.")).toBeTruthy();
    expect(h.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Đơn 91: 2 suất trứng", "Đơn 92: 2 suất trứng"]);
    expect(posts(g)).toEqual([]);
    const nut = h.getByRole("button", { name: "Không nhận, tính tiền luôn" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await ket()).toBe("Bàn 06 chờ thanh toán: phải thu 30.000đ.");
    expect(duong(g)).toEqual(["/orders/91/rejection", "/orders/92/rejection", "/table-sessions/14/bill-request"]);
  });
  it("A4: một lượt từ chối lỗi thì dừng, chưa tính tiền", async () => {
    const g = mo({ hang: hang(choDuyet(91, 6), choDuyet(92, 6)), ghi: (x) => x.path === "/orders/91/rejection" ? loi(409, "order_not_pending") : { status: 200, body: {} } });
    await khoi(); await bam("Bàn 06");
    fireEvent.click(within(await hoi()).getByRole("button", { name: /tính tiền luôn$/ }));
    expect(await ket()).toMatch(/^Chưa từ chối được đơn 91, nên chưa tính tiền Bàn 06\./);
    expect(duong(g)).toEqual(["/orders/91/rejection"]);
  });
  it("A4: duyệt rồi chờ ra món — duyệt từng lượt, không gọi cửa tính tiền", async () => {
    const g = mo({ hang: hang(choDuyet(91, 6), choDuyet(92, 6)), ghi: () => ({ status: 200, body: {} }) });
    await khoi(); await bam("Bàn 06");
    fireEvent.click(within(await hoi()).getByRole("button", { name: "Duyệt rồi chờ ra món" }));
    expect(await ket()).toBe("Đã duyệt đơn 91, đơn 92. Bàn 06 chờ ra món, chưa tính tiền.");
    expect(duong(g)).toEqual(["/orders/91/approval", "/orders/92/approval"]);
  });
  it("A4: chưa đọc được hàng chờ thì nói là chưa biết, không tính tiền ngầm", async () => {
    const g = mo({ hang: () => ({ status: 500, body: { code: "internal_error" } }) });
    await khoi(); await bam("Bàn 06");
    const h = within(await hoi());
    expect(h.getByRole("alert").textContent).toContain("Chưa đọc được đơn chờ duyệt");
    expect(posts(g)).toEqual([]);
    fireEvent.click(h.getByRole("button", { name: "Vẫn tính tiền" }));
    await waitFor(() => expect(duong(g)).toEqual(["/table-sessions/14/bill-request"]));
  });
  it("A4: hàng chờ đọc được rồi mới lỗi — bản cũ không được coi là biết chắc: vẫn hỏi, ngăn thu vẫn cảnh báo", async () => {
    let hong = false;
    const g = mo({ hang: () => hong ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: hangRong } });
    await khoi(); await waitFor(() => expect(g.some((x) => x.path === "/counter/queue")).toBe(true));
    hong = true;
    // Dọn bàn xong thì trang đọc lại hàng chờ; lần đọc ấy lỗi, React Query còn giữ bản cũ.
    fireEvent.click((await nhom("Dọn bàn")).getByRole("button", { name: "Đã dọn Bàn 04" }));
    expect(await screen.findByText(/^Chưa đọc được đơn chờ\./)).toBeTruthy();
    // Hai chỗ có nút Tính tiền: thẻ ở Từng bàn và nhóm Thu tiền; mỗi chỗ giữ hàng chờ riêng.
    for (const noi of [within(screen.getByRole("group", { name: "Bàn 06" })), await khoi()]) {
      fireEvent.click(noi.getByRole("button", { name: "Tính tiền Bàn 06" }));
      const h = within(await hoi());
      expect(h.getByRole("alert").textContent).toContain("Chưa đọc được đơn chờ duyệt");
      fireEvent.click(h.getByRole("button", { name: "Chưa tính tiền" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    }
    expect(duong(g)).toEqual(["/dining-tables/4/cleaning"]);
    fireEvent.click((await khoi()).getByRole("button", { name: "Thu tiền Bàn 02" }));
    expect(within(await ngan()).getByRole("alert").textContent).toContain("Chưa đọc được đơn chờ duyệt");
  });
  it("A5: còn món chưa ra — nói mấy cái bị bỏ, hỏi một lần; Chờ ra món thì không gửi gì", async () => {
    const g = mo(); await khoi();
    await waitFor(() => expect(g.some((x) => x.path === "/counter/queue")).toBe(true));
    await bam("Bàn 01");
    let h = within(await hoi("Bàn 01"));
    expect(h.getByText("Còn 1 cái chưa ra. Tính tiền thì phần ấy bị bỏ, bếp dừng làm và không thu tiền phần ấy.")).toBeTruthy();
    fireEvent.click(h.getByRole("button", { name: "Chờ ra món" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(posts(g)).toEqual([]);
    await bam("Bàn 01"); h = within(await hoi("Bàn 01"));
    fireEvent.click(h.getByRole("button", { name: "Bỏ 1 cái, tính tiền luôn" }));
    await waitFor(() => expect(duong(g)).toEqual(["/table-sessions/11/bill-request"]));
  });
  it("A4: đang mở ngăn thu tiền mà bàn còn lượt chưa duyệt thì khoá nút xác nhận", async () => {
    const g = mo({ hang: hang(choDuyet(91, 2)) }); const k = await khoi();
    fireEvent.click(k.getByRole("button", { name: "Thu tiền Bàn 02" }));
    const h = within(await ngan());
    expect(await h.findByText(/Khách vừa gửi thêm 1 lượt chưa duyệt/)).toBeTruthy();
    fireEvent.click(h.getByRole("button", { name: "Tất cả tiền mặt" }));
    expect((h.getByRole("button", { name: "Xác nhận đã thu" }) as HTMLButtonElement).disabled).toBe(true);
    expect(posts(g)).toEqual([]);
  });
});
