// Dữ liệu và backend giả cho test các khối của Quản lý hôm nay (lane TQ3). Không phải file test — không chạy riêng. Số là minh hoạ.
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
  lines_total_vnd: 0, first_ordered_at, rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null, cuts: [], ...p,
});
/** Năm bàn: 2 đã ra đủ · 4+5 ghép còn thiếu · 7 chưa gọi · 1 và 3 trống. */
export function bang(p: Partial<K["ServiceBoard"]> = {}): K["ServiceBoard"] {
  return { sale_date: NGAY, read_at: DANG_BAN, serve_history: [], queue: [], cleaning_tables: [],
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
  contact_note: null, total_vnd: 0, unserved_jobs: 1, pending_jobs: 1, made_items: [], prepaid_cash_vnd: 0, prepaid_transfer_vnd: 0, remaining_due_vnd: 0, prepaid_surplus_vnd: 0,
  lines: [{ item_name: "Suất giò", quantity: 2, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [] }], ...p,
});
export const hang = (active_orders: DonDangLam[] = []): K["CounterQueue"] => ({
  read_at: DANG_BAN, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders,
});

export const soKy = (p: Partial<K["PeriodSummaryNumbers"]> = {}): K["PeriodSummaryNumbers"] => ({
  revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
  by_channel: (["table_session", "delivery", "pickup", "phone_preorder"] as const).map((group_code) => ({ group_code, total_vnd: 0 , order_count: 0})),
  sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0, revenue_per_work_day_vnd: null, orders_per_person: null, ...p,
});
export const tongKet = (p: Partial<K["OwnerPeriodSummary"]> = {}): K["OwnerPeriodSummary"] => ({
  period: { code: "day", from: NGAY, to: NGAY, days: 1, previous_from: "2026-10-18", previous_to: "2026-10-18" },
  current: soKy(), previous: soKy(), unreconciled_dates: [], uncounted_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [], ...p,
});

/** Cửa *Nhìn chung* của tuần 19/10 tới 25/10/2026, đọc hôm thứ Hai. Tiền và phần trăm cố ý không khớp phép chia. */
export const nhinChung = (p: Partial<K["OwnerPeriodOverview"]> = {}, ky: Partial<K["OwnerPeriodHead"]> = {}): K["OwnerPeriodOverview"] => {
  const so: K["OwnerPeriodNumbers"] = { revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 7_600_000 }, order_count: 185, revenue_per_sale_day_vnd: 1_520_000, revenue_per_order_vnd: 41_000, orders_per_sale_day: 37, by_channel: [] };
  return { period: { code: "week", date: NGAY, today: NGAY, from: NGAY, to: NGAY, end: "2026-10-25", days: 1, sale_days: 1, previous_from: "2026-10-12", previous_to: "2026-10-12", previous_days: 1,
    previous_sale_days: 1, previous_comparable: true, first_sale_date: "2026-08-01", ...ky }, current: so, previous: so, change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] },
    profit: null, previous_profit: null, daily: [], previous_daily: [], monthly: [], channels: [], angle: "ok", angle_basis: { to: NGAY, percent: 9, missing_costs: false }, read_at: HET_GIO, ...p };
};

export const cong = (id: number, arrived_at: string | null, p: Partial<K["AttendanceDay"]> = {}): K["AttendanceDay"] => ({
  attendance_day_id: id, worker_person_id: id, worker_name: "", work_date: NGAY, arrived_at, left_at: null, person_id: 1, person_name: "Chủ Lan",
  created_at: "2026-10-18T23:00:00Z", cancelled_at: null, cancelled_by_person_id: null, cancelled_by_name: null, cancel_note: null, ...p });
export const hen = (id: number, arrive_at: string, p: Partial<K["ArrivalNotice"]> = {}): K["ArrivalNotice"] => ({
  arrival_notice_id: id, worker_person_id: id, worker_name: "", work_date: NGAY, arrive_at, leave_at: null, sent_by_person_id: 1, sent_at: "2026-10-18T10:00:00Z",
  confirmed_at: null, replaced_at: null, reminder_count: null, ...p });
export const nghi = (id: number, leave_date = NGAY, p: Partial<K["LeaveNotice"]> = {}): K["LeaveNotice"] => ({
  leave_notice_id: id, person_id: id, person_name: "", leave_date, notice_kind: "bao_truoc", created_at: "2026-10-18T10:00:00Z", acknowledged_at: null,
  acknowledged_by_person_id: null, cancelled_at: null, cancelled_by_person_id: null, can_cancel: true, ...p });
export const viec = (id: number, assignee_person_id: number, assignee_name: string, done: boolean, due_at: string | null = "2026-10-19T03:00:00Z"): K["AssignedTask"] => ({
  assigned_task_id: id, content: `Việc ${id}`, assignee_person_id, assignee_name, person_id: 1, person_name: "Chủ Lan", created_at: "2026-10-18T10:00:00Z",
  due_at, done, marks: [], hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, training_lesson: null });
export const troi = (sale_date: string, codes: K["WeatherCode"][] | null, note: string | null = null): K["WeatherDayRead"] => ({ sale_date, read_at: DANG_BAN,
  weather_day: codes && { sale_date, codes, note, person_id: 1, person_name: "Chủ Lan", recorded_at: "2026-10-18T10:00:00Z" } });
export const nhanSu = (id: number, p: Partial<K["PeriodSummaryStaff"]> & { display_name: string }): K["PeriodSummaryStaff"] => ({
  person_id: id, worked: true, work_days: 1, counter_orders: 0, deliveries: 0, cancellations: 0, refunds: 0, ...p });
const nguoiMau = [[2, "Chị Lan", "quay"], [3, "Anh Hùng", "trang_banh"], [4, "Chị Mai", "gap_banh"], [5, "Cô Hoa", null]] as const;

/** Lan làm đủ mốc, Hùng có đi làm không ghi giờ, Mai nghỉ, Hoa chưa đặt mức. */
export const congNguoi = (id: number, worker_name: string, p: Partial<K["DayWagePerson"]> = {}): K["DayWagePerson"] => ({
  worker_person_id: id, worker_name, attendance_day_id: id, arrive_at: null, arrived_at: null, leave_at: null, left_at: null, worked_minutes: null,
  overtime_minutes: null, hourly_rate_vnd: null, suggested_wage_vnd: null, is_provisional: false, recorded_wage: null, missing: [], ...p });
export const congNgay = (people: K["DayWagePerson"][], p: Partial<K["DayWages"]> = {}): K["DayWages"] => ({ work_date: NGAY, people,
  suggested_total_vnd: null, uncounted_count: 0, read_at: DANG_BAN, ...p });

type ThuNgay = K["DaySupplyCost"];
export const thuNgay = (supply_item_id: number, name: string, p: Partial<ThuNgay> = {}): ThuNgay => ({ supply_item_id, name, purchase_unit: "kg", used_quantity: null, used_source: null,
  cost_vnd: null, cost_percent: null, missing: null, purchased_quantity: null, purchased_vnd: 0, purchased_percent: null, ...p });
type DongLai = K["DayProfitLine"];
export const dongLai = (code: DongLai["code"], amount_vnd: number | null, revenue_percent: number | null, status: DongLai["status"] = "final", missing_names: string[] = []): DongLai =>
  ({ code, amount_vnd, revenue_percent, status, missing_names });
/** Ngày lãi. Số cố ý không khớp phép cộng: màn phải bày nguyên số backend, tự cộng hay tự chia là lộ ngay. */
export const loiLai = (p: Partial<K["DayProfit"]> = {}): K["DayProfit"] => ({ sale_date: NGAY, read_at: DANG_BAN, revenue_vnd: 4_000_000, expense_total_vnd: 2_500_001, profit_vnd: 1_499_998, profit_percent: 36,
  status: "provisional", lines: [dongLai("supplies", 1_200_000, 31, "provisional"), dongLai("wages", 900_000, 22, "provisional"), dongLai("monthly_expenses", 100_000, 3, "provisional"),
    dongLai("other_expenses", 300_000, 8), dongLai("holiday_bonuses", 0, 0)],
  supplies: { purchased_total_vnd: 700_000, purchased_revenue_percent: 18, items: [
    thuNgay(1, "Thịt", { used_quantity: "5", used_source: "recorded", cost_vnd: 700_000, cost_percent: 57, purchased_quantity: "2", purchased_vnd: 200_000, purchased_percent: 29 }),
    thuNgay(2, "Bột gạo", { used_quantity: "12.5", used_source: "estimated", cost_vnd: 300_000, cost_percent: 26, purchased_quantity: "20", purchased_vnd: 500_000, purchased_percent: 71 }),
    thuNgay(3, "Mộc nhĩ", { used_quantity: "1", used_source: "estimated", cost_vnd: 150_000, cost_percent: 12 }),
    thuNgay(4, "Hành", { used_quantity: "2", used_source: "estimated", cost_vnd: 50_000, cost_percent: 5 }),
  ], unassigned_purchases: [] },
  wages: [{ worker_person_id: 2, worker_name: "Chị Lan", amount_vnd: 900_000, source: "suggested" }],
  other_expenses: [{ expense_id: 1, category_name: "Xăng xe", item_name: null, amount_vnd: 50_000, total_vnd: 50_000, paid_date: NGAY, spread_days: 1 },
    { expense_id: 2, category_name: "Quảng cáo", item_name: "Tờ rơi", amount_vnd: 250_000, total_vnd: 1_000_000, paid_date: "2026-10-18", spread_days: 4 }],
  holiday_bonuses: [], ...p });
type KhoanThang = K["MonthlyExpense"];
export const khoanThang = (date: string, items: KhoanThang[], p: Partial<K["MonthlyExpenses"]> = {}): K["MonthlyExpenses"] => ({ date, month: `${date.slice(0, 7)}-01`,
  days_in_month: 31, items, month_total_vnd: 3_100_001, day_total_vnd: 100_002, missing_count: 0, ...p });

export const duLieuMau = (): Record<string, unknown> => ({
  "/owner-overview": tongQuan(), "/service-board": bang(), "/owner-day-proposals": { sale_date: NGAY, read_at: DANG_BAN, proposals: [] }, "/counter/queue": hang([donHen(31)]), "/owner-period-summary": tongKet(), "/owner-periods/overview": nhinChung(),
  "/staff-profiles": { staff_profiles: nguoiMau.map(([person_id, display_name]) => ({ person_id, display_name, start_date: null })) },
  "/accounts": { accounts: nguoiMau.map(([person_id, display_name, role_code]) => ({ account_id: person_id, person_id, display_name, role_code, status: "hoat_dong" })) },
  "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z"), cong(3, null)] },
  "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z"), hen(5, "2026-10-18T22:45:00Z")] },
  "/leave-notices": { leave_notices: [nghi(4)] },
  "/assigned-tasks": { assigned_tasks: [viec(1, 3, "Anh Hùng", true), viec(2, 3, "Anh Hùng", false)] },
  "/weather-days/2026-10-19": troi(NGAY, ["mua"], "Mưa nhẹ buổi sáng"), "/weather-days/2026-10-20": troi("2026-10-20", null),
  "/day-wages/2026-10-19": congNgay([
    congNguoi(2, "Chị Lan", { arrive_at: "2026-10-18T22:30:00Z", arrived_at: "2026-10-18T22:24:00Z", leave_at: "2026-10-19T04:00:00Z",
      worked_minutes: 336, hourly_rate_vnd: 35000, suggested_wage_vnd: 196000, is_provisional: true }),
    congNguoi(3, "Anh Hùng", { hourly_rate_vnd: 35000, missing: ["arrived_at", "left_at"] }),
    congNguoi(5, "Cô Hoa", { attendance_day_id: null, arrive_at: "2026-10-18T22:45:00Z", missing: ["attendance_day"] }),
  ], { suggested_total_vnd: 196000, uncounted_count: 1 }),
  "/recurring-tasks": { tasks: [], due_count: 0, read_at: DANG_BAN },
  "/hourly-rates": { hourly_rates: [], read_at: DANG_BAN },
  "/sale-days/2026-10-19/profit": loiLai(), "/monthly-expenses": khoanThang(NGAY, []),
  "/supply-items": { supply_items: [] }, "/expense-categories": { expense_categories: [] },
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
