// TKY-22: khối *Con người*. Số của mẫu cố ý không khớp phép cộng, để màn nào tự tính thì đỏ.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { chamGoc, dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type CN = K["OwnerPeriodPeople"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan&ngay=2026-10-16") }));
afterEach(cleanup);

const GIO: K["OwnerPeriodLabour"] = { wages: { amount_vnd: 2_450_000, revenue_percent: 17, status: "provisional" }, cells: 19, work_minutes: 4_265, uncounted_cells: 2, provisional_cells: 1, overtime_minutes: 95, timed_cells: 12, late_cells: 3, revenue_per_hour_vnd: 181_000, hour_days: 4, uncounted_days: 1 };
const NGHI: K["OwnerPeriodLeave"] = { notices: 2, notice_days: 1, no_break_people: null };
const TRAM: K["OwnerPeriodStationCover"] = { recorded: true, thin_stations: 4, items: [{ station_code: "quay", people: 2 }, { station_code: "trang_banh", people: 1 }, { station_code: "gap_banh", people: 0 }, { station_code: "canh", people: 1 }, { station_code: "don_ban", people: 1 }] };
const thu = (weekday: number, days: number, revenue_per_hour_vnd: number | null) => ({ weekday, days, revenue_per_hour_vnd });
const NHIP: K["OwnerPeriodLabourRhythm"] = { from: "2026-09-18", to: "2026-10-15", status: "uneven", weekdays: [thu(1, 4, 150_000), thu(2, 0, null), thu(6, 4, 210_000)], heavy_weekday: 6, light_weekday: 1, gap_percent: 41 };
const mau = (p: Partial<CN> = {}): CN => ({ period: dauKy(), staffing: { days: 4, short_handed_days: 1, unrecorded_days: 0 }, angle: "watch", read_at: MOC, rules: { late_minutes: 5, min_weekday_days: 3, uneven_percent: 12, min_days_for_no_break: 7 }, current: GIO, previous: { ...GIO, work_minutes: 4_000, late_cells: 1, timed_cells: 9 },
  revenue_per_hour_percent: -6, rhythm: NHIP, leave: NGHI, stations: TRAM, tasks: { assigned: 8, done: 6, done_percent: 74 }, reviews: { good: 2, ok: 1, needs_work: 0 }, ...p });
const mo = (p?: Partial<CN>) => moKy({ people: mau(p) });
async function moKhoi() { const k = await vungKhoi("Con người"); fireEvent.click(k.getByRole("button", { name: "Hiện Con người" })); return k; }
async function moPhan(ten: string) { const k = await moKhoi(); fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` })); return within(await k.findByRole("region", { name: ten })); }
const ds = (p: Awaited<ReturnType<typeof moPhan>>, name: string) => dongCuaDs(p.getByRole("list", { name })).map((x) => x!.replace(/\s/g, " "));

describe("Con người", () => {
  it("A1: tóm tắt và phần giờ công bày đúng số backend, nói số ô thiếu và ô tạm tính", async () => {
    const goi = mo(), k = await vungKhoi("Con người");
    expect(await k.findByText(/^71 giờ 5 phút công, hết .*, bằng 17% tiền bán$/)).toBeTruthy(); expect(k.getByText("Thiếu 2 ô giờ")).toBeTruthy();
    const p = await moPhan("Giờ công và tiền công");
    expect(ds(p, "Giờ công và tiền công")).toEqual(["Giờ công của cả quánKỳ trước 66 giờ 40 phút71 giờ 5 phút", expect.stringMatching(/^Tiền côngTạm tính, còn ngày chưa điền số chính thức2\.450\.000/), "Ở lại sau giờ hẹn vềĐã nằm trong giờ công1 giờ 35 phút"]);
    expect(p.getByText(/^2 ô công thiếu giờ đến hoặc giờ về nên chưa vào tổng\./)).toBeTruthy(); expect(p.getByText("1 ô chưa ghi giờ về, tạm tính tới giờ hẹn về.")).toBeTruthy();
    expect(goi).toContain("/owner-periods/people?period=week&date=2026-10-16");
  });
  it("A1: chưa tính được tiền công thì không hiện 0 đồng; chưa tick công thì chỉ đường", async () => {
    mo({ current: { ...GIO, wages: { amount_vnd: null, revenue_percent: null, status: "missing" }, uncounted_cells: 0 } });
    let k = await vungKhoi("Con người"); expect(await k.findByText("71 giờ 5 phút công, chưa tính được tiền công")).toBeTruthy(); expect(k.queryByText(/^Thiếu/)).toBeNull();
    const c = await moPhan("Giờ công và tiền công"); expect(ds(c, "Giờ công và tiền công")[1]).toBe("Tiền côngCòn thiếu tick công, giờ hoặc mức mỗi giờChưa tính được");
    cleanup(); mo({ current: { ...GIO, cells: 0, work_minutes: 0, uncounted_cells: 0, provisional_cells: 0, wages: null } });
    k = await vungKhoi("Con người"); expect((await k.findAllByText("Chưa có ô công nào")).length).toBeGreaterThan(0);
    const p = await moPhan("Giờ công và tiền công"); expect(p.getByRole("link", { name: "Mở Nhân viên để tick" }).getAttribute("href")).toBe("/chu-quan/nhan-vien"); expect(p.queryByRole("list")).toBeNull();
  });
  it("còn người chưa có mức mỗi giờ thì dòng tóm tắt nói mới tính được", async () => {
    mo({ current: { ...GIO, wages: { amount_vnd: 2_100_000, revenue_percent: 15, status: "missing" }, uncounted_cells: 0 } });
    const k = await vungKhoi("Con người"); expect(await k.findByText(/^71 giờ 5 phút công, mới tính được .*, bằng 15% tiền bán$/)).toBeTruthy();
  });
  it("ngày đầu kỳ chưa bán xong thì không in khoảng ngày ngược", async () => {
    mo(); let p = await moPhan("Một giờ công bán được bao nhiêu"); expect(p.getByText(/Theo thứ thì tính từ/)).toBeTruthy();
    cleanup(); mo({ rhythm: { ...NHIP, from: "2026-12-01", to: "2026-11-30" } }); p = await moPhan("Một giờ công bán được bao nhiêu");
    expect(p.getByText(/không chấm riêng ai\./)).toBeTruthy(); expect(p.queryByText(/Theo thứ thì tính từ/)).toBeNull();
  });
  it("ô nào cũng thiếu giờ thì nói chưa biết, không nói 0 phút", async () => {
    mo({ current: { ...GIO, cells: 5, uncounted_cells: 5, work_minutes: 0, overtime_minutes: 0 }, previous: { ...GIO, cells: 2, uncounted_cells: 2, work_minutes: 0 } });
    const k = await vungKhoi("Con người"); expect(await k.findByText(/^Chưa biết giờ công, hết /)).toBeTruthy();
    const p = await moPhan("Giờ công và tiền công"); expect(ds(p, "Giờ công và tiền công")[0]).toBe("Giờ công của cả quánChưa biết"); expect(p.queryByText(/0 phút/)).toBeNull(); expect(p.queryByText("Ở lại sau giờ hẹn về")).toBeNull();
  });
  it("A4: một giờ công là số cả quán; ba câu theo mã, thứ chưa có số thì không có dòng", async () => {
    mo(); let p = await moPhan("Một giờ công bán được bao nhiêu");
    expect(ds(p, "Tiền bán mỗi giờ công theo thứ").map((x) => x.slice(0, 14))).toEqual(["Thứ Hai4 ngày1", "Thứ Bảy4 ngày2"]);
    expect(p.getByText("Thứ Bảy mỗi giờ công gánh nhiều hơn thứ Hai 41%. Thêm người thì thêm vào hôm ấy trước.")).toBeTruthy(); expect(p.getByText(/không chấm riêng ai.*1 ngày bán còn thiếu giờ công nên đứng ngoài\.$/)).toBeTruthy();
    const khac = { heavy_weekday: null, light_weekday: null, gap_percent: null };
    cleanup(); mo({ rhythm: { ...NHIP, ...khac, status: "even" } }); p = await moPhan("Một giờ công bán được bao nhiêu"); expect(p.getByText("Các thứ nặng gần như nhau, chưa cần xếp lại lịch.")).toBeTruthy();
    cleanup(); mo({ rhythm: { ...NHIP, ...khac, status: "not_enough" } }); p = await moPhan("Một giờ công bán được bao nhiêu"); expect(p.getByText("Mỗi thứ cần ít nhất 3 ngày mới so được với nhau.")).toBeTruthy();
  });
  it("đến muộn chỉ nói khi có giờ hẹn; không ai nghỉ thì nhắc bằng số người, không tên", async () => {
    mo({ leave: { ...NGHI, no_break_people: 2 } }); let p = await moPhan("Đến muộn và nghỉ");
    expect(ds(p, "Đến muộn và nghỉ")).toEqual(["Báo nghỉ trước2 lần báo1 ngày", "Đến muộn từ 5 phútTrong 12 lần có giờ hẹn. Kỳ trước 1 trong 9 lần3 lần"]); expect(p.getByText("2 người không nghỉ ngày bán nào trong kỳ.")).toBeTruthy();
    cleanup(); mo({ current: { ...GIO, timed_cells: 0, late_cells: 0 } }); p = await moPhan("Đến muộn và nghỉ");
    expect(p.getByText("Chưa đo được")).toBeTruthy(); expect(p.queryByText(/0 lần/)).toBeNull(); expect(p.queryByText(/không nghỉ ngày bán nào/)).toBeNull();
  });
  it("A3: ai thay được ai đếm theo sổ; chưa tick ai thì nói chưa có số, không bày số 0", async () => {
    mo(); let p = await moPhan("Ai thay được ai");
    expect(ds(p, "Số người làm được mỗi việc")).toEqual(["Đứng quầy2 người", "Tráng bánhNgười này nghỉ thì chưa có ai thay1 người", "Gấp bánhChưa tick ai0 người", "Canh, nước chấmNgười này nghỉ thì chưa có ai thay1 người", "Dọn bànNgười này nghỉ thì chưa có ai thay1 người"]);
    cleanup(); mo({ stations: { recorded: false, thin_stations: 0, items: TRAM.items.map((x) => ({ ...x, people: 0 })) } }); p = await moPhan("Ai thay được ai");
    expect(p.getByText("Chưa tick ai làm được việc gì nên chưa nói được.")).toBeTruthy(); expect(p.queryByRole("list")).toBeNull(); expect(p.getByRole("link", { name: /tick ai làm được việc gì/ })).toBeTruthy();
  });
  it("việc giao dùng phần trăm backend; chưa giao, chưa đánh giá thì nói vậy", async () => {
    mo(); let p = await moPhan("Việc giao và đánh giá");
    expect(ds(p, "Việc giao và đánh giá")).toEqual(["Việc giao đã xong6 trên 8 việc giao trong kỳ74%", "Bạn đánh giá người làmTốt 2, Đạt 1, Cần cố gắng 0"]);
    cleanup(); mo({ tasks: { assigned: 0, done: 0, done_percent: null }, reviews: { good: 0, ok: 0, needs_work: 0 } }); p = await moPhan("Việc giao và đánh giá");
    expect(ds(p, "Việc giao và đánh giá")).toEqual(["Việc giao đã xongKỳ này không giao việc nào", "Bạn đánh giá người làmKỳ này chưa ghi lần nào"]);
  });
  it("Ax-3: cửa lỗi thì chỉ khối này báo", async () => {
    moKy({}); const k = await moKhoi(); expect(await k.findByText(/Chưa đọc được giờ công và người làm\./)).toBeTruthy(); expect(k.queryByRole("list")).toBeNull();
  });
  it("TKY-25 A1: chạm góc Con người thì mở đúng phần, tiêu điểm tới tiêu đề", async () => { moKy({ people: mau() }); await chamGoc("Con người", /^Con ngườiĐể ýThiếu người 1 ngày/, "Ai thay được ai"); });
});
