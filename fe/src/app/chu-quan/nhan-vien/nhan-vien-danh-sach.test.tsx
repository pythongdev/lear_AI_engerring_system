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
  username: name, phone: null, email: null, created_at: "2026-01-01T00:00:00Z", google_linked: false, rejection_reason: null,
});
const accounts: K["Accounts"] = { accounts: [
  account(1, "Chủ Lan", "hoat_dong", 1, "owner"), account(3, "Hoa", "hoat_dong", 3, "trang_banh"),
  account(4, "Tuấn", "khoa", 4, "quay"), account(5, "Bình", "cho_duyet", null, null),
] };
const cong = (id: number, person: number, arrived: string | null, cancelled: string | null = null): K["AttendanceDay"] => ({
  attendance_day_id: id, worker_person_id: person, worker_name: "Người làm", work_date: "2026-12-06",
  arrived_at: arrived, left_at: null, person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-05T18:00:00Z",
  cancelled_at: cancelled, cancelled_by_person_id: cancelled ? 1 : null,
  cancelled_by_name: cancelled ? "Chủ Lan" : null, cancel_note: cancelled ? "Ghi nhầm" : null,
});
const attendance: K["AttendanceDays"] = { attendance_days: [
  cong(1, 3, "2026-12-05T17:15:00Z"), cong(2, 9, null), cong(3, 4, null, "2026-12-05T18:00:00Z"),
] };
const ghiNhan = (id: number, person: number, rating: K["TrainingRecord"]["rating"], hidden = false): K["TrainingRecord"] => ({
  training_record_id: id, training_lesson_id: null, training_lesson_name: null, trainee_person_id: person, trainee_name: "Người làm", rating, remark: null,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T00:00:00Z",
  hidden_at: hidden ? "2026-12-02T00:00:00Z" : null, hidden_by_person_id: hidden ? 1 : null, hidden_by_name: hidden ? "Chủ Lan" : null,
});
const records: K["TrainingRecords"] = { training_records: [
  ghiNhan(1, 3, "not_yet"), ghiNhan(2, 3, "pass"), ghiNhan(3, 9, "not_yet"), ghiNhan(4, 9, "pass", true),
] };
type Reply = { status: number; body: unknown };
function moTrang(overrides: Record<string, () => Reply | Promise<Reply>> = {}) {
  const calls: URL[] = [];
  const sent: { key: string; body: unknown }[] = [];
  const bodies: Record<string, unknown> = {
    ...duLieuNhanVienRong(),
    "/staff-profiles": profiles, "/attendance-days": attendance, "/training-records": records, "/accounts": accounts,
    "/sessions/current": { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
  };
  const fetch = async (request: Request) => {
    const url = new URL(request.url);
    calls.push(url);
    const path = url.pathname.replace(/^\/api/, "");
    const key = request.method === "GET" ? path : `${request.method} ${path}`;
    if (request.method !== "GET") sent.push({ key, body: await request.clone().json().catch(() => null) });
    const reply = overrides[key] ? await overrides[key]() : { status: 200, body: bodies[path] };
    return new Response(JSON.stringify(reply.body), { status: reply.status, headers: { "content-type": "application/json" } });
  };
  const ui = () => <ApiProvider fetch={fetch}><Page /></ApiProvider>;
  const rendered = render(ui());
  return { calls, sent, rerender: () => rendered.rerender(ui()) };
}
const loc = (ten: string) => within(screen.getByRole("group", { name: "Lọc người làm" })).getByRole<HTMLButtonElement>("button", { name: new RegExp(`^${ten} `) });
const list = () => within(screen.getByRole("list", { name: "Danh sách nhân viên" }));
const dong = (ten: string) => screen.getByRole("link", { name: `Xem hồ sơ ${ten}` }).closest("li")!;
async function daDoc() { await screen.findByRole("link", { name: "Xem hồ sơ Hoa" }); }

describe("NV2-02 — đầu trang, ô lọc và danh sách", () => {
  it("bốn ô lọc đếm đúng, bỏ công huỷ và not_yet đã có pass sau; vai chỉ đếm tài khoản đang làm; đọc mỗi cửa một lần", async () => {
    const { calls } = moTrang();
    await daDoc();
    await waitFor(() => expect(loc("Có đi làm").textContent).toBe("Có đi làm 2"));
    expect(loc("Tất cả").textContent).toBe("Tất cả 3");
    expect(loc("Chưa tick").textContent).toBe("Chưa tick 1");
    await waitFor(() => expect(loc("Cần chú ý").textContent).toBe("Cần chú ý 1"));
    expect(screen.getByText(/Vai: Người tráng bánh: 1 · Chưa có tài khoản: 2/)).toBeTruthy();
    expect(screen.getByText(/Ô công do chủ quán tick, không phải số người đang ở quán./)).toBeTruthy();
    const request = calls.find((url) => url.pathname.endsWith("/attendance-days"))!;
    expect([...request.searchParams]).toEqual([["from", "2026-12-06"], ["to", "2026-12-06"]]);
    for (const path of ["/accounts", "/training-records", "/assigned-tasks"]) expect(calls.filter((url) => url.pathname.endsWith(path))).toHaveLength(1);
    expect(calls.find((url) => url.pathname.endsWith("/training-records"))!.search).toBe("");
    expect(calls.some((url) => url.pathname.endsWith("/staff-reviews"))).toBe(false);
    expect(screen.getByText("Chủ nhật, 06/12/2026", { exact: false })).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("chọn ô lọc chỉ lọc trên màn; Cần chú ý là quá hạn hoặc cần đào tạo", async () => {
    moTrang(); await daDoc();
    await waitFor(() => expect(loc("Chưa tick").disabled).toBe(false));
    fireEvent.click(loc("Chưa tick"));
    expect(loc("Chưa tick").getAttribute("aria-pressed")).toBe("true");
    expect(list().getAllByRole("link").map((a) => a.textContent)).toEqual(["Tuấn"]);
    fireEvent.click(loc("Cần chú ý"));
    expect(list().getAllByRole("link").map((a) => a.textContent)).toEqual(["Mai"]);
    fireEvent.click(loc("Tất cả"));
    expect(list().getAllByRole("link")).toHaveLength(3);
  });

  it.each([
    ["/attendance-days", "ô công hôm nay", ["Có đi làm", "Chưa tick"]],
    ["/training-records", "đào tạo", ["Cần chú ý"]],
    ["/assigned-tasks", "việc được giao", ["Cần chú ý"]],
  ])("cửa %s lỗi: ô lọc phụ thuộc hiện – và tắt, báo đúng nguồn; nguồn khác vẫn hiện", async (path, ten, cacO) => {
    moTrang({ [path]: () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(`Chưa đọc được ${ten}.`));
    for (const o of cacO) { expect(loc(o).textContent).toBe(`${o} –`); expect(loc(o).disabled).toBe(true); }
    expect(loc("Tất cả").textContent).toBe("Tất cả 3");
    expect(await screen.findByText("1 chờ duyệt · 2 đang làm · 1 đã khoá")).toBeTruthy();
  });

  it("cửa hồ sơ lỗi: Tất cả là –, báo đúng nguồn, không thành 0", async () => {
    moTrang({ "/staff-profiles": () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được danh sách nhân viên."));
    expect(loc("Tất cả").textContent).toBe("Tất cả –");
    expect(screen.getByRole("status").textContent).toContain("Chưa đọc được danh sách nhân viên");
  });

  it("cửa tài khoản lỗi: vai chưa đọc được, người làm vẫn hiện", async () => {
    moTrang({ "/accounts": () => ({ status: 500, body: { code: "internal_error" } }) });
    await daDoc();
    await waitFor(() => expect(screen.getByText(/Vai: Chưa đọc được/)).toBeTruthy());
    expect(loc("Tất cả").textContent).toBe("Tất cả 3");
    expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được tài khoản.");
    expect(screen.getByText("Chưa đọc được danh sách tài khoản")).toBeTruthy();
  });

  it("danh sách giữ thứ tự; giờ Việt Nam, công không giờ, chưa tick; nhãn chỉ khi có chuyện", async () => {
    moTrang(); await daDoc();
    await waitFor(() => expect(within(dong("Mai")).getByText("Cần đào tạo")).toBeTruthy());
    expect(list().getAllByRole("link").map((a) => a.textContent)).toEqual(["Hoa", "Mai", "Tuấn"]);
    expect(within(dong("Hoa")).getByText("✓ 00:15")).toBeTruthy();
    expect(within(dong("Hoa")).getByText("Người tráng bánh")).toBeTruthy();
    expect(within(dong("Hoa")).queryByRole("list")).toBeNull();
    expect(within(dong("Mai")).getByText("Có")).toBeTruthy();
    expect(within(dong("Tuấn")).getByRole("button", { name: "Tick có đi làm Tuấn hôm nay" })).toBeTruthy();
    expect(within(dong("Tuấn")).getByText("Đã khoá")).toBeTruthy();
    expect(within(dong("Tuấn")).getByText("Ô công đã huỷ")).toBeTruthy();
  });

  it("ba dạng xem cùng người, cùng nhãn; mặc định Danh sách", async () => {
    moTrang(); await daDoc();
    const nhom = within(screen.getByRole("group", { name: "Dạng xem người làm" }));
    expect(nhom.getByRole("button", { name: "Danh sách" }).getAttribute("aria-pressed")).toBe("true");
    for (const ten of ["Thẻ", "Gọn"]) {
      fireEvent.click(nhom.getByRole("button", { name: ten }));
      expect(list().getAllByRole("link")).toHaveLength(3);
      expect(within(dong("Tuấn")).getByText("Đã khoá")).toBeTruthy();
    }
  });

  it("NV2-09: Gọn chia hai nhóm theo ô công hôm nay kèm số người; ô công lỗi thì không chia đoán", async () => {
    let loi = false;
    moTrang({ "/attendance-days": () => loi ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: attendance } }); await daDoc();
    fireEvent.click(within(screen.getByRole("group", { name: "Dạng xem người làm" })).getByRole("button", { name: "Gọn" }));
    await waitFor(() => expect(list().getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Có đi làm hôm nay · 2", "Chưa tick · 1"]));
    expect(within(list().getByRole("list", { name: "Chưa tick" })).getAllByRole("link").map((a) => a.textContent)).toEqual(["Tuấn"]);
    loi = true; fireEvent.click(screen.getByRole("button", { name: "Đọc lại nhân viên" }));
    await waitFor(() => expect(list().queryAllByRole("heading", { level: 3 })).toHaveLength(0));
    expect(list().getAllByRole("link")).toHaveLength(3);
  });

  it("danh sách rỗng nói Chưa có người làm nào", async () => {
    moTrang({ "/staff-profiles": () => ({ status: 200, body: { staff_profiles: [] } }) });
    expect(await screen.findByText("Chưa có người làm nào.")).toBeTruthy();
    expect(loc("Tất cả").textContent).toBe("Tất cả 0");
  });

  it("đang đọc lần đầu có status, chưa hiện số 0", async () => {
    let resolve!: (reply: Reply) => void;
    moTrang({ "/staff-profiles": () => new Promise((done) => { resolve = done; }) });
    expect(screen.getByText("Đang đọc danh sách nhân viên…").getAttribute("role")).toBe("status");
    expect(loc("Tất cả").textContent).toBe("Tất cả –");
    await act(async () => resolve({ status: 200, body: profiles })); await daDoc();
  });

  it("một nút đọc lại đọc mọi nguồn; lỗi giữ danh sách cũ kèm mốc", async () => {
    let count = 0;
    const { calls } = moTrang({ "/staff-profiles": () => ++count === 1 ? { status: 200, body: profiles } : { status: 500, body: { code: "internal_error" } } });
    await daDoc();
    expect(screen.queryAllByRole("button", { name: "Đọc lại" })).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại nhân viên" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/Chưa đọc được danh sách nhân viên\..*bản đọc trước, lúc/));
    expect(list().getByRole("link", { name: "Xem hồ sơ Hoa" })).toBeTruthy();
    for (const path of ["/attendance-days", "/training-records", "/accounts", "/assigned-tasks"]) expect(calls.filter((url) => url.pathname.endsWith(path))).toHaveLength(2);
  });

  it("quay lại cửa sổ và mạng về đọc lại ba cửa", async () => {
    const { calls } = moTrang(); await daDoc();
    const paths = ["/staff-profiles", "/attendance-days", "/training-records"];
    const count = (path: string) => calls.filter((url) => url.pathname.endsWith(path)).length;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => paths.forEach((path) => expect(count(path)).toBe(2)));
    await act(async () => { onlineManager.setOnline(false); onlineManager.setOnline(true); });
    await waitFor(() => paths.forEach((path) => expect(count(path)).toBe(3)));
  });
});

describe("NV2-03 — nút công và ngăn ô công hôm nay", () => {
  const ngan = () => within(screen.getByRole("dialog"));
  it("chưa tick: ngăn có giờ đến tuỳ chọn và Bây giờ; gửi một lệnh hôm nay ghép +07:00, báo, đọc lại, focus về nút", async () => {
    const { sent, calls } = moTrang({ "POST /attendance-days": () => ({ status: 201, body: cong(9, 4, "2026-12-05T18:20:00Z") }) });
    await daDoc();
    const nut = await screen.findByRole("button", { name: "Tick có đi làm Tuấn hôm nay" });
    expect(nut.className).toContain("min-h-11");
    nut.focus(); fireEvent.click(nut);
    expect(ngan().getByRole("heading", { name: "Tuấn · hôm nay 06/12/2026" })).toBeTruthy();
    expect(ngan().getByText("Giờ Việt Nam (GMT+7). Có thể để trống.")).toBeTruthy();
    fireEvent.click(ngan().getByRole("button", { name: "Bây giờ" }));
    await waitFor(() => expect((ngan().getByLabelText("Giờ đến (tuỳ chọn)") as HTMLInputElement).value).toBe("01:30"));
    const truoc = calls.filter((u) => u.pathname.endsWith("/attendance-days")).length;
    const form = ngan().getByRole("form");
    fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(screen.getByText("Đã tick có đi làm.")).toBeTruthy());
    expect(sent).toEqual([{ key: "POST /attendance-days", body: { worker_person_id: 4, work_date: "2026-12-06", arrived_at: "2026-12-06T01:30:00+07:00" } }]);
    expect(calls.filter((u) => u.pathname.endsWith("/attendance-days")).length).toBeGreaterThan(truoc);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tick có đi làm Tuấn hôm nay" })));
  });

  it.each([["Gọn", "Ô công hôm nay Tuấn: ✓ 01:20"], ["Chưa tick", null]])("NV2-09: tick khi đang xem %s làm dòng đổi chỗ: focus theo người ấy, dòng không còn thì về tiêu đề", async (kieu, nut) => {
    let daTick = false;
    moTrang({ "/attendance-days": () => ({ status: 200, body: { attendance_days: daTick ? [...attendance.attendance_days, cong(9, 4, "2026-12-05T18:20:00Z")] : attendance.attendance_days } }),
      "POST /attendance-days": () => { daTick = true; return { status: 201, body: cong(9, 4, "2026-12-05T18:20:00Z") }; } });
    await daDoc(); await waitFor(() => expect(loc("Chưa tick").disabled).toBe(false));
    fireEvent.click(kieu === "Gọn" ? screen.getByRole("button", { name: "Gọn" }) : loc("Chưa tick"));
    const cu = screen.getByRole("button", { name: "Tick có đi làm Tuấn hôm nay" }); cu.focus(); fireEvent.click(cu);
    fireEvent.submit(ngan().getByRole("form"));
    await screen.findByText("Đã tick có đi làm."); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(nut ? screen.getByRole("button", { name: nut }) : screen.getByRole("heading", { name: "Người làm" })));
  });

  it("để trống giờ thì không gửi arrived_at; mất phản hồi báo chưa rõ, không gửi lại", async () => {
    const { sent } = moTrang({ "POST /attendance-days": () => { throw new TypeError("mất mạng"); } });
    fireEvent.click(await screen.findByRole("button", { name: "Tick có đi làm Tuấn hôm nay" }));
    fireEvent.submit(ngan().getByRole("form"));
    expect(await ngan().findByText(/Chưa rõ kết quả/)).toBeTruthy();
    expect(sent).toEqual([{ key: "POST /attendance-days", body: { worker_person_id: 4, work_date: "2026-12-06" } }]);
  });

  it("đã tick: ngăn xem giờ, câu sửa giờ; huỷ trống báo tại ô không gửi; có ghi chú gửi một lệnh huỷ", async () => {
    const { sent } = moTrang({ "POST /attendance-days/1/cancellation": () => ({ status: 200, body: cong(1, 3, null, "2026-12-05T18:40:00Z") }) });
    fireEvent.click(await screen.findByRole("button", { name: "Ô công hôm nay Hoa: ✓ 00:15" }));
    expect(ngan().getByText("Có đi làm · đến 00:15")).toBeTruthy();
    expect(ngan().getByText("Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại và ghi lại giờ về.")).toBeTruthy();
    expect(ngan().queryByRole("button", { name: "Bây giờ" })).toBeNull();
    fireEvent.submit(ngan().getByRole("form"));
    expect(await ngan().findByText("Không được để trống.")).toBeTruthy();
    expect(sent).toEqual([]);
    fireEvent.change(ngan().getByLabelText("Ghi chú huỷ (bắt buộc)"), { target: { value: "Ghi nhầm người" } });
    fireEvent.submit(ngan().getByRole("form"));
    await waitFor(() => expect(screen.getByText("Đã huỷ ô công.")).toBeTruthy());
    expect(sent).toEqual([{ key: "POST /attendance-days/1/cancellation", body: { cancel_note: "Ghi nhầm người" } }]);
  });

  it("ô công lỗi đọc: không có nút tick đoán", async () => {
    moTrang({ "/attendance-days": () => ({ status: 500, body: { code: "internal_error" } }) });
    await daDoc();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("ô công hôm nay"));
    expect(screen.queryByRole("button", { name: /Tick có đi làm/ })).toBeNull();
  });
});

describe("NV-09 — chọn hồ sơ", () => {
  it("Xem hồ sơ dùng router.replace trên đúng route, không thêm lịch sử", async () => {
    moTrang(); await daDoc();
    fireEvent.click(list().getByRole("link", { name: "Xem hồ sơ Hoa" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=3");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("NV2-04: ?nguoi= mở ngăn hồ sơ; mục trượt vào, Esc lùi về danh mục rồi mới đóng; đổi người mở lại danh mục", async () => {
    dieuHuong.query = "nguoi=3";
    const { rerender } = moTrang();
    const ngan = await screen.findByRole("dialog", { name: "Hoa" });
    expect(within(ngan).getByText(/Người tráng bánh · đã làm 2 năm 2 tháng/)).toBeTruthy();
    expect(within(ngan).getByText("Có đi làm · đến 00:15")).toBeTruthy();
    fireEvent.click(within(ngan).getByRole("button", { name: "Thông tin" }));
    fireEvent.click(within(within(ngan).getByRole("list", { name: "Mục hồ sơ Hoa" })).getByRole("button", { name: /^Thông tin/ }));
    const info = within(screen.getByRole("region", { name: "Thông tin nhân viên" }));
    expect(info.getByText("Đang làm")).toBeTruthy();
    expect(info.getByText("2 năm 2 tháng")).toBeTruthy();
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Thông tin nhân viên"));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(document.activeElement?.getAttribute("data-muc")).toBe("thongtin"));
    expect(screen.getByRole("dialog", { name: "Hoa" })).toBeTruthy();
    dieuHuong.query = "nguoi=4"; rerender();
    expect(await screen.findByRole("dialog", { name: "Tuấn" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Mục hồ sơ Tuấn" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien");
  });
  it.each([false, true])("NV2-05: dòng mục hồ sơ là nút chỉ chứa chữ, không lồng nút Đọc lại (việc lỗi=%s)", async (loiViec) => {
    dieuHuong.query = "nguoi=3";
    moTrang(loiViec ? { "/assigned-tasks": () => ({ status: 500, body: { code: "internal_error" } }) } : {});
    fireEvent.click(await screen.findByRole("button", { name: "Làm việc" }));
    const muc = await screen.findByRole("button", { name: /^Việc được giao/ });
    expect(document.querySelector("button button")).toBeNull();
    await waitFor(() => expect(muc.textContent).toBe(`Việc được giao${loiViec ? "Chưa đọc được" : "Không có việc đang giao"}`));
    expect(document.querySelector("button button")).toBeNull();
  });
  it.each(["nguoi=abc", "nguoi=999", "nguoi=0", "nguoi=-3"])("%s không mở hồ sơ, chỉ báo người không có trong danh sách", async (query) => {
    dieuHuong.query = query; moTrang(); await daDoc();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Không tìm thấy người này trong danh sách.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("thiếu nguoi không báo người lạ", async () => {
    moTrang(); await daDoc();
    expect(screen.queryByText("Không tìm thấy người này trong danh sách.")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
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
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(message));
  });
});

describe("NV-09 — hàm thuần", () => {
  it.each([
    [null, "2026-12-06", "Chưa nhập"], ["2026-12-06", "2026-12-06", "dưới 1 tháng"],
    ["2026-11-07", "2026-12-06", "dưới 1 tháng"], ["2026-11-06", "2026-12-06", "1 tháng"],
    ["2026-01-06", "2026-12-06", "11 tháng"], ["2025-12-06", "2026-12-06", "1 năm"],
    ["2024-10-06", "2026-12-06", "2 năm 2 tháng"], ["2024-02-29", "2025-02-28", "11 tháng"],
    ["2024-02-29", "2025-03-01", "1 năm"], ["2026-01-31", "2026-02-28", "dưới 1 tháng"],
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
