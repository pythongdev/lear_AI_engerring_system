// T-523 (ADR-173) — khối *Nhận xét hôm nay* ở trang Vận hành: từng lượt sao, ghi chú, ô ghi chú, nút ẩn chỉ chủ quán.
// Claude, 2026-12-22. Viết trước code.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import type { BangVanHanh } from "../_components/du-lieu-van-hanh";
import Page from "./page";

afterEach(cleanup);
type NhanXet = components["schemas"]["TableSessionFeedback"];
const phien = (id: number, ban: number, session_status: string): BangVanHanh["sessions"][number] => ({
  table_session_id: id, session_status, service_group: "serving", tables: [{ dining_table_id: ban, label: String(ban) }],
  order_total_vnd: 40000, served_amount_vnd: 30000, items: [], lines: [], lines_total_vnd: 40000, first_ordered_at: null, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null, cuts: [],
});
const bang: BangVanHanh = { sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z",
  sessions: [phien(11, 1, "serving"), phien(13, 3, "open")], empty_tables: [], serve_history: [], queue: [], cleaning_tables: [] };
const sao = (id: number, stars: number, luc: string, an?: string) => ({ table_session_rating_id: id, stars, created_at: luc,
  hidden_at: an ? "2025-02-03T04:00:00Z" : null, hidden_by_person_id: an ? 7 : null, hidden_reason: an ?? null });
const chu = (id: number, phienId: number, body: string, an?: string) => ({ table_session_note_id: id, table_session_id: phienId,
  person_id: 8, person_name: "Lan", body, created_at: "2025-02-03T03:46:00Z",
  hidden_at: an ? "2025-02-03T04:00:00Z" : null, hidden_by_person_id: an ? 7 : null, hidden_reason: an ?? null });
const nhanXet = (chuQuan: boolean): NhanXet => ({ sale_date: "2025-02-03", read_at: "2025-02-03T03:50:00Z", sessions: [
  { table_session_id: 11, tables: ["1"], opened_at: "2025-02-03T03:10:00Z", closed_at: null,
    ratings: chuQuan ? [sao(33, 5, "2025-02-03T03:30:00Z", "Bấm nhầm")] : [], notes: [] },
  { table_session_id: 21, tables: ["2"], opened_at: "2025-02-03T03:00:00Z", closed_at: "2025-02-03T03:50:00Z",
    ratings: [sao(31, 4, "2025-02-03T03:40:00Z"), sao(32, 2, "2025-02-03T03:45:00Z")],
    notes: [chu(41, 21, "Khách khen nước chấm"), ...(chuQuan ? [chu(42, 21, "Ghi nhầm bàn", "Sai bàn")] : [])] },
] });
const dangNhap = (counter_duty_id: number | null, is_owner: boolean) => ({ person_id: 7, display_name: "Chủ", role_code: is_owner ? "chu_quan" : "nhan_vien", is_owner, must_change_password: false, counter_duty_id });
type TraLoi = { status: number; body?: unknown };
const loi = (status: number, code: string, field?: string): TraLoi => ({ status, body: { code, message: "x", ...(field ? { field } : {}) } });
function mo({ chuQuan = true, docNhanXet, ghi = (g: GoiDen): TraLoi => {
  if (g.path.endsWith("/notes")) return { status: 201, body: chu(43, 21, "Bàn này gọi thêm canh") };
  return { status: 200, body: sao(31, 4, "2025-02-03T03:40:00Z", "Khách thử") };
} }: { chuQuan?: boolean; docNhanXet?: () => TraLoi; ghi?: (g: GoiDen) => TraLoi } = {}) {
  return voiBackend(<Page />, (g: GoiDen): TraLoi => {
    if (g.method === "POST") return ghi(g);
    if (g.path === "/order-callbacks") return { status: 200, body: { callbacks: [] } };
    if (g.path === "/sessions/current") return { status: 200, body: dangNhap(chuQuan ? null : 3, chuQuan) };
    if (g.path === "/service-board") return { status: 200, body: bang };
    if (g.path === "/table-sessions/feedback") return docNhanXet ? docNhanXet() : { status: 200, body: nhanXet(chuQuan) };
    if (g.path === "/dining-tables") return { status: 200, body: { tables: [] } };
    return { status: 404, body: { code: "not_found" } };
  });
}
const khoi = async () => within(await screen.findByRole("region", { name: "Nhận xét hôm nay" }));
const muc = async (ban: string) => within(await (await khoi()).findByRole("group", { name: new RegExp(`^Nhận xét ${ban} · `) }));
const posts = (g: GoiDen[]) => g.filter((x) => x.method === "POST");
const docNX = (g: GoiDen[]) => g.filter((x) => x.path === "/table-sessions/feedback").length;
const ket = async () => (await screen.findByRole("status", { name: "Kết quả nhận xét" })).textContent;

describe("Vận hành — nhận xét phiên bàn (T-523)", () => {
  it("A1: hiện từng lượt sao, không cộng trung bình; ghi chú có người và giờ Việt Nam", async () => {
    mo();
    const m = await muc("Bàn 02");
    // Cuối trang, sau Từng bàn (chủ repo 2026-12-23, ADR-176): bản v3 không còn thanh nhảy.
    const tungBan = await screen.findByRole("region", { name: "Từng bàn" });
    expect(tungBan.compareDocumentPosition(screen.getByRole("region", { name: "Nhận xét hôm nay" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(m.getByText(/10:00–10:50/)).toBeTruthy();
    const luot = m.getByRole("list", { name: "Sao của khách" });
    expect(within(luot).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringMatching(/4 sao.*10:40/), expect.stringMatching(/2 sao.*10:45/)]);
    expect((await khoi()).queryByText(/trung bình|3 sao/i)).toBeNull();
    const ghiChu = m.getByRole("list", { name: "Ghi chú của quán" });
    expect(within(ghiChu).getAllByRole("listitem")[0].textContent).toMatch(/Khách khen nước chấm.*Lan · 10:46/);
  });

  it("A1: ghi chú gửi đúng một POST …/notes với chữ đã gõ, rồi đọc lại nhận xét", async () => {
    const g = mo();
    const m = await muc("Bàn 02");
    const truoc = docNX(g);
    fireEvent.click(m.getByRole("button", { name: "Ghi chú cho Bàn 02" }));
    const h = within(await screen.findByRole("dialog", { name: "Bàn 02 · ghi chú" }));
    const gui = h.getByRole("button", { name: "Gửi ghi chú" });
    expect((gui as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(h.getByLabelText("Ghi chú cho Bàn 02"), { target: { value: "  Bàn này gọi thêm canh " } });
    fireEvent.click(gui); fireEvent.click(gui);
    expect(await ket()).toBe("Đã ghi chú cho Bàn 02.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/21/notes", body: { body: "Bàn này gọi thêm canh" } }]);
    await waitFor(() => expect(docNX(g)).toBeGreaterThan(truoc));
  });

  it("A1: bàn đang mở chưa có nhận xét vẫn có ô ghi chú (đọc từ bảng bàn)", async () => {
    const g = mo();
    const m = await muc("Bàn 03");
    expect(m.getByText("Chưa có nhận xét.")).toBeTruthy();
    fireEvent.click(m.getByRole("button", { name: "Ghi chú cho Bàn 03" }));
    const h = within(await screen.findByRole("dialog", { name: "Bàn 03 · ghi chú" }));
    fireEvent.change(h.getByLabelText("Ghi chú cho Bàn 03"), { target: { value: "Khách dị ứng tôm" } });
    fireEvent.click(h.getByRole("button", { name: "Gửi ghi chú" }));
    await waitFor(() => expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/13/notes", body: { body: "Khách dị ứng tôm" } }]));
  });

  it("A1: hai phiên cùng một bàn trong ngày là hai mục khác tên — phiên đã đóng và phiên đang mở", async () => {
    mo({ docNhanXet: () => ({ status: 200, body: { ...nhanXet(true), sessions: [{ ...nhanXet(true).sessions[1], tables: ["1"] }] } }) });
    const k = await khoi();
    expect(await k.findByRole("group", { name: "Nhận xét Bàn 01 · 10:00–10:50 · đã đóng" })).toBeTruthy();
    expect(k.getByRole("group", { name: "Nhận xét Bàn 01 · đang mở" })).toBeTruthy();
  });

  it("A1: quá hạn báo tiếng Việt trong ngăn, không gửi lại", async () => {
    const g = mo({ ghi: () => loi(409, "table_session_feedback_closed") });
    fireEvent.click((await muc("Bàn 02")).getByRole("button", { name: "Ghi chú cho Bàn 02" }));
    const h = within(await screen.findByRole("dialog", { name: "Bàn 02 · ghi chú" }));
    fireEvent.change(h.getByLabelText("Ghi chú cho Bàn 02"), { target: { value: "x" } });
    fireEvent.click(h.getByRole("button", { name: "Gửi ghi chú" }));
    expect((await h.findByRole("alert")).textContent).toBe("Đã quá hạn ghi: nhận xét chỉ thêm được tới hết ngày bán của bữa ăn.");
    expect(posts(g)).toHaveLength(1);
  });

  it("A2: chủ quán thấy nút Ẩn ở dòng chưa ẩn; dòng đã ẩn hiện *đã ẩn · lý do*, không có nút", async () => {
    mo();
    const m1 = await muc("Bàn 01");
    expect(m1.getByText(/5 sao/).closest("li")?.textContent).toMatch(/đã ẩn · Bấm nhầm/);
    expect(m1.queryByRole("button", { name: /^Ẩn/ })).toBeNull();
    const m2 = await muc("Bàn 02");
    expect(m2.getByRole("button", { name: "Ẩn lượt 4 sao lúc 10:40 của Bàn 02" })).toBeTruthy();
    expect(m2.getByRole("button", { name: "Ẩn ghi chú của Lan lúc 10:46 ở Bàn 02" })).toBeTruthy();
    expect(m2.getByText("Ghi nhầm bàn").closest("li")?.textContent).toMatch(/đã ẩn · Sai bàn/);
  });

  it("A2: người đứng quầy không có nút Ẩn nào, vẫn ghi chú được", async () => {
    mo({ chuQuan: false });
    const k = await khoi();
    await k.findByRole("group", { name: /^Nhận xét Bàn 02 · / });
    expect(k.queryByRole("button", { name: /^Ẩn/ })).toBeNull();
    expect(k.queryByText(/đã ẩn/)).toBeNull();
    expect(k.getByRole("button", { name: "Ghi chú cho Bàn 02" })).toBeTruthy();
  });

  it("A2: ẩn gửi lý do đúng một lần tới cửa ẩn sao, rồi đọc lại", async () => {
    const g = mo();
    const truoc = docNX(g);
    fireEvent.click((await muc("Bàn 02")).getByRole("button", { name: "Ẩn lượt 4 sao lúc 10:40 của Bàn 02" }));
    const h = within(await screen.findByRole("dialog", { name: "Ẩn lượt 4 sao · Bàn 02" }));
    const xn = h.getByRole("button", { name: "Xác nhận ẩn" });
    expect((xn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(h.getByLabelText("Lý do ẩn"), { target: { value: " Khách thử " } });
    fireEvent.click(xn); fireEvent.click(xn);
    expect(await ket()).toBe("Đã ẩn lượt 4 sao của Bàn 02.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-session-ratings/31/hiding", body: { reason: "Khách thử" } }]);
    await waitFor(() => expect(docNX(g)).toBeGreaterThan(truoc));
  });

  it("A2: ẩn ghi chú đi cửa ghi chú; lời từ chối tiếng Việt theo mã", async () => {
    const lois: TraLoi[] = [loi(409, "table_session_note_already_hidden"), loi(403, "owner_only"), loi(400, "invalid_request", "reason")];
    const g = mo({ ghi: () => lois.shift()! });
    fireEvent.click((await muc("Bàn 02")).getByRole("button", { name: "Ẩn ghi chú của Lan lúc 10:46 ở Bàn 02" }));
    const h = within(await screen.findByRole("dialog", { name: "Ẩn ghi chú · Bàn 02" }));
    fireEvent.change(h.getByLabelText("Lý do ẩn"), { target: { value: "Trùng" } });
    const xn = h.getByRole("button", { name: "Xác nhận ẩn" });
    const cac: string[] = [];
    for (let i = 0; i < 3; i++) {
      fireEvent.click(xn);
      await waitFor(() => expect(posts(g)).toHaveLength(i + 1));
      cac.push((await h.findByRole("alert")).textContent ?? "");
      await waitFor(() => expect((xn as HTMLButtonElement).disabled).toBe(false));
    }
    expect(posts(g).map((x) => x.path)).toEqual(Array(3).fill("/table-session-notes/41/hiding"));
    expect(cac).toEqual(["Dòng này đã ẩn rồi. Hãy đọc lại nhận xét.", "Chỉ chủ quán được ẩn nhận xét.", "Lý do ẩn cần từ 1 đến 500 ký tự."]);
  });

  it("đọc nhận xét bị từ chối vì không đứng quầy thì báo tiếng Việt, các khối khác vẫn chạy", async () => {
    mo({ chuQuan: false, docNhanXet: () => loi(403, "not_on_counter_duty") });
    const k = await khoi();
    expect((await k.findByRole("alert")).textContent).toMatch(/Chỉ chủ quán và người đứng quầy xem được nhận xét\./);
    expect(await screen.findByRole("region", { name: "Việc tiếp theo" })).toBeTruthy();
  });
});
