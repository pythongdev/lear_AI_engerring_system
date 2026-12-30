// Test trang Menu & giá (P4-05, viết lại ở SMN-11 vì trang thành một bảng). Giữ từ P4-05: mọi số tiền là số backend trả, màn không cộng, không
// nhân (ADR-086, ADR-102 điểm 3); đổi giá bắt lý do; ghi xong đọc lại, không ghi tay cache; lời từ chối gắn đúng ô; bấm hai lần gửi một lệnh.
// Thêm: bảng đủ món lẻ và combo, cột gom theo giá thật, nhân có giá riêng thành một dòng; ngừng bán, đổi số lượng, đổi phụ thu không còn ở đây.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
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
  { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 4, discontinued: false, surcharges: [] }, { menu_item_id: 2, item_name: "Giò", quantity: 1, discontinued: false, surcharges: [] }] }] };
const nhomMau = { option_groups: [{ option_group_id: 1, name: "Nhân", menu_item_ids: [1], prerequisite_option_ids: [], options: [
  { menu_option_id: 1, name: "Chay", surcharge_vnd: 0, is_default: false, hidden_at: null }, { menu_option_id: 3, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null },
  { menu_option_id: 5, name: "Mộc nhĩ", surcharge_vnd: 1000, is_default: false, hidden_at: null }, { menu_option_id: 6, name: "Tôm", surcharge_vnd: 7000, is_default: false, hidden_at: "2026-10-18T02:00:00Z" }] }] };
type TraLoi = { status: number; body?: unknown };
// Số cố ý không suy được từ nhau: màn phải bày đúng số này.
const GIA_COMBO = [25100, 21200, 29300, 33400, 37500];
const khongCo: Menu = { categories: [], items: [], combos: [] };
function moTrang(x: { menu?: Menu; chuaBan?: Menu; gia?: TraLoi; ghi?: (g: GoiDen) => TraLoi; doc?: (g: GoiDen) => TraLoi | undefined } = {}) {
  return voiBackend(<Page />, (g) => {
    const rieng = x.doc?.(g); if (rieng) return rieng;
    if (g.path === "/price-quotes") return x.gia ?? { status: 200, body: { total_vnd: 0, lines: (g.body as { lines: unknown[] }).lines.map((_, i) => ({ line_total_vnd: GIA_COMBO[i] })) } };
    if (g.method !== "GET") return x.ghi ? x.ghi(g) : { status: 599, body: { code: "x" } };
    const body = { "/menu": x.menu ?? menuMau, "/menu-drafts": x.chuaBan ?? khongCo, "/menu-categories": danhMucMau, "/menu-combos": comboMau, "/option-groups": nhomMau, "/menu-combos/surcharge-suggestions": { items: [] },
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
    expect(chua("useDoiSoLuong")).toEqual(["form-bep-lam.tsx"]);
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
