// Dữ liệu và backend giả cho test các khối của Tổng quan (lane TQ3). Không phải file test — không chạy riêng. Số là minh hoạ.
import type { ReactElement } from "react";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

type K = components["schemas"];
type TraLoi = { status: number; body?: unknown };
export const LOI: TraLoi = { status: 500, body: { code: "internal_error" } };
export const NGAY = "2026-10-19";
/** 08:40 giờ quán, đang bán. */
export const DANG_BAN = "2026-10-19T01:40:37Z";
/** 11:20 giờ quán, hết giờ bán. */
export const HET_GIO = "2026-10-19T04:20:00Z";

const nguyenLieu = (id: number, name: string, balance: string, check_reminder: boolean) => ({
  supply_item_id: id, expense_item_id: null, expense_category_id: null, stopped_at: null, name, purchase_unit: "kg",
  purchased_total: "10", used_total: "9", balance,
  usage_estimate: { status: "ready", usage_days: 1, used_in_window: "9", days_left: "0.1" },
  reminder_ratio: "0.2", latest_purchase_date: "2026-10-18", latest_purchase_measure: "10",
  reminder_status: "ready", check_reminder, target_days: 3, target_days_is_default: true,
});

export function tongQuan(p: Partial<K["OwnerOverview"]> = {}): K["OwnerOverview"] {
  const read_at = p.read_at ?? DANG_BAN;
  return {
    sale_date: NGAY, read_at,
    serving_guests: { status: "available", name: "Bàn đang phục vụ", quantity: 4 },
    served_portions: { status: "available", read_at, rows: [
      { group: "in_store", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 12 },
      { group: "online", station_code: "banh", menu_component_id: 1, component_name: "Bánh cuốn thịt", filling_option_ids: [], quantity: 3 },
    ] },
    missing_portions: { status: "available", read_at, rows: [
      { group: "in_store", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 5 },
      { group: "online", station_code: "banh", menu_component_id: 2, component_name: "Bánh cuốn trứng", filling_option_ids: [], quantity: 2 },
    ] },
    sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 15, minimum_banh: 200 },
    provisional_sales: { status: "available", name: "Tiền bán tạm tính", amount_vnd: 1234000 },
    workers_present: { status: "available", name: "Người đang làm", worker_count: 3, person_id: 2, person_name: "Lan", declared_at: "2026-10-19T01:00:00Z" },
    shortages: {
      supplies: { status: "available", items: [nguyenLieu(1, "Bột gạo", "1", true), nguyenLieu(2, "Mộc nhĩ", "0", true), nguyenLieu(3, "Hành tây", "8", false)] },
      workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 5, short: true, missing_workers: 2 },
      menu_items: { status: "available", items: [{ menu_item_id: 2, menu_combo_id: null, name: "Suất trứng chín", ordered: 8, served: 3 }] },
    },
    ...p,
  } as K["OwnerOverview"];
}

export const thu = (component_name: string, missing: number, p: Partial<K["ServiceBoardItem"]> & { nhan?: string } = {}): K["ServiceBoardItem"] => {
  const { nhan, ...con } = p;
  return { menu_component_id: 1, component_name, filling_option_ids: [], extra_filling: false,
    options: nhan ? [{ option_group_name: "Nhân", option_name: nhan }] : [], ordered: 5, served: 5 - missing, missing, ...con };
};
export const phien = (id: number, ban: number[], items: K["ServiceBoardItem"][], first_ordered_at: string | null = "2026-10-19T01:20:00Z",
  p: Partial<K["ServiceBoardSession"]> = {}): K["ServiceBoardSession"] => ({
  table_session_id: id, session_status: "serving", service_group: items.length ? "serving" : "no_order",
  tables: ban.map((b) => ({ dining_table_id: b, label: String(b) })), order_total_vnd: 0, served_amount_vnd: 0, items, lines: [],
  lines_total_vnd: 0, first_ordered_at, ...p,
});
/** Năm bàn: 2 đã ra đủ · 4+5 ghép còn thiếu · 7 chưa gọi · 1 và 3 trống. */
export function bang(p: Partial<K["ServiceBoard"]> = {}): K["ServiceBoard"] {
  return { sale_date: NGAY, read_at: DANG_BAN, serve_history: [],
    sessions: [
      phien(10, [2], [thu("Bánh cuốn", 0, { nhan: "Thịt" })], "2026-10-19T01:12:00Z"),
      phien(11, [4, 5], [thu("Bánh cuốn", 4, { nhan: "Thịt" }), thu("Bánh cuốn", 2, { nhan: "Chay" }), thu("Trứng tái", 2), thu("Giò", 1), thu("nước chấm", 1, { menu_component_id: null })]),
      phien(12, [7], [], null),
      phien(13, [9], [thu("Bánh cuốn", 1, { nhan: "Thịt" })], "2026-10-19T01:05:00Z"),
    ],
    empty_tables: [{ dining_table_id: 1, label: "1" }, { dining_table_id: 3, label: "3" }], ...p };
}
type DonDangLam = K["CounterQueue"]["active_orders"][number];
export const donHen = (id: number, p: Partial<DonDangLam> = {}): DonDangLam => ({
  sales_order_id: id, channel_code: "delivery", handover_code: "door_delivery", status: "confirmed", created_at: "2026-10-19T01:00:00Z",
  urgent_since: null, customer_phone: "0900000000", customer_name: null, delivery_address: null, customer_needed_at: "2026-10-19T02:15:00Z",
  contact_note: null, total_vnd: 0, unserved_jobs: 1,
  lines: [{ item_name: "Suất giò", quantity: 2, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [] }], ...p,
});
export const hang = (active_orders: DonDangLam[] = []): K["CounterQueue"] => ({
  read_at: DANG_BAN, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders,
});

export const soKy = (p: Partial<K["PeriodSummaryNumbers"]> = {}): K["PeriodSummaryNumbers"] => ({
  revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
  by_channel: (["table_session", "delivery", "pickup", "phone_preorder"] as const).map((group_code) => ({ group_code, total_vnd: 0 })),
  best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0, revenue_per_work_day_vnd: null, orders_per_person: null, ...p,
});
export const tongKet = (p: Partial<K["OwnerPeriodSummary"]> = {}): K["OwnerPeriodSummary"] => ({
  period: { code: "day", from: NGAY, to: NGAY, days: 1, previous_from: "2026-10-18", previous_to: "2026-10-18" },
  current: soKy(), previous: soKy(), unreconciled_dates: [], supply: [], proposals: [], staffing_days: [], ...p,
});

export const duLieuMau = (): Record<string, unknown> => ({
  "/owner-overview": tongQuan(), "/service-board": bang(), "/counter/queue": hang([donHen(31)]), "/owner-period-summary": tongKet(),
});

/** Bản trả theo đường gọi: "GET /x" hay "PUT /x" thắng "/x"; hàm nhận lời gọi; đường không khai trả 500. */
export function mo(ui: ReactElement, doi: Record<string, unknown | ((g: GoiDen) => TraLoi)> = {}) {
  const d: Record<string, unknown> = { ...duLieuMau(), ...doi };
  return voiBackend(ui, (g) => {
    const v = d[`${g.method} ${g.path}`] ?? (g.method === "GET" ? d[g.path] : undefined);
    if (v === undefined) return LOI;
    if (typeof v === "function") return (v as (g: GoiDen) => TraLoi)(g);
    return v === LOI ? LOI : { status: 200, body: v };
  });
}
export const dem = (goi: GoiDen[], path: string, method = "GET") => goi.filter((g) => g.method === method && g.path === path);
