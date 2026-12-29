// Backend giả và phần đầu kỳ mẫu cho test các khối của tuần, tháng, năm (lane TKY). Không phải file test. Khối nào không khai thì cửa của nó trả 500,
// nên một ca cũng canh luôn điều: khối khác lỗi không làm hỏng khối đang xét.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type Dau = components["schemas"]["OwnerPeriodHead"];
/** Tuần 12/10 tới 18/10/2026, đọc hôm thứ Sáu 16/10. */
export const dauKy = (p: Partial<Dau> = {}): Dau => ({ code: "week", date: "2026-10-16", today: "2026-10-16", from: "2026-10-12", to: "2026-10-16", end: "2026-10-18", days: 5, sale_days: 5,
  previous_from: "2026-10-05", previous_to: "2026-10-09", previous_days: 5, previous_sale_days: 5, previous_comparable: true, first_sale_date: "2026-08-01", ...p });
export const MOC = "2026-10-16T01:40:00Z";

/** Cửa *Con người* khi chưa ai được tick công và chưa có gì để nói: đủ trường nên khối *Quán nhìn từ sáu góc* cũng đọc được. */
export const conNguoiTrong = (ky: Partial<Dau> = {}): components["schemas"]["OwnerPeriodPeople"] => {
  const gio = { wages: null, cells: 0, work_minutes: 0, uncounted_cells: 0, provisional_cells: 0, overtime_minutes: 0, timed_cells: 0, late_cells: 0, revenue_per_hour_vnd: null, hour_days: 0, uncounted_days: 0 };
  return { period: dauKy(ky), staffing: { days: 0, short_handed_days: 0, unrecorded_days: 0 }, angle: "not_enough", read_at: MOC, rules: { late_minutes: 5, min_weekday_days: 3, uneven_percent: 12, min_days_for_no_break: 7 },
    current: gio, previous: gio, revenue_per_hour_percent: null, rhythm: { from: "2026-09-18", to: "2026-10-15", status: "not_enough", weekdays: [], heavy_weekday: null, light_weekday: null, gap_percent: null },
    leave: { notices: 0, notice_days: 0, no_break_people: null }, stations: { recorded: false, thin_stations: 0, items: [] }, tasks: { assigned: 0, done: 0, done_percent: null }, reviews: { good: 0, ok: 0, needs_work: 0 } };
};

type Tra = { status: number; body: unknown };
/** `cua` là đoạn cuối của `/owner-periods/…`; hàm thì gọi mỗi lần đọc. Cửa khác thì khai cả đường, ví dụ "/quick-notes". */
export function moKy(cua: Record<string, unknown | ((req: Request) => Tra | Promise<Tra>)>) {
  const goi: string[] = [];
  const fetch = async (req: Request) => {
    const u = new URL(req.url), duong = u.pathname.replace(/^\/api/, ""), v = cua[duong.replace("/owner-periods/", "")];
    goi.push(duong + u.search);
    const r: Tra = duong === "/owner-overview" ? { status: 200, body: { sale_date: "2026-10-16", read_at: MOC } } : typeof v === "function" ? await (v as (req: Request) => Tra | Promise<Tra>)(req)
      : v !== undefined ? { status: 200, body: v } : { status: 500, body: { code: "internal_error" } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
export const vungKhoi = async (ten: string) => within(await screen.findByRole("region", { name: ten }));
export const dongCuaDs = (ds: HTMLElement) => within(ds).getAllByRole("listitem").map((l) => l.textContent);
/** TKY-25 A1: chạm một góc thì phần `phan` mở ra và tiêu đề của nó nhận tiêu điểm. `chu` là câu của góc. */
export async function chamGoc(ten: string, chu: RegExp, phan: string) {
  const nut = await (await vungKhoi("Quán nhìn từ sáu góc")).findByRole("button", { name: new RegExp(`^${ten}(Ổn|Để ý|Chưa đủ số|Chưa đọc được)`) });
  await waitFor(() => expect(nut.textContent!.replace(/\s/g, " ")).toMatch(chu)); await screen.findByRole("region", { name: phan, hidden: true });
  fireEvent.click(nut); await screen.findByRole("button", { name: `Ẩn ${phan}` });
  await waitFor(() => { expect(document.activeElement?.tagName).toBe("H3"); expect(document.activeElement?.textContent).toContain(phan); });
}
