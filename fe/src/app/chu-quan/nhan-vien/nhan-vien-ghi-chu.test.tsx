import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GhiChuChuQuan } from "../_components/nhan-vien-ghi-chu";
import { daDoc, daGhi, ghiChu, hen, moUi, ok, tuChoi, type Goi, type Tra } from "./nhan-vien-danh-gia-test-utils";

afterEach(cleanup);
function mo(opts: { doc?: (lan: number) => Tra | Promise<Tra>; ghi?: (g: Goi) => Tra | Promise<Tra> } = {}) {
  let lan = 0;
  return moUi(<GhiChuChuQuan worker_person_id={3} />, (g) => g.method === "GET"
    ? opts.doc?.(++lan) ?? ok({ staff_notes: [ghiChu()] }) : opts.ghi?.(g) ?? ok(ghiChu()));
}
const them = () => screen.getByRole("form", { name: "Thêm ghi chú" });
// NV2-06: form thêm nằm trong ngăn, mở bằng nút *Thêm ghi chú* của mục.
async function moThem() { const nut = await screen.findByRole("button", { name: "Thêm ghi chú" }); nut.focus(); fireEvent.click(nut); return nut; }
const nhap = (value: string) => fireEvent.change(within(them()).getByLabelText("Nội dung ghi chú"), { target: { value } });
async function an() {
  const nut = await screen.findByRole("button", { name: /^Ẩn ghi chú/ }); nut.focus(); fireEvent.click(nut);
  return within(screen.getByRole("alertdialog")).getByRole("form");
}
describe("NV-11 — ghi chú", () => {
  it("đúng người, chỉ dòng sống, thứ tự backend, giờ Việt Nam và người viết; không nút sửa", async () => {
    const { calls } = mo({ doc: () => ok({ staff_notes: [ghiChu(), ghiChu({ staff_note_id: 20, body: "Ghi chú trước", created_at: "2026-12-05T02:00:00Z" })] }) });
    const list = await screen.findByRole("list", { name: "Sổ ghi chú" });
    expect(Object.fromEntries(calls[0].query)).toEqual({ worker_person_id: "3" });
    expect(within(list).getAllByRole("listitem").map((r) => r.textContent)).toEqual([expect.stringContaining("Trao đổi lịch làm"), expect.stringContaining("Ghi chú trước")]);
    expect(list.textContent).toContain("01:30"); expect(list.textContent).toContain("7/12/2026"); expect(list.textContent).toContain("Chủ Lan");
    expect(screen.queryByRole("button", { name: /Sửa/ })).toBeNull();
  });
  it("ghi chú trắng không gửi, lỗi liên kết ô nhập; giới hạn 500 chỉ ở form", async () => {
    const { calls } = mo(); await moThem(); nhap("   "); fireEvent.submit(them());
    const input = within(them()).getByLabelText("Nội dung ghi chú");
    await waitFor(() => expect(input.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe("Không được để trống.");
    expect(input.getAttribute("maxlength")).toBe("500"); expect(daGhi(calls)).toHaveLength(0);
    nhap("a".repeat(501)); fireEvent.submit(them()); await screen.findByText("Nhập tối đa 500 ký tự."); expect(daGhi(calls)).toHaveLength(0);
  });
  it("thêm cắt trắng, bấm lặp một POST, chỉ lấy danh sách đọc lại rồi xoá ô nháp", async () => {
    const { calls } = mo({ doc: (lan) => ok({ staff_notes: [ghiChu({ body: lan === 1 ? "Cũ" : "Từ lần đọc lại" })] }) });
    await screen.findByText("Cũ"); const nut = await moThem();
    expect(screen.getByRole("dialog", { name: "Thêm ghi chú" }).getAttribute("data-component")).toBe("NganDay");
    nhap("  Ghi chú mới  "); fireEvent.submit(them()); fireEvent.submit(them());
    await screen.findByText("Đã thêm ghi chú."); await screen.findByText("Từ lần đọc lại");
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/staff-notes", body: { worker_person_id: 3, body: "Ghi chú mới" } })]);
    expect(daDoc(calls, "/staff-notes")).toHaveLength(2); 
    await waitFor(() => expect(document.activeElement).toBe(nut));
    await moThem(); expect((screen.getByLabelText("Nội dung ghi chú") as HTMLTextAreaElement).value).toBe("");
  });
  it("ẩn phải xác nhận, Huỷ không gửi; hai lần submit một thân rỗng, đọc lại bỏ dòng", async () => {
    const { calls } = mo({ doc: (lan) => ok({ staff_notes: lan === 1 ? [ghiChu()] : [] }) });
    let f = await an(); expect(daGhi(calls)).toHaveLength(0); fireEvent.click(within(f).getByRole("button", { name: "Giữ lại" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Ẩn ghi chú/ })));
    expect(daGhi(calls)).toHaveLength(0); f = await an(); fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText("Đã ẩn ghi chú."); await screen.findByText("Chưa có ghi chú cho người này.");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Ghi chú của chủ quán" })));
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/staff-notes/21/hiding", body: {} })]);
    expect(daDoc(calls, "/staff-notes")).toHaveLength(2);
  });
  it.each([false, true])("mất phản hồi không gửi lại (ẩn=%s)", async (hide) => {
    const { calls } = mo({ ghi: () => { throw new TypeError("offline"); } });
    if (hide) fireEvent.submit(await an()); else { await moThem(); nhap("Nội dung"); fireEvent.submit(them()); }
    await screen.findByText(/Chưa xác nhận được kết quả/); expect(daGhi(calls)).toHaveLength(1); expect(daDoc(calls, "/staff-notes")).toHaveLength(1);
  });
  it("invalid_request field=body gắn ô", async () => {
    mo({ ghi: () => tuChoi("invalid_request", 400, "body") }); await moThem(); nhap("Nội dung"); fireEvent.submit(them());
    await waitFor(() => expect(screen.getByLabelText("Nội dung ghi chú").getAttribute("aria-invalid")).toBe("true"));
    expect(screen.getByText("Dữ liệu chưa hợp lệ. Hãy kiểm tra lại ô này.")).toBeTruthy();
  });
  it.each([
    ["staff_note_hidden", 409, "Ghi chú này đã ẩn. Đã yêu cầu đọc lại."],
    ["staff_note_not_found", 404, "Không tìm thấy ghi chú này. Đã yêu cầu đọc lại."],
  ])("%s lời riêng vẫn còn khi dòng biến mất sau đọc lại", async (code, status, message) => {
    const { calls } = mo({ ghi: () => tuChoi(String(code), Number(status)), doc: (lan) => ok({ staff_notes: lan === 1 ? [ghiChu()] : [] }) });
    fireEvent.submit(await an()); await screen.findByText(String(message));
    expect(daDoc(calls, "/staff-notes")).toHaveLength(2); expect(daGhi(calls)).toHaveLength(1);
  });
  it("lưu thành công nhưng đọc lại lỗi giữ bản cũ, có mốc và lời đã lưu", async () => {
    mo({ doc: (lan) => lan === 1 ? ok({ staff_notes: [ghiChu()] }) : tuChoi("internal_error", 500) });
    await screen.findByText("Trao đổi lịch làm"); await moThem(); nhap("Thêm"); fireEvent.submit(them()); await screen.findByText("Đã thêm ghi chú.");
    expect(screen.getByRole("alert").textContent).toContain("Đã lưu nhưng chưa đọc lại được");
    expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"); expect(screen.getByText("Trao đổi lịch làm")).toBeTruthy();
  });
  it("chờ ghi có trạng thái và khoá nút; đổi người bỏ nháp", async () => {
    const pending = hen<Tra>(); const { rerender } = mo({ ghi: () => pending.promise }); await moThem(); nhap("Đang nhập"); fireEvent.submit(them());
    await waitFor(() => expect(within(them()).getByRole("button", { name: "Đang lưu…" }).hasAttribute("disabled")).toBe(true));
    await act(async () => pending.resolve(tuChoi("invalid_request", 400, "body")));
    rerender(<GhiChuChuQuan worker_person_id={9} />); await moThem();
    expect((screen.getByLabelText("Nội dung ghi chú") as HTMLTextAreaElement).value).toBe("");
  });
});
