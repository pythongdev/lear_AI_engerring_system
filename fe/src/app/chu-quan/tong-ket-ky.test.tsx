// TKY-16 (ADR-186 điểm 10): Quản lý hôm nay chỉ còn một dòng về tuần. Mẫu có hai cửa nói hai số khác nhau để thấy màn lấy tiền ở đúng cửa.
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrangHomNay } from "./_components/hom-nay";
import { DANG_BAN, dem, LOI, mo, nhinChung, soKy, tongKet } from "./tong-quan.test-utils";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams() }));
afterEach(() => { cleanup(); focusManager.setFocused(undefined); });

const dong = () => screen.getByRole("region", { name: "Tuần này, tháng này" });
const chu = () => dong().textContent!.replace(/\u00a0/g, " ");
const TRUOC = { ...tongKet(), current: soKy({ revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 1 } }) };

describe("TKY-16 A1 — một dòng về tuần", () => {
  it("tiền, phần trăm lấy cùng cửa với trang Tổng kết; hai nút mở đúng kỳ; không còn nút kỳ, phần gập hay bảng nào", async () => {
    const goi = mo(<TrangHomNay />, { "/owner-period-summary": TRUOC });
    await waitFor(() => expect(chu()).toBe("Tuần này, tháng nàyTuần này 7.600.000 đ, tiền bán tăng 9%.Mở Tổng kết tuầnMở Tổng kết tháng"), { timeout: 5000 });
    expect(within(dong()).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/chu-quan/tong-ket?ky=tuan", "/chu-quan/tong-ket?ky=thang"]);
    for (const a of within(dong()).getAllByRole("link")) expect(a.classList.contains("min-h-11")).toBe(true);
    expect(within(dong()).queryByRole("button")).toBeNull();
    expect(dem(goi, "/owner-periods/overview")).toHaveLength(1);
  });

  it.each([
    ["hai kỳ khác số ngày bán thì nói mỗi ngày bán", nhinChung({ change: { basis: "per_sale_day", revenue_percent: -4, order_percent: null, by_channel: [] } }), "Tuần này 7.600.000 đ, mỗi ngày bán giảm 4%."],
    ["chưa có kỳ trước thì không so", nhinChung({}, { previous_comparable: false }), "Tuần này 7.600.000 đ."],
    ["còn đang bán thì ghi giờ", nhinChung({ read_at: DANG_BAN }), "tăng 9%. Hôm nay mới tính tới 08:40."],
    ["chưa có hoá đơn thì không ra 0 đồng", nhinChung({}, { sale_days: 0 }), "Tuần này chưa có hoá đơn nào."],
  ])("%s", async (_ten, d, cau) => {
    mo(<TrangHomNay />, { "/owner-periods/overview": d });
    await waitFor(() => expect(chu()).toContain(cau));
    expect(chu()).not.toMatch(/(^|[^0-9.])0 đ/);
  });

  it("cửa tiền lỗi thì vẫn báo cờ; cửa cờ lỗi thì nói đúng thứ chưa đọc được, không im lặng", async () => {
    mo(<TrangHomNay />, { "/owner-periods/overview": LOI, "/owner-period-summary": tongKet({ unreconciled_dates: ["2026-10-18"] }) });
    await waitFor(() => expect(chu()).toContain("Chưa đọc được tiền bán tuần này."));
    expect(await within(dong()).findByRole("link", { name: "1 ngày chưa đối soát" })).toBeTruthy();
    cleanup();
    mo(<TrangHomNay />, { "/owner-period-summary": LOI });
    await waitFor(() => expect(chu()).toContain("Chưa đọc được đề xuất và ngày chưa đối soát của tuần."));
    await waitFor(() => expect(chu()).toContain("Tuần này 7.600.000 đ"));
  });

  it("đọc lại lỗi thì giữ số cũ", async () => {
    let hong = false;
    const goi = mo(<TrangHomNay />, { "/owner-periods/overview": () => hong ? LOI : { status: 200, body: nhinChung() } });
    await waitFor(() => expect(chu()).toContain("7.600.000 đ"));
    hong = true;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => expect(dem(goi, "/owner-periods/overview")).toHaveLength(2));
    expect(chu()).toContain("7.600.000 đ");
  });
});
