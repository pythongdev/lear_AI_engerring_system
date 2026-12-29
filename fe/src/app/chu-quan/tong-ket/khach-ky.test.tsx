// TKY-09: khối *Khách và nhu cầu*, ô *Sao* của dải, và nút đưa ba câu hỏi vào Ghi nhanh.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type Khach = K["OwnerPeriodCustomers"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan") }));
afterEach(cleanup);

const nhom = (code: K["OwnerPeriodCustomerGroup"]["code"], order_count: number, order_percent: number, p: Partial<K["OwnerPeriodCustomerGroup"]> = {}): K["OwnerPeriodCustomerGroup"] =>
  ({ code, order_count, order_percent, total_vnd: 3_000_000, per_order_vnd: 45_000, portions_per_order: "1.4", top_combo: "Đầy đủ trứng chín", peak_from: "06:30", peak_to: "07:30", ...p });
const mau = (p: Partial<Khach> = {}): Khach => ({ period: dauKy(), angle: "ok", read_at: MOC, rules: { quick_from: "06:30", quick_to: "08:00", quick_max_portions: 2, big_min_portions: 3 },
  groups: [nhom("weekday_quick", 60, 60), nhom("delivery", 30, 30), nhom("big_preorder", 10, 10, { peak_from: null, peak_to: null, portions_per_order: "0.0", top_combo: null })],
  returning: { people: 21, orders: 40, orders_per_person: "1.9", unidentified_orders: 2, new_people: 8, returning_orders: 25, returning_percent: 63, previous_returning_percent: 55 },
  needs: { late_delivery_orders: 12, late_from: "07:00", late_to: "09:00", choices: [{ name: "Nhân", quantity: 200, options: [{ name: "Thịt + mộc nhĩ", quantity: 104, percent: 52 }, { name: "Chay", quantity: 96, percent: 48 }] }] },
  ratings: { count: 9, tables: 8, average: "4.6", previous_average: "4.4", by_stars: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: stars === 5 ? 6 : stars === 4 ? 3 : 0 })), long_wait: { tables: 3, average: "4.0" }, short_wait: { tables: 5, average: "4.8" }, wait_minutes: 10, min_tables: 3 }, ...p });
const khoi = () => vungKhoi("Khách và nhu cầu");
async function moPhan(ten: string) {
  const k = await khoi(); fireEvent.click(k.getByRole("button", { name: "Hiện Khách và nhu cầu" }));
  fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` }));
  return within(await k.findByRole("region", { name: ten }));
}
const chu = (ds: (string | null)[]) => ds.map((s) => s!.replace(/\u00a0/g, " "));

describe("Khách và nhu cầu", () => {
  it("A1: khối ẩn nói nhóm đông nhất; ba dạng cùng nhóm, cùng thứ tự; câu cách chia nhóm luôn hiện", async () => {
    const goi = moKy({ customers: mau() });
    expect(await (await khoi()).findByText("Đông nhất: ăn nhanh ngày thường, 60% số đơn")).toBeTruthy();
    expect(goi.filter((g) => g.startsWith("/owner-periods/customers"))).toEqual(["/owner-periods/customers?period=week&date=2026-10-16"]);
    const p = await moPhan("Khách là ai"), ds = () => chu(dongCuaDs(p.getByRole("list", { name: "Nhóm khách" })));
    expect(ds()[0]).toBe("Ăn nhanh ngày thường60% đơnHay đến lúcThứ Hai tới thứ Sáu, 06:30 tới 07:30Mỗi đơn45.000 đHay gọi1,4 suất một đơn, nhiều nhất đầy đủ trứng chínCần nhấtNgồi xuống là có món");
    expect(ds()[2]).toContain("Hay đến lúcngoài giờ bán"); expect(ds()[2]).toContain("Hay gọiMón lẻ");
    for (const [dang, dau] of [["Danh sách", "Ăn nhanh ngày thườngCần: ngồi xuống là có món60%60 đơn"], ["Gọn", "Ăn nhanh ngày thường60%"]]) {
      fireEvent.click(p.getByRole("button", { name: dang })); expect(ds()[0]).toBe(dau); expect(ds()).toHaveLength(3);
      expect(p.getByText(/^Máy chia nhóm theo giờ đến, số suất và cách đặt\. Không biết tuổi hay nghề\./)).toBeTruthy();
    }
  });
  it("A1: khách cần gì lấy từ số backend; chưa đủ bàn chấm sao thì không so", async () => {
    moKy({ customers: mau() }); let p = await moPhan("Khách cần gì");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["Món ra nhanhBàn phải đợi từ 10 phút chấm 4 sao, bàn khác 4,8 sao", "Giao hàng trước giờ làm12 đơn giao đặt từ 07:00 tới 09:00, phải hẹn sau 09:00", "NhânThịt + mộc nhĩ 52%, Chay 48%. Tính trên 200 phần"]);
    cleanup(); moKy({ customers: mau({ ratings: { ...mau().ratings, long_wait: { tables: 1, average: null } } }) }); p = await moPhan("Khách cần gì");
    expect(p.getByText(/^Cần từ 3 bàn chấm sao ở mỗi bên/)).toBeTruthy();
  });
  it("A2: khách quay lại; kỳ đầu tiên không nói ai cũ ai mới; câu khách ngồi bàn luôn hiện", async () => {
    moKy({ customers: mau() }); let p = await moPhan("Khách quay lại");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["Khách đặt web và điện thoạiTrung bình 1,9 đơn một người trong kỳ21 người", "Đơn của khách đã đặt trước kỳ nàyKỳ trước 55%63%", "Khách mớiĐặt lần đầu trong kỳ8 người"]);
    expect(p.getByText(/^Khách ngồi bàn không để lại số máy nên không đếm được ai quay lại\. 2 đơn không nhận ra/)).toBeTruthy();
    cleanup(); moKy({ customers: mau({ returning: { ...mau().returning, new_people: null, returning_orders: null, returning_percent: null, previous_returning_percent: null } }) }); p = await moPhan("Khách quay lại");
    expect(dongCuaDs(p.getByRole("list"))).toHaveLength(1); expect(p.getByText(/chưa biết ai là khách cũ/)).toBeTruthy(); expect(p.getByText(/^Khách ngồi bàn không để lại/)).toBeTruthy();
  });
  it("A2: sao theo từng mức; chưa bàn nào chấm thì nói vậy", async () => {
    moKy({ customers: mau() }); const p = await moPhan("Khách chấm 4,6 sao");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["5 sao6 lượt", "4 sao3 lượt", "3 sao0 lượt", "2 sao0 lượt", "1 sao0 lượt"]);
    cleanup(); moKy({ customers: mau({ ratings: { ...mau().ratings, average: null, tables: 0, count: 0 } }) });
    expect((await moPhan("Chưa bàn nào chấm sao")).getByText(/có thể chấm sao sau khi ăn/)).toBeTruthy();
  });
  it("A1: thêm ba câu hỏi vào Ghi nhanh hôm nay; bấm liền hai lần chỉ một ghi chú, đọc lại thấy có thì không còn nút", async () => {
    const ghi: string[] = []; let tha = () => {};
    const cho = new Promise<void>((r) => { tha = r; });
    moKy({ customers: mau(), "/quick-notes": async (req: Request) => {
      if (req.method === "POST") { ghi.push(((await req.json()) as { body: string }).body); await cho; return { status: 200, body: { quick_note_id: 1 } }; }
      expect(new URL(req.url).searchParams.get("sale_date")).toBe("2026-10-16");
      return { status: 200, body: { sale_date: "2026-10-16", notes: ghi.map((body, i) => ({ quick_note_id: i + 1, body, created_at: MOC, done_at: null, has_recording: false })) } };
    } });
    const p = await moPhan("Điều máy chưa biết"); expect(within(p.getByRole("list")).getAllByRole("listitem")).toHaveLength(3);
    const nut = p.getByRole<HTMLButtonElement>("button", { name: "Thêm vào Ghi nhanh" }); await waitFor(() => expect(nut.disabled).toBe(false));
    fireEvent.click(nut); fireEvent.click(nut); tha();
    expect(await p.findByText(/Đã có trong Ghi nhanh hôm nay/)).toBeTruthy();
    expect(ghi).toHaveLength(1); expect(ghi[0]).toContain("Cô chú biết quán từ đâu?");
    expect(p.queryByRole("button", { name: "Thêm vào Ghi nhanh" })).toBeNull();
  });
  it("chưa đọc được Ghi nhanh thì không cho thêm, vì không biết đã có chưa", async () => {
    moKy({ customers: mau() }); const p = await moPhan("Điều máy chưa biết");
    expect(await p.findByText(/Chưa đọc được Ghi nhanh nên chưa thêm được/)).toBeTruthy();
    expect(p.getByRole<HTMLButtonElement>("button", { name: "Thêm vào Ghi nhanh" }).disabled).toBe(true);
  });
  it("A2: ô Sao vào dải số, chạm thì mở phần sao; chưa ai chấm thì không ra số 0", async () => {
    const so = { revenue: { table_session_vnd: 1, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 7_600_000 }, order_count: 185, revenue_per_sale_day_vnd: 1, revenue_per_order_vnd: 1, orders_per_sale_day: 37, by_channel: [] };
    const overview: K["OwnerPeriodOverview"] = { period: dauKy(), current: so, previous: so, change: { basis: "total", revenue_percent: 9, order_percent: 8, by_channel: [] }, profit: null, previous_profit: null, daily: [], previous_daily: [], monthly: [], channels: [], angle: "ok", angle_basis: { to: "2026-10-16", percent: 9, missing_costs: false }, read_at: MOC };
    moKy({ customers: mau(), overview });
    const nut = await screen.findByRole("button", { name: "Sao: 4,6 8 bàn, tới khối Khách và nhu cầu" }); fireEvent.click(nut);
    expect(await screen.findByRole("button", { name: "Ẩn Khách chấm 4,6 sao" })).toBeTruthy();
    cleanup(); moKy({ customers: mau({ ratings: { ...mau().ratings, average: null, tables: 0, count: 0 } }), overview });
    expect(await screen.findByRole("button", { name: "Sao: chưa chấm, tới khối Khách và nhu cầu" })).toBeTruthy();
  });
  it("TKY-25 A1: chạm góc Khách thì mở đúng phần, tiêu điểm tới tiêu đề", async () => { moKy({ customers: mau() }); await chamGoc("Khách", /^KháchỔnChấm 4,6 sao, 9 lượt/, "Khách cần gì"); });
});
