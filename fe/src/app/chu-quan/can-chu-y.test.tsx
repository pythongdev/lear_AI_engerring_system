// T-408 — vùng Cần chú ý đầu trang Tổng quan. Giữ: mỗi mục chỉ đến từ cờ/danh sách backend trả (status unavailable, short,
// check_reminder, món còn thiếu, phần chưa ra, unreconciled_dates, proposals), FE không đặt ngưỡng; mỗi mục có liên kết tới
// khối căn cứ có id cố định; hai nguồn đọc độc lập.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { CanChuY, mucKy, mucLucNay } from "./_components/can-chu-y";

type OwnerOverview = components["schemas"]["OwnerOverview"];
type TongKet = components["schemas"]["OwnerPeriodSummary"];
type TraLoi = { status: number; body?: unknown };

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/chu-quan",
  useSearchParams: () => new URLSearchParams(""),
}));
afterEach(cleanup);

const thu = (id: number, name: string, check_reminder: boolean) => ({
  supply_item_id: id, expense_item_id: null, expense_category_id: null, stopped_at: null, name, purchase_unit: "kg",
  purchased_total: "10", used_total: "9", balance: "1",
  usage_estimate: { status: "ready", usage_days: 1, used_in_window: "9", days_left: "0.1" },
  reminder_ratio: "0.2", latest_purchase_date: "2026-10-18", latest_purchase_measure: "10",
  reminder_status: "ready", check_reminder, target_days: 3, target_days_is_default: true,
}) as OwnerOverview["shortages"]["supplies"]["items"][number];

// Bản "yên": không cờ nào bật.
function tongQuan(p: Partial<OwnerOverview> = {}): OwnerOverview {
  return {
    sale_date: "2026-10-19", read_at: "2026-10-19T06:21:37Z",
    serving_guests: { status: "available", name: "Bàn đang phục vụ", quantity: 4 },
    served_portions: { status: "available", read_at: "2026-10-19T06:21:37Z", rows: [] },
    missing_portions: {
      status: "available", read_at: "2026-10-19T06:21:37Z",
      rows: [{ group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 0 }],
    },
    sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 15, minimum_banh: 200 },
    provisional_sales: { status: "available", name: "Tiền bán tạm tính", amount_vnd: 1234000 },
    workers_present: { status: "available", name: "Người đang làm", worker_count: 5, person_id: 2, person_name: "Lan", declared_at: "2026-10-19T01:00:00Z" },
    shortages: {
      supplies: { status: "available", items: [thu(3, "Hành tây", false)] },
      workers: { status: "available", name: "Thiếu người", worker_count: 5, minimum_workers: 5, short: false, missing_workers: 0 },
      menu_items: { status: "available", items: [] },
    },
    ...p,
  } as OwnerOverview;
}

function tongKet(p: Partial<TongKet> = {}): TongKet {
  const so: TongKet["current"] = {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 }, { group_code: "delivery", total_vnd: 0 },
      { group_code: "pickup", total_vnd: 0 }, { group_code: "phone_preorder", total_vnd: 0 },
    ],
    best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    period: { code: "day", from: "2026-10-19", to: "2026-10-19", days: 1, previous_from: "2026-10-18", previous_to: "2026-10-18" },
    current: so, previous: so, unreconciled_dates: [], supply: [], proposals: [], staffing_days: [], ...p,
  };
}

const ngay = (dates: string[]) => ({ group_codes: [], supply_item_ids: [], dates });

describe("T-408 — mục Cần chú ý chỉ từ cờ backend", () => {
  it("không cờ nào: không mục nào, kể cả khi phần chưa ra đều bằng 0", () => {
    expect(mucLucNay(tongQuan())).toEqual([]);
    expect(mucKy(tongKet())).toEqual([]);
  });

  it("thiếu người · nguyên liệu nhắc kiểm tra · món còn thiếu · phần chưa ra: mỗi cờ một mục, đúng khối đích", () => {
    const muc = mucLucNay(tongQuan({
      missing_portions: { status: "available", read_at: "2026-10-19T06:21:37Z",
        rows: [{ group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 5 }] },
      shortages: {
        supplies: { status: "available", items: [thu(1, "Bột gạo", true), thu(3, "Hành tây", false), thu(2, "Mộc nhĩ", true)] },
        workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
        menu_items: { status: "available", items: [{ menu_item_id: 2, menu_combo_id: null, name: "Bánh cuốn trứng", ordered: 8, served: 3 }] },
      },
    } as Partial<OwnerOverview>));
    expect(muc.map((m) => [m.cau, m.href])).toEqual([
      ["Thiếu 2 người so với số tối thiểu.", "#ln-con-thieu-gi"],
      ["Nên kiểm tra nguyên liệu: Bột gạo, Mộc nhĩ.", "#ln-con-thieu-gi"],
      ["Món khách đặt chưa ra đủ: Bánh cuốn trứng.", "#ln-con-thieu-gi"],
      ["Bếp còn phần khách đặt chưa ra.", "#ln-con-thieu"],
    ]);
  });

  it("số chưa có: nói đúng lý do backend trả, một lý do chỉ nói một lần", () => {
    const muc = mucLucNay(tongQuan({
      sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
      workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
      shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } },
    }));
    expect(muc.map((m) => [m.cau, m.href])).toEqual([
      ["Chưa nhập số tối thiểu của ngày.", "#ln-so-toi-thieu"],
      ["POS chưa khai số người đang làm.", "#ln-nguoi-dang-lam"],
    ]);
  });

  it("kỳ: ngày chưa đối soát và mỗi đề xuất là một mục theo thứ tự backend; R6 không nhắc lại", () => {
    const muc = mucKy(tongKet({
      unreconciled_dates: ["2026-10-17", "2026-10-19"],
      proposals: [
        { rule_code: "R5", params: ngay(["2026-10-17"]) },
        { rule_code: "R6", params: ngay(["2026-10-17"]) },
        { rule_code: "R4", params: ngay(["2026-10-18"]) },
      ],
    }));
    expect(muc.map((m) => [m.cau, m.href])).toEqual([
      ["2 ngày trong kỳ chưa đối soát, doanh thu kỳ chưa chắc.", "#ky-doi-soat"],
      ["1 ngày chưa nhập số tối thiểu: 17/10/2026.", "#ky-nguoi-lam"],
      ["1 ngày số người POS khai ít hơn số tối thiểu: 18/10/2026.", "#ky-nguoi-lam"],
    ]);
  });
});

describe("T-412 — liên kết tới trang xử lý", () => {
  it("một nguyên liệu nhắc kiểm tra dẫn tới đúng id; nhiều nguyên liệu dẫn tới trang Khoản chi", () => {
    const mot = mucLucNay(tongQuan({
      shortages: { ...tongQuan().shortages, supplies: { status: "available", items: [thu(7, "Gạo", false), thu(12, "Hành", true)] } },
    }));
    expect(mot.find((m) => m.khoa === "nguyen-lieu")?.xuLy).toEqual({ href: "/chu-quan/khoan-chi?thu=12", ten: "Mở Khoản chi" });

    const nhieu = mucLucNay(tongQuan({
      shortages: { ...tongQuan().shortages, supplies: { status: "available", items: [thu(12, "Hành", true), thu(13, "Mộc nhĩ", true)] } },
    }));
    expect(nhieu.find((m) => m.khoa === "nguyen-lieu")?.xuLy).toEqual({ href: "/chu-quan/khoan-chi", ten: "Mở Khoản chi" });
  });

  it("thiếu người, món chưa ra và phần bếp chưa ra dẫn tới đúng trang xử lý", () => {
    const muc = mucLucNay(tongQuan({
      missing_portions: { status: "available", read_at: "2026-10-19T06:21:37Z", rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn", filling_option_ids: [], quantity: 2 },
      ] },
      shortages: { ...tongQuan().shortages,
        workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
        menu_items: { status: "available", items: [{ menu_item_id: 2, menu_combo_id: null, name: "Bánh cuốn", ordered: 8, served: 3 }] },
      },
    }));
    expect(muc.map((m) => [m.khoa, m.xuLy])).toEqual([
      ["thieu-nguoi", { href: "/chu-quan/nhan-vien", ten: "Mở Nhân viên" }],
      ["mon", { href: "/chu-quan/van-hanh", ten: "Mở Vận hành" }],
      ["phan", { href: "/chu-quan/van-hanh", ten: "Mở Vận hành" }],
    ]);
  });

  it("các mục chưa có trang xử lý chỉ giữ liên kết neo", () => {
    const lucNay = mucLucNay(tongQuan({
      sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
      workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
      shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } },
    }));
    const ky = mucKy(tongKet({
      unreconciled_dates: ["2026-10-19"],
      proposals: ["R1", "R2", "R3", "R4", "R5"].map((rule_code) => ({ rule_code, params: ngay(["2026-10-19"]) })) as TongKet["proposals"],
    }));
    expect(lucNay.map((m) => [m.khoa, m.href, m.xuLy])).toEqual([
      ["tien-do", "#ln-so-toi-thieu", undefined],
      ["nguoi-dang-lam", "#ln-nguoi-dang-lam", undefined],
    ]);
    const thieuNguoiChuaCo = mucLucNay(tongQuan({
      shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } },
    }));
    expect(thieuNguoiChuaCo.map((m) => [m.khoa, m.href, m.xuLy])).toEqual([
      ["thieu-nguoi", "#ln-con-thieu-gi", undefined],
    ]);
    expect(ky.map((m) => m.xuLy)).toEqual(Array(6).fill(undefined));
  });
});

function voiBackend(lucNay: TraLoi, ky: TraLoi) {
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const r = path === "/owner-overview" ? lucNay : path === "/owner-period-summary" ? ky : { status: 500, body: { code: "internal_error" } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><CanChuY /></ApiProvider>);
}
// T-510: link việc bày câu thành dòng chính · dòng phụ, tên truy cập (aria-label) vẫn là nguyên câu.
const tenLink = (link: HTMLElement) => link.getAttribute("aria-label") ?? link.textContent;
const vung = () => screen.getByRole("region", { name: /Cần chú ý|việc cần để ý/ });

describe("T-408 — vùng Cần chú ý trên trang", () => {
  it("không cờ nào, đọc xong: không vẽ vùng Cần chú ý", async () => {
    voiBackend({ status: 200, body: tongQuan() }, { status: 200, body: tongKet() });
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
    expect(screen.queryByRole("region", { name: /việc cần để ý/ })).toBeNull();
  });

  it("một nguồn lỗi, không có mục: tiêu đề không đếm thành 0 việc", async () => {
    voiBackend({ status: 500, body: { code: "internal_error" } }, { status: 200, body: tongKet() });
    expect(await screen.findByText(/Chưa đọc được phần Lúc này/)).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Cần chú ý" })).toBeTruthy();
    expect(screen.queryByText(/0 việc/)).toBeNull();
  });

  it("có cờ ở hai nguồn: tiêu đề đếm mục, hai nhóm, câu và link xử lý đều đúng", async () => {
    voiBackend(
      { status: 200, body: tongQuan({
        shortages: { ...tongQuan().shortages,
          workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
        },
      }) },
      { status: 200, body: tongKet({ unreconciled_dates: ["2026-10-19"] }) },
    );
    const lucNay = await screen.findByRole("group", { name: "Lúc này" });
    const ky = await screen.findByRole("group", { name: "Kỳ hôm nay" });
    const vungChuY = vung();
    expect(within(vungChuY).getByRole("heading", { name: "2 việc cần để ý" })).toBeTruthy();
    const mucLucNay = within(lucNay).getAllByRole("listitem");
    expect(mucLucNay).toHaveLength(1);
    expect(mucLucNay[0].querySelector(".rounded-full.bg-destructive")?.getAttribute("aria-hidden")).toBe("true");
    expect(within(mucLucNay[0]).getByRole("link", { name: "Thiếu 2 người so với số tối thiểu." }).getAttribute("href"))
      .toBe("#ln-con-thieu-gi");
    expect(within(mucLucNay[0]).getByRole("link", { name: "Mở Nhân viên" }).getAttribute("href"))
      .toBe("/chu-quan/nhan-vien");
    const mucKy = within(ky).getAllByRole("listitem");
    expect(mucKy).toHaveLength(1);
    expect(within(mucKy[0]).getByRole("link", { name: "1 ngày trong kỳ chưa đối soát, doanh thu kỳ chưa chắc." }).getAttribute("href"))
      .toBe("#ky-doi-soat");
    expect(within(vungChuY).getAllByRole("link")).toHaveLength(3);
  });

  it("một nguồn lỗi: nói chưa đọc được phần ấy, vẫn hiện mục của nguồn kia", async () => {
    voiBackend({ status: 500, body: { code: "internal_error" } }, { status: 200, body: tongKet({ unreconciled_dates: ["2026-10-19"] }) });
    expect(await screen.findByText(/Chưa đọc được phần Lúc này/)).toBeTruthy();
    expect(await screen.findByRole("link", { name: "1 ngày trong kỳ chưa đối soát, doanh thu kỳ chưa chắc." })).toBeTruthy();
    expect(screen.queryByText("Chưa có gì cần chú ý.")).toBeNull();
  });
});

describe("T-412 — bày hai liên kết trong mỗi mục được chọn", () => {
  it("T-416: cả liên kết neo lẫn liên kết Mở có vùng chạm ít nhất 44 px", async () => {
    voiBackend({ status: 200, body: tongQuan({
      shortages: { ...tongQuan().shortages, supplies: { status: "available", items: [thu(12, "Hành", true)] } },
    }) }, { status: 200, body: tongKet({ unreconciled_dates: ["2026-10-19"] }) });
    const vungChuY = vung();
    await within(vungChuY).findByRole("link", { name: "Mở Khoản chi" });
    const lienKet = within(vungChuY).getAllByRole("link");
    expect(lienKet.map(tenLink)).toEqual([
      "Nên kiểm tra nguyên liệu: Hành.", "Mở Khoản chi", "1 ngày trong kỳ chưa đối soát, doanh thu kỳ chưa chắc.",
    ]);
    for (const link of lienKet) {
      expect(link.classList.contains("min-h-11")).toBe(true);
    }
  });

  it("T-510: câu có dấu hai chấm tách thành dòng chính và dòng phụ, tên truy cập vẫn là nguyên câu", async () => {
    voiBackend({ status: 200, body: tongQuan({
      shortages: { ...tongQuan().shortages, supplies: { status: "available", items: [thu(12, "Hành", true), thu(13, "Trứng", true)] } },
    }) }, { status: 200, body: tongKet() });
    const link = await within(await screen.findByRole("group", { name: "Lúc này" })).findByRole("link", { name: "Nên kiểm tra nguyên liệu: Hành, Trứng." });
    const dong = Array.from(link.querySelectorAll(".block")).map((el) => el.textContent);
    expect(dong).toEqual(["Nên kiểm tra nguyên liệu", "Hành, Trứng"]);
    expect(screen.getByRole("heading", { name: "Lúc này · 1" })).toBeTruthy();
  });

  it("giữ neo cũ cạnh liên kết có nhãn và đích xử lý", async () => {
    voiBackend({ status: 200, body: tongQuan({
      shortages: { ...tongQuan().shortages,
        supplies: { status: "available", items: [thu(12, "Hành", true)] },
        workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
        menu_items: { status: "available", items: [{ menu_item_id: 2, menu_combo_id: null, name: "Bánh cuốn", ordered: 8, served: 3 }] },
      },
      missing_portions: { status: "available", read_at: "2026-10-19T06:21:37Z", rows: [
        { group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn", filling_option_ids: [], quantity: 2 },
      ] },
    }) }, { status: 200, body: tongKet() });
    const lucNay = await screen.findByRole("group", { name: "Lúc này" });
    expect(within(lucNay).getAllByRole("listitem").map((item) => within(item).getAllByRole("link").map((link) => [tenLink(link), link.getAttribute("href")]))).toEqual([
      [["Thiếu 2 người so với số tối thiểu.", "#ln-con-thieu-gi"], ["Mở Nhân viên", "/chu-quan/nhan-vien"]],
      [["Nên kiểm tra nguyên liệu: Hành.", "#ln-con-thieu-gi"], ["Mở Khoản chi", "/chu-quan/khoan-chi?thu=12"]],
      [["Món khách đặt chưa ra đủ: Bánh cuốn.", "#ln-con-thieu-gi"], ["Mở Vận hành", "/chu-quan/van-hanh"]],
      [["Bếp còn phần khách đặt chưa ra.", "#ln-con-thieu"], ["Mở Vận hành", "/chu-quan/van-hanh"]],
    ]);
  });
});
