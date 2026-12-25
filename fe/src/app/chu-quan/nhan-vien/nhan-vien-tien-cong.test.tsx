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
  holiday_bonuses: [{ holiday_bonus_id: 1, paid_date: "2026-12-03", amount_vnd: 78901, spread_days: 1 }],
};
const day = (id: number, extra: Partial<K["AttendanceDay"]> = {}): K["AttendanceDay"] => ({
  attendance_day_id: id, worker_person_id: 3, worker_name: "Hoa", work_date: `2026-12-0${id}`,
  arrived_at: null, left_at: null, person_id: 1, person_name: "Lan", created_at: "2026-12-01T00:00:00Z",
  cancelled_at: null, cancelled_by_person_id: null, cancelled_by_name: null, cancel_note: null, ...extra,
});
const attendance: K["AttendanceDays"] = { attendance_days: [day(1), day(2),
  day(3, { cancelled_at: "2026-12-03T00:00:00Z" }), day(4, { worker_person_id: 9 })] };
const dong = (id: number, worker_person_id: number, period_kind: "ngay" | "tuan", period_date: string, amount_vnd: number): K["WageEntry"] => ({
  wage_entry_id: id, worker_person_id, worker_name: worker_person_id === 3 ? "Hoa" : "Minh", period_kind, period_date, amount_vnd,
  created_by_person_id: 1, created_at: "2026-12-05T12:00:00Z", voided_at: null,
});
// Backend xếp dòng theo period_date rồi id; Hoa đổi nhịp giữa tháng nên có cả dòng ngày lẫn dòng tuần.
const wageBook: K["WageBook"] = {
  from: "2026-12-01", to: "2026-12-07", read_at: "2026-12-06T18:30:00Z",
  people: [{ person_id: 3, display_name: "Hoa", pay_rhythm: "theo_thang" }, { person_id: 9, display_name: "Minh", pay_rhythm: "theo_ngay" },
    { person_id: 11, display_name: "Tú", pay_rhythm: null }],
  entries: [dong(1, 3, "ngay", "2026-12-01", 200000), dong(2, 9, "ngay", "2026-12-02", 250000), dong(3, 3, "tuan", "2026-12-05", 1500000)],
};
const muc = (id: number, effective_date: string, amount_vnd: number, worker_person_id = 3): K["HourlyRate"] => ({ hourly_rate_id: id, worker_person_id,
  worker_name: worker_person_id === 3 ? "Hoa" : "Minh", effective_date, amount_vnd, created_by_person_id: 1, created_at: "2026-12-01T00:00:00Z", voided_at: null });
const mucGio: K["HourlyRates"] = { read_at: "2026-12-06T18:30:00Z",
  hourly_rates: [muc(3, "2027-01-01", 40000), muc(4, "2026-12-05", 99000, 9), muc(2, "2026-12-01", 35000), muc(1, "2026-10-01", 30000)] };
const macDinh = (path: string) => path === "/staff-payments" ? payments : path === "/wage-book" ? wageBook : path === "/hourly-rates" ? mucGio : attendance;
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T18:30:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function mo(overrides: Record<string, () => Reply | Promise<Reply>> = {}) {
  const calls: URL[] = [];
  let cache!: QueryClient;
  function DocCache() { cache = useQueryClient(); return null; }
  const ui = (nguoi = 3) => <ApiProvider fetch={async (req) => {
    const url = new URL(req.url); calls.push(url);
    const path = url.pathname.replace(/^\/api/, "");
    const r = overrides[path] ? await overrides[path]() : { status: 200, body: macDinh(path) };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><DocCache /><TienCong nguoi={nguoi} /></ApiProvider>;
  const view = render(ui());
  return { calls, cache: () => cache, doiNguoi: (nguoi: number) => view.rerender(ui(nguoi)) };
}
const region = (name: string) => within(screen.getByRole("region", { name }));
const goi = (calls: URL[], path: string) => calls.filter((u) => u.pathname.endsWith(path));

describe("NV-12 — tiền công", () => {
  it("kỳ từ mùng 1 tới hôm nay Việt Nam, khoá theo kỳ và người; ngày công bỏ ô huỷ và người khác", async () => {
    const g = mo();
    expect(await screen.findByText("2 ngày")).toBeTruthy();
    expect(screen.getByText("Kỳ 01/12–07/12/2026 · Chỉ chủ quán xem.")).toBeTruthy();
    const theoNguoi = g.calls.filter((u) => !/\/(wage-book|hourly-rates)$/.test(u.pathname));
    expect(theoNguoi).toHaveLength(2);
    for (const url of theoNguoi) expect(Object.fromEntries(url.searchParams)).toEqual({ worker_person_id: "3", from: "2026-12-01", to: "2026-12-07" });
    expect(g.cache().getQueryState(["attendance-days", "2026-12-01", "2026-12-07", 3])?.status).toBe("success");
    expect(g.cache().getQueryState(["staff-payments", "2026-12-01", "2026-12-07", 3])?.status).toBe("success");
    g.doiNguoi(9);
    await waitFor(() => expect(g.calls.filter((u) => u.searchParams.get("worker_person_id") === "9")).toHaveLength(2));
  });
  it("bày từng số tiền backend đúng VND, giữ thứ tự", async () => {
    mo();
    expect(await screen.findByText("123.456 đ")).toBeTruthy();
    expect(screen.getByText("654.321 đ")).toBeTruthy();
    expect(screen.getByText("78.901 đ")).toBeTruthy();
    expect(region("Tạm ứng").getAllByRole("listitem").map((e) => e.textContent)).toEqual(["01/12/2026 · 123.456 đ", "02/12/2026 · 654.321 đ"]);
    expect(screen.queryByText(/777\.777|856\.678/)).toBeNull();
    expect(screen.getByText("Tạm ứng do chủ quán duyệt; tạm ứng và thưởng lễ Tết lấy từ két bán hàng.")).toBeTruthy();
  });
  it("rỗng hiện 0 ngày và Không có khoản nào trong kỳ cho mỗi nhóm", async () => {
    mo({ "/staff-payments": () => ({ status: 200, body: { advances: [], holiday_bonuses: [] } }),
      "/attendance-days": () => ({ status: 200, body: { attendance_days: [] } }) });
    expect(await screen.findByText("0 ngày")).toBeTruthy();
    expect(screen.getAllByText("Không có khoản nào trong kỳ.")).toHaveLength(2);
  });
  it.each([["/staff-payments", "Tạm ứng và thưởng lễ Tết"], ["/attendance-days", "Ngày công"], ["/wage-book", "Sổ tiền công"]])(
    "lỗi nguồn %s độc lập; một nút Đọc lại tiền công đọc lại cả bốn nguồn", async (path, vung) => {
      let fail = true;
      const g = mo({ [path]: () => ({ status: fail ? 500 : 200, body: fail ? { code: "internal_error" } : macDinh(path) }) });
      const source = region(vung);
      await waitFor(() => expect(source.getByRole("alert").textContent).toContain("Chưa đọc được"));
      expect(screen.getAllByRole("alert")).toHaveLength(1);
      expect(source.queryByText("0 ngày")).toBeNull();
      expect(source.queryByText("Chưa có dòng tiền công nào trong kỳ.")).toBeNull();
      if (path !== "/attendance-days") expect(await screen.findByText("2 ngày")).toBeTruthy();
      if (path !== "/staff-payments") expect(await screen.findByText("123.456 đ")).toBeTruthy();
      if (path !== "/wage-book") expect(await screen.findByText("1.500.000 đ")).toBeTruthy();
      expect(goi(g.calls, path)).toHaveLength(1);
      expect(screen.getAllByRole("button", { name: /^Đọc lại/ }).map((b) => b.textContent)).toEqual(["Đọc lại tiền công"]);
      fail = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại tiền công" }));
      await waitFor(() => expect(source.queryByRole("alert")).toBeNull());
      expect(goi(g.calls, path)).toHaveLength(2);
      expect(g.calls.filter((u) => !u.pathname.endsWith(path))).toHaveLength(6);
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

describe("NV-16 — nhịp trả và sổ tiền công chủ quán đã điền", () => {
  it("đọc GET /wage-book một lần cho kỳ đang xem, khoá theo kỳ; đổi người không đọc lại", async () => {
    const g = mo();
    await screen.findByText("1.500.000 đ");
    const so = goi(g.calls, "/wage-book");
    expect(so).toHaveLength(1);
    expect(Object.fromEntries(so[0].searchParams)).toEqual({ from: "2026-12-01", to: "2026-12-07" });
    expect(g.cache().getQueryState(["wage-book", "2026-12-01", "2026-12-07"])?.status).toBe("success");
    g.doiNguoi(9);
    expect(await region("Sổ tiền công").findByText("250.000 đ")).toBeTruthy();
    expect(goi(g.calls, "/wage-book")).toHaveLength(1);
  });
  it("bày nhịp trả và nguyên từng dòng sống của đúng người, giữ thứ tự backend; không cộng thành tổng", async () => {
    mo();
    const so = region("Sổ tiền công");
    expect(await so.findByText("1.500.000 đ")).toBeTruthy();
    expect(so.getByText("Nhịp trả: theo tháng (thứ Bảy điền số của tuần)")).toBeTruthy();
    expect(so.getAllByRole("listitem").map((e) => e.textContent)).toEqual([
      "Ngày 01/12/2026 · 200.000 đ", "Tuần kết thúc thứ Bảy 05/12/2026 · 1.500.000 đ",
    ]);
    expect(so.queryByText(/250\.000/)).toBeNull();
    expect(screen.queryByText(/1\.700\.000/)).toBeNull();
    expect(so.queryByText(/[Tt]ổng/)).toBeNull();
  });
  it("không còn chữ C26 hay câu chờ chủ quán chốt; câu dẫn nói máy chỉ gợi ý và link tới chỗ điền", async () => {
    mo();
    await screen.findByText("1.500.000 đ");
    expect(document.body.textContent).not.toContain("C26");
    expect(document.body.textContent).not.toMatch(/chờ chủ quán chốt/);
    expect(screen.getByText("Máy gợi ý từ giờ làm; chủ quán tự điền từng ngày hoặc từng tuần theo nhịp trả của người.")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Điền tiền công ở trang Hôm nay, khối Người và việc" });
    expect(link.getAttribute("href")).toBe("/chu-quan/hom-nay#ng-cong");
    expect(link.className).toContain("min-h-11");
  });
  it.each([[9, "Nhịp trả: theo ngày"], [11, "Nhịp trả: chưa đặt"], [42, "Người này chưa có trong sổ tiền công."]])(
    "người %s: %s; không có dòng thì có chữ rỗng", async (nguoi, chu) => {
      const g = mo();
      await screen.findByText("1.500.000 đ");
      g.doiNguoi(nguoi);
      const so = region("Sổ tiền công");
      expect(await so.findByText(chu)).toBeTruthy();
      if (nguoi !== 9) expect(so.getByText("Chưa có dòng tiền công nào trong kỳ.")).toBeTruthy();
    });
  it("sổ đang đọc lần đầu có chỉ báo riêng, chưa bày chữ rỗng", async () => {
    let done!: (reply: Reply) => void;
    mo({ "/wage-book": () => new Promise((resolve) => { done = resolve; }) });
    const so = region("Sổ tiền công");
    expect(so.getByRole("status").textContent).toBe("Đang đọc…");
    expect(so.queryByText("Chưa có dòng tiền công nào trong kỳ.")).toBeNull();
    await act(async () => done({ status: 200, body: wageBook }));
    expect(await so.findByText("1.500.000 đ")).toBeTruthy();
  });
});

describe("TQ3-22 — mức mỗi giờ ở hồ sơ", () => {
  const vung = () => region("Mức mỗi giờ");
  it("bày đúng các mức của người ấy: chưa tới ngày, đang dùng, cũ", async () => {
    mo();
    await vung().findByText("35.000đ mỗi giờ");
    expect(vung().getAllByRole("listitem").map((e) => e.firstElementChild!.textContent)).toEqual([
      "40.000đ mỗi giờtừ 01/01/2027 · chưa tới ngày", "35.000đ mỗi giờtừ 01/12/2026 · đang dùng", "30.000đ mỗi giờtừ 01/10/2026"]);
  });
  it("chưa có mức nào: nói máy chưa gợi ý được; nguồn lỗi thì nói chưa đọc được", async () => {
    mo({ "/hourly-rates": () => ({ status: 200, body: { ...mucGio, hourly_rates: [] } }) });
    expect(await vung().findByText("Chưa đặt mức mỗi giờ, nên máy chưa gợi ý được tiền công.")).toBeTruthy();
    cleanup();
    mo({ "/hourly-rates": () => ({ status: 500, body: { code: "internal_error" } }) });
    expect(await vung().findByRole("alert")).toBeTruthy();
    expect(vung().queryByText(/Chưa đặt mức/)).toBeNull();
  });
});
