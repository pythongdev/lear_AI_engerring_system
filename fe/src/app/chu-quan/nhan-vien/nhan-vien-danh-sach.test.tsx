import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { canDaoTao, daLamBaoLau, ngayVietNam } from "../_components/nhan-vien-hien-thi";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

type K = components["schemas"];
const dieuHuong = vi.hoisted(() => ({ replace: vi.fn(), query: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: dieuHuong.replace }),
  useSearchParams: () => new URLSearchParams(dieuHuong.query),
}));
beforeEach(() => {
  dieuHuong.query = "";
  dieuHuong.replace.mockReset();
  vi.useFakeTimers({ toFake: ["Date"] });
  // UTC còn là 05/12, lịch Việt Nam đã là 06/12.
  vi.setSystemTime(new Date("2026-12-05T18:30:00Z"));
});
afterEach(() => { cleanup(); vi.useRealTimers(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });

const profiles: K["StaffProfiles"] = { staff_profiles: [
  { person_id: 3, display_name: "Hoa", start_date: "2024-10-06" },
  { person_id: 9, display_name: "Mai", start_date: null },
  { person_id: 4, display_name: "Tuấn", start_date: "2026-11-07" },
] };
const account = (id: number, name: string, status: string, person: number | null, role: string | null): K["Accounts"]["accounts"][number] => ({
  account_id: id, display_name: name, status, person_id: person, role_code: role,
  username: name, phone: null, email: null, created_at: "2026-01-01T00:00:00Z",
});
const accounts: K["Accounts"] = { accounts: [
  account(1, "Chủ Lan", "hoat_dong", 1, "owner"), account(3, "Hoa", "hoat_dong", 3, "trang_banh"),
  account(4, "Tuấn", "khoa", 4, "quay"), account(5, "Bình", "cho_duyet", null, null),
] };
const cong = (id: number, person: number, arrived: string | null, cancelled: string | null = null): K["AttendanceDay"] => ({
  attendance_day_id: id, worker_person_id: person, worker_name: "Người làm", work_date: "2026-12-06",
  arrived_at: arrived, person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-05T18:00:00Z",
  cancelled_at: cancelled, cancelled_by_person_id: cancelled ? 1 : null,
  cancelled_by_name: cancelled ? "Chủ Lan" : null, cancel_note: cancelled ? "Ghi nhầm" : null,
});
const attendance: K["AttendanceDays"] = { attendance_days: [
  cong(1, 3, "2026-12-05T17:15:00Z"), cong(2, 9, null), cong(3, 4, null, "2026-12-05T18:00:00Z"),
] };
const ghiNhan = (id: number, person: number, rating: K["TrainingRecord"]["rating"], hidden = false): K["TrainingRecord"] => ({
  training_record_id: id, trainee_person_id: person, trainee_name: "Người làm", rating, remark: null,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T00:00:00Z",
  hidden_at: hidden ? "2026-12-02T00:00:00Z" : null, hidden_by_person_id: hidden ? 1 : null, hidden_by_name: hidden ? "Chủ Lan" : null,
});
const records: K["TrainingRecords"] = { training_records: [
  ghiNhan(1, 3, "not_yet"), ghiNhan(2, 3, "pass"), ghiNhan(3, 9, "not_yet"), ghiNhan(4, 9, "pass", true),
] };
type Reply = { status: number; body: unknown };
function moTrang(overrides: Record<string, () => Reply | Promise<Reply>> = {}) {
  const calls: URL[] = [];
  const bodies: Record<string, unknown> = {
    ...duLieuNhanVienRong(),
    "/staff-profiles": profiles, "/attendance-days": attendance, "/training-records": records, "/accounts": accounts,
    "/sessions/current": { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
  };
  const fetch = async (request: Request) => {
    const url = new URL(request.url);
    calls.push(url);
    const path = url.pathname.replace(/^\/api/, "");
    const reply = overrides[path] ? await overrides[path]() : { status: 200, body: bodies[path] };
    return new Response(JSON.stringify(reply.body), { status: reply.status, headers: { "content-type": "application/json" } });
  };
  const ui = () => <ApiProvider fetch={fetch}><Page /></ApiProvider>;
  const rendered = render(ui());
  return { calls, rerender: () => rendered.rerender(ui()) };
}
const metric = (name: string) => within(screen.getByRole("region", { name }));
const table = () => within(screen.getByRole("table", { name: "Danh sách nhân viên" }));
async function daDoc() { await screen.findByRole("link", { name: "Xem hồ sơ Hoa" }); }

describe("NV-09 — số tổng và danh sách", () => {
  it("bốn số tổng đúng, bỏ công huỷ và not_yet đã có pass sau; vai chỉ đếm tài khoản đang làm", async () => {
    const { calls } = moTrang();
    await daDoc();
    await waitFor(() => expect(metric("Hôm nay có đi làm").getByText("2")).toBeTruthy());
    expect(metric("Tổng người làm").getByText("3")).toBeTruthy();
    expect(metric("Tổng người làm").getByText(/Người tráng bánh: 1/)).toBeTruthy();
    expect(metric("Tổng người làm").getByText(/Chưa có tài khoản: 2/)).toBeTruthy();
    expect(metric("Tài khoản chờ duyệt").getByText("1")).toBeTruthy();
    expect(metric("Người cần đào tạo").getByText("1")).toBeTruthy();
    expect(metric("Tài khoản chờ duyệt").getByRole("link").getAttribute("href")).toBe("#tai-khoan");
    const request = calls.find((url) => url.pathname.endsWith("/attendance-days"))!;
    expect([...request.searchParams]).toEqual([["from", "2026-12-06"], ["to", "2026-12-06"]]);
    expect(calls.filter((url) => url.pathname.endsWith("/accounts"))).toHaveLength(1);
    expect(calls.filter((url) => url.pathname.endsWith("/training-records"))).toHaveLength(1);
    expect(calls.find((url) => url.pathname.endsWith("/training-records"))!.search).toBe("");
    expect(screen.getByRole("heading", { name: "Danh sách nhân viên" }).compareDocumentPosition(screen.getByRole("heading", { name: "Tài khoản" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each([
    ["/staff-profiles", "Tổng người làm"], ["/attendance-days", "Hôm nay có đi làm"], ["/training-records", "Người cần đào tạo"],
  ])("cửa %s lỗi: ô riêng Chưa đọc được, các số khác và tài khoản vẫn hiện", async (path, title) => {
    moTrang({ [path]: () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(() => expect(metric(title).getByText("Chưa đọc được")).toBeTruthy());
    expect(metric(title).queryByText("0")).toBeNull();
    for (const [name, value] of [["Tổng người làm", "3"], ["Hôm nay có đi làm", "2"], ["Tài khoản chờ duyệt", "1"], ["Người cần đào tạo", "1"]]) {
      if (name !== title) expect(metric(name).getByText(value)).toBeTruthy();
    }
    expect(await screen.findByRole("button", { name: "Duyệt Bình" })).toBeTruthy();
  });

  it("cửa tài khoản lỗi: số chờ duyệt không thành 0, dữ liệu nhân viên vẫn hiện", async () => {
    moTrang({ "/accounts": () => ({ status: 500, body: { code: "internal_error" } }) });
    await daDoc();
    expect(metric("Tài khoản chờ duyệt").getByText("Chưa đọc được")).toBeTruthy();
    expect(metric("Tổng người làm").getByText("3")).toBeTruthy();
    expect(metric("Hôm nay có đi làm").getByText("2")).toBeTruthy();
    expect(metric("Người cần đào tạo").getByText("1")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được danh sách tài khoản");
  });

  it("danh sách giữ thứ tự; ngày chưa nhập, giờ Việt Nam, công không giờ và không có công", async () => {
    moTrang(); await daDoc();
    const rows = table().getAllByRole("row").slice(1);
    expect(rows.map((row) => within(row).getAllByRole("cell")[0].textContent)).toEqual(["HoaNgười tráng bánh", "Mai—", "TuấnNgười đứng quầy"]);
    expect(rows[0].textContent).toContain("06/10/2024");
    expect(rows[0].textContent).toContain("2 năm 2 tháng");
    expect(within(rows[0]).getByText("00:15")).toBeTruthy();
    expect(within(rows[1]).getByText("Chưa nhập")).toBeTruthy();
    expect(within(rows[1]).getByText("Không ghi giờ")).toBeTruthy();
    expect(within(rows[1]).getByText("Cần đào tạo")).toBeTruthy();
    expect(within(rows[2]).getByText("Chưa tick")).toBeTruthy();
    expect(within(rows[2]).getAllByRole("cell")[3].textContent).toBe("—");
    expect(table().getByRole("columnheader", { name: "Đánh giá gần nhất" })).toBeTruthy();
    expect(table().getByRole("columnheader", { name: "Việc đang giao / quá hạn" })).toBeTruthy();
    expect(screen.getByRole("region", { name: /cuộn ngang/ }).getAttribute("tabindex")).toBe("0");
  });

  it("danh sách rỗng nói Chưa có người làm nào", async () => {
    moTrang({ "/staff-profiles": () => ({ status: 200, body: { staff_profiles: [] } }) });
    expect(await screen.findByText("Chưa có người làm nào.")).toBeTruthy();
    expect(metric("Tổng người làm").getByText("0")).toBeTruthy();
  });

  it("đang đọc lần đầu có status, chưa hiện số 0", async () => {
    let resolve!: (reply: Reply) => void;
    moTrang({ "/staff-profiles": () => new Promise((done) => { resolve = done; }) });
    expect(metric("Tổng người làm").getByRole("status").textContent).toContain("Đang đọc");
    expect(metric("Tổng người làm").queryByText("0")).toBeNull();
    await act(async () => resolve({ status: 200, body: profiles })); await daDoc();
  });

  it("đọc lại lỗi giữ danh sách cũ kèm mốc; số tổng không giả làm số mới", async () => {
    let count = 0;
    moTrang({ "/staff-profiles": () => ++count === 1 ? { status: 200, body: profiles } : { status: 500, body: { code: "internal_error" } } });
    await daDoc();
    fireEvent.click(metric("Tổng người làm").getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(metric("Tổng người làm").getByText("Chưa đọc được")).toBeTruthy());
    expect(metric("Tổng người làm").getByText(/bản đọc trước, lúc/)).toBeTruthy();
    expect(table().getByRole("link", { name: "Xem hồ sơ Hoa" })).toBeTruthy();
  });

  it("quay lại cửa sổ và mạng về đọc lại ba cửa mới", async () => {
    const { calls } = moTrang(); await daDoc();
    const paths = ["/staff-profiles", "/attendance-days", "/training-records"];
    const count = (path: string) => calls.filter((url) => url.pathname.endsWith(path)).length;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => paths.forEach((path) => expect(count(path)).toBe(2)));
    await act(async () => { onlineManager.setOnline(false); onlineManager.setOnline(true); });
    await waitFor(() => paths.forEach((path) => expect(count(path)).toBe(3)));
  });
});

describe("NV-09 — chọn hồ sơ", () => {
  it("Xem hồ sơ dùng router.replace trên đúng route, không thêm lịch sử", async () => {
    moTrang(); await daDoc();
    fireEvent.click(table().getByRole("link", { name: "Xem hồ sơ Hoa" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=3");
    expect(screen.queryByRole("button", { name: "Đóng hồ sơ" })).toBeNull();
  });
  it("mở đúng người qua URL, focus tiêu đề khi đổi người và đóng bỏ nguoi", async () => {
    dieuHuong.query = "nguoi=3";
    const { rerender } = moTrang();
    const heading = await screen.findByRole("heading", { name: "Hoa", level: 2 });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    const info = within(screen.getByRole("region", { name: "Thông tin nhân viên" }));
    expect(info.getByText("Đang làm")).toBeTruthy();
    expect(info.getByText("2 năm 2 tháng")).toBeTruthy();
    expect(info.queryByRole("button")).toBeNull();
    dieuHuong.query = "nguoi=4"; rerender();
    const next = screen.getByRole("heading", { name: "Tuấn", level: 2 });
    await waitFor(() => expect(document.activeElement).toBe(next));
    expect(info.getByText("Đã khoá")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Đóng hồ sơ" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien");
  });
  it.each(["nguoi=abc", "nguoi=999", "nguoi=0", "nguoi=-3"])("%s không mở hồ sơ, chỉ báo người không có trong danh sách", async (query) => {
    dieuHuong.query = query; moTrang(); await daDoc();
    expect(screen.queryByRole("button", { name: "Đóng hồ sơ" })).toBeNull();
    expect(screen.getByText("Không tìm thấy người này trong danh sách.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("thiếu nguoi không báo người lạ", async () => {
    moTrang(); await daDoc();
    expect(screen.queryByText("Không tìm thấy người này trong danh sách.")).toBeNull();
    expect(screen.queryByRole("button", { name: "Đóng hồ sơ" })).toBeNull();
  });
});

describe("NV-09 — lỗi hồ sơ theo code", () => {
  it.each([
    [401, "unauthenticated", "Phiên đăng nhập đã hết. Hãy đăng nhập lại."],
    [403, "owner_only", "Chỉ chủ quán được thực hiện thao tác này."],
    [500, "internal_error", "Mã: internal_error"],
    [401, "internal_error", "Mã: internal_error"],
  ])("staff-profiles %s / %s dịch theo code", async (status, code, message) => {
    moTrang({ "/staff-profiles": () => ({ status, body: { code } }) });
    await waitFor(() => expect(metric("Tổng người làm").getByRole("alert").textContent).toContain(message));
  });
});

describe("NV-09 — hàm thuần", () => {
  it.each([
    [null, "2026-12-06", "Chưa nhập"], ["2026-12-06", "2026-12-06", "dưới 1 tháng"],
    ["2026-11-07", "2026-12-06", "dưới 1 tháng"], ["2026-11-06", "2026-12-06", "1 tháng"],
    ["2026-01-06", "2026-12-06", "11 tháng"], ["2025-12-06", "2026-12-06", "1 năm 0 tháng"],
    ["2024-10-06", "2026-12-06", "2 năm 2 tháng"], ["2024-02-29", "2025-02-28", "11 tháng"],
    ["2024-02-29", "2025-03-01", "1 năm 0 tháng"], ["2026-01-31", "2026-02-28", "dưới 1 tháng"],
  ])("đã làm từ %s tới %s: %s", (start, today, expected) => expect(daLamBaoLau(start, today)).toBe(expected));
  it("cần đào tạo lấy dòng sống cuối theo thứ tự backend, gồm rating null và dòng ẩn", () => {
    expect([...canDaoTao(records.training_records)]).toEqual([9]);
    expect([...canDaoTao([ghiNhan(1, 3, "not_yet"), ghiNhan(2, 3, null)])]).toEqual([]);
    expect([...canDaoTao([ghiNhan(1, 3, "not_yet", true)])]).toEqual([]);
    expect([...canDaoTao([])]).toEqual([]);
  });
  it("ngày lịch Việt Nam qua ranh giới UTC, không phụ thuộc múi giờ máy", () => {
    expect(ngayVietNam(new Date("2026-12-05T16:59:59Z"))).toBe("2026-12-05");
    expect(ngayVietNam(new Date("2026-12-05T17:00:00Z"))).toBe("2026-12-06");
  });
});
