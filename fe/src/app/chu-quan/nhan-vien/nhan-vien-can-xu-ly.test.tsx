// Test NV2-08 — viết TRƯỚC code. Khối *Cần xử lý* (ADR-172, ADR-152 điểm 1): tài khoản chờ duyệt và việc quá hạn của từng người đứng
// trước *Người làm*, chạm là mở đúng ngăn; không có việc thì không có khối, nguồn lỗi không thành *không có việc*.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { duLieuNhanVienRong, moUi, ok, tuChoi, type K, type Tra } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

const nav = vi.hoisted(() => ({ search: "", listeners: new Set<() => void>(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(useSyncExternalStore(
    (fn) => { nav.listeners.add(fn); return () => { nav.listeners.delete(fn); }; }, () => nav.search,
  )),
  useRouter: () => ({ replace: (url: string) => { nav.replace(url); nav.search = url.split("?")[1] ?? ""; nav.listeners.forEach((fn) => fn()); } }),
}));
beforeEach(() => { nav.search = ""; nav.replace.mockReset(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-07T02:00:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const tk = (account_id: number, display_name: string, status: K["Accounts"]["accounts"][number]["status"], person_id: number | null = null): K["Accounts"]["accounts"][number] =>
  ({ account_id, display_name, status, person_id, role_code: person_id ? "quay" : null, username: display_name, phone: null, email: null, created_at: "2026-12-01T00:00:00Z", google_linked: false, rejection_reason: null });
const viec = (assigned_task_id: number, assignee_person_id: number, due_at: string | null, extra = {}) => ({
  assigned_task_id, assignee_person_id, assignee_name: "Người làm", content: `Việc ${assigned_task_id}`, due_at, done: false,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T00:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...extra,
});
const qua = "2026-12-06T02:00:00Z", chua = "2026-12-08T02:00:00Z";
const mau: Record<string, unknown> = {
  "/staff-profiles": { staff_profiles: [{ person_id: 3, display_name: "Hoa", start_date: null }, { person_id: 9, display_name: "Mai", start_date: null }, { person_id: 4, display_name: "Tuấn", start_date: null }] },
  "/accounts": { accounts: [tk(1, "Hoa", "hoat_dong", 3), tk(5, "Bình", "cho_duyet"), tk(6, "Nam", "cho_duyet")] },
  "/assigned-tasks": { assigned_tasks: [viec(1, 4, qua), viec(2, 3, qua), viec(3, 3, qua), viec(4, 3, chua), viec(5, 9, qua, { done: true }), viec(6, 9, null)] },
  "/sessions/current": { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
};
function mo(doi: Record<string, (lan: number) => Tra> = {}) {
  const lan: Record<string, number> = {};
  const bodies: Record<string, unknown> = { ...duLieuNhanVienRong(), ...mau };
  return moUi(<Page />, (g) => {
    const k = g.method === "GET" ? g.path : `${g.method} ${g.path}`;
    lan[k] = (lan[k] ?? 0) + 1;
    return doi[k]?.(lan[k]) ?? (bodies[k] ? ok(bodies[k]) : tuChoi("internal_error", 500));
  });
}
const khoi = () => screen.findByRole("region", { name: "Cần xử lý" });
const nut = async (ten: RegExp) => within(await khoi()).findByRole("button", { name: ten });
const bam = (b: HTMLElement) => { b.focus(); fireEvent.click(b); };
const tieuDe = () => screen.getByRole("heading", { name: "Người làm" });

describe("NV2-08 — Cần xử lý", () => {
  it("đứng trước Người làm; tài khoản chờ duyệt rồi từng người có việc quá hạn theo thứ tự danh sách; việc xong, chưa tới hạn không tính", async () => {
    mo(); const k = await khoi();
    await waitFor(() => expect(within(k).getAllByRole("button").map((b) => b.querySelector("[data-viec]")?.textContent))
      .toEqual(["2 tài khoản chờ duyệt", "Hoa · 2 việc quá hạn", "Tuấn · 1 việc quá hạn"]));
    for (const b of within(k).getAllByRole("button")) expect(b.className).toContain("min-h-13");
    expect(k.compareDocumentPosition(tieuDe()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelector('a[href="#tai-khoan"]')).toBeNull();
  });
  it("tài khoản: mở ngăn ở nhóm Chờ duyệt, đóng thì focus về nút", async () => {
    mo(); const b = await nut(/tài khoản chờ duyệt/); bam(b);
    const nhom = await screen.findByRole("group", { name: "Nhóm tài khoản" });
    expect(within(nhom).getByRole("button", { name: /^Chờ duyệt/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(b));
  });
  it("xử lý hết thì khối biến mất, đóng ngăn focus về tiêu đề Người làm", async () => {
    mo({ "/assigned-tasks": () => ok({ assigned_tasks: [] }), "POST /accounts/5/rejection": () => ok({ account_id: 5, status: "tu_choi" }),
      "/accounts": (n) => ok({ accounts: [tk(5, "Bình", n === 1 ? "cho_duyet" : "tu_choi")] }) });
    bam(await nut(/^1 tài khoản chờ duyệt/));
    bam(await screen.findByRole("button", { name: "Từ chối Bình" }));
    fireEvent.change(screen.getByLabelText("Lý do từ chối"), { target: { value: "Không phải người của quán" } });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận từ chối" }));
    await screen.findByText("Đã từ chối Bình.");
    fireEvent.click(await screen.findByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByRole("region", { name: "Cần xử lý" })).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(tieuDe()));
  });
  it("việc quá hạn: mở hồ sơ ở mục Việc được giao; Esc lùi danh mục, Esc nữa đóng, focus về nút; mở từ danh sách thì ở danh mục", async () => {
    mo(); const b = await nut(/^Hoa · 2 việc quá hạn/); bam(b);
    expect(nav.replace).toHaveBeenLastCalledWith("/chu-quan/nhan-vien?nguoi=3");
    const ngan = await screen.findByRole("dialog", { name: "Hoa" });
    expect(within(ngan).getByRole("heading", { name: "Việc được giao" })).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(document.activeElement?.getAttribute("data-muc")).toBe("viec"));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(nav.replace).toHaveBeenLastCalledWith("/chu-quan/nhan-vien");
    await waitFor(() => expect(document.activeElement).toBe(b));
    fireEvent.click(screen.getByRole("link", { name: "Xem hồ sơ Hoa" }));
    expect(await screen.findByRole("list", { name: "Mục hồ sơ Hoa" })).toBeTruthy();
  });
  it("không có việc thì không có khối", async () => {
    mo({ "/accounts": () => ok({ accounts: [] }), "/assigned-tasks": () => ok({ assigned_tasks: [viec(1, 3, chua)] }) });
    await screen.findByText(/^0 chờ duyệt/); await screen.findByRole("link", { name: "Xem hồ sơ Hoa" });
    expect(screen.queryByRole("region", { name: "Cần xử lý" })).toBeNull();
  });
  it.each([["/accounts", "tài khoản", /việc quá hạn/, /chờ duyệt/], ["/assigned-tasks", "việc được giao", /chờ duyệt/, /quá hạn/]])(
    "nguồn %s lỗi: Alert đầu trang nói đúng nguồn, khối vẫn bày nguồn còn lại và không nói 0", async (path, ten, con, mat) => {
      mo({ [String(path)]: () => tuChoi("internal_error", 500) });
      await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(`Chưa đọc được ${ten}.`));
      const k = await khoi(); await waitFor(() => expect(k.textContent).toMatch(con));
      expect(k.textContent).not.toMatch(mat); expect(k.textContent).not.toMatch(/(^|\D)0 /);
    });
  it("đọc lại lỗi vẫn giữ việc của bản đọc trước, không suy thành hết việc", async () => {
    mo({ "/accounts": (n) => n === 1 ? ok(mau["/accounts"]) : tuChoi("internal_error", 500), "/assigned-tasks": (n) => n === 1 ? ok(mau["/assigned-tasks"]) : tuChoi("internal_error", 500) });
    await nut(/^Hoa · 2 việc quá hạn/);
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại nhân viên" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được việc được giao."));
    expect(await nut(/^2 tài khoản chờ duyệt/)).toBeTruthy(); expect(await nut(/^Hoa · 2 việc quá hạn/)).toBeTruthy();
  });
});
