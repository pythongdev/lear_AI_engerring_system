// TKY-14: khối *Bài học và việc cần sửa*: thử một gợi ý, ghi một việc, ẩn có hỏi lại, gửi lại khi mất phản hồi.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type Sua = K["OwnerPeriodFix"];
type Viec = K["ImprovementTrial"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan") }));
afterEach(cleanup);

const f = (p: Partial<Sua> & Pick<Sua, "code" | "metric_code">): Sua => ({ menu_item_id: null, menu_combo_id: null, name: null, long_wait_tables: null, weekend_percent: null, weekend_focus: null, days: null, peak_wait_minutes: null, change_percent: null, revenue_percent: null, base_per_sale_day: null, per_sale_day: null, dates: [], ...p });
const CHO = f({ code: "waiting", metric_code: "long_wait_tables", long_wait_tables: 6, weekend_percent: 67, weekend_focus: true, days: 1 });
const XUONG = f({ code: "dish_down", metric_code: "dish_quantity", menu_combo_id: 7, name: "Suất trứng", base_per_sale_day: "20.0", per_sale_day: "15.5", change_percent: -23 });
const nen = (fixes: Sua[], risks: K["OwnerPeriodRisk"][] = []): K["OwnerPeriodFixes"] => ({ period: dauKy(), fixes, risks, read_at: MOC });
const ben = (days: number, value: string | null) => ({ from: "2026-09-01", to: "2026-09-28", days, value });
const viec = (id: number, p: Partial<Viec> = {}): Viec => ({ improvement_trial_id: id, body: `Việc ${id}`, start_date: "2026-10-01", metric_code: "peak_wait", menu_item_id: null, menu_combo_id: null, dish_name: null, fix_code: null, created_at: MOC,
  result: { outcome: "trying", before: ben(24, "8.5"), after: null, change_percent: null, finished: false }, ...p });
const so = (trials: Viec[]): K["ImprovementTrials"] => ({ rules: { window_days: 28, minimum_days: 14, change_percent: 8 }, trials, read_at: MOC });
const TEN = "Bài học và việc cần sửa";
async function moPhan(ten: string) {
  const k = await vungKhoi(TEN), khoi = k.queryByRole("button", { name: `Hiện ${TEN}` }); if (khoi) fireEvent.click(khoi);
  const nut = k.queryByRole("button", { name: `Hiện ${ten}` }); if (nut) fireEvent.click(nut);
  return within(await k.findByRole("region", { name: ten }));
}
/** Backend giả của sổ: giữ các việc đã nhận, cùng dấu thì trả việc cũ. `rotLan` là số lần đầu nhận xong mà rớt phản hồi. */
function mayChu(rotLan = 0, san: Viec[] = []) {
  const nhan: K["ImprovementTrialInput"][] = [], ds = [...san]; let rot = rotLan;
  const cua = async (req: Request) => {
    if (req.method === "GET") return { status: 200, body: so(ds) };
    const b = (await req.json()) as K["ImprovementTrialInput"], cu = nhan.some((x) => x.submission_code === b.submission_code); nhan.push(b);
    if (!cu) ds.unshift(viec(100 + ds.length, { body: b.body, metric_code: b.metric_code, fix_code: b.fix_code ?? null, menu_item_id: b.menu_item_id ?? null, menu_combo_id: b.menu_combo_id ?? null }));
    if (rot-- > 0) throw new TypeError("mất mạng");
    return { status: cu ? 200 : 201, body: ds[0] };
  };
  return { cua, nhan, ds };
}

describe(TEN, () => {
  it("A1: việc nên sửa có số làm chứng; thử rồi thì nút thành Đang thử, tải lại trang vẫn vậy; món khác vẫn thử được", async () => {
    const m = mayChu(); moKy({ fixes: nen([CHO, XUONG]), "/improvement-trials": m.cua });
    let p = await moPhan("Nên sửa gì trước"); await p.findAllByRole("listitem");
    expect((await vungKhoi(TEN)).getByText("2 việc").className).not.toContain("destructive");
    const muc = p.getAllByRole("listitem").map((l) => l.textContent);
    expect(muc[0]).toContain("1. Khách chờ món giờ đông6 bàn đợi lâu, 67% vào thứ Bảy, Chủ nhật. 1 ngày có quá nhiều bàn đợi.Thử: thêm một người gấp bánh từ 07:30 tới 09:00 thứ Bảy, Chủ nhật.");
    expect(muc[1]).toContain("2. Suất trứng bán chậm dầnTừ 20 xuống 15,5 suất một ngày.");
    const nut = p.getByRole<HTMLButtonElement>("button", { name: "Thử việc này: Suất trứng bán chậm dần" }); await waitFor(() => expect(nut.disabled).toBe(false));
    fireEvent.click(nut); fireEvent.click(nut);
    expect((await p.findByRole<HTMLButtonElement>("button", { name: "Đang thử: Suất trứng bán chậm dần" })).disabled).toBe(true);
    expect(p.getByRole("status").textContent).toContain("Từ ngày mai máy bắt đầu đo");
    expect(m.nhan).toHaveLength(1); expect(m.nhan[0]).toMatchObject({ metric_code: "dish_quantity", fix_code: "dish_down", menu_combo_id: 7, menu_item_id: null });
    cleanup(); moKy({ fixes: nen([CHO, { ...XUONG, menu_combo_id: 8, name: "Suất chả" }, XUONG]), "/improvement-trials": m.cua }); p = await moPhan("Nên sửa gì trước");
    expect(await p.findByRole("button", { name: "Đang thử: Suất trứng bán chậm dần" })).toBeTruthy();
    expect(p.getByRole("button", { name: "Thử việc này: Suất chả bán chậm dần" })).toBeTruthy();
  });
  it("đang thử hỏi giá thịt vai không khoá gợi ý hỏi giá gạo; đúng thứ ấy thì vẫn khoá", async () => {
    const len = (name: string) => f({ code: "supply_price", metric_code: "supplies_percent", name, change_percent: 12, revenue_percent: 38 });
    const cu = viec(1, { body: "Hỏi giá thêm một mối thịt vai, trước khi nghĩ tới tăng giá bán hay bớt nhân", metric_code: "supplies_percent", fix_code: "supply_price" });
    moKy({ fixes: nen([len("Gạo")]), "/improvement-trials": so([cu]) });
    let p = await moPhan("Nên sửa gì trước");
    await waitFor(() => expect(p.getByRole<HTMLButtonElement>("button", { name: /^Thử việc này: Gạo lên giá/ }).disabled).toBe(false));
    cleanup(); moKy({ fixes: nen([len("Thịt vai")]), "/improvement-trials": so([cu]) });
    p = await moPhan("Nên sửa gì trước");
    expect((await p.findByRole<HTMLButtonElement>("button", { name: /^Đang thử: Thịt vai lên giá/ })).disabled).toBe(true);
  });
  it("hết 28 ngày thì gợi ý ấy thử lại được", async () => {
    const cu = viec(1, { fix_code: "waiting", result: { outcome: "trying", before: ben(3, "1.0"), after: ben(5, "1.0"), change_percent: null, finished: true } });
    moKy({ fixes: nen([CHO]), "/improvement-trials": so([cu]) }); const p = await moPhan("Nên sửa gì trước");
    const nut = await p.findByRole<HTMLButtonElement>("button", { name: /^Thử việc này/ }); await waitFor(() => expect(nut.disabled).toBe(false));
  });
  it("A1: bốn kết quả, mỗi kết quả một nhãn có chữ; đang thử thì nói đo được mấy ngày, không ra phần trăm", async () => {
    const r = (outcome: Viec["result"]["outcome"], a: string, b: string) => ({ outcome, before: ben(24, a), after: ben(23, b), change_percent: 1, finished: true });
    moKy({ fixes: nen([]), "/improvement-trials": so([viec(5), viec(4, { result: r("better", "8.5", "6.0") }), viec(3, { metric_code: "revenue", result: r("worse", "2000000", "1500000") }), viec(2, { metric_code: "dish_quantity", dish_name: "Giò", menu_item_id: 1, result: r("same", "9.0", "9.2") }),
      viec(1, { result: { outcome: "trying", before: ben(3, null), after: ben(28, null), change_percent: null, finished: true } })]) });
    const p = await moPhan("Đã thử gì, kết quả ra sao"); await p.findByText("Việc 5");
    const xem = () => dongCuaDs(p.getByRole("list", { name: "Đã thử gì" })).map((x) => x!.replaceAll(/\s/g, " "));
    expect(xem()).toEqual(["Việc 5Đang thửTừ Thứ Năm 01/10. Phút chờ món giờ đông: đang là 8,5 phút. Đo được 24 ngày trước, 0 ngày sau, cần 14 ngày mỗi bên.Ẩn", "Việc 4Có tác dụngTừ Thứ Năm 01/10. Phút chờ món giờ đông: 8,5 phút thành 6 phút sau 23 ngày bán.Ẩn",
      "Việc 3Kém điTừ Thứ Năm 01/10. Tiền bán mỗi ngày: 2.000.000 đ thành 1.500.000 đ sau 23 ngày bán.Ẩn", "Việc 2Chưa thấy khácTừ Thứ Năm 01/10. Giò mỗi ngày: 9 suất thành 9,2 suất sau 23 ngày bán.Ẩn",
      "Việc 1Chưa đủ sốTừ Thứ Năm 01/10. Phút chờ món giờ đông: chưa đo được. Đo được 3 ngày trước, 28 ngày sau, cần 14 ngày mỗi bên.Ẩn"]);
    expect(p.getByText(/Hai thứ đổi cùng lúc thì không biết nhờ việc nào/)).toBeTruthy();
    fireEvent.click(p.getByRole("button", { name: "Gọn" })); expect(xem()).toHaveLength(5); expect(xem()[1]).toBe("Việc 4Có tác dụng");
    fireEvent.click(p.getByRole("button", { name: "Danh sách" })); expect(xem()[1]).toBe("Việc 4Có tác dụng Từ Thứ Năm 01/10Ẩn");
  });
  it("A1: form bắt buộc có việc; mất phản hồi thì nói chưa rõ, bấm lại gửi đúng dấu cũ nên không ra hai dòng; sửa chữ thì dấu mới", async () => {
    const m = mayChu(1); moKy({ fixes: nen([]), "/improvement-trials": m.cua });
    const p = await moPhan("Ghi một việc muốn thử"), o = p.getByLabelText<HTMLTextAreaElement>("Việc định thử"), luu = p.getByRole("button", { name: "Bắt đầu thử từ hôm nay" });
    fireEvent.change(o, { target: { value: "   " } }); fireEvent.click(luu);
    expect((await p.findByRole("alert")).textContent).toBe("Ghi việc định thử trước khi lưu."); expect(document.activeElement).toBe(o); expect(o.getAttribute("aria-invalid")).toBe("true"); expect(m.nhan).toHaveLength(0);
    fireEvent.change(o, { target: { value: "Treo biển giò" } }); fireEvent.change(p.getByLabelText("Đo bằng số nào"), { target: { value: "revenue" } }); fireEvent.click(luu);
    await waitFor(() => expect(p.getByRole("alert").textContent).toMatch(/^Chưa rõ đã lưu chưa/)); expect(o.value).toBe("Treo biển giò");
    fireEvent.click(p.getByRole("button", { name: "Bắt đầu thử từ hôm nay" })); await p.findByRole("status");
    expect(o.value).toBe(""); expect(m.ds).toHaveLength(1); expect(m.nhan).toHaveLength(2); expect(m.nhan[0]).toEqual(m.nhan[1]); expect(m.nhan[0]).toMatchObject({ body: "Treo biển giò", metric_code: "revenue" });
    fireEvent.change(o, { target: { value: "Treo biển giò" } }); fireEvent.click(p.getByRole("button", { name: "Bắt đầu thử từ hôm nay" })); await waitFor(() => expect(m.nhan).toHaveLength(3));
    expect(m.nhan[2].submission_code).not.toBe(m.nhan[1].submission_code);
  });
  it("A2: ẩn thì hỏi lại; bấm Giữ lại thì không gửi gì", async () => {
    const an: string[] = [], ds = [viec(9), viec(8)];
    moKy({ fixes: nen([]), "/improvement-trials": () => ({ status: 200, body: so(ds) }), "/improvement-trials/9/hiding": () => { an.push("9"); return { status: 200, body: ds.shift() }; } });
    const p = await moPhan("Đã thử gì, kết quả ra sao"); fireEvent.click(await p.findByRole("button", { name: "Ẩn việc: Việc 9" }));
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Ẩn việc này khỏi sổ?" })).getByRole("button", { name: "Giữ lại" })); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull()); expect(an).toHaveLength(0);
    fireEvent.click(p.getByRole("button", { name: "Ẩn việc: Việc 9" })); fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Ẩn việc này" }));
    await waitFor(() => expect(p.queryByText("Việc 9")).toBeNull()); expect(an).toEqual(["9"]); expect(p.getByText("Việc 8")).toBeTruthy();
  });
  it("cửa việc nên sửa lỗi thì sổ và form vẫn dùng được; chưa đọc được sổ thì không cho thử gợi ý", async () => {
    moKy({ "/improvement-trials": so([viec(1)]) }); expect(await (await moPhan("Đã thử gì, kết quả ra sao")).findByText("Việc 1")).toBeTruthy();
    expect(await (await moPhan("Nên sửa gì trước")).findByText(/Chưa đọc được việc nên sửa/)).toBeTruthy();
    cleanup(); moKy({ fixes: nen([CHO]) }); const p = await moPhan("Nên sửa gì trước");
    expect((await p.findByRole<HTMLButtonElement>("button", { name: /^Thử việc này/ })).disabled).toBe(true);
  });
  it("TKY-25 A3: chỗ dễ khựng lại nói theo việc, chỉ nêu điều có số; lãi thiếu số thì không nói mất bao nhiêu", async () => {
    const r = (p: Partial<K["OwnerPeriodRisk"]> & Pick<K["OwnerPeriodRisk"], "code">): K["OwnerPeriodRisk"] => ({ station_codes: [], name: null, percent: null, rise_percent: null, amount_vnd: null, monthly_vnd: null, ...p });
    const RUI = [r({ code: "one_person_station", station_codes: ["trang_banh"], amount_vnd: 1_500_000 }), r({ code: "top_supply", name: "Gạo", percent: 41, rise_percent: 10, amount_vnd: 300_000 }), r({ code: "weekend", percent: 38 }), r({ code: "closure", monthly_vnd: 9_000_000 })];
    moKy({ fixes: nen([], RUI) }); let p = await moPhan("Chỗ quán dễ khựng lại"); await p.findByRole("list");
    expect(p.getAllByRole("listitem").map((x) => x.textContent!.replace(/\s/g, " "))).toEqual([
      "Người làm việc tráng bánh nghỉChỉ một người làm được: tráng bánh. Nghỉ một ngày thì cả ngày bán 1,5 tr dễ bị ảnh hưởng.Phòng sẵn: cho thêm một người học việc này lúc quán vắng.",
      "Gạo lên giá hoặc hết hàngGạo chiếm 41% tiền nguyên liệu. Lên 10% thì 30 ngày bán lãi bớt 300.000 đ.Phòng sẵn: có sẵn số của thêm một mối gạo.",
      "Cuối tuần gặp mưa toThứ Bảy và Chủ nhật mang về 38% tiền bán.Phòng sẵn: hôm ấy báo khách quen là quán vẫn nhận giao.",
      "Phải đóng cửa dài ngàyCác khoản trả theo tháng vẫn hết 9,0 tr một tháng.Phòng sẵn: để riêng ít nhất 9,0 tr, chỉ dùng khi quán phải nghỉ."]);
    cleanup(); moKy({ fixes: nen([]) }); p = await moPhan("Chỗ quán dễ khựng lại"); expect(await p.findByText("Kỳ này chưa đủ số để nói chỗ nào dễ khựng lại.")).toBeTruthy();
  });
});
