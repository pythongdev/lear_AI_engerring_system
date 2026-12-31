// Test trang Menu & giá (P4-05, viết lại ở SMN-11 vì trang thành một bảng). Giữ từ P4-05: mọi số tiền là số backend trả, màn không cộng, không
// nhân (ADR-086, ADR-102 điểm 3); đổi giá bắt lý do; ghi xong đọc lại, không ghi tay cache; lời từ chối gắn đúng ô; bấm hai lần gửi một lệnh.
// Thêm: bảng đủ món lẻ và combo, cột gom theo giá thật, nhân có giá riêng thành một dòng; ngừng bán, đổi số lượng, đổi phụ thu không còn ở đây.
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import { dongGiaMon } from "../_components/gia-theo-nhan";
import Page from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/menu-gia", useSearchParams: () => new URLSearchParams() }));
afterEach(() => { cleanup(); window.history.replaceState(null, "", "/"); });

type Menu = components["schemas"]["Menu"];
type Nhom = components["schemas"]["MenuOptionGroup"];
const nhom = (id: number, option_group_name: string, prerequisite_option_ids: number[], options: [number, string, boolean][]): Nhom => ({ option_group_id: id, option_group_name, prerequisite_option_ids,
  options: options.map(([menu_option_id, option_name, is_default]) => ({ menu_option_id, option_name, is_default })) });
const luong = nhom(2, "Lượng nhân", [3, 5, 6], [[8, "Thường", true], [9, "Nhiều nhân", false]]);
const nhan = nhom(1, "Nhân", [], [[1, "Chay", false], [3, "Thịt", true], [5, "Mộc nhĩ", false]]);
const nhanTom = nhom(1, "Nhân", [], [[1, "Chay", false], [3, "Thịt", true], [5, "Mộc nhĩ", false], [6, "Tôm", false]]);
const gia = (option_ids: number[], unit_price_vnd: number) => ({ option_ids, unit_price_vnd });
const baGia = [gia([1], 3000), gia([3, 8], 4000), gia([3, 9], 5000), gia([5, 8], 4000), gia([5, 9], 5000)];
const suat = (menu_item_id: number, item_name: string, quantity: number, option_groups: Nhom[], muc: [number, number][] = []) => ({ menu_item_id, item_name, quantity, option_groups, surcharges: muc.map(([menu_option_id, surcharge_vnd]) => ({ menu_option_id, surcharge_vnd })) });
const menuMau: Menu = { categories: [], items: [
  { menu_item_id: 1, item_name: "Bánh cuốn", option_groups: [nhan, luong], prices: baGia, menu_category_id: 1 },
  { menu_item_id: 2, item_name: "Giò", option_groups: [], prices: [gia([], 9000)], menu_category_id: 1 },
  { menu_item_id: 4, item_name: "Canh", option_groups: [nhom(3, "Rau", [], [[20, "Ít rau", true], [21, "Nhiều rau", false]])], prices: [gia([20], 0), gia([21], 0)], menu_category_id: 1 },
], combos: [{ menu_combo_id: 7, name: "Suất giò", price_vnd: 21000, image_url: null, items: [suat(1, "Bánh cuốn", 4, [nhan, luong], [[3, 1000], [5, 1000], [9, 1000]]), suat(2, "Giò", 1, [])] }] };
const tp = (id: number, component_name: string, quantity: number, base_price_vnd: number, takes_filling = true) => ({ menu_component_id: id, component_name, quantity, takes_filling, base_price_vnd, station_codes: ["gap_banh"] });
const danhMucMau = { categories: [{ menu_category_id: 1, name: "Món lẻ", hidden_at: null, items: [
  { menu_item_id: 1, item_name: "Bánh cuốn", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", image_url: null, components: [tp(101, "Bánh cuốn", 1, 3000)] },
  { menu_item_id: 2, item_name: "Giò", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", image_url: null, components: [tp(103, "Giò", 1, 8000, false), tp(104, "Hành phi", 1, 1000, false)] },
  { menu_item_id: 4, item_name: "Canh", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", image_url: null, components: [tp(105, "Canh", 1, 0, false)] }] }], uncategorized_items: [] };
const comboMau = { combos: [{ menu_combo_id: 7, name: "Suất giò", price_vnd: 21000, image_url: null, price_set_at: "2026-11-02T01:00:00Z", first_sold_at: "2026-09-01T00:00:00Z", hidden_at: null, items: [
  { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 4, discontinued: false, surcharges: [], detached_option_groups: [] }, { menu_item_id: 2, item_name: "Giò", quantity: 1, discontinued: false, surcharges: [], detached_option_groups: [] }] }] };
const nhomMau = { option_groups: [{ option_group_id: 1, name: "Nhân", chooses_filling: true, menu_item_ids: [1], prerequisite_option_ids: [], options: [
  { menu_option_id: 1, name: "Chay", surcharge_vnd: 0, is_default: false, hidden_at: null }, { menu_option_id: 3, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null },
  { menu_option_id: 5, name: "Mộc nhĩ", surcharge_vnd: 1000, is_default: false, hidden_at: null }, { menu_option_id: 6, name: "Tôm", surcharge_vnd: 7000, is_default: false, hidden_at: "2026-10-18T02:00:00Z" }] }] };
type TraLoi = { status: number; body?: unknown };
// Số cố ý không suy được từ nhau: màn phải bày đúng số này.
const GIA_COMBO = [25100, 21200, 29300, 33400, 37500];
const khongCo: Menu = { categories: [], items: [], combos: [] };
function moTrang(x: { menu?: Menu; chuaBan?: Menu; gia?: TraLoi; ghi?: (g: GoiDen) => TraLoi; doc?: (g: GoiDen, query: URLSearchParams) => TraLoi | undefined } = {}) {
  return voiBackend(<Page />, (g, query) => {
    const rieng = x.doc?.(g, query); if (rieng) return rieng;
    if (g.path === "/price-quotes") return x.gia ?? { status: 200, body: { total_vnd: 0, lines: (g.body as { lines: unknown[] }).lines.map((_, i) => ({ line_total_vnd: GIA_COMBO[i] })) } };
    if (g.method !== "GET") return x.ghi ? x.ghi(g) : { status: 599, body: { code: "x" } };
    const body = { "/menu": x.menu ?? menuMau, "/menu-drafts": x.chuaBan ?? khongCo, "/menu-categories": danhMucMau, "/menu-combos": comboMau, "/option-groups": nhomMau, "/menu-combos/surcharge-suggestions": { items: [] }, "/menu-combos/price-reviews": { reviews: [] }, "/price-changes": { changes: [], next_before_id: null },
      "/order-intake/status": { accepting_orders: false, reason: "outside_selling_hours", read_at: "2026-12-30T06:00:00Z", delivery_deferred: false } }[g.path];
    return body ? { status: 200, body } : { status: 599, body: { code: "x" } };
  });
}
const bang = async (ten: string) => (await screen.findByRole("table", { name: ten }));
const dong = (t: HTMLElement) => within(t).getAllByRole("row").map((r) => [...r.children].map((o) => o.textContent));
const ghiDi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET" && x.path !== "/price-quotes");
const go = (f: HTMLElement, o: RegExp | string, chu: string) => fireEvent.change(within(f).getByLabelText(o), { target: { value: chu } });
async function moMon(ten: string) { fireEvent.click(within(await bang("Món lẻ")).getByRole("button", { name: ten })); return screen.findByRole("dialog"); }

describe("Menu & giá — bảng", () => {
  it("mỗi món lẻ và combo một dòng, đúng số backend, một giá và không tính tiền nói bằng chữ (A1)", async () => {
    const goi = moTrang();
    expect(dong(await bang("Món lẻ"))).toEqual([["Tên", "Chay", "Thịt", "Nhiều nhân"], ["Bánh cuốn", "3.000", "4.000", "5.000"], ["Giò", "9.000 một giá"], ["Canh", "không tính tiền"]]);
    await waitFor(async () => expect(dong(await bang("Combo"))).toEqual([["Tên", "Chay", "Thịt", "Nhiều nhân"], ["Suất giò", "21.200", "25.100", "29.300"]]));
    expect(goi.filter((g) => g.path === "/price-quotes")).toHaveLength(1);
  });
  it("món chưa bán đứng bảng riêng, giá từ GET /menu-drafts, chạm là đổi được giá gốc trước khi bán (SMN-14)", async () => {
    moTrang({ menu: { ...menuMau, items: menuMau.items.slice(1) }, chuaBan: { ...khongCo, items: [menuMau.items[0]] } });
    const t = await screen.findByRole("table", { name: "Món chưa bán" });
    expect(dong(t).slice(1)).toEqual([["Bánh cuốn", "3.000", "4.000", "5.000"]]);
    expect((await bang("Món lẻ")).textContent).not.toContain("Bánh cuốn");
    fireEvent.click(within(t).getByRole("button", { name: "Bánh cuốn" }));
    expect(within(await screen.findByRole("dialog")).getByRole("form", { name: "Đổi giá gốc Bánh cuốn" })).toBeTruthy();
  });
  it("đổi giá gốc lúc quán đang bán thì nói lượt đã gọi giữ giá cũ; ngoài giờ thì không nhắc (SMN-19, menu-gia.md §4)", async () => {
    const gio = (accepting_orders: boolean, reason: string | null) => ({ doc: (g: GoiDen) => g.path === "/order-intake/status" ? { status: 200, body: { accepting_orders, reason, read_at: "2026-12-30T02:00:00Z", delivery_deferred: false } } : undefined });
    moTrang(gio(true, null));
    expect(await within(await moMon("Bánh cuốn")).findByText(/Lượt gọi sau khi lưu tính giá mới, lượt đã gọi giữ giá cũ/)).toBeTruthy();
    cleanup();
    moTrang(gio(false, "outside_selling_hours"));
    const d = await moMon("Bánh cuốn");
    await within(d).findByText(/Không đổi theo/); await new Promise((r) => setTimeout(r, 30));
    expect(within(d).queryByText(/Quán đang bán/)).toBeNull();
  });
  it("nhân có giá riêng thêm một dòng ở cả món lẻ và combo, nhân cùng giá thì gom (A2)", async () => {
    const tom = { ...menuMau, items: [{ ...menuMau.items[0], option_groups: [nhanTom, luong], prices: [...baGia, gia([6, 8], 6000), gia([6, 9], 7500)] }],
      combos: [{ ...menuMau.combos[0], items: [suat(1, "Bánh cuốn", 4, [nhanTom, luong], [[3, 1000], [5, 1000], [6, 3000]])] }] };
    const goi = moTrang({ menu: tom });
    expect(dong(await bang("Món lẻ")).slice(1)).toEqual([["Bánh cuốn", "3.000", "4.000", "5.000"], ["Bánh cuốn, Tôm", "–", "6.000", "7.500"]]);
    await waitFor(async () => expect(dong(await bang("Combo")).slice(1)).toEqual([["Suất giò", "21.200", "25.100", "29.300"], ["Suất giò, Tôm", "–", "33.400", "37.500"]]));
    const lines = (goi.find((g) => g.path === "/price-quotes")!.body as { lines: { portions: { option_ids: number[] }[] }[] }).lines;
    expect(lines.map((l) => l.portions[0].option_ids)).toEqual([[3, 8], [1], [3, 9], [6, 8], [6, 9]]);
  });
  it("không giá nào bị giấu: mọi giá của GET /menu có mặt trong các dòng, kể cả nhóm thứ ba có cộng tiền", () => {
    const them = nhom(9, "Thêm", [], [[30, "Không", true], [31, "Trứng", false]]);
    const prices = [gia([1, 30], 3000), gia([3, 8, 30], 4000), gia([3, 9, 30], 5000), gia([1, 31], 6100), gia([3, 8, 31], 7200), gia([3, 9, 31], 8300)];
    const d = dongGiaMon({ option_groups: [nhom(1, "Nhân", [], [[1, "Chay", false], [3, "Thịt", true]]), luong, them], prices });
    expect(d.map((x) => x.ten)).toEqual(["", "Trứng"]);
    expect(d.flatMap((x) => Object.values(x.gia)).sort()).toEqual(prices.map((p) => p.unit_price_vnd).sort());
  });
  it("đọc giá combo hỏng: còn giá đặt và một câu nói rõ; đọc menu hỏng: không bảng nào", async () => {
    moTrang({ gia: { status: 500, body: { code: "internal_error" } } });
    await waitFor(async () => expect(dong(await bang("Combo")).slice(1)).toEqual([["Suất giò", "21.000 giá đặt"]]));
    expect(screen.getByText("Chưa đọc được giá theo nhân của combo, bảng đang hiện giá đặt.")).toBeTruthy();
    cleanup();
    moTrang({ doc: (g) => g.path === "/menu" ? { status: 500, body: { code: "internal_error" } } : undefined });
    expect(await screen.findByText(/Chưa đọc được menu\. Hãy thử đọc lại/)).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });
  it("phụ thu gom theo mức, bỏ mức 0đ và lựa chọn đã ẩn, sửa thì sang Topping", async () => {
    moTrang();
    const s = await screen.findByRole("region", { name: "Phụ thu món lẻ" });
    await waitFor(() => expect(within(s).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Thịt, Mộc nhĩ+1.000đ"]));
    expect(within(s).getByRole("link", { name: "Sửa ở Topping" }).getAttribute("href")).toBe("/chu-quan/topping");
  });
  it("mỗi việc còn đúng một chỗ bấm: ngừng bán, đổi số lượng ở Sản phẩm, đổi phụ thu ở Topping (A4)", async () => {
    moTrang(); await bang("Món lẻ");
    expect(screen.queryByRole("button", { name: /Ngừng bán|Đổi số lượng|Đổi phụ thu|Thêm món|Xoá/ })).toBeNull();
    const thuMuc = "src/app/chu-quan/_components/";
    const chua = (hook: string) => readdirSync(thuMuc).filter((f) => f.endsWith(".tsx") && new RegExp(`\\b${hook}\\(`).test(readFileSync(thuMuc + f, "utf8")));
    expect(chua("useNgungBan")).toEqual(["form-ngung-ban.tsx"]);
    expect(chua("useLuuThanhPhan")).toEqual(["form-bep-lam.tsx"]);
    expect(chua("useDoiMuc")).toEqual(["ngan-lua-chon.tsx"]);
    const goi = (f: string) => readdirSync(thuMuc).filter((x) => x.endsWith(".tsx") && readFileSync(thuMuc + x, "utf8").includes(`"./${f}"`));
    expect(goi("hop-thoai-sua-co-ly-do")).toEqual([]);
  });
});

describe("Menu & giá — đổi giá", () => {
  it("món một thành phần: mở thẳng ô giá, nêu combo giữ giá cũ; giá trùng không gửi; lưu gửi đúng thân rồi đọc lại (A3)", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: {} }) });
    const f = within(await moMon("Bánh cuốn")).getByRole("form", { name: "Đổi giá gốc Bánh cuốn" });
    expect(await within(f).findByText("Suất giò, đang bán 21.000đ")).toBeTruthy();
    go(f, "Lý do", " Bột lên giá "); fireEvent.submit(f);
    expect(await within(f).findByText("Giá này đang dùng rồi, chưa đổi gì.")).toBeTruthy();
    expect(ghiDi(goi)).toHaveLength(0);
    go(f, /^Giá gốc/, "3500"); fireEvent.submit(f); fireEvent.submit(f);
    expect(await screen.findByText("Đã đổi giá gốc Bánh cuốn.")).toBeTruthy();
    expect(ghiDi(goi)).toEqual([{ method: "PUT", path: "/menu-components/101/base-price", body: { base_price_vnd: 3500, reason: "Bột lên giá" } }]);
    expect(goi.filter((g) => g.path === "/menu")).toHaveLength(2);
    expect(goi.filter((g) => g.path === "/menu-categories").length).toBeGreaterThan(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("món nhiều thành phần thì chọn thành phần trước (A3)", async () => {
    moTrang();
    const d = await moMon("Giò");
    expect(within(d).queryByRole("form")).toBeNull();
    fireEvent.click(await within(d).findByLabelText("1 Hành phi, đang 1.000đ một phần"));
    expect(within(d).getByRole("form", { name: "Đổi giá gốc Hành phi" })).toBeTruthy();
  });
  it("giá gấp đôi: bấm lưu lần đầu chỉ hỏi, bấm lần nữa mới gửi; thiếu lý do không gửi", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: {} }) });
    const f = within(await moMon("Bánh cuốn")).getByRole("form");
    go(f, /^Giá gốc/, "30000"); fireEvent.submit(f);
    expect(await within(f).findByText("Nhập lý do.")).toBeTruthy();
    go(f, "Lý do", "x"); fireEvent.submit(f);
    expect((await within(f).findByRole("alert")).textContent).toContain("từ gấp đôi trở lên");
    expect(ghiDi(goi)).toHaveLength(0);
    fireEvent.submit(f);
    await waitFor(() => expect(ghiDi(goi)).toHaveLength(1));
  });
  it.each([
    [{ status: 422, body: { code: "invalid_request", field: "base_price_vnd" } }, "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại."],
    [{ status: 404, body: { code: "menu_component_not_found" } }, "Dữ liệu không còn. Đang đọc lại menu."],
    [{ status: 403, body: { code: "owner_only" } }, "Chỉ chủ quán được sửa menu và giá."],
  ])("bị từ chối thì nói đúng lý do, giữ chữ đã gõ (%#)", async (tra, loi) => {
    const goi = moTrang({ ghi: () => tra });
    const f = within(await moMon("Bánh cuốn")).getByRole("form");
    go(f, /^Giá gốc/, "3500"); go(f, "Lý do", "x"); fireEvent.submit(f);
    expect(await within(f).findByText(loi)).toBeTruthy();
    expect(within(f).getByLabelText(/^Giá gốc/).getAttribute("aria-invalid")).toBe(String(tra.status === 422));
    expect((within(f).getByLabelText(/^Giá gốc/) as HTMLInputElement).value).toBe("3500");
    expect(ghiDi(goi)).toHaveLength(1);
  });
  it("ghi xong mà đọc lại lỗi: nói đã đổi nhưng chưa đọc lại được", async () => {
    let daGhi = false;
    moTrang({ ghi: () => { daGhi = true; return { status: 200, body: {} }; }, doc: (g) => daGhi && g.path === "/menu" ? { status: 500, body: { code: "internal_error" } } : undefined });
    const f = within(await moMon("Bánh cuốn")).getByRole("form");
    go(f, /^Giá gốc/, "3500"); go(f, "Lý do", "x"); fireEvent.submit(f);
    expect(await screen.findByText(/Đã đổi giá gốc Bánh cuốn nhưng chưa đọc lại được/)).toBeTruthy();
  });
  it("chạm combo mở Sửa combo; từ Sản phẩm sang thì mở đúng ngăn đổi giá, một lần", async () => {
    moTrang();
    await waitFor(async () => fireEvent.click(within(await bang("Combo")).getByRole("button", { name: "Suất giò" })));
    expect(await screen.findByRole("dialog", { name: "Sửa Suất giò" })).toBeTruthy();
    cleanup(); await new Promise((r) => setTimeout(r, 30));
    window.history.replaceState(null, "", "/chu-quan/menu-gia#mon-2");
    moTrang();
    expect(await screen.findByRole("dialog", { name: "Đổi giá gốc, Giò" })).toBeTruthy();
    expect(window.location.hash).toBe("");
  });
});

describe("Combo cần xem lại giá (SMN-15)", () => {
  type LyDo = components["schemas"]["MenuComboPriceReviewReason"];
  const lyDo = (x: Partial<LyDo> & Pick<LyDo, "kind">): LyDo => ({ name: null, item_name: null, from_vnd: null, to_vnd: null, from_quantity: null, to_quantity: null, changed_at: "2026-12-30T02:00:00Z", ...x });
  const nhac = (menu_combo_id: number, name: string, reasons: LyDo[], review_code = `dau-${menu_combo_id}`) => ({ menu_combo_id, name, price_vnd: 21000, review_code, reasons });
  const giaGoc = lyDo({ kind: "component_price", name: "Giò", from_vnd: 8000, to_vnd: 9000 });
  /** Backend giả giữ danh sách như sổ thật: giữ giá thì combo rời danh sách, hoàn tác thì về lại. */
  function moNhac(dau: ReturnType<typeof nhac>[], x: { gioBan?: boolean; ghi?: (g: GoiDen) => TraLoi | undefined } = {}) {
    let giu: number[] = [];
    const goi = moTrang({ doc: (g) => g.path === "/menu-combos/price-reviews" ? { status: 200, body: { reviews: dau.filter((c) => !giu.includes(c.menu_combo_id)) } }
      : g.path === "/order-intake/status" && x.gioBan ? { status: 200, body: { accepting_orders: true, reason: null, read_at: "2026-12-30T02:00:00Z", delivery_deferred: false } } : undefined,
      ghi: (g) => { const rieng = x.ghi?.(g); if (rieng) return rieng; const id = Number(g.path.split("/")[2]);
        giu = g.path.endsWith("/undoing") ? giu.filter((y) => y !== id) : [...giu, id]; return { status: 201, body: { menu_combo_price_decision_id: 55 } }; } });
    return goi;
  }
  const khoi = () => screen.findByRole("region", { name: "Combo cần xem lại giá" });
  const nut = (k: HTMLElement, name: string) => within(k).getByRole<HTMLButtonElement>("button", { name });
  afterEach(() => vi.useRealTimers());

  it("nói vì sao, từ bao nhiêu thành bao nhiêu; ba combo đầu, còn lại bấm xem đủ (A1)", async () => {
    moNhac([nhac(7, "Suất giò", [lyDo({ kind: "unhidden" }), giaGoc, lyDo({ kind: "option_surcharge", name: "Thịt", from_vnd: 1500, to_vnd: 1000 })]),
      nhac(8, "Suất trứng", [lyDo({ kind: "component_quantity", name: "Hành phi", item_name: "Giò", from_quantity: 0, to_quantity: 2 })]),
      nhac(9, "Đầy đủ", [lyDo({ kind: "component_quantity", name: "Bánh", item_name: "Bánh cuốn", from_quantity: 1, to_quantity: 3 })]), nhac(10, "Suất bốn", [lyDo({ kind: "component_quantity", name: "Giò", item_name: "Bánh cuốn", from_quantity: 1, to_quantity: 0 })])]);
    const k = await khoi();
    expect(within(k).getByRole("heading").textContent).toBe("4 combo cần xem lại giá");
    for (const chu of ["Vừa hiện lại, giá có thể đã cũ", "Giá gốc Giò từ 8.000đ lên 9.000đ", "Phụ thu món lẻ của Thịt từ 1.500đ xuống 1.000đ", "Giò có thêm 2 Hành phi", "Bánh cuốn: Bánh từ 1 thành 3 phần"]) expect(within(k).getByText(chu)).toBeTruthy();
    expect(within(k).queryByText(/Suất bốn/)).toBeNull();
    fireEvent.click(nut(k, "Xem đủ 4 combo"));
    expect(within(k).getByText(/Suất bốn/)).toBeTruthy();
    expect(within(k).getByText("Bánh cuốn đã gỡ Giò")).toBeTruthy(); // SMN-17 A8
  });
  it("không có gì để nhắc thì không có khối; đọc hỏng thì nói (A5)", async () => {
    moNhac([]); await bang("Combo");
    expect(screen.queryByRole("region", { name: "Combo cần xem lại giá" })).toBeNull();
    cleanup();
    moTrang({ doc: (g) => g.path === "/menu-combos/price-reviews" ? { status: 500, body: { code: "internal_error" } } : undefined });
    expect(await screen.findByText("Chưa đọc được danh sách combo cần xem lại giá.")).toBeTruthy();
  });
  it("Giữ giá cũ gửi đúng dấu, bấm hai lần gửi một; hoàn tác được trong tám giây, về lại danh sách (A3, A4)", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const goi = moNhac([nhac(7, "Suất giò", [giaGoc])]);
    const k = await khoi(), giu = nut(k, "Giữ giá cũ Suất giò");
    fireEvent.click(giu); fireEvent.click(giu);
    expect(await within(k).findByText("Suất giò giữ giá 21.000đ.")).toBeTruthy();
    expect(ghiDi(goi).map((g) => [g.method, g.path, g.body])).toEqual([["POST", "/menu-combos/7/price-keeping", { review_code: "dau-7" }]]);
    expect(within(k).queryByRole("button", { name: "Giữ giá cũ Suất giò" })).toBeNull();
    fireEvent.click(nut(k, "Hoàn tác giữ giá Suất giò"));
    await waitFor(() => expect(nut(k, "Giữ giá cũ Suất giò")).toBeTruthy());
    expect(ghiDi(goi).at(-1)?.path).toBe("/menu-combos/7/price-keeping/55/undoing");
    expect(within(k).queryByText(/giữ giá 21.000đ/)).toBeNull();
    // Giữ lại lần nữa rồi để quá tám giây: nút hoàn tác hết, khối biến mất.
    fireEvent.click(nut(k, "Giữ giá cũ Suất giò"));
    await within(k).findByText("Suất giò giữ giá 21.000đ.");
    vi.advanceTimersByTime(7000);
    expect(nut(k, "Hoàn tác giữ giá Suất giò")).toBeTruthy();
    vi.advanceTimersByTime(2000);
    await waitFor(() => expect(screen.queryByRole("region", { name: "Combo cần xem lại giá" })).toBeNull());
  });
  it("người khác vừa quyết: nói chưa ghi gì, đọc lại danh sách; mất mạng thì nói chưa rõ kết quả (A4)", async () => {
    let lan = 0;
    const goi = moNhac([nhac(7, "Suất giò", [giaGoc])], { ghi: () => ++lan === 1 ? { status: 409, body: { code: "menu_combo_price_review_stale" } } : { status: 500, body: { la: 1 } } });
    const k = await khoi();
    fireEvent.click(nut(k, "Giữ giá cũ Suất giò"));
    expect((await within(k).findByRole("alert")).textContent).toContain("chưa ghi gì");
    await waitFor(() => expect(goi.filter((g) => g.path === "/menu-combos/price-reviews")).toHaveLength(2));
    fireEvent.click(nut(k, "Giữ giá cũ Suất giò"));
    await waitFor(() => expect(within(k).getByRole("alert").textContent).toContain("Chưa xác nhận được kết quả"));
    expect(within(k).queryByRole("button", { name: /Hoàn tác/ })).toBeNull();
  });
  it("hoàn tác gặp mất mạng thì còn nút để bấm lại, quá tám giây kể từ lần bấm mới hết (A4)", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let hong = true;
    const goi = moNhac([nhac(7, "Suất giò", [giaGoc])], { ghi: (g) => g.path.endsWith("/undoing") && hong ? { status: 500, body: { la: 1 } } : undefined });
    const k = await khoi();
    fireEvent.click(nut(k, "Giữ giá cũ Suất giò"));
    await within(k).findByText("Suất giò giữ giá 21.000đ.");
    vi.advanceTimersByTime(6000);
    fireEvent.click(nut(k, "Hoàn tác giữ giá Suất giò"));
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa xác nhận được kết quả");
    vi.advanceTimersByTime(6000);
    hong = false; fireEvent.click(nut(k, "Hoàn tác giữ giá Suất giò"));
    await waitFor(() => expect(nut(k, "Giữ giá cũ Suất giò")).toBeTruthy());
    expect(ghiDi(goi).filter((g) => g.path.endsWith("/undoing"))).toHaveLength(2);
  });
  it("hoàn tác treo quá tám giây rồi mới mất mạng: nút vẫn còn (A4)", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let treo = false;
    moNhac([nhac(7, "Suất giò", [giaGoc])], { ghi: (g) => { if (!g.path.endsWith("/undoing")) return undefined; vi.advanceTimersByTime(9000); treo = true; return { status: 500, body: { la: 1 } }; } });
    const k = await khoi();
    fireEvent.click(nut(k, "Giữ giá cũ Suất giò"));
    await within(k).findByText("Suất giò giữ giá 21.000đ.");
    fireEvent.click(nut(k, "Hoàn tác giữ giá Suất giò"));
    while (!treo) await act(async () => { await Promise.resolve(); }); // chờ bằng findBy thì chính nó hết giờ theo đồng hồ giả
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa xác nhận được kết quả");
    expect(nut(k, "Hoàn tác giữ giá Suất giò")).toBeTruthy();
  });
  it("Sửa giá mở ngăn Sửa combo; giữa giờ bán thì khoá và nói giờ, giữ giá cũ vẫn bấm được (A3)", async () => {
    moNhac([nhac(7, "Suất giò", [giaGoc])]);
    await waitFor(async () => expect(nut(await khoi(), "Sửa giá Suất giò").disabled).toBe(false));
    fireEvent.click(nut(await khoi(), "Sửa giá Suất giò"));
    expect((await screen.findByRole("dialog")).textContent).toContain("Sửa Suất giò");
    cleanup();
    moNhac([nhac(7, "Suất giò", [giaGoc])], { gioBan: true });
    const k = await khoi();
    await waitFor(() => expect(nut(k, "Sửa sau 11:00 Suất giò").disabled).toBe(true));
    expect(nut(k, "Giữ giá cũ Suất giò").disabled).toBe(false);
  });
});

describe("Menu & giá — các lần đổi trước (SMN-16)", () => {
  const lan = (price_change_id: number, from_vnd: number, to_vnd: number, reason: string) => ({ price_change_id, from_vnd, to_vnd, reason, person_name: "Bà Thanh", changed_at: "2026-12-30T01:05:00Z" });
  const phan = async () => within(await within(await screen.findByRole("dialog")).findByRole("region", { name: "Các lần đổi trước" }));
  it("bày giá cũ, giá mới, lý do, người, giờ Việt Nam; Xem thêm nối trang sau, hết thì mất nút (A1)", async () => {
    const hoi: string[] = [];
    moTrang({ doc: (g, query) => {
      if (g.path !== "/price-changes") return undefined;
      hoi.push(query.toString());
      return { status: 200, body: query.get("before_id") === "8" ? { changes: [lan(5, 2000, 2500, "Mở quán")], next_before_id: null }
        : { changes: [lan(9, 2700, 3000, "Bột lên giá"), lan(8, 2500, 2700, "Gạo lên")], next_before_id: 8 } };
    } });
    await moMon("Bánh cuốn");
    const p = await phan();
    expect((await p.findAllByRole("listitem")).map((x) => x.textContent)).toEqual(["2.700đ thành 3.000đBột lên giá30/12/2026, 08:05, Bà Thanh", "2.500đ thành 2.700đGạo lên30/12/2026, 08:05, Bà Thanh"]);
    fireEvent.click(p.getByRole("button", { name: "Xem thêm" }));
    await waitFor(() => expect(p.getAllByRole("listitem")).toHaveLength(3));
    expect(p.queryByRole("button")).toBeNull();
    expect(hoi).toEqual(["kind=component&target_id=101", "kind=component&target_id=101&before_id=8"]);
  });
  it("chưa đổi lần nào thì nói vậy; đọc hỏng thì nói và cho đọc lại, form đổi giá vẫn dùng được (A3)", async () => {
    let hong = true;
    moTrang({ doc: (g) => hong && g.path === "/price-changes" ? { status: 500, body: { code: "internal_error" } } : undefined });
    const f = await moMon("Bánh cuốn"), p = await phan();
    expect(await p.findByText("Chưa đọc được các lần đổi trước.")).toBeTruthy();
    expect(within(f).getByRole("form")).toBeTruthy();
    hong = false; fireEvent.click(p.getByRole("button", { name: "Đọc lại" }));
    expect(await p.findByText("Chưa đổi giá lần nào.")).toBeTruthy();
  });
  it("đổi giá xong mở lại ngăn thì thấy lần vừa đổi, không phải bản cũ (A5)", async () => {
    let daGhi = false;
    moTrang({ ghi: () => { daGhi = true; return { status: 200, body: {} }; }, doc: (g) => g.path !== "/price-changes" ? undefined : { status: 200, body: { changes: daGhi ? [lan(9, 3000, 3500, "x")] : [], next_before_id: null } } });
    const f = within(await moMon("Bánh cuốn")).getByRole("form");
    expect(await (await phan()).findByText("Chưa đổi giá lần nào.")).toBeTruthy();
    go(f, /^Giá gốc/, "3500"); go(f, "Lý do", "x"); fireEvent.submit(f);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await moMon("Bánh cuốn");
    expect(await (await phan()).findByText("3.000đ thành 3.500đ")).toBeTruthy();
  });
});
