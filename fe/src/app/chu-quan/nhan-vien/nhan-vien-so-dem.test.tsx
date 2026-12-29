import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SoMayDem } from "../_components/nhan-vien-so-dem";
import { useTongKetKy } from "../_components/du-lieu-tong-ket-ky";
import { daDoc, hen, moUi, ok, tuChoi, type K, type Tra } from "./nhan-vien-danh-gia-test-utils";

afterEach(cleanup);
const staff: K["PeriodSummaryStaff"][] = [
  { person_id: 3, display_name: "Hoa", worked: true, work_days: 1, counter_orders: 12, deliveries: 5, cancellations: 2, refunds: 4 },
  { person_id: 9, display_name: "Mai", worked: false, work_days: 0, counter_orders: 0, deliveries: 0, cancellations: 0, refunds: 0 },
];
const numbers: K["PeriodSummaryNumbers"] = {
  revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 0,
  by_channel: ["table_session", "delivery", "pickup", "phone_preorder"].map((group_code) => ({ group_code, total_vnd: 0 , order_count: 0})) as K["ChannelRevenue"][],
  sold_components: [], best_sellers: { items: [], combos: [] }, staff, people: 0, work_days: 0, revenue_per_work_day_vnd: null, orders_per_person: null,
};
const data: K["OwnerPeriodSummary"] = {
  period: { code: "day", from: "2026-12-03", to: "2026-12-03", previous_from: "2026-12-02", previous_to: "2026-12-02", days: 1 },
  current: numbers, previous: numbers, unreconciled_dates: [], uncounted_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [],
};
function CungNguon() { useTongKetKy("day"); return null; }
describe("NV-11 — số máy đếm", () => {
  it("đúng dòng người và trường backend, ngày tiêu đề từ period, dùng chung useTongKetKy day; không chữ điểm hay hạng", async () => {
    const { calls } = moUi(<><CungNguon /><SoMayDem worker_person_id={3} /></>, () => ok(data));
    await screen.findByRole("heading", { name: "Số máy đếm · Hôm nay 03/12/2026" });
    for (const [name, value] of [["Ngày công", "1"], ["Đơn đứng quầy", "12"], ["Đi giao", "5"], ["Huỷ", "2"], ["Hoàn", "4"]]) {
      expect(screen.getByText(name).nextElementSibling?.textContent).toBe(value);
    }
    expect(daDoc(calls, "/owner-period-summary")).toHaveLength(1); expect(calls[0].query.get("period")).toBe("day");
    expect(document.body.textContent).not.toMatch(/điểm|hạng/i);
  });
  it("người có dòng toàn số 0 vẫn hiện số 0, không thành thiếu dòng", async () => {
    moUi(<SoMayDem worker_person_id={9} />, () => ok(data)); await screen.findByText("Ngày công");
    expect(screen.getAllByText("0")).toHaveLength(5); expect(screen.queryByText("Hôm nay máy chưa đếm gì cho người này.")).toBeNull();
  });
  it("người không có dòng báo rõ, không giả số 0", async () => {
    moUi(<SoMayDem worker_person_id={99} />, () => ok(data)); await screen.findByText("Hôm nay máy chưa đếm gì cho người này.");
    expect(screen.queryByText("0")).toBeNull();
  });
  it("lỗi đọc có lời và Đọc lại; đọc lỗi không báo chưa có số", async () => {
    let count = 0; const { calls } = moUi(<SoMayDem worker_person_id={3} />, () => ++count === 1 ? tuChoi("owner_only", 403) : ok(data));
    await screen.findByText("Chưa đọc được số máy đếm"); expect(screen.queryByText("Hôm nay máy chưa đếm gì cho người này.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" })); await screen.findByText("Ngày công");
    expect(daDoc(calls, "/owner-period-summary")).toHaveLength(2);
  });
  it("lần đầu có status; đọc lại giữ số và cảnh báo có mốc khi lỗi", async () => {
    const pending = hen<Tra>(); let count = 0;
    moUi(<SoMayDem worker_person_id={3} />, () => ++count === 1 ? pending.promise : tuChoi("internal_error", 500));
    expect(screen.getByRole("status").textContent).toContain("Đang đọc số máy đếm");
    await act(async () => pending.resolve(ok(data))); await screen.findByText("Ngày công");
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"));
    expect(screen.getByText("Đơn đứng quầy").nextElementSibling?.textContent).toBe("12");
  });
  it("TKY-16: Tuần này, Tháng này đọc đúng kỳ, tiêu đề ghi khoảng ngày backend trả; người không có dòng nói đúng kỳ", async () => {
    const { calls } = moUi(<SoMayDem worker_person_id={3} />, (g) => ok(g.query.get("period") === "week" ? { ...data, period: { ...data.period, code: "week", from: "2026-11-30" }, current: { ...numbers, staff: [{ ...staff[0], work_days: 4 }] } }
      : g.query.get("period") === "month" ? { ...data, current: { ...numbers, staff: [] } } : data));
    await screen.findByText("Ngày công"); fireEvent.click(screen.getByRole("button", { name: "Tuần này" }));
    await screen.findByRole("heading", { name: "Số máy đếm · Tuần này 30/11/2026 tới 03/12/2026" }); expect(screen.getByText("Ngày công").nextElementSibling?.textContent).toBe("4");
    fireEvent.click(screen.getByRole("button", { name: "Tháng này" })); await screen.findByText("Tháng này máy chưa đếm gì cho người này.");
    expect(daDoc(calls, "/owner-period-summary").map((g) => g.query.get("period"))).toEqual(["day", "week", "month"]);
  });
});
