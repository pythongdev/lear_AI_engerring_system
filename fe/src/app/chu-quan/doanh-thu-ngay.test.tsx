// TQ3-02, HNG-05: phần *Đã bán* của khối *Bán hàng*. Số là số backend trả, FE không cộng tiền.
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DoanhThuNgay } from "./_components/doanh-thu-ngay";
import { HET_GIO, LOI, mo, NGAY, soKy, tongKet, tongQuan } from "./tong-quan.test-utils";

afterEach(() => { cleanup(); focusManager.setFocused(undefined); });

const tienKy = (total_vnd: number) => ({ table_session_vnd: total_vnd, standalone_vnd: 0, refunds_vnd: 0, total_vnd });
const nay = soKy({
  revenue: tienKy(2_850_000), order_count: 41,
  by_channel: [{ group_code: "table_session", total_vnd: 2_000_000, order_count: 30}, { group_code: "delivery", total_vnd: 500_000, order_count: 6},
    { group_code: "pickup", total_vnd: 350_000, order_count: 5}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0}],
  // Tên thành phần như menu của quán; hai loại trứng và một thứ ngoài ba ô.
  sold_components: [{ menu_component_id: 1, name: "Bánh cuốn", quantity: 1240 }, { menu_component_id: 2, name: "Trứng chín", quantity: 40 }, { menu_component_id: 4, name: "Giò", quantity: 27 },
    { menu_component_id: 3, name: "Trứng tái", quantity: 5 }, { menu_component_id: 5, name: "Canh bánh cuốn", quantity: 9 }, { menu_component_id: 6, name: "Món mới", quantity: 2 }],
  best_sellers: { items: [{ menu_item_id: 5, name: "Bánh cuốn", quantity: 80, is_portion: false }, { menu_item_id: 1, name: "Suất trứng chín", quantity: 40, is_portion: true },
    { menu_item_id: 2, name: "Suất giò", quantity: 20, is_portion: true }, { menu_item_id: 3, name: "Canh", quantity: 7, is_portion: false }],
  combos: [{ menu_combo_id: 9, name: "Combo sáng", quantity: 3 }] },
});
const ky = (p = {}) => tongKet({ current: nay, previous: soKy({ revenue: tienKy(3_000_000) }), unreconciled_dates: [NGAY], ...p });
const hetGio = { "/owner-overview": tongQuan({ read_at: HET_GIO }) };
const chu = (e: Element) => e.textContent?.replace(/\u00a0/g, " ");

describe("khối tiền của ngày", () => {
  it("đang bán: tổng backend, số đơn, hôm qua cả ngày; không so phần trăm; nhãn Tạm tính", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky() });
    const k = await screen.findByRole("region", { name: /^Đã bán [\d.]/ });
    expect(within(k).getByRole("heading", { name: "Đã bán 2.850.000 đ" })).toBeTruthy();
    expect(chu(k)).toContain("41 đơn. Hôm qua cả ngày bán 3.000.000 đ.");
    expect(chu(k)).not.toMatch(/%/);
    expect(await within(k).findByText("Tạm tính")).toBeTruthy();
  });

  it("từ 11:00 mới so phần trăm với hôm qua", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky(), ...hetGio });
    const k = await screen.findByRole("region", { name: /^Đã bán [\d.]/ });
    expect(chu(k)).toContain("41 đơn. Tiền giảm 5% so với hôm qua (3.000.000 đ).");
    expect(within(k).queryByText("Tạm tính")).toBeNull();
  });

  it("hôm qua không có doanh thu: nói không có gì để so", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky({ previous: soKy() }), ...hetGio });
    const k = await screen.findByRole("region", { name: /^Đã bán [\d.]/ });
    expect(chu(k)).toContain("41 đơn. Hôm qua không có doanh thu để so.");
  });

  it.each([[[NGAY], "Chưa đối soát", "Đã đối soát"], [[], "Đã đối soát", "Chưa đối soát"]])(
    "hết giờ, unreconciled_dates %j: nhãn %s", async (unreconciled_dates, co, khong) => {
      mo(<DoanhThuNgay />, { "/owner-period-summary": ky({ unreconciled_dates }), ...hetGio });
      const k = await screen.findByRole("region", { name: /^Đã bán [\d.]/ });
      expect(within(k).getByText(co)).toBeTruthy();
      expect(within(k).queryByText(khong)).toBeNull();
    });

  it("ba dòng nhiều nhất chỉ lấy suất, theo thứ tự backend; chưa có đơn hay chưa có suất thì nói đúng thứ chưa có", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky() });
    const ds = await screen.findByRole("list", { name: "Suất bán nhiều nhất" });
    expect(within(ds).getAllByRole("listitem").map(chu)).toEqual(["Suất trứng chín40 suất", "Suất giò20 suất"]);
    cleanup();
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky({ current: soKy() }) });
    expect(await screen.findByText("Chưa có món nào bán trong ngày.")).toBeTruthy();
    cleanup();
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky({ current: soKy({ best_sellers: { items: [{ menu_item_id: 3, name: "Canh", quantity: 7, is_portion: false }], combos: [] } }) }) });
    expect(await screen.findByText("Chưa có suất nào bán trong ngày.")).toBeTruthy();
  });

  it("TQ3-12: ba ô bánh, trứng, giò từ sold_components, trứng gộp mọi loại; thứ khác không bị bỏ mà vào ngăn", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky() });
    const o = await screen.findByRole("list", { name: "Bánh, trứng, giò đã bán" });
    expect(within(o).getAllByRole("listitem").map(chu)).toEqual(["Bánh cuốn1.240", "Trứng45", "Giò27"]);
    fireEvent.click(screen.getByRole("button", { name: "Từng món và tiền tạm tính" }));
    const khac = within(await screen.findByRole("dialog")).getByRole("list", { name: "Thành phần khác đã bán" });
    expect(within(khac).getAllByRole("listitem").map(chu)).toEqual(["Canh bánh cuốn9", "Món mới2"]);
  });

  it("nguồn lỗi: nói chưa đọc được, không thành 0 đ; đọc lại lỗi thì giữ bản cũ", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": LOI });
    expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được tiền bán của ngày.");
    expect(screen.queryByText(/\d đ/)).toBeNull();
    // Tiến độ đọc nguồn khác nên vẫn bày.
    expect(await screen.findByText("Bánh và trứng đã ra: 15 / 200")).toBeTruthy();
    cleanup();
    let loi = false;
    mo(<DoanhThuNgay />, { "/owner-period-summary": () => loi ? LOI : { status: 200, body: ky() } });
    await screen.findByText("Đã bán 2.850.000 đ");
    loi = true;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    expect((await screen.findByRole("alert")).textContent).toContain("Đang hiện bản đọc trước của ngày 19/10/2026.");
    expect(screen.getByText("Đã bán 2.850.000 đ")).toBeTruthy();
  });

  it("tổng quan lỗi: nói chưa đọc được tiến độ, tiền bán vẫn bày", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky(), "/owner-overview": LOI });
    expect((await screen.findByRole("alert")).textContent).toBe("Chưa đọc được tiến độ của ngày.");
    expect(await screen.findByRole("list", { name: "Theo kênh bán" })).toBeTruthy();
    expect(screen.queryByText(/đã ra:/)).toBeNull();
  });
});

describe("ngăn Đã bán hôm nay", () => {
  it("bốn kênh theo thứ tự backend ở ngay phần; ngăn còn mọi món và combo, tiền tạm tính là dòng riêng, lối mở sổ ngày; đóng thì focus về nút", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky() });
    const nut = await screen.findByRole("button", { name: "Từng món và tiền tạm tính" });
    nut.focus();
    fireEvent.click(nut);
    const ngan = await screen.findByRole("dialog", { name: "Đã bán hôm nay" });
    const dong = (ten: string) => within(within(ngan).getByRole("list", { name: ten })).getAllByRole("listitem").map(chu);
    expect(within(ngan).queryByRole("list", { name: "Theo kênh bán" })).toBeNull();
    expect(within(screen.getByRole("list", { name: "Theo kênh bán", hidden: true })).getAllByRole("listitem", { hidden: true }).map(chu)).toEqual(["Tại bàn (quét QR và nhân viên đặt hộ)30 đơn2.000.000 đ", "Web giao hàng6 đơn500.000 đ", "Web đến lấy5 đơn350.000 đ", "Đặt trước qua điện thoại0 đơn0 đ"]);
    expect(dong("Suất")).toEqual(["Suất trứng chín40", "Suất giò20"]);
    expect(dong("Món lẻ")).toEqual(["Bánh cuốn80", "Canh7"]);
    expect(dong("Combo")).toEqual(["Combo sáng3"]);
    expect(chu(ngan)).toContain("Tiền bán tạm tính");
    expect(chu(ngan)).toContain("1.234.000 đ");
    expect(within(ngan).getByText(/Đơn ở đây là hoá đơn/)).toBeTruthy();
    expect(within(ngan).getByRole("link", { name: "Mở sổ ngày" }).getAttribute("href")).toBe(`/chu-quan/tong-ket?ngay=${NGAY}`);
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("tổng quan lỗi: ngăn nói chưa đọc được tiền tạm tính, không bày 0", async () => {
    mo(<DoanhThuNgay />, { "/owner-period-summary": ky(), "/owner-overview": LOI });
    fireEvent.click(await screen.findByRole("button", { name: "Từng món và tiền tạm tính" }));
    expect(within(await screen.findByRole("dialog")).getByText("Chưa đọc được tiền bán tạm tính.")).toBeTruthy();
  });
});
