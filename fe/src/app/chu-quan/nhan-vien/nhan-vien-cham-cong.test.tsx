import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

type Cong = components["schemas"]["AttendanceDay"];
type Reply = { status: number; body: unknown };
type Goi = { method: string; url: URL; body: unknown };
const nav = vi.hoisted(() => ({ query: "nguoi=3", replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(nav.query), useRouter: () => ({ replace: nav.replace }) }));
beforeEach(() => {
  nav.query = "nguoi=3"; nav.replace.mockReset();
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T18:30:00Z"));
});
afterEach(() => { cleanup(); vi.useRealTimers(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });
const cong = (id: number, ngay: string, huy = false): Cong => ({
  attendance_day_id: id, worker_person_id: 3, worker_name: "Hoa", work_date: ngay,
  arrived_at: "2026-12-01T00:30:00Z", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T01:00:00Z",
  cancelled_at: huy ? "2026-12-02T01:00:00Z" : null, cancelled_by_person_id: huy ? 1 : null,
  cancelled_by_name: huy ? "Chủ Lan" : null, cancel_note: huy ? "Ghi nhầm giờ" : null,
});
function laLichThang(url: URL) {
  // Tiền công cũng lọc người, nhưng chỉ đọc từ mùng 1 tới hôm nay.
  const from = url.searchParams.get("from") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(from)) return false;
  const [nam, thang] = from.split("-").map(Number);
  const cuoiThang = new Date(Date.UTC(nam, thang, 0)).toISOString().slice(0, 10);
  return url.searchParams.has("worker_person_id") && url.searchParams.get("to") === cuoiThang;
}
function mo(opts: { rows?: Cong[]; ghi?: (g: Goi) => Reply | Promise<Reply>; doc?: (lan: number) => Reply | Promise<Reply> } = {}) {
  const calls: Goi[] = []; let lan = 0; let daMo = false;
  const ui = () => <ApiProvider fetch={async (req: Request) => {
    const url = new URL(req.url); const raw = await req.text();
    const g = { method: req.method, url, body: raw ? JSON.parse(raw) : undefined };
    // NV2-04: dòng tóm tắt *Chấm công* đọc tháng trước khi mục mở; lượt ấy không tính vào ca nào của lịch.
    if (!daMo && req.method === "GET" && laLichThang(url)) {
      const r = await opts.doc?.(1) ?? { status: 200, body: { attendance_days: opts.rows ?? [] } };
      return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
    }
    calls.push(g);
    let r: Reply;
    if (req.method !== "GET") r = await opts.ghi?.(g) ?? { status: 201, body: cong(10, "2026-12-03") };
    else if (url.pathname.endsWith("/attendance-days")) r = laLichThang(url)
      ? await opts.doc?.(++lan) ?? { status: 200, body: { attendance_days: opts.rows ?? [] } }
      : { status: 200, body: { attendance_days: [] } };
    else {
      const bodies: Record<string, unknown> = {
        ...duLieuNhanVienRong(),
        "/staff-profiles": { staff_profiles: [{ person_id: 3, display_name: "Hoa", start_date: "2024-10-06" }, { person_id: 4, display_name: "Mai", start_date: null }] },
        "/sessions/current": { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
      }; r = { status: 200, body: bodies[url.pathname.replace(/^\/api/, "")] };
    }
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>;
  const view = render(ui());
  // NV2-04: lịch tháng nằm trong mục *Chấm công* của ngăn hồ sơ; mở mục ấy sau mỗi lần dựng hồ sơ.
  const moMuc = () => { void screen.findByRole("button", { name: /^Chấm công/ }, { timeout: 3000 }).then((b) => { daMo = true; fireEvent.click(b); }).catch(() => undefined); };
  moMuc();
  return { calls, rerender: () => { view.rerender(ui()); moMuc(); } };
}
const writes = (calls: Goi[]) => calls.filter((g) => g.method !== "GET");
const reads = (calls: Goi[], thang = true) => calls.filter((g) => g.method === "GET" && g.url.pathname.endsWith("/attendance-days")
  && (thang ? laLichThang(g.url) : !g.url.searchParams.has("worker_person_id")));
const ngay = (n: string) => within(screen.getByRole("region", { name: `Ngày ${n}/12/2026` }));
async function tick(n = "03") {
  fireEvent.click(await screen.findByRole("button", { name: `Tick có đi làm Hoa ngày ${n}/12/2026` }));
  return screen.getByRole("form", { name: `Tick có đi làm Hoa ngày ${n}/12/2026` });
}
async function huy() {
  fireEvent.click(await screen.findByRole("button", { name: "Huỷ ô công Hoa ngày 01/12/2026" }));
  return screen.getAllByRole("dialog").at(-1)!; // NV2-04: hộp huỷ chồng lên ngăn hồ sơ.
}
const gui = (form: HTMLElement) => fireEvent.submit(form.matches("form") ? form : within(form).getByRole("form"));
const sua = (f: HTMLElement, label: string, value: string) => fireEvent.change(within(f).getByLabelText(label), { target: { value } });

describe("NV-10 — chấm công tháng", () => {
  it.each(["", "&thang=la", "&thang=2026-13", "&thang=0000-12", "&thang=2026-2"])("tháng mặc định Việt Nam, tham số lạ %s về tháng hôm nay", async (query) => {
    nav.query += query; const { calls } = mo();
    await screen.findByRole("button", { name: "Tick có đi làm Hoa ngày 07/12/2026" });
    expect(screen.getByRole("heading", { name: "Chấm công · Tháng 12/2026" })).toBeTruthy();
    expect([...reads(calls)[0].url.searchParams]).toEqual([["from", "2026-12-01"], ["to", "2026-12-31"], ["worker_person_id", "3"]]);
  });
  it.each([["2024-02", "29"], ["2025-02", "28"], ["2026-04", "30"]])("?thang=%s đọc đủ tháng, đến ngày %s", async (thang, cuoi) => {
    nav.query += `&thang=${thang}`; const { calls } = mo();
    await waitFor(() => expect(reads(calls)).toHaveLength(1));
    expect(reads(calls)[0].url.searchParams.get("from")).toBe(`${thang}-01`);
    expect(reads(calls)[0].url.searchParams.get("to")).toBe(`${thang}-${cuoi}`);
  });
  it("đổi tháng bằng router.replace giữ nguoi, qua ranh giới năm, đổi người đọc khoá mới", async () => {
    nav.query += "&thang=2026-12"; const { calls, rerender } = mo(); await tick();
    fireEvent.click(screen.getByRole("button", { name: "Tháng sau" }));
    expect(nav.replace).toHaveBeenLastCalledWith("/chu-quan/nhan-vien?nguoi=3&thang=2027-01", { scroll: false });
    nav.query = "nguoi=3&thang=2027-01"; rerender();
    expect(screen.queryByRole("form", { name: /Tick có đi làm/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tháng trước" }));
    expect(nav.replace).toHaveBeenLastCalledWith("/chu-quan/nhan-vien?nguoi=3&thang=2026-12", { scroll: false });
    nav.query = "nguoi=4&thang=2027-01"; rerender();
    await waitFor(() => expect(reads(calls).some((g) => g.url.searchParams.get("worker_person_id") === "4")).toBe(true));
  });
  it("ô sống, ô huỷ hiện ghi chú và người huỷ, ô trống; cùng ngày hiện sống trước huỷ", async () => {
    mo({ rows: [cong(1, "2026-12-01", true), cong(2, "2026-12-01"), cong(3, "2026-12-02", true)] });
    await screen.findByText("Chấm công · Tháng 12/2026");
    await waitFor(() => expect(ngay("01").getByText("Có đi làm")).toBeTruthy());
    expect(ngay("01").getByText("07:30")).toBeTruthy();
    expect(ngay("01").getByText("Ghi nhầm giờ")).toBeTruthy();
    expect(ngay("01").getByText("Người huỷ: Chủ Lan")).toBeTruthy();
    expect(ngay("01").getByText("Có đi làm").compareDocumentPosition(ngay("01").getByText("Đã huỷ")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ngay("01").queryByRole("button", { name: /Tick/ })).toBeNull();
    expect(ngay("02").getByRole("button", { name: /Tick/ })).toBeTruthy();
    expect(ngay("03").getByRole("button", { name: /Tick/ })).toBeTruthy();
  });
  it("ngày tương lai không có nút tick; hôm nay Việt Nam có nút", async () => {
    mo(); await tick();
    expect(ngay("07").getByRole("button", { name: /Tick/ })).toBeTruthy();
    expect(ngay("08").queryByRole("button", { name: /Tick/ })).toBeNull();
    expect(ngay("31").queryByRole("button", { name: /Tick/ })).toBeNull();
  });
  it.each(["", "07:30"])("tick giờ '%s' gửi đúng work_date và offset +07:00, đọc lại tháng và tổng hôm nay", async (gio) => {
    const { calls } = mo({ doc: (n) => ({ status: 200, body: { attendance_days: n === 1 ? [] : [cong(10, "2026-12-03")] } }) });
    const f = await tick(); if (gio) sua(f, "Giờ đến (tuỳ chọn)", gio); gui(f);
    await waitFor(() => expect(reads(calls)).toHaveLength(2));
    expect(writes(calls)[0].body).toEqual({ worker_person_id: 3, work_date: "2026-12-03", ...(gio ? { arrived_at: "2026-12-03T07:30:00+07:00" } : {}) });
    expect(writes(calls)[0].url.pathname).toBe("/api/attendance-days");
    expect(reads(calls, false)).toHaveLength(2);
    expect(await screen.findByText("Đã tick có đi làm.")).toBeTruthy();
    expect(ngay("03").getByText("Có đi làm")).toBeTruthy();
  });
  it("bấm lặp tick chỉ một lời gọi, khoá nút và hiện trạng thái chờ", async () => {
    let done!: (r: Reply) => void; const { calls } = mo({ ghi: () => new Promise((r) => { done = r; }) });
    const f = await tick(); gui(f); gui(f);
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(within(f).getByRole("button", { name: "Đang lưu…" }).hasAttribute("disabled")).toBe(true);
    await act(async () => done({ status: 201, body: cong(10, "2026-12-03") }));
    await screen.findByText("Đã tick có đi làm."); expect(writes(calls)).toHaveLength(1);
  });
  it("mất phản hồi tick: chưa rõ kết quả, không gửi lại, đọc lại thấy ô đã được ghi", async () => {
    const { calls } = mo({ ghi: () => { throw new TypeError("network"); }, doc: (n) => ({ status: 200, body: { attendance_days: n === 1 ? [] : [cong(10, "2026-12-03")] } }) });
    gui(await tick());
    expect(await screen.findByText(/Chưa rõ kết quả/)).toBeTruthy();
    await waitFor(() => expect(ngay("03").getByText("Có đi làm")).toBeTruthy());
    expect(writes(calls)).toHaveLength(1); expect(reads(calls)).toHaveLength(2); expect(reads(calls, false)).toHaveLength(2);
  });
  it("invalid_request field arrived_at gắn lỗi ô giờ, FE vẫn gửi giờ để backend xét", async () => {
    const { calls } = mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "arrived_at" } }) });
    const f = await tick("07"); sua(f, "Giờ đến (tuỳ chọn)", "23:59"); gui(f);
    const input = within(f).getByLabelText("Giờ đến (tuỳ chọn)");
    await waitFor(() => expect(input.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toContain("Giờ đến chưa hợp lệ");
    expect(writes(calls)).toHaveLength(1); expect(reads(calls)).toHaveLength(1);
  });
  it.each([["attendance_day_already_ticked", "Ngày này đã có ô công sống."], ["attendance_day_on_leave", "Ngày này có báo nghỉ còn hiệu lực."]])("tick 409 %s có lời riêng và đọc lại", async (code, message) => {
    const { calls } = mo({ ghi: () => ({ status: 409, body: { code } }) }); gui(await tick());
    expect(await screen.findAllByText(new RegExp(message))).not.toHaveLength(0);
    expect(reads(calls)).toHaveLength(2); expect(reads(calls, false)).toHaveLength(2); expect(writes(calls)).toHaveLength(1);
  });
  it("huỷ: ghi chú trắng không gửi; cắt trắng, bấm lặp một lần, đọc lại giữ ghi chú huỷ", async () => {
    let done!: (r: Reply) => void;
    const { calls } = mo({ rows: [cong(1, "2026-12-01")], ghi: () => new Promise((r) => { done = r; }),
      doc: (n) => ({ status: 200, body: { attendance_days: [cong(1, "2026-12-01", n > 1)] } }) });
    const d = await huy(); const input = within(d).getByLabelText("Ghi chú huỷ (bắt buộc)");
    await waitFor(() => expect(document.activeElement).toBe(input));
    sua(d, "Ghi chú huỷ (bắt buộc)", "   "); gui(d);
    await waitFor(() => expect(input.getAttribute("aria-invalid")).toBe("true")); expect(writes(calls)).toHaveLength(0);
    sua(d, "Ghi chú huỷ (bắt buộc)", "  Ghi nhầm giờ  "); gui(d); gui(d);
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0].body).toEqual({ cancel_note: "Ghi nhầm giờ" });
    expect(writes(calls)[0].url.pathname).toBe("/api/attendance-days/1/cancellation");
    await act(async () => done({ status: 200, body: cong(1, "2026-12-01", true) }));
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    expect(ngay("01").getByText("Ghi nhầm giờ")).toBeTruthy(); expect(reads(calls)).toHaveLength(2); expect(reads(calls, false)).toHaveLength(2);
  });
  it.each([[409, "attendance_day_not_live", "Ô công này đã được huỷ."], [404, "attendance_day_not_found", "Không tìm thấy ô công này."]])("huỷ %s %s có lời riêng và đọc lại", async (status, code, message) => {
    const { calls } = mo({ rows: [cong(1, "2026-12-01")], ghi: () => ({ status, body: { code } }) });
    const d = await huy(); sua(d, "Ghi chú huỷ (bắt buộc)", "Ghi nhầm"); gui(d);
    expect(await screen.findAllByText(new RegExp(message))).not.toHaveLength(0);
    expect(reads(calls)).toHaveLength(2); expect(reads(calls, false)).toHaveLength(2);
  });
  it("mất phản hồi huỷ không gửi lại, đọc lại và giữ lời chưa rõ kết quả", async () => {
    const { calls } = mo({ rows: [cong(1, "2026-12-01")], ghi: () => { throw new TypeError("network"); } });
    const d = await huy(); sua(d, "Ghi chú huỷ (bắt buộc)", "Ghi nhầm"); gui(d);
    await screen.findAllByText(/Chưa rõ kết quả/); expect(writes(calls)).toHaveLength(1); expect(reads(calls)).toHaveLength(2);
  });
  it("huỷ lỗi field cancel_note gắn ô; đóng trả focus về nút", async () => {
    mo({ rows: [cong(1, "2026-12-01")], ghi: () => ({ status: 400, body: { code: "invalid_request", field: "cancel_note" } }) });
    const trigger = await screen.findByRole("button", { name: "Huỷ ô công Hoa ngày 01/12/2026" });
    const d = await huy(); sua(d, "Ghi chú huỷ (bắt buộc)", "Ghi nhầm"); gui(d);
    await waitFor(() => expect(within(d).getByLabelText("Ghi chú huỷ (bắt buộc)").getAttribute("aria-invalid")).toBe("true"));
    fireEvent.click(within(d).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
  it("ghi xong đọc lại lỗi giữ bản cũ, mốc và báo đã lưu chưa đọc lại được", async () => {
    const { calls } = mo({ doc: (n) => n === 1 ? { status: 200, body: { attendance_days: [cong(1, "2026-12-01")] } } : { status: 500, body: { code: "internal_error" } } });
    gui(await tick()); await screen.findByText(/Đã lưu nhưng chưa đọc lại được/);
    expect(ngay("01").getByText("Có đi làm")).toBeTruthy(); expect(screen.getByText(/Đang giữ bản đọc trước, lúc/)).toBeTruthy();
    expect(writes(calls)).toHaveLength(1); expect(reads(calls)).toHaveLength(2);
  });
  it.each([[401, "unauthenticated", "Phiên đăng nhập đã hết"], [403, "owner_only", "Chỉ chủ quán"], [401, "internal_error", "Mã: internal_error"]])("lỗi đọc %s/%s theo code, không suy thành ô trống có nút tick", async (status, code, message) => {
    mo({ doc: () => ({ status, body: { code } }) });
    const lich = await screen.findByRole("region", { name: "Chấm công · Tháng 12/2026" });
    await within(lich).findByText(new RegExp(message));
    expect(within(lich).queryByRole("button", { name: /Tick có đi làm/ })).toBeNull();
  });
});
