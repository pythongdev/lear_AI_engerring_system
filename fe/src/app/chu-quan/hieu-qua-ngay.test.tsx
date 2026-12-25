// TQ3-15, tách hai ở HNG-01: ba số backend ở phần *Kết quả từng người*; bảy luật N1–N7 thành câu, mỗi câu mở đúng ngăn hay trang căn cứ.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import Page from "./hom-nay/page";
import { DANG_BAN, dem, LOI, mo, NGAY, nghi, soKy, tongKet, viec } from "./tong-quan.test-utils";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams() }));
afterEach(cleanup);

type DeXuat = components["schemas"]["DayProposal"];
const luat = (rule_code: DeXuat["rule_code"], p: Partial<DeXuat["params"]> = {}): DeXuat => ({ rule_code, params: { people: [], tables: [], dates: [], order_count: null,
  usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null, ...p } });
const deXuat = (...proposals: DeXuat[]) => ({ "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals } });
const nhip = { sale_date: NGAY, sample_dates: [], days_counted: 0, slots: [], peak_from: null, peak_to: null, quiet_from: null, day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: DANG_BAN };
const trang = (doi: Record<string, unknown> = {}) => mo(<Page />, { "/day-rhythm": nhip, ...deXuat(), ...doi });
const khoi = async () => within(await screen.findByRole("region", { name: "Đề xuất" }));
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
const cau: [DeXuat, string, string | null][] = [
  [N7, "Làm món cho Bàn 5, Bàn 2 + Bàn 3 trướcĐợi 14, 11 phút, còn thiếu món", "Món cần làm và từng bàn"],
  [N4, "Cho một người đi giao từ 09:302 đơn giao đang chờ, Thứ Hai thường vắng từ lúc ấy", "Món cần làm và từng bàn"],
  [N6, "Hôm nay vắng hơn hẳn thường ngày71 đơn đầu buổi, thường 108,3", "Khách theo giờ"],
  [N5, "Hôm nay bán ít hơn hẳn thường ngày120 đơn cả ngày, thường 162,0", "Khách theo giờ"],
  [N1, "Xếp người thay Chị Mai, Cô Hoa ngày maiĐã báo nghỉ ngày mai", "Người làm ngày mai"],
  [N3, "Đối soát 2 ngày cũ13/10, 17/10 chưa đối soát", null],
];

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
  it("giữ đúng thứ tự backend trả, kể cả khi khác thứ tự của luật", async () => {
    const goi = trang(deXuat(N3, N1, N7, N2));
    const ds = within(await (await khoi()).findByRole("list", { name: "Đề xuất" }));
    // N2 rời danh sách từ HNG-04: thành nhãn *Thiếu N người* của khối *Người và việc*.
    expect(ds.getAllByRole("listitem").map(chu)).toEqual([cau[5][1], cau[4][1], cau[0][1]]);
    expect(dem(goi, "/owner-day-proposals")).toHaveLength(1);
    expect((await khoi()).getByText("Đề xuất là gợi ý, chủ quán quyết.")).toBeTruthy();
  });

  it("chỉ có N2: nói việc nằm ở khối Người và việc, không nói không có gì; khối ấy mang nhãn Thiếu", async () => {
    trang(deXuat(N2));
    expect(await (await khoi()).findByText("Việc về người hôm nay nằm ở khối Người và việc.")).toBeTruthy();
    expect((await khoi()).queryByText("Không có gì phải để ý thêm.")).toBeNull();
    expect(within(screen.getByRole("region", { name: "Người và việc" })).getByText("Thiếu 2 người")).toBeTruthy();
  });

  it.each(cau)("%#: câu và ngăn hay trang căn cứ", async (l, chuCau, ngan) => {
    trang({ ...deXuat(l), "/leave-notices": { leave_notices: [nghi(4, "2026-10-20")] } });
    const ds = within(await (await khoi()).findByRole("list", { name: "Đề xuất" }));
    expect(chu(ds.getByRole("listitem"))).toBe(chuCau);
    if (ngan === null) { expect(ds.getByRole("link").getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-13"); return; }
    const nut = ds.getByRole("button");
    nut.focus(); fireEvent.click(nut);
    const hop = within(await screen.findByRole("dialog", { name: ngan }));
    if (l === N7) expect(hop.getByRole("button", { name: "Từng bàn" }).getAttribute("aria-pressed")).toBe("true");
    if (l === N4) expect(hop.getByRole("button", { name: "Đơn hẹn giờ" }).getAttribute("aria-pressed")).toBe("true");
    if (ngan === "Khách theo giờ") expect(hop.getByRole("button", { name: /^Hôm nay/ }).getAttribute("aria-pressed")).toBe("true");
    if (l === N1) expect(await hop.findByText("Báo nghỉ")).toBeTruthy();
    fireEvent.click(hop.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("N1 khi danh sách người đọc lỗi: ngăn vẫn mở và nói chưa đọc được", async () => {
    trang({ ...deXuat(N1), "/staff-profiles": LOI });
    fireEvent.click(await (await khoi()).findByRole("button", { name: /^Xếp người thay/ }));
    expect(await within(await screen.findByRole("dialog", { name: "Người làm ngày mai" })).findByText("Chưa đọc được người làm ngày mai")).toBeTruthy();
  });

  it("không luật nào bật: Không có gì phải để ý thêm; đọc lỗi thì không nói câu ấy", async () => {
    trang();
    expect(await (await khoi()).findByText("Không có gì phải để ý thêm.")).toBeTruthy();
    cleanup();
    trang({ "/owner-day-proposals": LOI });
    expect(await (await khoi()).findByText(/^Chưa đọc được đề xuất của ngày\./)).toBeTruthy();
    expect((await khoi()).queryByText("Không có gì phải để ý thêm.")).toBeNull();
    expect((await khoi()).getByText("Đề xuất là gợi ý, chủ quán quyết.")).toBeTruthy();
  });

  it("giữ thẻ của từng người dưới ba số", async () => {
    trang({ "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true)] } });
    expect(await (await phanHieuQua()).findByText(/Máy đếm, không xếp hạng/)).toBeTruthy();
  });
});
