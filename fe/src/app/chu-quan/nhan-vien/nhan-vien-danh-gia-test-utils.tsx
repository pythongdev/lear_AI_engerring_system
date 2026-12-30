import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type K = components["schemas"];
export function duLieuNhanVienRong() {
  const soTong: K["PeriodSummaryNumbers"] = {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
    by_channel: (["table_session", "delivery", "pickup", "phone_preorder"] as const).map((group_code) => ({ group_code, total_vnd: 0 , order_count: 0})),
    sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    "/staff-profiles": { staff_profiles: [] } satisfies K["StaffProfiles"],
    "/attendance-days": { attendance_days: [] } satisfies K["AttendanceDays"],
    "/training-records": { training_records: [] } satisfies K["TrainingRecords"],
    "/training-lessons": { training_lessons: [] } satisfies K["TrainingLessons"],
    "/training-progress": { people: [] } satisfies K["TrainingProgressList"],
    "/accounts": { accounts: [] } satisfies K["Accounts"],
    "/people": { people: [] } satisfies K["People"],
    "/assigned-tasks": { assigned_tasks: [] } satisfies K["AssignedTasks"],
    "/staff-payments": { advances: [], holiday_bonuses: [] } satisfies K["StaffPayments"],
    "/wage-book": { from: "2026-12-01", to: "2026-12-07", people: [], entries: [], read_at: "2026-12-06T18:30:00Z" } satisfies K["WageBook"],
    "/staff-reviews": { staff_reviews: [] } satisfies K["StaffReviews"],
    "/staff-notes": { staff_notes: [] } satisfies K["StaffNotes"],
    "/owner-period-summary": {
      period: { code: "day", from: "2026-12-06", to: "2026-12-06", previous_from: "2026-12-05", previous_to: "2026-12-05", days: 1 },
      current: soTong, previous: soTong, unreconciled_dates: [], uncounted_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [],
    } satisfies K["OwnerPeriodSummary"],
  };
}
export type Goi = { method: string; path: string; query: URLSearchParams; body: unknown };
export type Tra = { status: number; body: unknown };
export const ok = (body: unknown): Tra => ({ status: 200, body });
export const tuChoi = (code: string, status = 409, field?: string): Tra => ({ status, body: { code, ...(field ? { field } : {}) } });
export const danhGia = (extra: Partial<K["StaffReview"]> = {}): K["StaffReview"] => ({
  staff_review_id: 11, worker_person_id: 3, period_code: "week", period_start_date: "2026-12-07", rating_code: "good",
  remark: "Chuẩn bị chu đáo", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-06T18:30:00Z",
  hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...extra,
});
export const ghiChu = (extra: Partial<K["StaffNote"]> = {}): K["StaffNote"] => ({
  staff_note_id: 21, worker_person_id: 3, body: "Trao đổi lịch làm", person_id: 1, person_name: "Chủ Lan",
  created_at: "2026-12-06T18:30:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...extra,
});
export function moUi(ui: ReactNode, tra: (g: Goi) => Tra | Promise<Tra>) {
  const calls: Goi[] = [];
  const fetch = async (req: Request) => {
    const url = new URL(req.url);
    const raw = await req.text();
    const g = { method: req.method, path: url.pathname.replace(/^\/api/, ""), query: url.searchParams, body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    const r = await tra(g);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  const rendered = render(<ApiProvider fetch={fetch}>{ui}</ApiProvider>);
  return { calls, rerender: (next: ReactNode) => rendered.rerender(<ApiProvider fetch={fetch}>{next}</ApiProvider>) };
}
export const daGhi = (calls: Goi[]) => calls.filter((g) => g.method !== "GET");
export const daDoc = (calls: Goi[], path: string) => calls.filter((g) => g.method === "GET" && g.path === path);
export function hen<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}
