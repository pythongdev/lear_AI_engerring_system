// TQ-12, dời ở TKY-16: đề xuất R1–R6 ở khối *Nhìn chung* của Tổng kết. Câu ghép từ rule_code + params, không mang người, mỗi câu tới chỗ có căn cứ.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { CAN_CU, tomDeXuat } from "./_components/khoi-de-xuat-ky";
import { PHAN_CUA_KHOI, CAC_KHOI } from "./_components/mo-san";
import { conNguoiTrong, dauKy, moKy, vungKhoi } from "./tong-ket/khoi-ky.test-utils";
import { nhanSu, nhinChung, soKy, tongKet as mau } from "./tong-quan.test-utils";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type DeXuat = TongKet["proposals"][number];

let thamSo = "";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = "ky=tuan&ngay=2026-10-16"; });
afterEach(cleanup);

const dx = (rule_code: DeXuat["rule_code"], p: Partial<DeXuat["params"]> = {}): DeXuat => ({ rule_code, params: { group_codes: [], supply_item_ids: [], dates: [], ...p } });
const tien = (total_vnd: number) => ({ table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd });
const tongKet = (proposals: DeXuat[]) => mau({ proposals, current: soKy({ revenue: tien(900_000), staff: [nhanSu(4, { display_name: "Chị Hoa" })] }), previous: soKy({ revenue: tien(1_000_000) }),
  supply: [{ supply_item_id: 7, name: "Thịt heo" }] as TongKet["supply"] });
const SAU = [dx("R1"), dx("R2", { group_codes: ["table_session", "pickup"] }), dx("R3", { supply_item_ids: [7, 99] }), dx("R4", { dates: ["2026-10-12"] }), dx("R5", { dates: ["2026-10-13", "2026-10-14"] }), dx("R6", { dates: ["2026-10-12", "2026-10-13"] })];
const tuan = (ky = {}) => nhinChung({}, dauKy(ky));
const phan = async () => { const k = await vungKhoi("Nhìn chung"); fireEvent.click(await k.findByRole("button", { name: "Hiện Đề xuất" })); return within(k.getByRole("region", { name: "Đề xuất" })); };

describe("đề xuất trong kỳ", () => {
  it("sáu luật: câu theo thứ tự backend, ngày nào cũng tới sổ của nó, không nhắc người", async () => {
    moKy({ overview: tuan(), "/owner-period-summary": tongKet(SAU) });
    expect(await (await vungKhoi("Nhìn chung")).findByText("6 đề xuất")).toBeTruthy();
    const p = await phan(), muc = within(p.getByRole("list", { name: "Đề xuất trong kỳ" })).getAllByRole("listitem");
    expect(muc.map((li) => li.textContent!.replace(/\u00a0/g, " "))).toEqual([
      "Cộng cả kỳ, tiền bán giảm 10% so với kỳ trước (1.000.000 đ).Xem từng ngày",
      "Doanh thu giảm từ 20% trở lên ở: Tại bàn (quét QR và nhân viên đặt hộ), Web đến lấy.Xem bán qua đâu",
      "Còn dùng ít hơn số ngày muốn đủ: Thịt heo, nguyên liệu số 99.Mở Nguyên liệu hôm nay",
      "1 ngày số người quầy khai ít hơn số tối thiểu: 12/10.Xem số người từng ngày",
      "2 ngày chưa nhập số tối thiểu: 13/10, 14/10.Xem số người từng ngày",
      "2 ngày trước hôm nay chưa đối soát: 12/10, 13/10.Xem két",
    ]);
    expect(within(muc[5]).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/chu-quan/tong-ket?ngay=2026-10-12", "/chu-quan/tong-ket?ngay=2026-10-13", "#kt-ket"]);
    expect(p.getByText("Gợi ý, chủ quán quyết.")).toBeTruthy();
    expect(document.body.textContent).not.toContain("Chị Hoa");
  });

  it("chạm lối của R4 thì mở khối Con người, mở phần Số người từng ngày và đưa focus tới đó", async () => {
    moKy({ overview: tuan(), people: conNguoiTrong({ sale_days: 0 }), "/owner-period-summary": tongKet([dx("R4", { dates: ["2026-10-12"] })]) });
    await (await vungKhoi("Con người")).findByText("Số người từng ngày");
    fireEvent.click((await phan()).getByRole("link", { name: "Xem số người từng ngày" }));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector("#nk-ngay h3")));
    expect(screen.getByRole("button", { name: "Ẩn Số người từng ngày" })).toBeTruthy();
  });

  it("chạm lối của R1 thì tới phần Từng ngày; lối của R3 tới khối có thật ở Quản lý hôm nay", async () => {
    moKy({ overview: { ...tuan(), daily: [{ sale_date: "2026-10-12", total_vnd: 5, order_count: 1, weather_codes: [] }] }, "/owner-period-summary": tongKet([dx("R1")]) });
    fireEvent.click((await phan()).getByRole("link", { name: "Xem từng ngày" }));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector("#nhin-nhip h3")));
    const [duong, neo] = CAN_CU.R3.toi.split("#");
    expect(duong).toBe("/chu-quan/hom-nay");
    expect([...CAC_KHOI, ...Object.values(PHAN_CUA_KHOI).flat()]).toContain(neo);
  });

  it("không luật nào bật thì có chữ, không nhãn; kỳ chưa có hoá đơn vẫn có phần này", async () => {
    moKy({ overview: tuan({ sale_days: 0 }), "/owner-period-summary": tongKet([]) });
    const p = await phan();
    expect(await p.findByText("Không có đề xuất nào trong kỳ này.")).toBeTruthy();
    expect(p.queryByText(/\d đề xuất/)).toBeNull();
  });

  it("TKY-17: kỳ chưa có hoá đơn thì không dẫn tới phần chưa dựng; câu về két vẫn có lối tới từng ngày", async () => {
    moKy({ overview: tuan({ sale_days: 0 }), "/owner-period-summary": tongKet([dx("R1"), dx("R5", { dates: ["2026-10-13"] }), dx("R6", { dates: ["2026-10-12"] })]) });
    const p = await phan(); await p.findByRole("list", { name: "Đề xuất trong kỳ" });
    expect(p.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/chu-quan/tong-ket?ngay=2026-10-13", "#nk-ngay", "/chu-quan/tong-ket?ngay=2026-10-12"]);
  });

  it("cửa ấy lỗi thì chỉ phần này báo, phần khác của khối còn nguyên", async () => {
    moKy({ overview: tuan() });
    const k = await vungKhoi("Nhìn chung");
    expect(await k.findByText("Chưa đọc được đề xuất")).toBeTruthy();
    expect(k.getByText(/^7\.600\.000/)).toBeTruthy();
    expect((await phan()).getByRole("alert").textContent).toContain("Chưa đọc được đề xuất.");
  });

  it.each([["tuan", "2026-10-07", { from: "2026-10-05", to: "2026-10-11", end: "2026-10-11" }], ["nam", "2026-10-16", { code: "year" as const, from: "2026-01-01", end: "2026-12-31" }]])("kỳ %s ngày %s không phải tuần, tháng đang chạy: không bày, không gọi", async (ky, ngay, dau) => {
    thamSo = `ky=${ky}&ngay=${ngay}`;
    const goi = moKy({ overview: tuan(dau), "/owner-period-summary": tongKet(SAU) });
    await (await vungKhoi("Nhìn chung")).findByText(/^7\.600\.000/);
    expect(screen.queryByText("Đề xuất")).toBeNull();
    expect(goi.some((g) => g.startsWith("/owner-period-summary"))).toBe(false);
  });

  it("tháng đang chạy đọc period=month", async () => {
    thamSo = "ky=thang&ngay=2026-10-16";
    const goi = moKy({ overview: tuan({ code: "month", from: "2026-10-01", end: "2026-10-31" }), "/owner-period-summary": tongKet(SAU) });
    await (await vungKhoi("Nhìn chung")).findByText("6 đề xuất");
    expect(goi.filter((g) => g.startsWith("/owner-period-summary"))).toEqual(["/owner-period-summary?period=month"]);
  });

  it.each([
    [[dx("R3", { supply_item_ids: [7, 99] }), dx("R1")], "2 thứ còn dùng ít hơn số ngày muốn đủ, và 1 đề xuất khác"],
    [[dx("R2", { group_codes: ["pickup"] })], "Doanh thu giảm từ 20% trở lên ở 1 kênh"],
    [[dx("R6", { dates: ["2026-10-12"] })], "1 ngày trước hôm nay chưa đối soát"],
  ])("HNG-09: tóm tắt khi gập đếm chứ không liệt kê %#", (proposals, chu) => {
    expect(tomDeXuat(proposals, tongKet(proposals))).toBe(chu);
  });
});
