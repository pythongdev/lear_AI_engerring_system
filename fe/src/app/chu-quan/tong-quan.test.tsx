// Test hồi quy P4A-02 — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: tiền tạm tính không bày như doanh thu đã đối soát (shop-facts §8.6 hàng 5); tiền backend trả, frontend
// không cộng (ADR-086); lượng phần chỉ cộng quantity cho đếm hiển thị theo TQG-04; mục thiếu dữ liệu nói đúng lý do backend trả; ngày bán lấy từ backend
// (01-khung-fe.md §2); ghi xong thì đọc lại, lỗi đọc giữ bản cũ kèm cảnh báo (ADR-102 điểm 1 · 2).
import { focusManager, QueryClient } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type OwnerOverview = components["schemas"]["OwnerOverview"];

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan" }));
// TQ-09: ca ở đây chỉ kiểm phần Lúc này; phần tổng kết theo kỳ có test riêng ở tong-ket-ky.test.tsx.
vi.mock("./_components/tong-ket-ky", () => ({ TongKetKy: () => null }));
// T-408: vùng Cần chú ý có test riêng ở can-chu-y.test.tsx.
vi.mock("./_components/can-chu-y", async (goc) => ({ ...(await goc<typeof import("./_components/can-chu-y")>()), CanChuY: () => null }));

beforeEach(() => focusManager.setFocused(undefined));
afterEach(() => {
  cleanup();
  focusManager.setFocused(undefined);
  vi.restoreAllMocks();
});

function tongQuan(p: Partial<OwnerOverview> = {}): OwnerOverview {
  return {
    sale_date: "2026-10-19",
    read_at: "2026-10-19T06:21:37Z", // 13:21:37 giờ quán (Asia/Ho_Chi_Minh, shop-facts §1)
    serving_guests: { status: "available", name: "Bàn đang phục vụ", quantity: 4 },
    served_portions: {
      status: "available",
      read_at: "2026-10-19T06:21:37Z",
      rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 12 },
        { group: "online", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 3 },
      ],
    },
    missing_portions: {
      status: "available",
      read_at: "2026-10-19T06:21:37Z",
      rows: [{ group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 5 }],
    },
    sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 15, minimum_banh: 200 },
    provisional_sales: { status: "available", name: "Tiền bán tạm tính", amount_vnd: 1234000 },
    workers_present: {
      status: "available", name: "Người đang làm", worker_count: 3, person_id: 2, person_name: "Lan",
      declared_at: "2026-10-19T01:00:00Z",
    },
    shortages: {
      supplies: {
        status: "available",
        items: [
          {
            supply_item_id: 1, expense_item_id: null, expense_category_id: null, stopped_at: null, name: "Bột gạo", purchase_unit: "kg", purchased_total: "10", used_total: "9", balance: "1",
            usage_estimate: { status: "ready", usage_days: 1, used_in_window: "9", days_left: "0.1" },
            reminder_ratio: "0.2", latest_purchase_date: "2026-10-18", latest_purchase_measure: "10",
            reminder_status: "ready", check_reminder: true,
          },
          {
            supply_item_id: 2, expense_item_id: null, expense_category_id: null, stopped_at: null, name: "Mộc nhĩ", purchase_unit: "kg", purchased_total: "0", used_total: "0", balance: "0",
            usage_estimate: { status: "out_by_ledger", usage_days: 0, used_in_window: "0", days_left: null },
            reminder_ratio: "0.2", latest_purchase_date: null, latest_purchase_measure: null,
            reminder_status: "no_purchase", check_reminder: true,
          },
          {
            supply_item_id: 3, expense_item_id: null, expense_category_id: null, stopped_at: null, name: "Hành tây", purchase_unit: "kg", purchased_total: "10", used_total: "2", balance: "8",
            usage_estimate: { status: "ready", usage_days: 1, used_in_window: "2", days_left: "4.0" },
            reminder_ratio: "0.2", latest_purchase_date: "2026-10-18", latest_purchase_measure: "10",
            reminder_status: "ready", check_reminder: false,
          },
        ],
      },
      workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
      menu_items: { status: "available", items: [{ menu_item_id: 2, menu_combo_id: null, name: "Bánh cuốn trứng", ordered: 8, served: 3 }] },
    },
    ...p,
  } as OwnerOverview;
}

const doc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/owner-overview");
const ghi = (g: GoiDen[]) => g.filter((x) => x.method === "PUT");

describe("trang tổng quan của chủ quán", () => {
  it("T-416: nút lưu và hai ô số tối thiểu có vùng chạm ít nhất 44 px", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const form = await screen.findByRole("form", { name: "Số tối thiểu của ngày" });
    expect(within(form).getByRole("button", { name: "Lưu số tối thiểu" }).classList.contains("min-h-11")).toBe(true);
    for (const nhan of ["Số bánh tối thiểu", "Số người tối thiểu"]) {
      expect(within(form).getByRole("spinbutton", { name: nhan }).classList.contains("min-h-11")).toBe(true);
    }
  });

  it("đầu trang bày giờ đọc và ngày bán do backend trả, không theo đồng hồ máy", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));
    try {
      voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
      expect(await screen.findByText("Đọc lúc 13:21:37 · 19/10/2026 · giờ Việt Nam")).toBeTruthy();
      expect(screen.getByRole("heading", { name: "Tổng quan" })).toBeTruthy();
      expect(screen.getByText("không cộng vào kỳ")).toBeTruthy();
      expect(screen.queryByText(/Ngày bán 19\/10\/2026/)).toBeNull();
      expect(screen.queryByText(/2031/)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("T-507: thẻ lối vào Quản lý hôm nay là link toàn thẻ tới /chu-quan/hom-nay, đứng đầu phần Lúc này", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    await screen.findByText(/Đọc lúc/);
    const lucNay = screen.getByRole("region", { name: "Lúc này" });
    const link = within(lucNay).getByRole("link", { name: /Quản lý hôm nay/ });
    expect(link.getAttribute("href")).toBe("/chu-quan/hom-nay");
    expect(link.textContent).toContain("Người làm · việc giao · nguyên liệu · cuối buổi");
    expect(link.classList.contains("min-h-14")).toBe(true);
    expect(link.querySelectorAll("svg[aria-hidden='true']").length).toBe(2);
    // đứng ngay sau tiêu đề, trước mọi khối khác của Lúc này
    const heading = within(lucNay).getByRole("heading", { name: "Lúc này" });
    expect(heading.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const khoiDau = within(lucNay).getByText("Bàn đang phục vụ");
    expect(link.compareDocumentPosition(khoiDau) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("T-507: thẻ lối vào vẫn hiện khi chưa đọc được tổng quan", async () => {
    voiBackend(<Page />, () => ({ status: 503, body: { code: "khong_co_trong_hop_dong" } }));
    await screen.findByRole("alert");
    expect(screen.getByRole("link", { name: /Quản lý hôm nay/ }).getAttribute("href")).toBe("/chu-quan/hom-nay");
  });

  it("chưa có dữ liệu lần đầu thì không bịa dòng giờ đọc", async () => {
    voiBackend(<Page />, () => ({ status: 503, body: { code: "khong_co_trong_hop_dong" } }));
    await screen.findByRole("alert");
    expect(screen.queryByText(/Đọc lúc/)).toBeNull();
  });

  it("Đọc lại số liệu chỉ invalidate tổng quan và mọi kỳ; bấm liền hai lần chỉ đọc thêm một lượt", async () => {
    const goi = voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    await screen.findByText("Đọc lúc 13:21:37 · 19/10/2026 · giờ Việt Nam");
    const invalidate = vi.spyOn(QueryClient.prototype, "invalidateQueries");
    const nut = screen.getByRole("button", { name: "Đọc lại số liệu" });
    expect(nut.classList.contains("min-h-11")).toBe(true);
    expect(nut.classList.contains("min-w-11")).toBe(true);

    act(() => {
      fireEvent.click(nut);
      fireEvent.click(nut);
    });

    await waitFor(() => expect(doc(goi).length).toBe(2));
    expect(doc(goi)).toHaveLength(2);
    expect(invalidate).toHaveBeenCalledTimes(2);
    expect(invalidate.mock.calls[0][0]).toEqual({ queryKey: ["owner-overview"], exact: true });
    expect(invalidate.mock.calls[1][0]).toEqual({ queryKey: ["owner-period-summary"] });
  });

  it("tiền tạm tính: đúng số backend trả, nhãn tạm tính, không một chữ 'doanh thu' nào trên trang", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const muc = await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    expect(within(muc).getByText(/1\.234\.000\s?đ/)).toBeTruthy();
    expect(within(muc).getByText(/chưa đối soát/i)).toBeTruthy();
    expect(document.body.textContent ?? "").not.toMatch(/doanh thu/i);
  });

  it("TQG-03 · T-510: bốn thẻ đúng thứ tự trong lưới hai cột, khách đang phục vụ nhấn bằng nền --brand-soft", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const tenThe = ["Bàn đang phục vụ", "Tiền bán tạm tính", "Tiến độ bán", "Người đang làm"];
    const the = await Promise.all(tenThe.map((ten) => screen.findByRole("region", { name: ten })));
    const luoi = the[0].parentElement as HTMLElement;
    expect(luoi.classList.contains("grid-cols-2")).toBe(true);
    expect(luoi.classList.contains("lg:grid-cols-4")).toBe(true);
    expect(Array.from(luoi.children)).toEqual(the);
    const cardNhan = the[0].firstElementChild as HTMLElement;
    expect(cardNhan.classList.contains("bg-brand-soft")).toBe(true);
    expect(cardNhan.classList.contains("text-brand-soft-foreground")).toBe(true);
    expect(cardNhan.classList.contains("h-full")).toBe(true);
    expect(within(the[0]).getByText("4 bàn")).toBeTruthy();
    expect(within(the[0]).queryByText("4 bàn đang phục vụ")).toBeNull();
  });

  it("TQG-03 · T-510: tiền đủ đồng nhỏ hơn text-3xl ở điện thoại (24 px), 30 px từ sm, chữ số tabular", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({ provisional_sales: { status: "available", name: "Tiền bán tạm tính", amount_vnd: 3480000 } }) }));
    const the = await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    const so = within(the).getByText("3.480.000 đ");
    expect(so.classList.contains("text-2xl")).toBe(true);
    expect(so.classList.contains("sm:text-3xl")).toBe(true);
    expect(so.classList.contains("tabular-nums")).toBe(true);
    expect(so.classList.contains("truncate")).toBe(false);
    expect(within(the).getByText("Chưa đối soát")).toBeTruthy();
  });

  it("TQG-03: thanh tiến độ nêu hai số backend và không vượt 100%", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({ sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 250, minimum_banh: 200 } }) }));
    const the = await screen.findByRole("region", { name: "Tiến độ bán" });
    expect(within(the).getByText("250 / 200 bánh")).toBeTruthy();
    const thanh = within(the).getByRole("img", { name: "Đã bán 250 / 200 bánh" });
    expect(thanh.classList.contains("bg-muted")).toBe(true);
    expect((thanh.firstElementChild as HTMLElement).classList.contains("bg-brand")).toBe(true);
    expect((thanh.firstElementChild as HTMLElement).style.width).toBe("100%");
  });

  it("TQG-03: tiến độ bằng 0 tối thiểu giữ hai số mà không vẽ thanh", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({ sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 0, minimum_banh: 0 } }) }));
    const the = await screen.findByRole("region", { name: "Tiến độ bán" });
    expect(within(the).getByText("0 / 0 bánh")).toBeTruthy();
    expect(within(the).queryByRole("img")).toBeNull();
  });

  it("TQG-03: thẻ người đang làm bày huy hiệu theo cờ thiếu của backend", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const the = await screen.findByRole("region", { name: "Người đang làm" });
    expect(within(the).getByText("3 người")).toBeTruthy();
    expect(within(the).getByText("Thiếu 2 người")).toBeTruthy();
  });

  it("TQG-03: unavailable vẫn nói đúng lý do trong hai thẻ", async () => {
    voiBackend(<Page />, () => ({
      status: 200,
      body: tongQuan({
        sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
        workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
      } as Partial<OwnerOverview>),
    }));
    const tienDo = await screen.findByRole("region", { name: "Tiến độ bán" });
    const nguoi = screen.getByRole("region", { name: "Người đang làm" });
    expect(within(tienDo).getByText(/Chưa nhập số tối thiểu của ngày/)).toBeTruthy();
    expect(within(nguoi).getByText(/POS chưa khai số người đang làm/)).toBeTruthy();
  });

  it("bày đủ số và danh sách phần backend trả", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const phien = await screen.findByRole("region", { name: "Bàn đang phục vụ" });
    expect(within(phien).getByText("4 bàn")).toBeTruthy();
    const ra = screen.getByRole("region", { name: "Đã ra · tại quán" });
    expect(within(ra).getByText(/Bánh cuốn thịt × 12/)).toBeTruthy();
    const giaoHang = screen.getByRole("region", { name: "Giao hàng trực tuyến" });
    expect(within(within(giaoHang).getByRole("group", { name: "Đã ra" })).getByText(/Bánh cuốn thịt × 3/)).toBeTruthy();
    const thieu = screen.getByRole("region", { name: "Còn thiếu · tại quán" });
    expect(within(thieu).getByText(/Bánh cuốn trứng × 5/)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Tiến độ bán" })).getByText(/15\s*\/\s*200 bánh/)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Người đang làm" })).getByText(/3 người/)).toBeTruthy();
    const thieuGi = screen.getByRole("region", { name: "Còn thiếu gì" });
    expect(within(thieuGi).getByText(/Thiếu 2 người/)).toBeTruthy();
    expect(within(thieuGi).getByText(/Bánh cuốn trứng: khách đặt 8, đã ra 3/)).toBeTruthy();
  });

  it("TQG-04: ba danh sách đúng tên, thứ tự, tổng quantity và nhóm online", async () => {
    const banDoc = tongQuan();
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({
      served_portions: { ...banDoc.served_portions, rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 12 },
        { group: "online", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 3 },
      ] },
      missing_portions: { ...banDoc.missing_portions, rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 5 },
        { group: "online", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 2 },
      ] },
    }) }));
    const ten = ["Đã ra · tại quán", "Còn thiếu · tại quán", "Giao hàng trực tuyến"];
    const khoi = await Promise.all(ten.map((name) => screen.findByRole("region", { name })));
    expect(khoi[0].compareDocumentPosition(khoi[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(khoi[1].compareDocumentPosition(khoi[2]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(khoi[0]).getByText("12 món")).toBeTruthy();
    expect(within(khoi[1]).getByText("5 món")).toBeTruthy();
    expect(within(khoi[2]).getByText("5 món")).toBeTruthy();
    expect(within(khoi[0]).getByRole("list", { name: ten[0] }).textContent).toContain("Bánh cuốn thịt × 12");
    expect(within(khoi[1]).getByRole("list", { name: ten[1] }).textContent).toContain("Bánh cuốn trứng × 5");
    for (const nhom of ["Đã ra", "Còn thiếu"]) {
      expect(within(khoi[2]).getByRole("group", { name: nhom })).toBeTruthy();
      expect(within(khoi[2]).getByRole("list", { name: nhom })).toBeTruthy();
    }
    expect(within(khoi[2]).getByRole("group", { name: "Đã ra" }).textContent).toContain("Bánh cuốn thịt × 3");
    expect(within(khoi[2]).getByRole("group", { name: "Còn thiếu" }).textContent).toContain("Bánh cuốn trứng × 2");
    expect(within(khoi[0]).getAllByText(/Mốc nguồn: 13:21:37/)).toHaveLength(1);
    expect(within(khoi[1]).getAllByText(/Mốc nguồn: 13:21:37/)).toHaveLength(1);
    expect(within(khoi[2]).getAllByText(/Mốc nguồn: 13:21:37/)).toHaveLength(2);
    expect(khoi.map((region) => (region.querySelector("details") as HTMLDetailsElement).open)).toEqual([true, true, true]);
    expect(within(khoi[1]).getByText("Cần chú ý")).toBeTruthy();
    expect(within(khoi[2]).getByText("Cần chú ý")).toBeTruthy();
  });

  it("TQG-05: Còn thiếu gì gập, đếm đúng số thứ nên kiểm tra, có cờ thì mở sẵn và mang neo của dải Cần chú ý", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const thieuGi = await screen.findByRole("region", { name: "Còn thiếu gì" });
    expect(thieuGi.id).toBe("ln-con-thieu-gi");
    const khoi = thieuGi.querySelector("details") as HTMLDetailsElement;
    expect(khoi.open).toBe(true);
    expect(within(khoi.querySelector("summary") as HTMLElement).getByText("2 cần kiểm tra")).toBeTruthy();
    expect(within(thieuGi).getByRole("group", { name: "Nguyên liệu" })).toBeTruthy();
  });

  it("TQG-05: không cờ nào thì Còn thiếu gì đóng, không nhãn đếm, không Cần chú ý; bấm thì mở", async () => {
    const banDoc = tongQuan();
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({
      shortages: {
        supplies: { ...banDoc.shortages.supplies, items: banDoc.shortages.supplies.items.filter((thu) => !thu.check_reminder) },
        workers: { status: "available", name: "Thiếu người", worker_count: 5, minimum_workers: 5, short: false, missing_workers: 0 },
        menu_items: { status: "available", items: [] },
      },
    }) }));
    const thieuGi = await screen.findByRole("region", { name: "Còn thiếu gì" });
    const khoi = thieuGi.querySelector("details") as HTMLDetailsElement;
    expect(khoi.open).toBe(false);
    expect(within(thieuGi).queryByText(/cần kiểm tra/)).toBeNull();
    expect(within(thieuGi).queryByText("Cần chú ý")).toBeNull();
    fireEvent.click(khoi.querySelector("summary") as HTMLElement);
    expect(khoi.open).toBe(true);
    expect(within(thieuGi).getByText(/Xem nguyên liệu \(1\)/)).toBeTruthy();
    expect(within(thieuGi).getByText("Không thiếu người")).toBeTruthy();
  });

  it("TQG-05: ô Số người tối thiểu có câu gợi ý nối bằng aria-describedby; ô Số bánh tối thiểu giữ nhãn", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const o = await screen.findByLabelText("Số người tối thiểu");
    const moTa = (o.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent);
    expect(moTa).toContain("Dưới số này, thẻ Người đang làm báo thiếu.");
    expect(screen.getByLabelText("Số bánh tối thiểu").getAttribute("aria-describedby")).toBeNull();
  });

  it("TQG-04: tổng 0 hiện trống và câu rỗng; dòng quantity 0 dùng chữ phụ", async () => {
    const banDoc = tongQuan();
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({
      served_portions: { ...banDoc.served_portions, rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 0 },
      ] },
      missing_portions: { ...banDoc.missing_portions, rows: [] },
    }) }));
    const ra = await screen.findByRole("region", { name: "Đã ra · tại quán" });
    expect(within(ra).getByText("trống")).toBeTruthy();
    expect(within(ra).getByText("Chưa có món nào đã ra tại quán.")).toBeTruthy();
    expect(within(ra).getByText("Bánh cuốn thịt × 0").classList.contains("text-muted-foreground")).toBe(true);
    const thieu = screen.getByRole("region", { name: "Còn thiếu · tại quán" });
    expect(within(thieu).getByText("trống")).toBeTruthy();
    expect(within(thieu).getByText("Chưa có món nào còn thiếu tại quán.")).toBeTruthy();
    const giaoHang = screen.getByRole("region", { name: "Giao hàng trực tuyến" });
    expect(within(giaoHang).getByText("trống")).toBeTruthy();
    expect(within(giaoHang).getByText("Chưa có món nào giao hàng trực tuyến.")).toBeTruthy();
  });

  it("TQG-04: mặc định mở/đóng đúng, click summary đổi thuộc tính open", async () => {
    const banDoc = tongQuan();
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({
      missing_portions: { ...banDoc.missing_portions, rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 0 },
        { group: "online", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 0 },
      ] },
    }) }));
    const regions = await Promise.all(["Đã ra · tại quán", "Còn thiếu · tại quán", "Giao hàng trực tuyến"]
      .map((name) => screen.findByRole("region", { name })));
    const [ra, thieu, giaoHang] = regions.map((region) => region.querySelector("details") as HTMLDetailsElement);
    expect([ra.open, thieu.open, giaoHang.open]).toEqual([true, false, false]);
    expect(regions[1].id).toBe("ln-con-thieu");
    expect(document.querySelectorAll("#ln-con-thieu")).toHaveLength(1);
    expect(within(regions[1]).queryByText("Cần chú ý")).toBeNull();
    expect(within(regions[2]).queryByText("Cần chú ý")).toBeNull();
    const summary = within(regions[0]).getByText("Đã ra · tại quán").closest("summary") as HTMLElement;
    expect(summary.classList.contains("min-h-11")).toBe(true);
    fireEvent.click(summary);
    expect(ra.open).toBe(false);
    fireEvent.click(summary);
    expect(ra.open).toBe(true);
    fireEvent.click(summary);
    expect(ra.open).toBe(false);
  });

  it("TQG-04: neo còn thiếu nằm trên đúng khối và chỉ xuất hiện một lần", async () => {
    const banDoc = tongQuan();
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan({
      missing_portions: { ...banDoc.missing_portions, rows: [
        { group: "online", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 2 },
      ] },
    }) }));
    const giaoHang = await screen.findByRole("region", { name: "Giao hàng trực tuyến" });
    expect(giaoHang.id).toBe("ln-con-thieu");
    expect(document.querySelectorAll("#ln-con-thieu")).toHaveLength(1);
  });

  it("TQG-04: có thiếu tại quán thì neo ưu tiên khối tại quán", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const thieu = await screen.findByRole("region", { name: "Còn thiếu · tại quán" });
    expect(thieu.id).toBe("ln-con-thieu");
    expect(document.querySelectorAll("#ln-con-thieu")).toHaveLength(1);
  });

  it("nguyên liệu: bày số dư và lời nhắc đúng cờ backend trả, kể cả thứ chưa có lần mua (U-102, T-204)", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const thieuGi = await screen.findByRole("region", { name: "Còn thiếu gì" });
    const bot = within(thieuGi).getByText(/Bột gạo/).closest("li") as HTMLElement;
    expect(within(bot).getByText(/Còn 1 kg/)).toBeTruthy();
    expect(within(bot).getByText(/Nên kiểm tra/)).toBeTruthy();
    const mocNhi = within(thieuGi).getByText(/Mộc nhĩ/).closest("li") as HTMLElement;
    expect(within(mocNhi).getByText(/Nên kiểm tra/)).toBeTruthy();
    const hanh = within(thieuGi).getByText(/Hành tây/).closest("li") as HTMLElement;
    expect(within(hanh).getByText(/Còn 8 kg/)).toBeTruthy();
    expect(within(hanh).queryByText(/Nên kiểm tra/)).toBeNull();
  });

  it("T-408: khối có cờ backend mang nhãn Cần chú ý; khối không cờ thì không; thứ nhắc kiểm tra hiện thẳng, thứ khác gom lại", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    const thieuGi = await screen.findByRole("region", { name: "Còn thiếu gì" });
    expect(within(thieuGi).getByText("Cần chú ý")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Còn thiếu · tại quán" })).getByText("Cần chú ý")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Tiền bán tạm tính" })).queryByText("Cần chú ý")).toBeNull();
    expect(within(within(thieuGi).getByRole("list", { name: "Nên kiểm tra" })).getAllByRole("listitem").map((li) => li.querySelector("p")?.textContent))
      .toEqual(["Bột gạo", "Mộc nhĩ"]);
    expect(within(thieuGi).getByText(/Các thứ khác \(1\)/).closest("details")?.textContent).toMatch(/Hành tây · Còn 8 kg/);
  });

  it("thiếu số tối thiểu · POS chưa khai: nói đúng lý do backend trả, không bày số nào", async () => {
    voiBackend(<Page />, () => ({
      status: 200,
      body: tongQuan({
        sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
        workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
        shortages: {
          ...tongQuan().shortages,
          workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" },
        },
      } as Partial<OwnerOverview>),
    }));
    const tienDo = await screen.findByRole("region", { name: "Tiến độ bán" });
    expect(within(tienDo).getByText(/Chưa nhập số tối thiểu của ngày/)).toBeTruthy();
    expect(within(tienDo).queryByText(/\d+\s*\/\s*\d+/)).toBeNull();
    const nguoi = screen.getByRole("region", { name: "Người đang làm" });
    expect(within(nguoi).getByText(/POS chưa khai số người đang làm/)).toBeTruthy();
    expect(within(nguoi).queryByText(/\d+ người/)).toBeNull();
  });

  it("nhập số tối thiểu: một PUT tới ngày bán backend trả, bấm hai lần vẫn một lần gửi, rồi đọc lại tổng quan", async () => {
    const goi = voiBackend(<Page />, (g) => {
      if (g.method === "PUT") return { status: 200, body: { sale_date: "2026-10-19", minimum_banh: 300, minimum_workers: 6, person_id: 1, created_at: "2026-10-19T06:30:00Z" } };
      return { status: 200, body: tongQuan() };
    });
    await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    fireEvent.change(screen.getByLabelText("Số bánh tối thiểu"), { target: { value: "300" } });
    fireEvent.change(screen.getByLabelText("Số người tối thiểu"), { target: { value: "6" } });
    // Hai lần gửi trong CÙNG một lượt, trước khi kịp render lại — nút tắt theo isPending không chặn được ca này,
    // chỉ chốt đồng bộ chặn được (fe-02 §3).
    const form = screen.getByRole("form", { name: "Số tối thiểu của ngày" }) as HTMLFormElement;
    act(() => {
      form.requestSubmit();
      form.requestSubmit();
    });
    await waitFor(() => expect(doc(goi).length).toBe(2));
    expect(ghi(goi)).toEqual([
      { method: "PUT", path: "/daily-minimums/2026-10-19", body: { minimum_banh: 300, minimum_workers: 6 } },
    ]);
  });

  it("ô tối thiểu điền sẵn số đã nhập của ngày khi backend trả", async () => {
    voiBackend(<Page />, () => ({ status: 200, body: tongQuan() }));
    await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    expect((screen.getByLabelText("Số bánh tối thiểu") as HTMLInputElement).value).toBe("200");
    expect((screen.getByLabelText("Số người tối thiểu") as HTMLInputElement).value).toBe("5");
  });

  it("backend từ chối kèm field: chữ lỗi gắn đúng ô (aria-describedby), không đọc lại", async () => {
    const goi = voiBackend(<Page />, (g) =>
      g.method === "PUT" ? { status: 400, body: { code: "invalid_request", field: "minimum_workers" } } : { status: 200, body: tongQuan() },
    );
    await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    fireEvent.change(screen.getByLabelText("Số bánh tối thiểu"), { target: { value: "300" } });
    fireEvent.change(screen.getByLabelText("Số người tối thiểu"), { target: { value: "6" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu số tối thiểu" }));
    const o = screen.getByLabelText("Số người tối thiểu");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    const moTa = (o.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "");
    expect(moTa.join("").trim()).not.toBe("");
    expect(doc(goi).length).toBe(1);
  });

  it("lần đọc lại lỗi: giữ bản cũ kèm cảnh báo và mốc của bản ấy", async () => {
    let lan = 0;
    voiBackend(<Page />, () => {
      lan += 1;
      if (lan === 1) return { status: 200, body: tongQuan() };
      return { status: 503, body: { code: "khong_co_trong_hop_dong" } };
    });
    await screen.findByRole("region", { name: "Bàn đang phục vụ" });
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/13:21:37/);
    expect(within(screen.getByRole("region", { name: "Bàn đang phục vụ" })).getByText("4 bàn")).toBeTruthy();
  });
});
