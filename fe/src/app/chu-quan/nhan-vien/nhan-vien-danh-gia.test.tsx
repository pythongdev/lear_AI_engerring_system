import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DanhGiaChuQuan } from "../_components/nhan-vien-danh-gia";
import { dauKyDanhGia, kyDanhGiaHien } from "../_components/nhan-vien-danh-gia-hien-thi";
import { daDoc, daGhi, danhGia, duLieuNhanVienRong, hen, moUi, ok, tuChoi, type Goi, type Tra } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

const nav = vi.hoisted(() => ({ search: "", listeners: new Set<() => void>(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(useSyncExternalStore(
    (fn) => { nav.listeners.add(fn); return () => { nav.listeners.delete(fn); }; }, () => nav.search,
  )),
  useRouter: () => ({ replace: (url: string, opts?: unknown) => { nav.replace(url, opts); nav.search = url.split("?")[1] ?? ""; nav.listeners.forEach((fn) => fn()); } }),
}));
beforeEach(() => { nav.search = "nguoi=3"; nav.replace.mockReset(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function mo(opts: { doc?: (g: Goi, lan: number) => Tra | Promise<Tra>; ghi?: (g: Goi) => Tra | Promise<Tra> } = {}) {
  let lan = 0;
  return moUi(<DanhGiaChuQuan worker_person_id={3} />, (g) => g.method === "GET"
    ? opts.doc?.(g, ++lan) ?? ok({ staff_reviews: [danhGia()] }) : opts.ghi?.(g) ?? ok(danhGia()));
}
const bam = (nut: HTMLElement) => { nut.focus(); fireEvent.click(nut); };
const go = (form: HTMLElement, name: string, value: string) => fireEvent.change(within(form).getByLabelText(name), { target: { value } });
// NV2-06: ẩn đi từ trong ngăn sửa; ngăn xác nhận chồng lên nên form của ngăn dưới bị che khỏi getByRole.
async function form(ten = "Thêm đánh giá") {
  if (ten.startsWith("Ẩn ")) bam(await screen.findByRole("button", { name: ten.replace("Ẩn", "Sửa") }));
  bam(await screen.findByRole("button", { name: ten }));
  const f = screen.getByRole("form");
  if (ten === "Thêm đánh giá") fireEvent.click(within(f).getByRole("radio", { name: "Đạt" }));
  return f;
}

describe("NV-11 — đầu kỳ và nhãn kỳ", () => {
  it.each([
    ["2027-01-01", "week", "2026-12-28"], ["2026-03-01", "week", "2026-02-23"],
    ["2026-12-07", "week", "2026-12-07"], ["2026-12-31", "month", "2026-12-01"],
    ["2027-01-01", "month", "2027-01-01"], ["2026-12-07", "day", "2026-12-07"],
  ] as const)("%s / %s mặc định %s", (today, period, expected) => expect(dauKyDanhGia(today, period)).toBe(expected));
  it("ngày, tuần qua năm và tháng định dạng ngày lịch", () => {
    expect(kyDanhGiaHien("day", "2026-12-07")).toBe("Ngày 07/12/2026");
    expect(kyDanhGiaHien("week", "2026-12-28")).toBe("Tuần 28/12–03/01");
    expect(kyDanhGiaHien("month", "2027-01-01")).toBe("Tháng 01/2027");
  });
});
describe("NV-11 — đánh giá", () => {
  it("đổi kỳ đổi period_code và danh sách, replace giữ nguoi; không chữ điểm hay hạng", async () => {
    const { calls } = mo({ doc: (g) => ok({ staff_reviews: [danhGia({ period_code: g.query.get("period_code") as "day" | "week" | "month", remark: `Nhận xét ${g.query.get("period_code")}` })] }) });
    await screen.findByText("Nhận xét week");
    for (const [nut, value, ma] of [["Ngày", "ngay", "day"], ["Tháng", "thang", "month"], ["Tuần", "tuan", "week"]]) {
      fireEvent.click(screen.getByRole("button", { name: nut }));
      await screen.findByText(`Nhận xét ${ma}`);
      expect(nav.replace).toHaveBeenLastCalledWith(`/chu-quan/nhan-vien?nguoi=3&ky_dg=${value}`, { scroll: false });
      expect(calls.at(-1)?.query.get("period_code")).toBe(ma);
    }
    expect(document.body.textContent).not.toMatch(/điểm|hạng/i);
    expect(screen.getByText("Chỉ chủ quán xem.")).toBeTruthy();
  });
  it.each(["", "ky_dg=la", "ky_dg=DAY"])("%s mặc định tuần, chỉ đọc dòng sống", async (query) => {
    nav.search = `nguoi=3&${query}`; const { calls } = mo(); await screen.findByText("Chuẩn bị chu đáo");
    expect(Object.fromEntries(calls[0].query)).toEqual({ worker_person_id: "3", period_code: "week" });
    expect(screen.getByRole("button", { name: "Tuần" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("NV-14: nút kỳ đang chọn tô khác nút còn lại (default/outline)", async () => {
    nav.search = "nguoi=3&ky_dg=thang"; mo(); await screen.findByText("Chuẩn bị chu đáo");
    expect(["Ngày", "Tuần", "Tháng"].map((ten) => screen.getByRole("button", { name: ten }).getAttribute("data-variant")))
      .toEqual(["outline", "outline", "default"]);
  });
  it("giữ thứ tự backend, mức trung tính, người viết và giờ Việt Nam", async () => {
    mo({ doc: () => ok({ staff_reviews: [danhGia({ remark: "Dòng trước" }), danhGia({ staff_review_id: 12, remark: "Dòng sau", rating_code: "needs_work", period_start_date: "2026-11-30" })] }) });
    const list = await screen.findByRole("list", { name: "Danh sách đánh giá" });
    expect(within(list).getAllByRole("listitem").map((r) => r.textContent)).toEqual([expect.stringContaining("Dòng trước"), expect.stringContaining("Dòng sau")]);
    expect(list.textContent).toContain("Chủ Lan"); expect(list.textContent).toContain("01:30"); expect(list.textContent).toContain("7/12/2026");
    expect(within(list).getByText("Tốt")).toBeTruthy(); expect(within(list).getByText("Cần cố gắng")).toBeTruthy();
  });
  it("thêm cắt trắng, đầu tuần theo ngày Việt Nam, bấm lặp một POST và đọc lại cả cột gần nhất", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T18:30:00Z"));
    const { calls } = mo({ doc: (_, lan) => ok({ staff_reviews: [danhGia({ remark: lan === 1 ? "Trước khi lưu" : "Đọc lại từ máy chủ" })] }) });
    const f = await form(); expect((within(f).getByLabelText("Ngày bắt đầu kỳ") as HTMLInputElement).value).toBe("2026-12-07");
    go(f, "Nhận xét (tuỳ chọn)", "  Làm cẩn thận  "); fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText("Đã thêm đánh giá."); await screen.findByText("Đọc lại từ máy chủ");
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/staff-reviews", body: { worker_person_id: 3, period_code: "week", period_start_date: "2026-12-07", rating_code: "ok", remark: "Làm cẩn thận" } })]);
    expect(daDoc(calls, "/staff-reviews")).toHaveLength(2);
  });
  it("sửa chỉ mức và nhận xét; trắng thành null, PUT một lần rồi đọc lại", async () => {
    const { calls } = mo(); const f = await form("Sửa đánh giá Tuần 07/12–13/12");
    expect(within(f).queryByLabelText("Ngày bắt đầu kỳ")).toBeNull();
    go(f, "Nhận xét (tuỳ chọn)", "   "); fireEvent.click(within(f).getByRole("radio", { name: "Cần cố gắng" }));
    fireEvent.submit(f); fireEvent.submit(f); await screen.findByText("Đã sửa đánh giá.");
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "PUT", path: "/staff-reviews/11", body: { rating_code: "needs_work", remark: null } })]);
    expect(daDoc(calls, "/staff-reviews")).toHaveLength(2);
  });
  it("ẩn cần xác nhận, Huỷ không gửi; bấm lặp gửi một thân rỗng rồi đọc lại", async () => {
    const { calls } = mo({ doc: (_, lan) => ok({ staff_reviews: lan === 1 ? [danhGia()] : [] }) });
    let f = await form("Ẩn đánh giá Tuần 07/12–13/12"); expect(daGhi(calls)).toHaveLength(0);
    const hoi = screen.getByRole("alertdialog", { name: "Ẩn đánh giá Tuần 07/12–13/12" });
    expect(document.getElementById(hoi.getAttribute("aria-describedby")!)?.textContent).toBe("Mục này sẽ ẩn khỏi danh sách, nội dung vẫn được giữ.");
    fireEvent.click(within(f).getByRole("button", { name: "Giữ lại" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    const nutAn = screen.getByRole("button", { name: "Ẩn đánh giá Tuần 07/12–13/12" }); // ngăn sửa vẫn mở
    await waitFor(() => expect(document.activeElement).toBe(nutAn));
    bam(nutAn); f = screen.getByRole("form"); fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText("Đã ẩn đánh giá."); await screen.findByText("Chưa có đánh giá cho loại kỳ này.");
    expect(screen.queryByRole("dialog")).toBeNull(); expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Đánh giá của chủ quán" })));
    expect(daGhi(calls)).toEqual([expect.objectContaining({ path: "/staff-reviews/11/hiding", body: {} })]);
    expect(daDoc(calls, "/staff-reviews")).toHaveLength(2);
  });
  it.each(["Thêm đánh giá", "Sửa đánh giá Tuần 07/12–13/12"])("NV2-06: %s mở ngăn, chân ngăn hai nút Huỷ và lưu; đóng trả focus về nút", async (ten) => {
    mo(); const f = await form(ten);
    const ngan = screen.getByRole("dialog", { name: ten });
    expect(ngan.getAttribute("data-component")).toBe("NganDay");
    expect(within(within(f).getByRole("group", { name: /hoặc huỷ$/ })).getAllByRole("button").map((b) => b.textContent))
      .toEqual(["Huỷ", ten.startsWith("Thêm") ? "Lưu đánh giá" : "Lưu thay đổi"]);
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: ten })));
  });
  it.each(["Thêm đánh giá", "Sửa đánh giá Tuần 07/12–13/12", "Ẩn đánh giá Tuần 07/12–13/12"])("%s mất phản hồi không tự gửi lại", async (ten) => {
    const { calls } = mo({ ghi: () => { throw new TypeError("offline"); } }); const f = await form(ten); fireEvent.submit(f);
    await screen.findByText(/Chưa xác nhận được kết quả/); expect(daGhi(calls)).toHaveLength(1);
    expect(daDoc(calls, "/staff-reviews")).toHaveLength(1);
  });
  it.each(["period_start_date", "rating_code", "remark"])("invalid_request field=%s gắn ô; FE không chặn ngày không phải thứ Hai", async (field) => {
    const { calls } = mo({ ghi: () => tuChoi("invalid_request", 400, field) }); const f = await form();
    go(f, "Ngày bắt đầu kỳ", "2026-12-08"); fireEvent.submit(f);
    const input = field === "rating_code" ? within(f).getByRole("radio", { name: "Đạt" }) : within(f).getByLabelText(field === "remark" ? "Nhận xét (tuỳ chọn)" : "Ngày bắt đầu kỳ");
    await waitFor(() => expect(input.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toContain("chưa hợp lệ"); expect(daGhi(calls)).toHaveLength(1);
  });
  it.each([
    ["staff_review_period_taken", 409, "Thêm đánh giá", "Kỳ này đã có đánh giá — sửa đánh giá đó."],
    ["staff_review_hidden", 409, "Sửa đánh giá Tuần 07/12–13/12", "Đánh giá này đã ẩn. Đã yêu cầu đọc lại."],
    ["staff_review_not_found", 404, "Ẩn đánh giá Tuần 07/12–13/12", "Không tìm thấy đánh giá này. Đã yêu cầu đọc lại."],
  ])("%s báo lời riêng và đọc lại", async (code, status, ten, message) => {
    const { calls } = mo({ ghi: () => tuChoi(String(code), Number(status)) }); const f = await form(String(ten)); fireEvent.submit(f);
    await screen.findAllByText(String(message)); expect(daDoc(calls, "/staff-reviews")).toHaveLength(2); expect(daGhi(calls)).toHaveLength(1);
  });
  it("đang lưu khoá hộp thoại, có status; focus trả về nút khi Huỷ", async () => {
    const pending = hen<Tra>(); mo({ ghi: () => pending.promise }); const f = await form();
    fireEvent.submit(f); await waitFor(() => expect(within(f).getByRole("button", { name: "Đang lưu…" }).hasAttribute("disabled")).toBe(true));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" }); expect(screen.getByRole("dialog")).toBeTruthy();
    await act(async () => pending.resolve(tuChoi("invalid_request", 400, "remark")));
    fireEvent.click(within(f).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Thêm đánh giá" })));
  });
  it("lưu thành công nhưng đọc lại lỗi giữ bản cũ và báo đã lưu", async () => {
    const { calls } = mo({ doc: (_, lan) => lan === 1 ? ok({ staff_reviews: [danhGia()] }) : tuChoi("internal_error", 500) });
    fireEvent.submit(await form()); await screen.findByText("Đã thêm đánh giá.");
    expect(screen.getByRole("alert").textContent).toContain("Đã lưu nhưng chưa đọc lại được");
    expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"); expect(screen.getByText("Chuẩn bị chu đáo")).toBeTruthy();
    expect(daGhi(calls)).toHaveLength(1);
  });
  it.each(["owner_only", "unauthenticated"])("%s có lời riêng từ backend", async (code) => {
    mo({ ghi: () => tuChoi(code, code === "owner_only" ? 403 : 401) }); fireEvent.submit(await form());
    await screen.findByText(code === "owner_only" ? "Chỉ chủ quán được thực hiện thao tác này." : "Phiên đăng nhập đã hết. Hãy đăng nhập lại.");
  });
});

describe("NV2-04 — tóm tắt Đánh giá trong ngăn hồ sơ (thay cột Đánh giá gần nhất, ADR-172)", () => {
  it.each([["3", "Gần nhất: Tốt · Tháng"], ["9", "Chưa có đánh giá"], ["4", "Gần nhất: Chưa đọc được"]])("người %s: %s; đọc không lọc kỳ", async (id, chu) => {
    nav.search = `nguoi=${id}`;
    const { calls } = moUi(<Page />, (g) => {
      if (g.path === "/staff-reviews") {
        const w = g.query.get("worker_person_id");
        return w === "4" ? tuChoi("owner_only", 403) : ok({ staff_reviews: w === "9" ? [] : [danhGia({ rating_code: "good", period_code: "month" }), danhGia({ staff_review_id: 12, rating_code: "needs_work" })] });
      }
      const data: Record<string, unknown> = {
        ...duLieuNhanVienRong(),
        "/staff-profiles": { staff_profiles: [3, 9, 4].map((p) => ({ person_id: p, display_name: `Người ${p}`, start_date: null })) },
        "/sessions/current": { person_id: 1, display_name: "Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
      };
      return data[g.path] ? ok(data[g.path]) : tuChoi("internal_error", 500);
    });
    fireEvent.click(await screen.findByRole("button", { name: "Làm việc" }));
    const muc = await screen.findByRole("button", { name: /^Đánh giá của chủ quán/ });
    await waitFor(() => expect(muc.textContent).toContain(chu));
    expect(daDoc(calls, "/staff-reviews").some((g) => !g.query.has("period_code"))).toBe(true);
  });
});
