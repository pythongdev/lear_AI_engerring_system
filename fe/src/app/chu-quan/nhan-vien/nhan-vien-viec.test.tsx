import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { ViecDuocGiao, trangThaiViec } from "../_components/nhan-vien-viec";
import { TrangNhanVien } from "../_components/nhan-vien";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";

type K = components["schemas"];
const nav = vi.hoisted(() => ({ query: "" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), useSearchParams: () => new URLSearchParams(nav.query) }));
const now = new Date("2026-12-06T18:30:00Z");
const task = (id: number, extra: Partial<K["AssignedTask"]> = {}): K["AssignedTask"] => ({
  assigned_task_id: id, content: `Việc ${id}`, assignee_person_id: 3, assignee_name: "Hoa", person_id: 1, person_name: "Lan",
  created_at: "2026-12-01T00:00:00Z", due_at: null, done: false, marks: [],
  hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, training_lesson: null, ...extra,
});
const tasks = [task(9, { due_at: "2026-12-06T18:29:59Z" }), task(7), task(6, { due_at: now.toISOString() }),
  task(5, { due_at: "2026-12-01T00:00:00Z", done: true }), task(4, { hidden_at: now.toISOString() }),
  task(3, { assignee_person_id: 9, due_at: "2026-12-01T00:00:00Z" })];
beforeEach(() => { nav.query = ""; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(now); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function mo(page = false, response?: () => { status: number; body: unknown }) {
  const calls: URL[] = [];
  render(<ApiProvider fetch={async (req) => {
    const u = new URL(req.url); calls.push(u);
    const path = u.pathname.replace(/^\/api/, "");
    const bodies: Record<string, unknown> = {
      ...duLieuNhanVienRong(),
      "/staff-profiles": { staff_profiles: [{ person_id: 3, display_name: "Hoa", start_date: null },
        { person_id: 9, display_name: "Mai", start_date: null }, { person_id: 4, display_name: "Tuấn", start_date: null }] },
      "/sessions/current": { person_id: 1, display_name: "Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
    };
    const r = path === "/assigned-tasks" ? response?.() ?? { status: 200, body: { assigned_tasks: tasks } } : { status: 200, body: bodies[path] };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{page ? <TrangNhanVien /> : <ViecDuocGiao nguoi={3} />}</ApiProvider>);
  return calls;
}

describe("NV-12 — việc được giao", () => {
  it.each([
    [false, null, "Chưa xong"], [false, "2026-12-06T18:29:59.999Z", "Quá hạn"],
    [false, now.toISOString(), "Chưa xong"], [false, "2026-12-06T18:30:00.001Z", "Chưa xong"],
    [true, "2026-12-01T00:00:00Z", "Đã xong"], [true, null, "Đã xong"],
  ] as const)("done=%s, due_at=%s tại now cố định ⇒ %s", (done, due_at, expected) => {
    expect(trangThaiViec({ done, due_at }, now)).toBe(expected);
  });
  it("lọc người, bỏ việc ẩn, giữ thứ tự backend; hạn giờ Việt Nam và link lọc Giao việc đúng", async () => {
    const calls = mo();
    const list = await screen.findByRole("list", { name: "Việc được giao" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows.map((r) => within(r).getByRole("region").getAttribute("aria-label"))).toEqual(["Việc 9", "Việc 7", "Việc 6", "Việc 5"]);
    expect(within(rows[0]).getByText("Quá hạn")).toBeTruthy();
    expect(rows[0].textContent).toContain("07/12/2026 01:29");
    expect(within(rows[1]).getByText("Chưa có hạn")).toBeTruthy();
    expect(within(rows[2]).getByText("Chưa xong")).toBeTruthy();
    expect(within(rows[3]).getByText("Đã xong")).toBeTruthy();
    expect(Object.fromEntries(calls[0].searchParams)).toEqual({ assignee_person_id: "3" });
    expect(screen.getByRole("link", { name: "Mở trang Giao việc" }).getAttribute("href")).toBe("/chu-quan/giao-viec?assignee_person_id=3");
  });
  it("rỗng có lời riêng", async () => {
    mo(false, () => ({ status: 200, body: { assigned_tasks: [] } }));
    expect(await screen.findByText("Chưa có việc nào.")).toBeTruthy();
  });
  it("lỗi đọc lại giữ việc cũ, cảnh báo kèm mốc; Đọc lại phục hồi", async () => {
    let fail = false;
    const calls = mo(false, () => ({ status: fail ? 500 : 200, body: fail ? { code: "internal_error" } : { assigned_tasks: tasks } }));
    await screen.findByText("Việc 9"); fail = true;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"));
    expect(screen.getByText("Việc 9")).toBeTruthy(); expect(calls).toHaveLength(2);
    fail = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });
  it("trang chính gọi useViec không lọc một lần; nhãn N việc quá hạn đúng biên, chỉ khi có", async () => {
    const calls = mo(true);
    const hoa = (await screen.findByRole("link", { name: "Xem hồ sơ Hoa" })).closest("li")!;
    expect(await within(hoa).findByText("1 việc quá hạn")).toBeTruthy();
    expect(within(screen.getByRole("link", { name: "Xem hồ sơ Mai" }).closest("li")!).getByText("1 việc quá hạn")).toBeTruthy();
    expect(within(screen.getByRole("link", { name: "Xem hồ sơ Tuấn" }).closest("li")!).queryByText(/quá hạn/)).toBeNull();
    expect(calls.filter((u) => u.pathname.endsWith("/assigned-tasks"))).toHaveLength(1);
    expect(calls.find((u) => u.pathname.endsWith("/assigned-tasks"))!.search).toBe("");
  });
  it("không việc nào quá hạn thì không có nhãn", async () => {
    mo(true, () => ({ status: 200, body: { assigned_tasks: [task(1)] } }));
    await screen.findByRole("link", { name: "Xem hồ sơ Hoa" });
    await waitFor(() => expect(screen.getByRole("button", { name: /^Cần chú ý / }).textContent).toBe("Cần chú ý 0"));
    expect(screen.queryByText(/quá hạn/)).toBeNull();
  });
  it("việc lỗi: báo đúng nguồn, Cần chú ý là – không suy thành 0; đọc lại phục hồi", async () => {
    let fail = true;
    mo(true, () => ({ status: fail ? 500 : 200, body: fail ? { code: "internal_error" } : { assigned_tasks: tasks } }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được việc được giao."));
    expect(screen.getByRole("button", { name: /^Cần chú ý / }).textContent).toBe("Cần chú ý –");
    fail = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại nhân viên" }));
    expect(await screen.findAllByText("1 việc quá hạn")).toHaveLength(2);
  });
  it("NV2-04: DTN-06 A1: bốn thẻ chứa đủ chín mục, mỗi mục một chỗ; tóm tắt Việc được giao đếm đang giao và quá hạn", async () => {
    nav.query = "nguoi=3"; mo(true);
    const the = within(await screen.findByRole("group", { name: "Phần của hồ sơ" }));
    const mucCua = (ten: string) => { fireEvent.click(the.getByRole("button", { name: ten })); return [...screen.getByRole("list", { name: "Mục hồ sơ Hoa" }).querySelectorAll("[data-muc]")].map((b) => b.getAttribute("data-muc")); };
    expect(the.getByRole("button", { name: "Đào tạo" }).getAttribute("aria-pressed")).toBe("true");
    expect(mucCua("Đào tạo")).toEqual(["tram", "daotao"]); expect(mucCua("Công, tiền")).toEqual(["cong", "tien"]); expect(mucCua("Thông tin")).toEqual(["thongtin"]);
    expect(mucCua("Làm việc")).toEqual(["viec", "danhgia", "ghichu", "dem"]);
    const muc = screen.getByRole("list", { name: "Mục hồ sơ Hoa" });
    expect(await within(muc).findByText("3 đang giao · 1 quá hạn")).toBeTruthy();
    fireEvent.click(within(muc).getByRole("button", { name: /^Việc được giao/ }));
    expect(await screen.findByRole("heading", { name: "Việc được giao", level: 3 })).toBeTruthy();
  });
});
