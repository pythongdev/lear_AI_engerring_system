// T-555: khối *Cần chú ý* của trang Tổng quan cũ đã bỏ. Mỗi cờ backend nó từng báo phải có chỗ báo ngay trên mặt trang Quản lý hôm nay,
// không phải mở ngăn mới thấy (bảng cờ: 01-khung-fe.md §2, dòng khối của ngày bán). FE không đặt ngưỡng: cờ nào backend không bật thì không có câu ấy.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { bang, HET_GIO, LOI, mo, NGAY, soKy, tongKet, tongQuan } from "./tong-quan.test-utils";

type K = components["schemas"];

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams("") }));
// HNG-01: các ca ở đây nói về nội dung từng khối nên mọi khối, mọi phần mở sẵn; mở sẵn theo lúc của ngày kiểm ở sau-khoi.test.tsx.
vi.mock("./_components/mo-san", async (goc) => {
  const m = await goc<typeof import("./_components/mo-san")>();
  const het = [...m.SAU_KHOI, ...Object.values(m.PHAN_CUA_KHOI).flat()];
  return { ...m, MO_SAN: { truoc: het, dang: het, cuoi: het } };
});
afterEach(cleanup);

const vung = (ten: string | RegExp) => screen.findByRole("region", { name: ten });
const chu = (e: Element) => e.textContent?.replace(/\u00a0/g, " ");
const tien = (total_vnd: number) => ({ table_session_vnd: total_vnd, standalone_vnd: 0, refunds_vnd: 0, total_vnd });
const luat = (rule_code: K["OwnerPeriodSummary"]["proposals"][number]["rule_code"], p = {}) =>
  ({ rule_code, params: { group_codes: [], supply_item_ids: [], dates: [], ...p } }) as K["OwnerPeriodSummary"]["proposals"][number];
const thu = (supply_item_id: number, name: string, check_reminder: boolean) => ({
  supply_item_id, name, purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3", balance: "9", check_reminder,
  usage_estimate: { status: "ready", usage_days: 1, used_in_window: "3", days_left: "3.0" }, target_days: 3, target_days_is_default: true,
  suggested_quantity: "0", unit_price_vnd: null, estimated_cost_vnd: null,
}) as K["OwnerPeriodSummary"]["supply"][number];
const phan = (group: "in_store" | "online", component_name: string, quantity: number) =>
  ({ group, station_code: "banh", menu_component_id: 2, component_name, filling_option_ids: [], quantity });
const conThieu = (...rows: ReturnType<typeof phan>[]): Partial<K["OwnerOverview"]> => ({ missing_portions: { status: "available", read_at: HET_GIO, rows } });
const hetGio = { read_at: HET_GIO };

describe("T-555 — cờ của ngày có chỗ báo trên mặt trang", () => {
  it("chưa nhập số tối thiểu báo ở Bán hàng; POS chưa khai số người báo ở nhãn Người và việc", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({
      sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
      workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
      shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } },
    }) });
    const ban = await vung("Bán hàng");
    // Một ở tóm tắt khối, một ở hàng tiến độ trong phần *Đã bán*.
    await waitFor(() => expect(within(ban).getAllByText("Chưa nhập số tối thiểu của ngày")).toHaveLength(2));
    expect(await within(await vung("Người và việc")).findByText("POS chưa khai số người đang làm")).toBeTruthy();
  });

  it("thiếu người so với số tối thiểu báo ở nhãn Người và việc", async () => {
    mo(<TrangHomNay />);
    expect(await within(await vung("Người và việc")).findByText("Thiếu 2 người")).toBeTruthy();
  });

  it("nguyên liệu nên kiểm tra: tóm tắt khối Nguyên liệu nêu tên từng thứ; Cần làm bây giờ không nhắc lại", async () => {
    mo(<TrangHomNay />, { "/owner-period-summary": tongKet({ supply: [thu(1, "Bột gạo", true), thu(3, "Hành tây", false), thu(2, "Mộc nhĩ", true)] }) });
    expect(await within(await vung("Nguyên liệu")).findByText("Nên kiểm tra Bột gạo, Mộc nhĩ")).toBeTruthy();
    expect(chu(await vung("Cần làm bây giờ"))).not.toMatch(/nguyên liệu|kiểm tra/);
  });

  it("món của khách tại quán chưa ra đủ báo ở Bán hàng", async () => {
    mo(<TrangHomNay />);
    expect(await within(await vung("Bán hàng")).findByText("Khách tại quán chờ 7 bánh, 2 trứng, 1 giò, 1 thứ khác")).toBeTruthy();
    expect(await vung("5 bàn đang ăn, thiếu 7 bánh")).toBeTruthy();
  });

  it("phần của đơn giao, đến lấy, đặt trước chưa ra: một hàng ở phần Bàn đang ăn, gộp cùng tên, mở thẳng tab Đơn hẹn giờ", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan(conThieu(phan("in_store", "Trứng", 4), phan("online", "Bánh cuốn trứng", 2), phan("online", "Bánh cuốn trứng", 1), phan("online", "Giò", 1), phan("online", "Canh", 0))) });
    const hang = await within(await vung(/bàn đang ăn/i)).findByRole("button", { name: /^Đơn giao, đến lấy, đặt trước còn thiếu/ });
    expect(chu(hang)).toBe("Đơn giao, đến lấy, đặt trước còn thiếu 4 phần3 bánh cuốn trứng, 1 giò");
    expect(screen.queryByText(/^Khách tại quán còn thiếu/)).toBeNull();
    fireEvent.click(hang);
    const ngan = await screen.findByRole("dialog", { name: "Món cần làm và từng bàn" });
    expect(within(ngan).getByRole("button", { name: "Đơn hẹn giờ", pressed: true })).toBeTruthy();
    expect(within(ngan).getByRole("link", { name: "Mở Vận hành" }).getAttribute("href")).toBe("/chu-quan/van-hanh");
  });

  it("hết giờ, hết bàn mà đơn giao còn thiếu món: không nói bếp hết việc", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({ ...hetGio, ...conThieu(phan("online", "Giò", 2)) }), "/service-board": bang({ sessions: [], read_at: HET_GIO }) });
    const k = within(await vung(/bàn đang ăn/i));
    expect(await k.findByText("Không còn bàn nào đang ăn.")).toBeTruthy();
    expect(k.getByText("Đơn giao, đến lấy, đặt trước còn thiếu 2 phần")).toBeTruthy();
    expect(k.queryByText(/bếp không còn món nào/)).toBeNull();
  });

  it("bảng bàn đọc lỗi: phần thiếu tại quán vẫn báo bằng số của tổng quan", async () => {
    mo(<TrangHomNay />, { "/service-board": LOI });
    const k = within(await vung(/bàn đang ăn/i));
    expect(await k.findByText("Khách tại quán còn thiếu 5 phần")).toBeTruthy();
    expect(k.getByRole("alert").textContent).toContain("Chưa đọc được tình hình bàn");
  });

  it("bảng bàn đọc lỗi: mở ngăn là đọc lại, đóng ngăn thì focus vẫn về đúng hàng đã bấm", async () => {
    mo(<TrangHomNay />, { "/service-board": LOI });
    const nut = await within(await vung(/bàn đang ăn/i)).findByRole("button", { name: /^Khách tại quán còn thiếu/ });
    nut.focus(); fireEvent.click(nut);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("tiền và kênh bán của ngày giảm: phần Đã bán nói từ 11:00; đang bán thì chỉ nói trong ngăn, so với cả ngày hôm qua", async () => {
    const ky = tongKet({ current: soKy({ revenue: tien(800_000), order_count: 9 }), previous: soKy({ revenue: tien(1_000_000) }),
      proposals: [luat("R1"), luat("R2", { group_codes: ["delivery"] })] });
    mo(<TrangHomNay />, { "/owner-period-summary": ky, "/owner-overview": tongQuan(hetGio) });
    const cuoi = await vung(/^Đã bán/);
    await waitFor(() => expect(chu(cuoi)).toContain("Tiền giảm 20% so với hôm qua (1.000.000 đ)."));
    expect(within(cuoi).getByText("So với hôm qua, doanh thu giảm từ 20% trở lên ở: Web giao hàng.")).toBeTruthy();
    cleanup();

    mo(<TrangHomNay />, { "/owner-period-summary": ky });
    const dang = await vung(/^Đã bán/);
    fireEvent.click(await within(dang).findByRole("button", { name: "Từng món và tiền tạm tính" }));
    expect(chu(dang)).not.toMatch(/doanh thu giảm/);
    expect(within(await screen.findByRole("dialog", { name: "Đã bán hôm nay" }))
      .getByText("So với cả ngày hôm qua, doanh thu giảm từ 20% trở lên ở: Web giao hàng.")).toBeTruthy();
  });

  it("không cờ nào bật thì không có câu nào", async () => {
    mo(<TrangHomNay />, { "/owner-overview": tongQuan({ ...conThieu(phan("in_store", "Giò", 0), phan("online", "Giò", 0)),
      shortages: { ...tongQuan().shortages, workers: { status: "available", name: "Thiếu người", worker_count: 5, minimum_workers: 5, short: false, missing_workers: 0 } } }),
      "/owner-period-summary": tongKet({ supply: [thu(1, "Bột gạo", false)] }), "/service-board": bang({ sessions: [] }) });
    expect(await within(await vung("Người và việc")).findByText("Đủ 5 người")).toBeTruthy();
    await vung("Cần làm bây giờ");
    expect(screen.queryByText(/còn thiếu \d+ phần|cần kiểm tra|giảm từ 20%/)).toBeNull();
  });
});

describe("T-555 — cờ của tuần và tháng báo ở phần kỳ", () => {
  it("ngày chưa đối soát đếm ở đầu mục; mỗi đề xuất một câu, R4 và R5 kèm ngày", async () => {
    mo(<TrangHomNay />, { "/owner-period-summary": tongKet({ unreconciled_dates: ["2026-10-18", NGAY], supply: [thu(1, "Bột gạo", false)],
      proposals: [luat("R3", { supply_item_ids: [1] }), luat("R4", { dates: ["2026-10-18"] }), luat("R5", { dates: ["2026-10-17"] })] }) });
    const k = await vung("Tuần này, tháng này");
    expect(await within(k).findByRole("region", { name: /^Chưa đối soát 2 ngày/ })).toBeTruthy();
    expect(chu(k)).toContain("Còn dùng ít hơn số ngày muốn đủ: Bột gạo.");
    expect(chu(k)).toContain("1 ngày số người POS khai ít hơn số tối thiểu: 18/10/2026.");
    expect(chu(k)).toContain("1 ngày chưa nhập số tối thiểu: 17/10/2026.");
  });
});
