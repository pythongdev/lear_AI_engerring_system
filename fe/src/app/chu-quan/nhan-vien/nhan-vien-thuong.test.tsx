import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TienCong } from "../_components/nhan-vien-tien-cong";
import { daDoc, daGhi, duLieuNhanVienRong, moUi, ok, tuChoi, type Goi, type K, type Tra } from "./nhan-vien-danh-gia-test-utils";

// T-563 A3: ghi và sửa tiền thưởng ở hồ sơ người làm.
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T18:30:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const khoan: K["HolidayBonus"] = { holiday_bonus_id: 5, paid_date: "2026-12-03", amount_vnd: 900_000, spread_days: 3 };
const so: K["WageBook"] = { from: "2026-12-01", to: "2026-12-07", read_at: "2026-12-06T18:30:00Z", entries: [],
  people: [{ person_id: 3, display_name: "Hoa", pay_rhythm: null }, { person_id: 9, display_name: "Minh", pay_rhythm: null }] };
function mo(ghi: (g: Goi) => Tra | Promise<Tra> = () => ({ status: 201, body: khoan })) {
  const rong: Record<string, unknown> = duLieuNhanVienRong();
  return moUi(<TienCong nguoi={3} />, (g) => g.method !== "GET" ? ghi(g)
    : ok(g.path === "/staff-payments" ? { advances: [], holiday_bonuses: [khoan] } : g.path === "/wage-book" ? so : rong[g.path]));
}
async function moForm(nut: string) {
  const b = await screen.findByRole("button", { name: nut }); b.focus(); fireEvent.click(b);
  return { b, f: within(await screen.findByRole("form", { name: nut })) };
}
const dat = (f: ReturnType<typeof within>, nhan: string, value: string) => fireEvent.change(f.getByLabelText(nhan), { target: { value } });
const SUA = "Sửa thưởng 900.000 đ ngày 03/12/2026";

describe("T-563 — tiền thưởng", () => {
  it("bày số ngày chia khi khoản chia hơn một ngày", async () => {
    mo();
    expect((await screen.findByText(/chia 3 ngày/)).textContent).toBe("03/12/2026 · 900.000 đ · chia 3 ngày");
  });
  it("ghi: mặc định hôm nay và 1 ngày; bấm hai lần một lời gọi; xong thì đọc lại và trả focus", async () => {
    const { calls } = mo();
    const { b, f } = await moForm("Ghi tiền thưởng");
    expect((f.getByLabelText("Ngày trả") as HTMLInputElement).value).toBe("2026-12-07");
    expect((f.getByLabelText("Chia mấy ngày") as HTMLInputElement).value).toBe("1");
    expect(f.queryByLabelText("Lý do sửa")).toBeNull();
    dat(f, "Số tiền thưởng (đồng)", "1.000.000"); dat(f, "Chia mấy ngày", "30");
    const form = screen.getByRole("form", { name: "Ghi tiền thưởng" });
    fireEvent.submit(form); fireEvent.submit(form);
    await screen.findByText("Đã ghi thưởng 900.000 đ, trả ngày 03/12/2026.");
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "POST", path: "/holiday-bonuses",
      body: { worker_person_id: 3, amount_vnd: 1_000_000, paid_date: "2026-12-07", spread_days: 30 } })]);
    expect(daDoc(calls, "/staff-payments")).toHaveLength(2);
    await waitFor(() => expect(document.activeElement).toBe(b));
  });
  it.each([["Số tiền thưởng (đồng)", "0", "Nhập số tiền là số nguyên lớn hơn 0."], ["Số tiền thưởng (đồng)", "1,5", "Nhập số tiền là số nguyên lớn hơn 0."],
    ["Chia mấy ngày", "367", "Nhập từ 1 tới 366 ngày."], ["Chia mấy ngày", "0", "Nhập từ 1 tới 366 ngày."], ["Chia mấy ngày", "1.5", "Nhập từ 1 tới 366 ngày."], ["Ngày trả", "", "Chọn ngày trả."]])(
    "%s = %s thì không gửi, lỗi gắn đúng ô", async (nhan, giaTri, loi) => {
      const { calls } = mo();
      const { f } = await moForm("Ghi tiền thưởng");
      dat(f, "Số tiền thưởng (đồng)", "1000"); dat(f, nhan, giaTri);
      fireEvent.submit(screen.getByRole("form", { name: "Ghi tiền thưởng" }));
      expect((await screen.findByText(loi)).id).toBe(f.getByLabelText(nhan).getAttribute("aria-describedby"));
      expect(daGhi(calls)).toHaveLength(0);
    });
  it("sửa: có sẵn số cũ, bắt buộc lý do, đổi được người nhận", async () => {
    const { calls } = mo(() => ok({ ...khoan, spread_days: 10 }));
    const { f } = await moForm(SUA);
    expect((f.getByLabelText("Số tiền thưởng (đồng)") as HTMLInputElement).value).toBe("900000");
    dat(f, "Chia mấy ngày", "10"); dat(f, "Thưởng cho", "9");
    fireEvent.submit(screen.getByRole("form", { name: SUA }));
    await screen.findByText("Không được để trống."); expect(daGhi(calls)).toHaveLength(0);
    dat(f, "Lý do sửa", " chia lại ");
    fireEvent.submit(screen.getByRole("form", { name: SUA }));
    await screen.findByText("Đã sửa khoản thưởng.");
    expect(daGhi(calls)).toEqual([expect.objectContaining({ method: "PUT", path: "/holiday-bonuses/5",
      body: { worker_person_id: 9, amount_vnd: 900_000, paid_date: "2026-12-03", spread_days: 10, reason: "chia lại" } })]);
  });
  it("ngày đã đối soát và ngày trả sai: nói đúng lý do, form còn mở", async () => {
    let tra: Tra = tuChoi("sale_day_reconciled");
    mo(() => tra);
    const { f } = await moForm(SUA);
    dat(f, "Lý do sửa", "x"); fireEvent.submit(screen.getByRole("form", { name: SUA }));
    await screen.findByText(/Ngày trả cũ hoặc mới đã đối soát két/);
    tra = tuChoi("invalid_request", 400, "paid_date");
    fireEvent.submit(screen.getByRole("form", { name: SUA }));
    const loi = await screen.findByText("Ngày trả chưa hợp lệ, hoặc ở sau hôm nay.");
    expect(loi.id).toBe(f.getByLabelText("Ngày trả").getAttribute("aria-describedby"));
  });
  it("ghi vào ngày đã đối soát: bảo chọn ngày khác, không nói tới khoản chưa có", async () => {
    mo(() => tuChoi("sale_day_reconciled"));
    const { f } = await moForm("Ghi tiền thưởng");
    dat(f, "Số tiền thưởng (đồng)", "1000"); fireEvent.submit(screen.getByRole("form", { name: "Ghi tiền thưởng" }));
    await screen.findByText("Ngày trả này đã đối soát két nên không ghi thêm được. Hãy chọn ngày trả khác.");
    expect(screen.queryByText(/Số ngày chia vẫn đổi được/)).toBeNull();
  });
  it("khoản trả tháng trước: ghi xong màn mở đúng tháng ấy để thấy và sửa được; đổi tháng thì đọc đúng khoảng", async () => {
    const thang11: K["HolidayBonus"] = { holiday_bonus_id: 8, paid_date: "2026-11-30", amount_vnd: 500_000, spread_days: 1 };
    const rong: Record<string, unknown> = duLieuNhanVienRong();
    const { calls } = moUi(<TienCong nguoi={3} />, (g) => g.method !== "GET" ? { status: 201, body: thang11 }
      : ok(g.path === "/staff-payments" ? { advances: [], holiday_bonuses: g.query.get("from") === "2026-11-01" ? [thang11] : [] }
        : g.path === "/wage-book" ? so : rong[g.path]));
    expect((await screen.findByRole("button", { name: "Kỳ tháng sau" }) as HTMLButtonElement).disabled).toBe(true);
    const { f } = await moForm("Ghi tiền thưởng");
    dat(f, "Số tiền thưởng (đồng)", "500000"); dat(f, "Ngày trả", "2026-11-30");
    fireEvent.submit(screen.getByRole("form", { name: "Ghi tiền thưởng" }));
    await screen.findByRole("button", { name: "Sửa thưởng 500.000 đ ngày 30/11/2026" });
    expect(screen.getByText("Đã ghi thưởng 500.000 đ, trả ngày 30/11/2026.")).toBeTruthy();
    expect(screen.getByText("Kỳ 01/11–30/11/2026 · Chỉ chủ quán xem.")).toBeTruthy();
    expect(daDoc(calls, "/staff-payments").at(-1)!.query.get("to")).toBe("2026-11-30");
    fireEvent.click(screen.getByRole("button", { name: "Kỳ tháng sau" }));
    await screen.findByText("Kỳ 01/12–07/12/2026 · Chỉ chủ quán xem.");
  });
  it("ghi vào tháng trước mà đọc lại tháng ấy lỗi: vẫn nói đã ghi, focus ở câu báo", async () => {
    const rong: Record<string, unknown> = duLieuNhanVienRong();
    moUi(<TienCong nguoi={3} />, (g) => g.method !== "GET" ? { status: 201, body: { ...khoan, paid_date: "2026-11-30" } }
      : g.path === "/staff-payments" && g.query.get("from") === "2026-11-01" ? tuChoi("internal_error", 500)
        : ok(g.path === "/staff-payments" ? { advances: [], holiday_bonuses: [] } : g.path === "/wage-book" ? so : rong[g.path]));
    const { f } = await moForm("Ghi tiền thưởng");
    dat(f, "Số tiền thưởng (đồng)", "900000"); dat(f, "Ngày trả", "2026-11-30");
    fireEvent.submit(screen.getByRole("form", { name: "Ghi tiền thưởng" }));
    await screen.findByText("Kỳ 01/11–30/11/2026 · Chỉ chủ quán xem.");
    const bao = await screen.findByText("Đã ghi thưởng 900.000 đ, trả ngày 30/11/2026.");
    await waitFor(() => expect(document.activeElement).toBe(bao));
  });
  it("mất phản hồi: không gửi lại ngầm, đọc lại để kiểm tra", async () => {
    const { calls } = mo(() => { throw new TypeError("offline"); });
    const { f } = await moForm("Ghi tiền thưởng");
    dat(f, "Số tiền thưởng (đồng)", "1000"); fireEvent.submit(screen.getByRole("form", { name: "Ghi tiền thưởng" }));
    await screen.findByText(/Chưa rõ kết quả/);
    expect(daGhi(calls)).toHaveLength(1); expect(daDoc(calls, "/staff-payments")).toHaveLength(2);
  });
});
