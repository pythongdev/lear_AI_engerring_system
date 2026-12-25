// TQ3-13: *Giờ có khách* — hôm nay chồng lên ngày thường. Mọi số, giờ đông và giờ vắng là của backend; màn không tự tìm giờ đông.
// Ca bảng số, Nhận ship, Đông nhất, Vắng từ, chưa có ngày mẫu dời từ hom-nay.test.tsx (QLN-15).
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";

import { GioCoKhach } from "./_components/nhip-ngay";
import { DANG_BAN, dem, HET_GIO, LOI, mo, NGAY } from "./tong-quan.test-utils";

type Nhip = components["schemas"]["DayRhythm"];
afterEach(cleanup);

const GIO = ["06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"];
const TB = ["2.0", "5.3", "26.0", "34.0", "28.7", "12.0", "8.0", "4.0", "3.3", "1.0"];
// DANG_BAN là 08:40 giờ Việt Nam: ô 08:30 đang chạy, từ 09:00 chưa tới. NGAY 2026-10-19 là thứ Hai.
const NAY = [1, 7, 20, 41, 30, 4, null, null, null, null];
const nhip = (p: Partial<Nhip> = {}): Nhip => ({
  sale_date: NGAY, sample_dates: ["2026-09-21", "2026-09-28", "2026-10-05", "2026-10-12"], days_counted: 3,
  slots: GIO.map((start, i) => ({ start, order_count: Math.round(Number(TB[i]) * 3), average_orders: TB[i], day_orders: NAY[i] })),
  peak_from: "07:00", peak_to: "08:30", quiet_from: "09:30", day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: DANG_BAN, ...p,
});
// Cố ý: ô nhiều đơn nhất của hôm nay là 07:30, còn backend nêu 09:00–09:30, để bắt việc màn tự tìm giờ đông.
const hetGio = (p: Partial<Nhip> = {}) => nhip({ read_at: HET_GIO, day_peak_from: "09:00", day_peak_to: "09:30", day_quiet_from: "10:30",
  slots: nhip().slots.map((o, i) => ({ ...o, day_orders: NAY[i] ?? 2 })), ...p });
const khongMau = { days_counted: 0, peak_from: null, peak_to: null, quiet_from: null, slots: nhip().slots.map((o) => ({ ...o, order_count: 0, average_orders: null })) };
const khoi = async () => within(await screen.findByRole("region", { name: /^(Đông nhất|Giờ có khách)/ }));
/** Tiêu đề phần đổi khi nhịp ngày tới. */
const cot = async () => within(await (await khoi()).findByRole("group", { name: /Số đơn mỗi nửa giờ/ })).getAllByRole("button");
const doc = async () => (await khoi()).getByRole("status").textContent;

describe("biểu đồ hôm nay chồng lên ngày thường", () => {
  it("A1: mười cột, tên đủ câu; ô đang chạy ghi bây giờ và cho cả nửa giờ, ô sau ghi chưa tới giờ", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": nhip() });
    const ds = await cot();
    expect(ds.map((b) => b.getAttribute("aria-label"))).toEqual([
      "06:00–06:30: 1 đơn. Thường 2,0 đơn.", "06:30–07:00: 7 đơn. Thường 5,3 đơn.", "07:00–07:30: 20 đơn. Thường 26,0 đơn.",
      "07:30–08:00: 41 đơn. Thường 34,0 đơn.", "08:00–08:30: 30 đơn. Thường 28,7 đơn.", "08:30–bây giờ: 4 đơn. Thường 12,0 đơn cho cả nửa giờ.",
      "09:00–09:30: chưa tới giờ. Thường 8,0 đơn.", "09:30–10:00: chưa tới giờ. Thường 4,0 đơn.",
      "10:00–10:30: chưa tới giờ. Thường 3,3 đơn.", "10:30–11:00: chưa tới giờ. Thường 1,0 đơn.",
    ]);
    // Ô chưa tới không có cột hôm nay: không vẽ thành 0.
    expect(ds.map((b) => b.querySelectorAll("[data-cot=nay]").length)).toEqual([1, 1, 1, 1, 1, 1, 0, 0, 0, 0]);
    expect(await doc()).toBe("08:30–bây giờ: 4 đơn.Thường 12,0 đơn cho cả nửa giờ.");
    fireEvent.click(ds[3]);
    expect(ds[3].getAttribute("aria-pressed")).toBe("true");
    expect(await doc()).toBe("07:30–08:00: 41 đơn.Thường 34,0 đơn.");
  });

  it("A2: đang bán nói giờ đông, giờ vắng của thứ ấy; không có giờ vắng thì không nói", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": nhip() });
    expect((await (await khoi()).findByText(/thường đông nhất/)).closest("p")?.textContent).toBe("Thứ Hai thường đông nhất 07:00–08:30, vắng từ 09:30.");
    cleanup();
    mo(<GioCoKhach />, { "/day-rhythm": nhip({ quiet_from: null }) });
    expect((await (await khoi()).findByText(/thường đông nhất/)).closest("p")?.textContent).toBe("Thứ Hai thường đông nhất 07:00–08:30.");
  });

  it("A2: hết giờ nói giờ đông của chính hôm nay theo backend; hôm nay không đơn thì nói vậy", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": hetGio() });
    expect(await screen.findByRole("heading", { name: "Đông nhất 09:00–09:30" })).toBeTruthy();
    expect((await (await khoi()).findByText(/^Hôm nay đông nhất/)).closest("p")?.textContent).toBe("Hôm nay đông nhất 09:00–09:30, vắng từ 10:30.");
    expect(await doc()).toBe("09:00–09:30: 2 đơn.Thường 8,0 đơn.");
    cleanup();
    mo(<GioCoKhach />, { "/day-rhythm": hetGio({ day_peak_from: null, day_peak_to: null, day_quiet_from: null }) });
    expect(await (await khoi()).findByText("Hôm nay chưa có đơn nào trong giờ bán.")).toBeTruthy();
  });

  it("A2: chưa có ngày mẫu thì nói chưa có ngày để so, vẫn bày đơn hôm nay", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": nhip(khongMau) });
    const v = await khoi();
    expect(await v.findByText("Chưa có đơn nào ở 4 Thứ Hai gần nhất để so.")).toBeTruthy();
    expect(v.queryByText(/đông nhất/)).toBeNull();
    expect((await cot())[3].getAttribute("aria-label")).toBe("07:30–08:00: 41 đơn. Chưa có ngày thường để so.");
  });

  it("đọc lỗi: báo theo mã, không vẽ cột", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": LOI });
    const v = await khoi();
    expect((await v.findByRole("alert")).textContent).toContain("Chưa đọc được nhịp ngày.");
    expect(v.queryByRole("group")).toBeNull();
  });
});

describe("A3 — ngăn bảng số", () => {
  const moNgan = async () => {
    const nut = await screen.findByRole("button", { name: "Bảng số từng nửa giờ" });
    nut.focus();
    fireEvent.click(nut);
    return { nut, ngan: within(await screen.findByRole("dialog", { name: "Khách theo giờ" })) };
  };
  const hang = (t: HTMLElement) => within(t).getAllByRole("row").slice(1).map((r) => Array.from(r.children).map((c) => c.textContent));

  it("hôm nay: mười hàng đúng số backend, nhãn Đông · Vắng theo mốc backend, Nhận ship theo giờ quán; đóng thì focus về nút", async () => {
    mo(<GioCoKhach />, { "/day-rhythm": nhip() });
    const { nut, ngan } = await moNgan();
    // Nhận ship: trước 07:00 và từ 09:00 (shop-facts §1).
    expect(hang(ngan.getByRole("table", { name: "Số đơn mỗi nửa giờ, hôm nay" }))).toEqual([
      ["06:00–06:30Nhận ship", "1", "2,0"], ["06:30–07:00Nhận ship", "7", "5,3"], ["07:00–07:30Đông", "20", "26,0"], ["07:30–08:00Đông", "41", "34,0"],
      ["08:00–08:30Đông", "30", "28,7"], ["08:30–09:00", "4", "12,0"], ["09:00–09:30Nhận ship", "Chưa tới giờ", "8,0"],
      ["09:30–10:00VắngNhận ship", "Chưa tới giờ", "4,0"], ["10:00–10:30VắngNhận ship", "Chưa tới giờ", "3,3"], ["10:30–11:00VắngNhận ship", "Chưa tới giờ", "1,0"],
    ]);
    expect(ngan.getByText(/trung bình 3 ngày có bán trong 4 Thứ Hai gần nhất\. Số đếm theo đơn khách gọi, không theo đầu người\./)).toBeTruthy();
    fireEvent.click(ngan.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("ngày mai: đọc riêng sale_date cộng một khi mở tab, không có cột hôm nay; lỗi thì nói lỗi", async () => {
    let loi = true;
    const goi = mo(<GioCoKhach />, { "/day-rhythm": () => (loi ? { status: 200, body: nhip() } : LOI) });
    const { ngan } = await moNgan();
    expect(dem(goi, "/day-rhythm")).toHaveLength(1);
    loi = false;
    fireEvent.click(ngan.getByRole("button", { name: "Ngày mai, Thứ Ba" }));
    expect((await ngan.findByRole("alert")).textContent).toContain("Chưa đọc được nhịp ngày.");
    expect(ngan.queryByRole("table")).toBeNull();
    cleanup();

    mo(<GioCoKhach />, { "/day-rhythm": () => ({ status: 200, body: nhip({ sale_date: "2026-10-20" }) }) });
    const lan2 = await moNgan();
    fireEvent.click(lan2.ngan.getByRole("button", { name: "Ngày mai, Thứ Ba" }));
    const bang = await lan2.ngan.findByRole("table", { name: "Số đơn mỗi nửa giờ, ngày mai" });
    expect(hang(bang)[2]).toEqual(["07:00–07:30Đông", "26,0"]);
    expect(lan2.ngan.getByText(/^Thứ Ba thường đông nhất/)).toBeTruthy();
  });
});
