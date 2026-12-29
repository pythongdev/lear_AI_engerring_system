// TQ3-15, tách hai ở HNG-01: ba số backend ở phần *Kết quả từng người*; bảy luật N1–N7 thành câu, mỗi câu ở khối của nó.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { DANG_BAN, dem, LOI, mo, NGAY, soKy, tongKet, viec } from "./tong-quan.test-utils";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams() }));
afterEach(cleanup);

type DeXuat = components["schemas"]["DayProposal"];
const luat = (rule_code: DeXuat["rule_code"], p: Partial<DeXuat["params"]> = {}): DeXuat => ({ rule_code, params: { people: [], tables: [], dates: [], order_count: null,
  usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null, ...p } });
const deXuat = (...proposals: DeXuat[]) => ({ "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals } });
const nhip = { sale_date: NGAY, sample_dates: [], days_counted: 0, slots: [], peak_from: null, peak_to: null, quiet_from: null, day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: DANG_BAN };
const trang = (doi: Record<string, unknown> = {}) => mo(<TrangHomNay />, { "/day-rhythm": nhip, ...deXuat(), ...doi });
/** Phần *Kết quả từng người* gập sẵn trong khối đang ẩn lúc đang bán: mở khối rồi mở phần. */
const phanHieuQua = async () => {
  const an = screen.queryByRole("button", { name: "Hiện Người và việc" });
  if (an) fireEvent.click(an);
  const nut = await screen.findByRole("button", { name: /(Ẩn|Hiện) Kết quả từng người/ });
  if (nut.getAttribute("aria-expanded") === "false") fireEvent.click(nut);
  return within(screen.getByRole("region", { name: "Kết quả từng người" }));
};
const chu = (e: Element) => e.textContent?.replace(/ /g, " ");
const baSo = async () => within((await phanHieuQua()).getByRole("list", { name: "Hiệu quả của ngày" })).getAllByRole("listitem").map(chu);

const N7 = luat("N7", { tables: [{ table_session_id: 1, table_labels: ["Bàn 5"], waiting_minutes: 14 }, { table_session_id: 2, table_labels: ["Bàn 2", "Bàn 3"], waiting_minutes: 11 }] });
const N4 = luat("N4", { order_count: 2, quiet_from: "09:30" });
const N6 = luat("N6", { order_count: 71, usual_orders: "108.3" });
const N5 = luat("N5", { order_count: 120, usual_orders: "162.0" });
const N2 = luat("N2", { worker_count: 3, minimum_workers: 4 });
const N1 = luat("N1", { people: [{ person_id: 4, display_name: "Chị Mai" }, { person_id: 5, display_name: "Cô Hoa" }] });
const N3 = luat("N3", { dates: ["2026-10-13", "2026-10-17"] });
describe("A1 — ba số của ngày", () => {
  it("tiền, đơn mỗi người là số backend của kỳ ngày; việc đếm theo hạn hôm nay", async () => {
    trang({ "/owner-period-summary": tongKet({ current: soKy({ revenue_per_work_day_vnd: 1_234_567, orders_per_person: "12.5" }) }) });
    await waitFor(async () => expect(await baSo()).toEqual(["Tiền mỗi người1.234.567 đ", "Đơn mỗi người12,5", "Việc giao xong1/2"]));
  });
  it("null là Chưa tính được; không có việc thì nói không có việc", async () => {
    trang({ "/owner-period-summary": tongKet({ current: soKy({ revenue_per_work_day_vnd: null, orders_per_person: null }) }), "/assigned-tasks": { assigned_tasks: [] } });
    await waitFor(async () => expect(await baSo()).toEqual(["Tiền mỗi ngườiChưa tính được", "Đơn mỗi ngườiChưa tính được", "Việc giao xongKhông có việc"]));
  });
  it("nguồn lỗi là Chưa đọc được, không phải Chưa tính được hay 0", async () => {
    trang({ "/owner-period-summary": LOI, "/assigned-tasks": LOI });
    await waitFor(async () => expect(await baSo()).toEqual(["Tiền mỗi ngườiChưa đọc được", "Đơn mỗi ngườiChưa đọc được", "Việc giao xongChưa đọc được"]));
  });
});

describe("A2 — bảy luật", () => {
  it("N3 ở bước đếm két của Đóng ngày: mở sổ của ngày cũ nhất, tóm tắt khối cũng nêu; một lượt đọc cho cả trang", async () => {
    const goi = trang(deXuat(N3, N1, N7, N2));
    const cuoi = await screen.findByRole("region", { name: "Cuối buổi, ngày mai" });
    expect(await within(cuoi).findByText("Đối soát 2 ngày cũ: 13/10, 17/10 chưa đối soát")).toBeTruthy();
    fireEvent.click(within(cuoi).getByRole("button", { name: "Hiện Cuối buổi, ngày mai" }));
    fireEvent.click(within(cuoi).getByRole("button", { name: /^Hiện Đóng ngày/ }));
    const loi = await within(cuoi).findByRole("link", { name: "Đối soát 2 ngày cũ: 13/10, 17/10 chưa đối soát" });
    expect(loi.getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-13");
    expect(loi.closest("li")!.textContent).toContain("Đếm két và đối soát ngày");
    expect(dem(goi, "/owner-day-proposals")).toHaveLength(1);
  });

  it("N3 nhiều ngày thì nêu ba ngày cũ nhất và số ngày còn lại", async () => {
    trang(deXuat(luat("N3", { dates: ["2026-10-08", "2026-10-09", "2026-10-10", "2026-10-11", "2026-10-12"] })));
    expect(await within(await screen.findByRole("region", { name: "Cuối buổi, ngày mai" })).findByText("Đối soát 5 ngày cũ: 08/10, 09/10, 10/10 và 2 ngày khác chưa đối soát")).toBeTruthy();
  });

  it("N4–N7 ở khối Bán hàng: nhãn đếm bàn đợi lâu, câu ở tóm tắt", async () => {
    trang(deXuat(N7, N4, N6, N5));
    const ban = await screen.findByRole("region", { name: "Bán hàng" });
    expect(await within(ban).findByText("2 bàn đợi lâu")).toBeTruthy();
    const mat = chu(ban.firstElementChild!);
    for (const c of ["Cho một người đi giao từ 09:30: 2 đơn giao đang chờ, Thứ Hai thường vắng từ lúc ấy", "Hôm nay vắng hơn hẳn thường ngày: 71 đơn đầu buổi, thường 108,3",
      "Hôm nay bán ít hơn hẳn thường ngày: 120 đơn cả ngày, thường 162,0"]) expect(mat).toContain(c);
  });

  it("N2 ở nhãn khối Người và việc", async () => {
    trang(deXuat(N2));
    expect(await within(await screen.findByRole("region", { name: "Người và việc" })).findByText("Thiếu 2 người")).toBeTruthy();
  });

  it("đọc lỗi: Đóng ngày nói chưa biết còn ngày cũ nào, không im lặng", async () => {
    trang({ "/owner-day-proposals": LOI });
    const cuoi = await screen.findByRole("region", { name: "Cuối buổi, ngày mai" });
    fireEvent.click(within(cuoi).getByRole("button", { name: "Hiện Cuối buổi, ngày mai" }));
    fireEvent.click(within(cuoi).getByRole("button", { name: /^Hiện Đóng ngày/ }));
    expect(await within(cuoi).findByText("Chưa đọc được còn ngày cũ nào chưa đối soát.")).toBeTruthy();
  });

  it("giữ thẻ của từng người dưới ba số", async () => {
    trang({ "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true)] } });
    expect(await (await phanHieuQua()).findByText(/Máy đếm, không xếp hạng/)).toBeTruthy();
  });
});
