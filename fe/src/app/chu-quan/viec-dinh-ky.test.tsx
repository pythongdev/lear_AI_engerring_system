// TKY-20 (ADR-187 điểm 6, ADR-184): phần *Việc định kỳ* ở Quản lý hôm nay. Ngày hẹn và trạng thái là của backend; đánh dấu làm ngay tại chỗ.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { DANG_BAN, dem, mo } from "./tong-quan.test-utils";

type K = components["schemas"];
type Viec = K["RecurringTask"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams("") }));
vi.mock("./_components/mo-san", async (goc) => {
  const m = await goc<typeof import("./_components/mo-san")>();
  return { ...m, MO_SAN: { truoc: ["cuoi", "cuoi-dinhky"], dang: ["cuoi", "cuoi-dinhky"], cuoi: ["cuoi", "cuoi-dinhky"] } };
});
afterEach(cleanup);

const PHIEN = (chu: boolean) => ({ "/sessions/current": { person_id: 1, display_name: "Chủ", role_code: chu ? "owner" : "quay", is_owner: chu, must_change_password: false } });
const viec = (id: number, name: string, p: Partial<Viec> = {}): Viec => ({ recurring_task_id: id, name, interval_days: 14, status: "never_done", last_completion_id: null, last_done_date: null, due_date: null, days_overdue: null, ...p });
const QUA = viec(1, "Rửa máy hút khói", { status: "overdue", last_completion_id: 7, last_done_date: "2026-10-02", due_date: "2026-10-16", days_overdue: 3 });
const HEN = viec(2, "Kiểm bình ga", { status: "due", interval_days: 60, last_completion_id: 8, last_done_date: "2026-08-20", due_date: "2026-10-19" });
const TOI = viec(3, "Khám sức khoẻ", { status: "upcoming", interval_days: 365, last_completion_id: 9, last_done_date: "2026-03-20", due_date: "2027-03-20" });
const CHUA = viec(4, "Giấy an toàn");
const ds = (...tasks: Viec[]): K["RecurringTasks"] => ({ tasks, due_count: tasks.filter((v) => v.status === "due" || v.status === "overdue").length, read_at: DANG_BAN });
const phan = async () => { const e = await screen.findByRole("region", { name: "Việc định kỳ" }); await within(e).findByRole("form", { name: "Thêm việc định kỳ" }); return within(e); };
const dong = (p: ReturnType<typeof within>) => within(p.getByRole("list", { name: "Việc định kỳ" })).getAllByRole("listitem").map((e) => e.textContent);
/** Máy chủ giả có một danh sách đổi được: mỗi lần ghi trả `sau`. */
const mayChu = (dau: K["RecurringTasks"], ghi: Record<string, (g: { body: unknown }) => { status: number; body: unknown }>) => ({ ...PHIEN(true), "/recurring-tasks": dau, ...ghi });

describe("TKY-20 — việc định kỳ", () => {
  it("A1: chưa có việc nào thì nói chưa ghi, không bày việc mẫu", async () => {
    mo(<TrangHomNay />, PHIEN(true)); const p = await phan();
    expect(p.getByText(/Thêm việc quán làm lặp lại/)).toBeTruthy(); expect(p.queryByRole("list")).toBeNull();
    fireEvent.click(p.getByRole("button", { name: /^Ẩn/ })); expect(p.getByText("Chưa ghi việc nào")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/bắt buộc|theo luật|quy định/);
  });
  it("A1, A2: đủ bốn trạng thái theo thứ tự backend, nhãn có chữ; việc tới hẹn báo cả ở khối", async () => {
    mo(<TrangHomNay />, mayChu(ds(QUA, HEN, TOI, CHUA), {})); const p = await phan();
    expect(dong(p)).toEqual(["Rửa máy hút khóiQuá hẹn 3 ngày14 ngày một lần. Lần trước 02/10/2026.Đã làmSửa", "Kiểm bình gaĐến hẹn60 ngày một lần. Lần trước 20/08/2026.Đã làmSửa",
      "Khám sức khoẻHẹn 20/03/2027365 ngày một lần. Lần trước 20/03/2026.Đã làmSửa", "Giấy an toànChưa hẹn14 ngày một lần. Chưa ghi lần gần nhất.Đã làmSửa"]);
    expect(p.getByText("2 việc tới hẹn")).toBeTruthy();
    expect(document.getElementById("cuoi")!.firstElementChild!.textContent).toContain("2 việc định kỳ tới hẹn");
    for (const dang of ["Danh sách", "Gọn"]) { fireEvent.click(p.getByRole("button", { name: dang })); expect(dong(p)).toHaveLength(4); expect(p.getAllByRole("button", { name: /^Đã làm hôm nay: / })).toHaveLength(4); }
    fireEvent.click(p.getByRole("button", { name: /^Ẩn/ })); expect(p.getByText("2 việc tới hẹn")).toBeTruthy(); expect(p.getByText("Rửa máy hút khói, Kiểm bình ga")).toBeTruthy();
  });
  it("A2: bấm Đã làm gửi ngày của backend một lần rồi đọc lại; đã làm hôm nay thì nút thành Bỏ đánh dấu", async () => {
    const xong = viec(1, "Rửa máy hút khói", { status: "upcoming", last_completion_id: 11, last_done_date: "2026-10-19", due_date: "2026-11-02" });
    let hien = ds(QUA);
    const goi = mo(<TrangHomNay />, { ...PHIEN(true), "/recurring-tasks": () => ({ status: 200, body: hien }),
      "POST /recurring-tasks/1/completions": () => { hien = ds(xong); return { status: 201, body: xong }; },
      "POST /recurring-tasks/1/completions/11/voiding": () => { hien = ds(QUA); return { status: 200, body: QUA }; } });
    const p = await phan(), nut = p.getByRole("button", { name: "Đã làm hôm nay: Rửa máy hút khói" });
    fireEvent.click(nut); fireEvent.click(nut);
    const bo = await p.findByRole("button", { name: "Bỏ đánh dấu hôm nay: Rửa máy hút khói" });
    expect(dem(goi, "/recurring-tasks/1/completions", "POST").map((g) => g.body)).toEqual([{ done_date: "2026-10-19" }]);
    expect(p.getByRole("status").textContent).toBe("Đã ghi Rửa máy hút khói làm 19/10/2026."); expect(p.queryByText(/tới hẹn/)).toBeNull();
    await waitFor(() => expect((bo as HTMLButtonElement).disabled).toBe(false)); fireEvent.click(bo);
    expect(await p.findByText("Quá hẹn 3 ngày")).toBeTruthy();
  });
  it("A1: thêm việc: thiếu tên hay sai số ngày thì không gửi; trùng tên thì nói rõ và giữ chữ", async () => {
    const goi = mo(<TrangHomNay />, mayChu(ds(), { "POST /recurring-tasks": () => ({ status: 409, body: { code: "recurring_task_name_taken", message: "x" } }) }));
    const p = await phan(), ten = p.getByLabelText<HTMLInputElement>("Tên việc"), so = p.getByLabelText<HTMLInputElement>("Mấy ngày làm một lần"), gui = p.getByRole("button", { name: "Thêm việc" });
    fireEvent.click(gui); expect(p.getByRole("alert").textContent).toBe("Ghi tên việc trước khi lưu."); expect(document.activeElement).toBe(ten);
    fireEvent.change(ten, { target: { value: " Kiểm bình ga " } });
    for (const sai of ["", "0", "3661", "1.5", "hai"]) { fireEvent.change(so, { target: { value: sai } }); fireEvent.click(gui); expect(p.getByRole("alert").textContent).toBe("Số ngày là số nguyên từ 1 tới 3660."); }
    expect(dem(goi, "/recurring-tasks", "POST")).toHaveLength(0);
    fireEvent.change(so, { target: { value: "60" } }); fireEvent.click(gui);
    expect(await p.findByText("Đã có một việc cùng tên trong danh sách.")).toBeTruthy(); expect(ten.value).toBe(" Kiểm bình ga ");
    expect(dem(goi, "/recurring-tasks", "POST").map((g) => g.body)).toEqual([{ name: "Kiểm bình ga", interval_days: 60 }]);
  });
  it("A1: hộp sửa: đổi khoảng cách, ghi bù ngày đã qua, ẩn có hỏi lại", async () => {
    const tra = () => ({ status: 200, body: QUA });
    const goi = mo(<TrangHomNay />, mayChu(ds(QUA), { "PUT /recurring-tasks/1": tra, "POST /recurring-tasks/1/completions": tra, "POST /recurring-tasks/1/hiding": tra }));
    const p = await phan();
    const hop = async () => { const n = await p.findByRole<HTMLButtonElement>("button", { name: "Sửa: Rửa máy hút khói" }); await waitFor(() => expect(n.disabled).toBe(false)); fireEvent.click(n); return within(await screen.findByRole("dialog", { name: "Sửa việc định kỳ" })); };
    const dong = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    let h = await hop(); fireEvent.change(h.getByLabelText("Mấy ngày làm một lần"), { target: { value: "30" } }); fireEvent.click(h.getByRole("button", { name: "Lưu tên và số ngày" })); await dong();
    h = await hop(); fireEvent.change(h.getByLabelText("Đã làm vào ngày khác"), { target: { value: "2026-10-12" } }); fireEvent.click(h.getByRole("button", { name: "Ghi ngày này" })); await dong();
    h = await hop(); fireEvent.click(h.getByRole("button", { name: "Ẩn việc này" })); fireEvent.click(h.getByRole("button", { name: "Giữ lại" })); fireEvent.click(h.getByRole("button", { name: "Ẩn việc này" })); fireEvent.click(h.getByRole("button", { name: "Ẩn hẳn, không nhắc nữa" })); await dong();
    expect(goi.filter((g) => g.path.startsWith("/recurring-tasks/")).map((g) => [g.method, g.path, g.body])).toEqual([["PUT", "/recurring-tasks/1", { name: "Rửa máy hút khói", interval_days: 30 }],
      ["POST", "/recurring-tasks/1/completions", { done_date: "2026-10-12" }], ["POST", "/recurring-tasks/1/hiding", undefined]]);
  });
  it("không phải chủ quán thì không gọi cửa, không có phần này", async () => {
    const goi = mo(<TrangHomNay />, PHIEN(false)); await screen.findByRole("region", { name: /^Ghi nhanh/ });
    expect(screen.queryByText("Việc định kỳ")).toBeNull(); expect(dem(goi, "/recurring-tasks")).toHaveLength(0);
  });
});
