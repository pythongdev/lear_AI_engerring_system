import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { TienCong } from "../_components/nhan-vien-tien-cong";

type K = components["schemas"];
type Reply = { status: number; body: unknown };
const payments: K["StaffPayments"] = {
  advances: [{ staff_advance_id: 1, paid_date: "2026-12-01", amount_vnd: 123456, approver_person_id: 1 },
    { staff_advance_id: 2, paid_date: "2026-12-02", amount_vnd: 654321, approver_person_id: 1 }],
  holiday_bonuses: [{ holiday_bonus_id: 1, paid_date: "2026-12-03", amount_vnd: 78901 }],
};
const day = (id: number, extra: Partial<K["AttendanceDay"]> = {}): K["AttendanceDay"] => ({
  attendance_day_id: id, worker_person_id: 3, worker_name: "Hoa", work_date: `2026-12-0${id}`,
  arrived_at: null, person_id: 1, person_name: "Lan", created_at: "2026-12-01T00:00:00Z",
  cancelled_at: null, cancelled_by_person_id: null, cancelled_by_name: null, cancel_note: null, ...extra,
});
const attendance: K["AttendanceDays"] = { attendance_days: [day(1), day(2),
  day(3, { cancelled_at: "2026-12-03T00:00:00Z" }), day(4, { worker_person_id: 9 })] };
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T18:30:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function mo(overrides: Record<string, () => Reply | Promise<Reply>> = {}) {
  const calls: URL[] = [];
  let cache!: QueryClient;
  function DocCache() { cache = useQueryClient(); return null; }
  const ui = (nguoi = 3) => <ApiProvider fetch={async (req) => {
    const url = new URL(req.url); calls.push(url);
    const path = url.pathname.replace(/^\/api/, "");
    const r = overrides[path] ? await overrides[path]() : { status: 200, body: path === "/staff-payments" ? payments : attendance };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><DocCache /><TienCong nguoi={nguoi} /></ApiProvider>;
  const view = render(ui());
  return { calls, cache: () => cache, doiNguoi: (nguoi: number) => view.rerender(ui(nguoi)) };
}
const region = (name: string) => within(screen.getByRole("region", { name }));

describe("NV-12 — tiền công", () => {
  it("kỳ từ mùng 1 tới hôm nay Việt Nam, khoá theo kỳ và người; ngày công bỏ ô huỷ và người khác", async () => {
    const g = mo();
    expect(await screen.findByText("2 ngày")).toBeTruthy();
    expect(screen.getByText("Kỳ 01/12–07/12/2026 · Chỉ chủ quán xem.")).toBeTruthy();
    expect(g.calls).toHaveLength(2);
    for (const url of g.calls) expect(Object.fromEntries(url.searchParams)).toEqual({ worker_person_id: "3", from: "2026-12-01", to: "2026-12-07" });
    expect(g.cache().getQueryState(["attendance-days", "2026-12-01", "2026-12-07", 3])?.status).toBe("success");
    expect(g.cache().getQueryState(["staff-payments", "2026-12-01", "2026-12-07", 3])?.status).toBe("success");
    g.doiNguoi(9);
    await waitFor(() => expect(g.calls.filter((u) => u.searchParams.get("worker_person_id") === "9")).toHaveLength(2));
  });
  it("bày từng số tiền backend đúng VND, giữ thứ tự; không ô tổng lương có số", async () => {
    mo();
    expect(await screen.findByText("123.456 đ")).toBeTruthy();
    expect(screen.getByText("654.321 đ")).toBeTruthy();
    expect(screen.getByText("78.901 đ")).toBeTruthy();
    expect(region("Tạm ứng").getAllByRole("listitem").map((e) => e.textContent)).toEqual(["01/12/2026 · 123.456 đ", "02/12/2026 · 654.321 đ"]);
    const total = screen.getByText(/Đơn giá và tổng tiền công:/);
    expect(total.textContent).toBe("Đơn giá và tổng tiền công: chờ chủ quán chốt (C26).");
    expect(total.textContent?.replace("(C26)", "")).not.toMatch(/\d/);
    expect(screen.queryByText(/777\.777|856\.678/)).toBeNull();
    expect(screen.getByText("Tạm ứng do chủ quán duyệt; tạm ứng và thưởng lễ Tết lấy từ két bán hàng.")).toBeTruthy();
  });
  it("rỗng hiện 0 ngày và Không có khoản nào trong kỳ cho mỗi nhóm", async () => {
    mo({ "/staff-payments": () => ({ status: 200, body: { advances: [], holiday_bonuses: [] } }),
      "/attendance-days": () => ({ status: 200, body: { attendance_days: [] } }) });
    expect(await screen.findByText("0 ngày")).toBeTruthy();
    expect(screen.getAllByText("Không có khoản nào trong kỳ.")).toHaveLength(2);
  });
  it.each(["/staff-payments", "/attendance-days"])("lỗi nguồn %s độc lập; một nút Đọc lại tiền công đọc lại cả hai nguồn", async (path) => {
    let fail = true;
    const g = mo({ [path]: () => ({ status: fail ? 500 : 200,
      body: fail ? { code: "internal_error" } : path === "/staff-payments" ? payments : attendance }) });
    const source = region(path === "/staff-payments" ? "Tạm ứng và thưởng lễ Tết" : "Ngày công");
    await waitFor(() => expect(source.getByRole("alert").textContent).toContain("Chưa đọc được"));
    expect(source.queryByText("0 ngày")).toBeNull();
    expect(await screen.findByText(path === "/staff-payments" ? "2 ngày" : "123.456 đ")).toBeTruthy();
    expect(g.calls.filter((u) => u.pathname.endsWith(path))).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /^Đọc lại/ }).map((b) => b.textContent)).toEqual(["Đọc lại tiền công"]);
    fail = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại tiền công" }));
    await waitFor(() => expect(source.queryByRole("alert")).toBeNull());
    expect(g.calls.filter((u) => u.pathname.endsWith(path))).toHaveLength(2);
    expect(g.calls.filter((u) => !u.pathname.endsWith(path))).toHaveLength(2);
  });
  it("đọc lại lỗi giữ khoản cũ kèm cảnh báo và mốc, không gọi ngầm", async () => {
    let count = 0;
    mo({ "/staff-payments": () => ++count === 1 ? { status: 200, body: payments } : { status: 500, body: { code: "internal_error" } } });
    await screen.findByText("123.456 đ");
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại tiền công" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"));
    expect(screen.getByText("123.456 đ")).toBeTruthy(); expect(count).toBe(2);
  });
  it.each([[401, "unauthenticated", "Phiên đăng nhập đã hết"], [403, "owner_only", "Chỉ chủ quán"],
    [403, "internal_error", "Mã: internal_error"]])("lỗi %s/%s dịch theo code", async (status, code, message) => {
    mo({ "/staff-payments": () => ({ status: Number(status), body: { code } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(String(message)));
  });
  it("đọc đầu và đọc lại có bản cũ có chỉ báo riêng", async () => {
    let done!: (reply: Reply) => void;
    mo({ "/staff-payments": () => new Promise((resolve) => { done = resolve; }) });
    const source = region("Tạm ứng và thưởng lễ Tết");
    expect(source.getByRole("status").textContent).toBe("Đang đọc…");
    expect(source.queryByText("Không có khoản nào trong kỳ.")).toBeNull();
    await act(async () => done({ status: 200, body: payments }));
    await screen.findByText("123.456 đ");
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại tiền công" }));
    await waitFor(() => expect(source.getByRole("status").textContent).toBe("Đang cập nhật…"));
    expect(screen.getByText("123.456 đ")).toBeTruthy();
    await act(async () => done({ status: 200, body: payments }));
  });
});
