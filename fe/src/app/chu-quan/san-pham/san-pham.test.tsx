// Test hồi quy P4A-04 — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: danh sách món là đúng thứ backend trả từ GET /menu-categories, kể cả món ngừng bán và món chưa xếp; trang không
// cộng, không tính thử giá (ADR-086 — giá món do backend tính từ thành phần) — T-234 (chủ repo 2026-10-23) cho trang bày
// giá đọc từ GET /menu, đúng từng tổ hợp backend trả. T-238 (chủ repo 2026-10-23) thêm ngăn *Cập nhật* mỗi món: đổi tên,
// chuyển danh mục, đổi giá gốc thành phần, ngừng bán — hồi quy I-018 phía FE (mọi lệnh cập nhật mang lý do, thiếu lý do
// không gửi) và I-013 (FE không gửi giá món, chỉ giá gốc chủ quán gõ); ghi chờ backend xác nhận rồi đọc lại, không ghi
// tay cache (ADR-102 điểm 2); lời từ chối có field gắn đúng ô; bấm gửi hai lần chỉ gửi một lệnh (fe-02 §3).
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type MenuCategoryList = components["schemas"]["MenuCategoryList"];
type MenuCategory = components["schemas"]["MenuCategory"];
type Menu = components["schemas"]["Menu"];
type PriceQuote = components["schemas"]["PriceQuote"];

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/chu-quan/san-pham",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

function danhMuc(id: number, name: string, items: MenuCategory["items"]): MenuCategory {
  return {
    menu_category_id: id, name, person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z",
    hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, items,
  };
}

// SMN-01: thành phần của danh sách mang trạm.
function coTram(id: number): MenuCategory["items"][number]["components"] {
  return bangGia(id).lines[0].components.map((c) => ({ ...c, station_codes: c.takes_filling ? ["trang_banh", "gap_banh"] : ["gap_banh"] }));
}
const nhomMau: components["schemas"]["OptionGroupAdmin"][] = [
  { option_group_id: 5, name: "Nhân", chooses_filling: true, menu_item_ids: [11], prerequisite_option_ids: [], options: [
    { menu_option_id: 51, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null }] },
  { option_group_id: 6, name: "Lượng nhân", chooses_filling: false, menu_item_ids: [11], prerequisite_option_ids: [51], options: [
    { menu_option_id: 61, name: "Thường", surcharge_vnd: 0, is_default: true, hidden_at: null }] },
  { option_group_id: 7, name: "Rau", chooses_filling: false, menu_item_ids: [], prerequisite_option_ids: [], options: [
    { menu_option_id: 71, name: "Có rau", surcharge_vnd: 0, is_default: true, hidden_at: null }] },
];

// Cố ý không theo id hay chữ cái: trang giữ thứ tự backend, không tự xếp.
const mau: MenuCategoryList = {
  categories: [
    danhMuc(2, "Bánh cuốn", [
      { menu_item_id: 11, item_name: "Bánh cuốn trứng", components: coTram(11), discontinued: false, first_sold_at: "2026-09-01T00:00:00Z" },
      { menu_item_id: 10, item_name: "Bánh cuốn thịt", components: [], discontinued: true, first_sold_at: "2026-09-01T00:00:00Z" },
    ]),
    danhMuc(1, "Đồ uống", []),
  ],
  uncategorized_items: [{ menu_item_id: 20, item_name: "Chả quế", components: coTram(20), discontinued: false, first_sold_at: "2026-09-01T00:00:00Z" }],
};

// Món ngừng bán (10) không có trong GET /menu; giá là số backend trả, trang không cộng.
const menuMau: Menu = {
  categories: [],
  items: [
    {
      menu_item_id: 11, item_name: "Bánh cuốn trứng",
      option_groups: [{ option_group_id: 5, option_group_name: "Nhân", prerequisite_option_ids: [], options: [
        { menu_option_id: 51, option_name: "Thịt", is_default: true },
        { menu_option_id: 52, option_name: "Chay", is_default: false },
      ] }],
      prices: [{ option_ids: [51], unit_price_vnd: 35000 }, { option_ids: [52], unit_price_vnd: 30000 }], menu_category_id: null,
    },
    { menu_item_id: 20, item_name: "Chả quế", option_groups: [], prices: [{ option_ids: [], unit_price_vnd: 10000 }], menu_category_id: null },
  ],
  combos: [],
};

// Thành phần đọc qua POST /price-quotes như trang Menu & giá (hợp đồng không có đường đọc thành phần riêng).
function bangGia(id: number): PriceQuote {
  const line = id === 11
    ? {
      menu_item_id: 11, item_name: "Bánh cuốn trứng", quantity: 1, unit_price_vnd: 35000, line_total_vnd: 35000,
      components: [
        { menu_component_id: 101, component_name: "Bánh cuốn", quantity: 3, takes_filling: true, base_price_vnd: 10000 },
        { menu_component_id: 102, component_name: "Trứng", quantity: 1, takes_filling: false, base_price_vnd: 5000 },
      ],
      options: [{ menu_option_id: 51, option_group_name: "Nhân", option_name: "Thịt", surcharge_vnd: 0 }],
    }
    : {
      menu_item_id: 20, item_name: "Chả quế", quantity: 1, unit_price_vnd: 10000, line_total_vnd: 10000,
      components: [{ menu_component_id: 103, component_name: "Chả quế", quantity: 1, takes_filling: false, base_price_vnd: 10000 }],
      options: [],
    };
  return { lines: [line], total_vnd: line.line_total_vnd };
}

// Combo 1 đang bán, Combo 2 còn vướng Giò đang ngừng, Combo 3 đã ẩn: cả ba có Bánh cuốn trứng. Combo 4 có Bánh cuốn thịt và Giò, đều ngừng.
const monCombo = (id: number, item_name: string, discontinued = false) => ({ menu_item_id: id, item_name, quantity: 1, discontinued, surcharges: [], detached_option_groups: [] });
const comboMau: components["schemas"]["MenuComboList"] = { combos: ([
  [1, null, [monCombo(11, "Bánh cuốn trứng")]], [2, null, [monCombo(11, "Bánh cuốn trứng"), monCombo(30, "Giò", true)]],
  [3, "2026-12-01T01:00:00Z", [monCombo(11, "Bánh cuốn trứng")]], [4, null, [monCombo(10, "Bánh cuốn thịt", true), monCombo(30, "Giò", true)]],
] as const).map(([id, an, items]) => ({ menu_combo_id: id, name: `Combo ${id}`, price_vnd: 30000, image_url: null, person_id: 1, person_name: "Chủ",
  created_at: "2026-10-16T01:00:00Z", price_set_at: "2026-10-16T01:00:00Z", first_sold_at: "2026-09-01T00:00:00Z", hidden_at: an, hidden_by_person_id: null, hidden_by_name: null, items: [...items] })) };

type TraLoi = { status: number; body?: unknown };
function moTrang(tl: { combo?: TraLoi; gio?: { accepting_orders: boolean; reason: string | null }; doc?: (lan: number) => TraLoi; menu?: (lan: number) => TraLoi; chuaBan?: () => TraLoi; ghi?: (g: GoiDen) => TraLoi } = {}) {
  let lan = 0;
  let lanMenu = 0;
  return voiBackend(<Page />, (g) => {
    if (g.method === "GET" && g.path === "/menu-categories") {
      lan += 1;
      return tl.doc ? tl.doc(lan) : { status: 200, body: mau };
    }
    if (g.method === "GET" && g.path === "/menu") {
      lanMenu += 1;
      return tl.menu ? tl.menu(lanMenu) : { status: 200, body: menuMau };
    }
    if (g.method === "GET" && g.path === "/menu-drafts") return tl.chuaBan ? tl.chuaBan() : { status: 200, body: { categories: [], items: [], combos: [] } };
    if (g.method === "GET" && g.path === "/menu-combos") return tl.combo ?? { status: 200, body: comboMau };
    if (g.method === "GET" && g.path === "/order-intake/status") return { status: 200, body: { read_at: "2026-12-30T03:00:00Z", delivery_deferred: false, ...(tl.gio ?? { accepting_orders: true, reason: null }) } };
    if (g.method === "GET" && g.path === "/option-groups") return { status: 200, body: { option_groups: nhomMau } };
    if (g.method === "POST" && g.path === "/price-quotes") {
      return { status: 200, body: bangGia((g.body as { lines: { menu_item_id: number }[] }).lines[0].menu_item_id) };
    }
    if (g.method !== "GET") {
      return tl.ghi ? tl.ghi(g) : { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    }
    return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
// SMN-13: một lượt đọc trang gửi hai lệnh, danh mục đang dùng và danh mục đã ẩn.
const soLanDoc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/menu-categories").length / 2;
const soLanDocGia = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/menu").length;
// Tính thử là lời đọc đi bằng POST, không phải lệnh ghi.
const ghi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET" && x.path !== "/price-quotes");
const soLanThu = (g: GoiDen[]) => g.filter((x) => x.path === "/price-quotes").length;

// Ngăn Cập nhật của một món: chạm dòng của món.
async function moCapNhat(ten: string) {
  // Món đang ngừng bán nằm ở ô lọc riêng.
  const ngung = await screen.findByRole("button", { name: /^Ngừng bán \d+$/ });
  if (!screen.queryByRole("button", { name: `Cập nhật ${ten}` })) fireEvent.click(ngung);
  fireEvent.click(await screen.findByRole("button", { name: `Cập nhật ${ten}` }));
  return screen.findByRole("dialog", { name: ten });
}

// SMN-05: mỗi món một dòng danh sách, chạm cả dòng là mở; trước đây là dòng bảng.
function tenMon(vung: HTMLElement) {
  return within(vung).getAllByRole("listitem").map((li) => li.textContent ?? "");
}
function dongMon(vung: HTMLElement, ten: string) {
  return within(vung).getByRole("button", { name: `Cập nhật ${ten}` }).closest("li")!;
}
const gia = (so: string) => new RegExp(so.replace(".", "\\.") + "\\s?đ");

// Thêm món nằm trong ngăn bên phải: bấm nút ở đầu trang để mở.
async function formThem() {
  fireEvent.click(await screen.findByRole("button", { name: "Thêm món" }));
  return screen.findByRole("form", { name: "Thêm món" });
}
function go(o: HTMLElement, nhan: string, giaTri: string) {
  fireEvent.change(within(o).getByLabelText(nhan), { target: { value: giaTri } });
}
const bam = (o: HTMLElement, ten: string) => fireEvent.click(within(o).getByRole("button", { name: ten }));
const tich = (o: HTMLElement, ten: string) => fireEvent.click(within(o).getByRole("checkbox", { name: ten }));
// Nút của form nằm ở chân ngăn, ngoài thẻ form.
const nganThem = () => screen.getByRole("dialog", { name: "Thêm món" });
async function toiBep() {
  const f = await formThem();
  go(f, "Tên món", "  Bánh cuốn tôm ");
  go(f, "Danh mục", "1");
  bam(nganThem(), "Tiếp");
  return f;
}
function thuMoi(f: HTMLElement, ten: string, gia: string, tram: string[], nhan = false) {
  bam(f, "Thứ mới");
  go(f, "Tên thứ mới", ten);
  go(f, "Giá gốc, chưa có nhân (đồng)", gia);
  tram.forEach((t) => tich(f, t));
  if (nhan) tich(f, "Nhận nhân");
}
async function toiSoat() {
  const f = await toiBep();
  thuMoi(f, "Vỏ tôm", "5000", ["Gấp bánh", "Tráng bánh"], true);
  bam(nganThem(), "Tiếp");
  await within(f).findByRole("checkbox", { name: "Nhân" });
  return f;
}
const tramSai = (o: HTMLElement) => within(o).getByRole("group", { name: /Trạm nào làm/ }).getAttribute("aria-invalid");
const oSai = (o: HTMLElement, nhan: string) => within(o).getByLabelText(nhan).getAttribute("aria-invalid");

describe("trang sản phẩm — danh sách", () => {
  const khung = async () => screen.findByRole("region", { name: "Bánh cuốn" });
  const chon = (ten: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: ten }));

  it("SMN-05: ô Đang bán bày món theo danh mục đúng thứ backend, có cả món chưa xếp; ô có số đếm; không tính thử", async () => {
    const goi = moTrang();
    const banhCuon = await khung();
    expect(screen.getByText("2 món đang bán")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Đang bán 2" }).getAttribute("aria-pressed")).toBe("true");
    expect(tenMon(banhCuon)).toHaveLength(1);
    // Đang bán là chuyện thường nên dòng không nhắc.
    expect(tenMon(banhCuon)[0]).not.toMatch(/Đang bán|Ngừng bán/);
    const doUong = screen.getByRole("region", { name: "Đồ uống" });
    expect(within(doUong).getByText(/Chưa có món/)).toBeTruthy();
    expect(tenMon(screen.getByRole("region", { name: "Chưa xếp danh mục" }))[0]).toContain("Chả quế");
    expect(banhCuon.compareDocumentPosition(doUong) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await waitFor(() => expect(goi.map((g) => `${g.method} ${g.path}`).sort())
      .toEqual(["GET /menu", "GET /menu-categories", "GET /menu-categories", "GET /menu-combos"]));
    chon("Ngừng bán 1");
    expect(tenMon(await khung())[0]).toMatch(/Bánh cuốn thịt.*Ngừng bán/);
    expect(screen.queryByRole("region", { name: "Đồ uống" })).toBeNull();
  });

  it("SMN-05: giá là tổ hợp mặc định backend trả kèm tên lựa chọn; combo đang hiện mới đếm", async () => {
    // Tổ hợp mặc định cố ý không đứng đầu, và không phải giá thấp nhất.
    const menu: Menu = { ...menuMau, items: menuMau.items.map((item) => item.menu_item_id !== 11 ? item : { ...item,
      option_groups: [item.option_groups[0], { option_group_id: 6, option_group_name: "Lượng nhân", prerequisite_option_ids: [], options: [
        { menu_option_id: 61, option_name: "Thường", is_default: true }, { menu_option_id: 62, option_name: "Nhiều nhân", is_default: false }] }],
      prices: [{ option_ids: [52], unit_price_vnd: 3000 }, { option_ids: [51, 62], unit_price_vnd: 5000 }, { option_ids: [51, 61], unit_price_vnd: 4000 }] }) };
    moTrang({ menu: () => ({ status: 200, body: menu }) });
    const dong = dongMon(await khung(), "Bánh cuốn trứng");
    await waitFor(() => expect(dong.textContent).toContain("4.000đ Thịt · Thường"));
    expect(dong.textContent).not.toMatch(/3\.000|5\.000/);
    await waitFor(() => expect(dong.textContent).toContain("Có trong 2 combo"));
    expect(dongMon(screen.getByRole("region", { name: "Chưa xếp danh mục" }), "Chả quế").textContent).toMatch(/10\.000đ.*Chưa có trong combo nào/);
  });

  it("SMN-05: tìm không dấu; món ở ô khác thì nói ở đâu và có nút sang", async () => {
    moTrang(); await khung();
    const o = screen.getByRole("searchbox", { name: "Tìm tên món" });
    fireEvent.change(o, { target: { value: "cha que" } });
    expect(screen.queryByRole("region", { name: "Bánh cuốn" })).toBeNull();
    expect(screen.getByRole("button", { name: "Cập nhật Chả quế" })).toBeTruthy();
    fireEvent.change(o, { target: { value: "cuon THIT" } });
    expect(screen.getByText("Không có món nào tên “cuon THIT” ở ô Đang bán.")).toBeTruthy();
    expect(screen.getByText("Bánh cuốn thịt ở ô Ngừng bán.")).toBeTruthy();
    chon("Sang ô Ngừng bán");
    expect(screen.getByRole("button", { name: "Cập nhật Bánh cuốn thịt" })).toBeTruthy();
    fireEvent.change(o, { target: { value: "phở" } });
    expect(screen.getByText(/Không có món nào tên “phở”/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Sang ô/ })).toBeNull();
  });

  it("SMN-05: Thẻ, Danh sách, Gọn cùng món, cùng thứ tự, cùng giá", async () => {
    moTrang(); const vung = await khung();
    await waitFor(() => expect(vung.textContent).toMatch(gia("35.000")));
    await waitFor(() => expect(vung.textContent).toContain("Có trong 2 combo"));
    const chup = () => screen.getAllByRole("button", { name: /^Cập nhật / })
      .map((n) => [...n.closest("li")!.querySelectorAll("button, p")].map((x) => x.textContent));
    const the = chup();
    expect(the).toHaveLength(2);
    for (const d of ["Danh sách", "Gọn", "Thẻ"]) { chon(d); expect(chup()).toEqual(the); }
  });

  it("SMN-05: đóng ngăn thì bàn phím về đúng dòng vừa mở", async () => {
    moTrang(); await khung();
    const nut = screen.getByRole("button", { name: "Cập nhật Chả quế" }); nut.focus(); fireEvent.click(nut);
    fireEvent.keyDown(await screen.findByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("SMN-05: Xem như khách mở menu khách ở thẻ mới", async () => {
    moTrang(); await khung();
    const a = screen.getByRole("link", { name: /Xem như khách/ });
    expect(a.getAttribute("href")).toBe("/dat-mon");
    expect(a.getAttribute("target")).toBe("_blank");
  });

  it.each([
    ["đang bán mà /menu không có", { status: 200, body: { items: [], combos: [] } }, "Chưa có giá"],
    ["/menu đọc lỗi", { status: 500, body: { code: "internal_error" } }, "Chưa đọc được giá"],
  ])("%s: món vẫn hiện và nói rõ thiếu giá", async (_, tra, chu) => {
    moTrang({ menu: () => tra });
    const vung = await khung();
    await waitFor(() => expect(dongMon(vung, "Bánh cuốn trứng").textContent).toContain(chu));
  });

  it("SMN-05: không đọc được combo thì nói vậy, không ghi là chưa có combo", async () => {
    moTrang({ combo: { status: 500, body: { code: "internal_error" } } });
    const vung = await khung();
    await waitFor(() => expect(dongMon(vung, "Bánh cuốn trứng").textContent).toContain("Chưa đọc được combo"));
  });

  it("ngoài ngăn không có nút xoá, đổi tên hay đổi giá; chưa mở ngăn thì không tính thử", async () => {
    const goi = moTrang(); await khung();
    expect(screen.queryByRole("button", { name: /xoá|xóa|giá|Đổi tên/i })).toBeNull();
    expect(soLanThu(goi)).toBe(0);
  });

  it("đọc lỗi: báo không đọc được, không bày form thêm món", async () => {
    moTrang({ doc: () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent ?? "").toMatch(/Chưa đọc được danh sách món/));
    expect(screen.queryByRole("form", { name: "Thêm món" })).toBeNull();
  });

  it("chưa có danh mục nào: nói phải thêm danh mục trước, không có nút thêm món", async () => {
    moTrang({ doc: () => ({ status: 200, body: { categories: [], uncategorized_items: [] } }) });
    expect(await screen.findByText(/Chưa có danh mục/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Thêm món" })).toBeNull();
  });
});

// SMN-01 (2026-12-29): form ba bước thay form một trang. Giữ các lời hứa cũ: đúng thân, đúng ô lỗi, một lần bấm một lệnh, không tự gửi lại.
describe("trang sản phẩm — thêm món", () => {
  const taoDuoc = () => ({ status: 201, body: { menu_item_id: 30, name: "Bánh cuốn tôm" } });
  it("SMN-19: tích trạm rồi thì lời báo thiếu trạm mất ngay, lời báo ô khác còn", async () => {
    moTrang({ ghi: taoDuoc });
    const f = await formThem();
    go(f, "Tên món", "Bánh chưng rán"); go(f, "Danh mục", "1"); bam(nganThem(), "Tiếp");
    bam(f, "Thứ mới"); go(f, "Tên thứ mới", "Bánh chưng"); bam(f, "Cho vào món");
    expect(within(f).getByText(/Chọn ít nhất một trạm/)).toBeTruthy();
    fireEvent.click(within(f).getByRole("checkbox", { name: "Đứng quầy" }));
    expect(within(f).queryByText(/Chọn ít nhất một trạm/)).toBeNull();
    expect(within(f).getByText(/Ghi giá gốc bằng số/)).toBeTruthy();
  });
  it("I004: ba bước, dùng lại Bánh cuốn và thêm thứ mới hai trạm; Nhân và Lượng nhân chọn sẵn; gửi đúng thân, hiện giá backend trả", async () => {
    const monMoi = { ...menuMau.items[0], menu_item_id: 30, item_name: "Bánh cuốn tôm" };
    const goi = moTrang({ ghi: taoDuoc, chuaBan: () => ({ status: 200, body: { categories: [], items: [monMoi], combos: [] } }) });
    const f = await formThem();
    const chon = within(f).getByLabelText("Danh mục") as HTMLSelectElement;
    expect([...chon.options].filter((o) => o.value !== "").map((o) => [o.value, o.textContent])).toEqual([["2", "Bánh cuốn"], ["1", "Đồ uống"]]);
    go(f, "Tên món", "  Bánh cuốn tôm "); go(f, "Danh mục", "1"); bam(nganThem(), "Tiếp");
    expect(within(f).getByText("Bếp làm").closest("li")?.getAttribute("aria-current")).toBe("step");
    go(f, "Thêm thứ bếp đang làm", "101");
    bam(f, "Thêm Bánh cuốn");
    thuMoi(f, "Tôm khô", "2000", ["Gấp bánh", "Đứng quầy"]);
    bam(f, "Cho vào món");
    bam(nganThem(), "Tiếp");
    await waitFor(() => expect(within(f).getByRole("checkbox", { name: "Nhân" }).getAttribute("aria-checked")).toBe("true"));
    expect(within(f).getByRole("checkbox", { name: "Lượng nhân" }).getAttribute("aria-checked")).toBe("true");
    expect(within(f).getByRole("checkbox", { name: "Rau" }).getAttribute("aria-checked")).toBe("false");
    expect(within(f).getByText("Tráng bánh, Gấp bánh")).toBeTruthy();
    bam(nganThem(), "Lưu món");
    expect(await screen.findByText("Đã thêm món Bánh cuốn tôm. Khách chưa thấy, món đang nằm ở ô Chưa bán.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-items", body: {
      name: "Bánh cuốn tôm", menu_category_id: 1, option_group_ids: [5, 6], components: [
        { menu_component_id: 101, quantity: 2 },
        { name: "Tôm khô", base_price_vnd: 2000, quantity: 1, takes_filling: false, station_codes: ["quay", "gap_banh"] },
      ] } }]);
    const bang = await screen.findByRole("list", { name: "Giá bán" });
    expect(within(bang).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Thịt35.000đ", "Chay30.000đ"]);
    expect(soLanDoc(goi)).toBe(2);
    expect(goi.some((g) => g.path === "/price-quotes")).toBe(false);
    bam(nganThem(), "Thêm ảnh");
    expect(screen.getByRole("form", { name: "Cập nhật ảnh Bánh cuốn tôm" })).toBeTruthy();
    fireEvent.click(within(nganThem()).getByRole("button", { name: "Bắt đầu bán" }));
    expect(await screen.findByText("Khách đã thấy Bánh cuốn tôm trên menu.")).toBeTruthy();
    expect(ghi(goi)[1]).toEqual({ method: "POST", path: "/menu-items/30/resumption", body: {} });
    bam(nganThem(), "Thêm món nữa");
    expect((within(await screen.findByRole("form", { name: "Thêm món" })).getByLabelText("Tên món") as HTMLInputElement).value).toBe("");
  });

  it("I004: chưa chọn trạm, chưa có thứ gì cho bếp, tên trùng: không đi tiếp, đánh dấu đúng ô", async () => {
    const goi = moTrang();
    const f = await formThem();
    bam(nganThem(), "Tiếp");
    expect(oSai(f, "Tên món")).toBe("true"); expect(oSai(f, "Danh mục")).toBe("true");
    go(f, "Tên món", "bánh cuốn TRỨNG"); go(f, "Danh mục", "1"); bam(nganThem(), "Tiếp");
    expect(oSai(f, "Tên món")).toBe("true");
    go(f, "Tên món", "Món mới"); bam(nganThem(), "Tiếp");
    bam(nganThem(), "Tiếp");
    expect(f.textContent).toMatch(/Chọn ít nhất một thứ bếp phải làm/);
    thuMoi(f, "bánh cuốn", "-1", []);
    bam(nganThem(), "Tiếp");
    expect(oSai(f, "Tên thứ mới")).toBe("true"); expect(oSai(f, "Giá gốc, chưa có nhân (đồng)")).toBe("true");
    expect(within(f).getByRole("group", { name: /Trạm nào làm/ }).getAttribute("aria-invalid")).toBe("true");
    expect(within(f).queryByRole("checkbox", { name: "Nhân" })).toBeNull();
    expect(ghi(goi)).toEqual([]);
  });

  it("I010: món nhận nhân mà bỏ hết nhóm, hay Lượng nhân thiếu Nhân, thì không gửi", async () => {
    const goi = moTrang({ ghi: taoDuoc });
    const f = await toiSoat();
    tich(f, "Nhân"); bam(nganThem(), "Lưu món");
    expect(await within(f).findByText(/Lượng nhân chỉ hiện sau khi/)).toBeTruthy();
    tich(f, "Lượng nhân"); bam(nganThem(), "Lưu món");
    expect(await within(f).findByText(/phải cho khách chọn nhân/)).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
  });

  it("bỏ được thứ đã thêm; quay lại không mất chữ", async () => {
    moTrang();
    const f = await toiBep();
    go(f, "Thêm thứ bếp đang làm", "103");
    expect(within(f).getByLabelText("Số lượng Chả quế").textContent).toBe("1");
    bam(f, "Bỏ Chả quế");
    expect(within(f).queryByLabelText("Số lượng Chả quế")).toBeNull();
    bam(nganThem(), "Quay lại");
    expect((within(f).getByLabelText("Tên món") as HTMLInputElement).value).toBe("  Bánh cuốn tôm ");
  });

  it("backend từ chối: tên trùng về bước Món, thành phần về bước Bếp làm, danh mục ẩn thì đọc lại", async () => {
    let tl: TraLoi = { status: 409, body: { code: "menu_item_name_conflict" } };
    const goi = moTrang({ ghi: () => tl });
    const f = await toiSoat();
    bam(nganThem(), "Lưu món");
    await waitFor(() => expect(oSai(f, "Tên món")).toBe("true"));
    tl = { status: 400, body: { code: "invalid_request", field: "components[0].station_codes" } };
    bam(nganThem(), "Tiếp"); bam(nganThem(), "Tiếp"); bam(nganThem(), "Lưu món");
    expect(await within(f).findByText(/^Vỏ tôm: /)).toBeTruthy();
    tl = { status: 409, body: { code: "menu_category_hidden" } };
    bam(nganThem(), "Tiếp"); bam(nganThem(), "Lưu món");
    await waitFor(() => expect(oSai(f, "Danh mục")).toBe("true"));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("phản hồi lạ: nói chưa xác nhận được kết quả, giữ dữ liệu, không tự gửi lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 500, body: { khong: "phai Error" } }) });
    const f = await toiSoat();
    bam(nganThem(), "Lưu món");
    await waitFor(() => expect(f.textContent ?? "").toMatch(/chưa xác nhận được kết quả/i));
    expect(within(f).getByText(/1 × Vỏ tôm/)).toBeTruthy();
    expect(ghi(goi)).toHaveLength(1);
  });

  it("bấm gửi hai lần liền chỉ gửi một lệnh", async () => {
    const goi = moTrang({ ghi: taoDuoc });
    await toiSoat();
    const nut = within(nganThem()).getByRole("button", { name: "Lưu món" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText(/Đã thêm món Bánh cuốn tôm\./)).toBeTruthy();
    expect(ghi(goi)).toHaveLength(1);
  });
});

// SMN-06 (2026-12-30): sáu phần, mỗi lúc một biểu mẫu. Giữ các lời hứa cũ của ngăn Cập nhật (P4A-04, T-238, T-243, T-257): mọi lần sửa có lý do,
// lời từ chối về đúng ô, bấm hai lần một lệnh, ghi xong đọc lại, không gửi giá món (I-013, I-018). Đổi giá gốc nay chỉ ở Menu & giá.
describe("SMN-06 — mở một món", () => {
  const trong = (ngan: HTMLElement, ten: string) => within(within(ngan).getByRole("region", { name: ten }));
  async function moForm(mon: string, nut: string, form: string) {
    const ngan = await moCapNhat(mon);
    fireEvent.click(await within(ngan).findByRole("button", { name: nut }));
    return { ngan, f: within(ngan).getByRole("form", { name: form }) };
  }
  const moTen = (mon: string) => moForm(mon, "Sửa tên và danh mục", `Sửa tên và danh mục ${mon}`);
  const luu = (f: HTMLElement, ten = "Lưu") => fireEvent.click(within(f).getByRole("button", { name: ten }));

  it("sáu phần chỉ để đọc, chưa có biểu mẫu nào; mở phần khác thì phần cũ đóng", async () => {
    const goi = moTrang();
    const ngan = await moCapNhat("Bánh cuốn trứng");
    await waitFor(() => expect(within(ngan).getAllByRole("region").map((r) => r.getAttribute("aria-label")))
      .toEqual(["Tên và danh mục", "Bếp làm", "Khách chọn", "Giá", "Trong 2 combo", "Ảnh"]));
    expect(within(ngan).queryByRole("form")).toBeNull();
    expect(trong(ngan, "Bếp làm").getByText(/3 × Bánh cuốn/).textContent).toMatch(/Tráng bánh, Gấp bánh, nhận nhân/);
    expect(await trong(ngan, "Khách chọn").findByText("Nhân · Lượng nhân")).toBeTruthy();
    expect(within(trong(ngan, "Giá").getByRole("list", { name: "Giá bán" })).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Thịt35.000đ", "Chay30.000đ"]);
    expect(trong(ngan, "Giá").getByRole("link", { name: /Đổi ở Menu/ }).getAttribute("href")).toBe("/chu-quan/menu-gia#mon-11");
    fireEvent.click(within(ngan).getByRole("button", { name: "Sửa tên và danh mục" }));
    fireEvent.click(within(ngan).getByRole("button", { name: "Đổi ảnh" }));
    expect(within(ngan).getAllByRole("form")).toHaveLength(1);
    expect(soLanThu(goi)).toBe(0);
  });

  it("I018: đổi tên và danh mục một lần lưu, một lý do; ngăn còn mở, phần ấy ghi Đã lưu", async () => {
    const goi = moTrang({ ghi: (g) => ({ status: 200, body: g.path.endsWith("/category") ? danhMuc(1, "Đồ uống", []) : { menu_item_id: 11, name: "Bánh cuốn trứng gà" } }) });
    const { ngan, f } = await moTen("Bánh cuốn trứng");
    expect((within(f).getByLabelText("Tên món") as HTMLInputElement).value).toBe("Bánh cuốn trứng");
    expect([...(within(f).getByLabelText("Danh mục") as HTMLSelectElement).options].map((o) => o.textContent)).toEqual(["Bánh cuốn", "Đồ uống"]);
    go(f, "Tên món", "Bánh cuốn trứng gà"); go(f, "Danh mục", "1"); go(f, "Lý do", "   "); luu(f);
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true")); expect(ghi(goi)).toEqual([]);
    go(f, "Lý do", " Xếp lại "); fireEvent.submit(f); fireEvent.submit(f);
    expect((await trong(ngan, "Tên và danh mục").findByRole("status")).textContent).toBe("Đã lưu. Đã đổi tên thành Bánh cuốn trứng gà. Đã chuyển sang Đồ uống.");
    expect(ghi(goi)).toEqual([
      { method: "PUT", path: "/menu-items/11", body: { name: "Bánh cuốn trứng gà", reason: "Xếp lại" } },
      { method: "PUT", path: "/menu-items/11/category", body: { menu_category_id: 1, reason: "Xếp lại" } }]);
    expect(within(ngan).queryByRole("form")).toBeNull();
    expect(soLanDoc(goi)).toBeGreaterThan(1); expect(soLanDocGia(goi)).toBeGreaterThan(1);
  });

  it("tên lưu rồi mà danh mục vừa bị ẩn: nói rõ vế nào xong, không báo đã lưu", async () => {
    moTrang({ ghi: (g) => g.path.endsWith("/category") ? { status: 409, body: { code: "menu_category_hidden" } } : { status: 200, body: { menu_item_id: 11, name: "Tên mới" } } });
    const { f } = await moTen("Bánh cuốn trứng");
    go(f, "Tên món", "Tên mới"); go(f, "Danh mục", "1"); go(f, "Lý do", "thử"); luu(f);
    expect((await within(f).findByRole("alert")).textContent).toMatch(/Đã đổi tên thành Tên mới\. Danh mục chưa chuyển\. .*không còn dùng được/);
  });

  it("món chưa xếp: xếp lần đầu không hỏi lý do; chưa đổi gì thì không gửi; tên trùng về ô Tên món", async () => {
    const goi = moTrang({ ghi: (g) => g.path.endsWith("/category") ? { status: 200, body: danhMuc(2, "Bánh cuốn", []) } : { status: 409, body: { code: "menu_item_name_conflict" } } });
    const { ngan, f } = await moTen("Chả quế");
    expect(within(f).getByText(/Chỉ cần lý do nếu món từng thuộc/)).toBeTruthy();
    luu(f); expect((await within(f).findByRole("alert")).textContent).toBe("Chưa đổi gì."); expect(ghi(goi)).toEqual([]);
    go(f, "Tên món", "Bánh cuốn trứng"); go(f, "Lý do", "thử"); luu(f);
    await waitFor(() => expect(oSai(f, "Tên món")).toBe("true")); expect(f.textContent).toMatch(/trùng/);
    go(f, "Tên món", "Chả quế"); go(f, "Lý do", ""); go(f, "Danh mục", "2"); luu(f);
    await trong(ngan, "Tên và danh mục").findByText(/Đã chuyển sang Bánh cuốn/);
    expect(ghi(goi).at(-1)).toEqual({ method: "PUT", path: "/menu-items/20/category", body: { menu_category_id: 2 } });
  });

  it("món từng ở danh mục đã ẩn (400 field=reason): lỗi về ô Lý do, điền rồi gửi kèm", async () => {
    let lan = 0;
    const goi = moTrang({ ghi: () => ++lan === 1 ? { status: 400, body: { code: "invalid_request", field: "reason" } } : { status: 200, body: danhMuc(2, "Bánh cuốn", []) } });
    const { f } = await moTen("Chả quế");
    go(f, "Danh mục", "2"); luu(f);
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    go(f, "Lý do", "xếp lại"); luu(f);
    await waitFor(() => expect(ghi(goi).at(-1)?.body).toEqual({ menu_category_id: 2, reason: "xếp lại" }));
  });

  const moBep = () => moForm("Bánh cuốn trứng", "Sửa bếp làm", "Sửa bếp làm Bánh cuốn trứng");
  it("SMN-17 A5: đổi số, thêm và gỡ trong một lệnh; đang giờ bán thì nhắc, ngoài giờ thì không; hỏng thì chỉ đúng dòng, bản ghi còn nguyên", async () => {
    let hong = true;
    const goi = moTrang({ ghi: () => hong ? { status: 400, body: { code: "invalid_request", field: "components[2].menu_component_id" } } : { status: 200, body: { menu_item_id: 11, components: [] } } });
    const { ngan, f } = await moBep();
    expect(await within(f).findByText(/Quán đang bán/)).toBeTruthy();
    go(f, "Lý do", "sửa suất"); luu(f);
    expect((await within(f).findByRole("alert")).textContent).toBe("Chưa đổi gì.");
    go(f, "Số phần Bánh cuốn", "0"); luu(f);
    await waitFor(() => expect(oSai(f, "Số phần Bánh cuốn")).toBe("true")); expect(ghi(goi)).toEqual([]);
    go(f, "Số phần Bánh cuốn", "4"); fireEvent.click(within(f).getByRole("button", { name: "Gỡ Trứng" }));
    expect(within(f).queryByLabelText("Số phần Trứng")).toBeNull(); expect(within(f).getByText("sẽ gỡ khi lưu")).toBeTruthy();
    go(f, "Thêm thành phần có sẵn", "103"); go(f, "Số phần Chả quế", "2");
    fireEvent.submit(f); fireEvent.submit(f);
    await waitFor(() => expect(oSai(f, "Số phần Chả quế")).toBe("true"));
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/menu-items/11/components", body: { reason: "sửa suất", components: [
      { menu_component_id: 101, quantity: 4 }, { menu_component_id: 102, quantity: 0 }, { menu_component_id: 103, quantity: 2 }] } }]);
    expect((within(f).getByLabelText("Số phần Bánh cuốn") as HTMLInputElement).value).toBe("4");
    hong = false; luu(f);
    await trong(ngan, "Bếp làm").findByText("Đã lưu. 4 × Bánh cuốn, đã gỡ Trứng, 2 × Chả quế.");
    cleanup();
    moTrang({ gio: { accepting_orders: false, reason: "outside_selling_hours" } });
    const { f: f2 } = await moBep();
    await new Promise((r) => setTimeout(r, 30));
    expect(within(f2).queryByText(/Quán đang bán/)).toBeNull();
  });
  it("SMN-17 A3: gỡ hết thành phần thì không gửi, nói nên ngừng bán; Giữ lại và Bỏ trả về như cũ; người khác vừa gỡ thì cũng nói vậy", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "menu_item_needs_component" } }) });
    const { f } = await moBep(), nut = (ten: string) => fireEvent.click(within(f).getByRole("button", { name: ten }));
    go(f, "Lý do", "nhầm"); nut("Gỡ Bánh cuốn"); nut("Gỡ Trứng"); luu(f);
    expect((await within(f).findByRole("alert")).textContent).toMatch(/còn ít nhất một thành phần.*Ngừng bán/); expect(ghi(goi)).toEqual([]);
    nut("Giữ lại Bánh cuốn"); nut("Giữ lại Trứng"); go(f, "Thêm thành phần có sẵn", "103"); nut("Bỏ Chả quế"); luu(f);
    await waitFor(() => expect(within(f).getByRole("alert").textContent).toBe("Chưa đổi gì."));
    nut("Gỡ Trứng"); luu(f);
    await waitFor(() => expect(ghi(goi)).toHaveLength(1));
    await waitFor(() => expect(within(f).getByRole("alert").textContent).toMatch(/Ngừng bán/)); expect(soLanDoc(goi)).toBeGreaterThan(1);
  });

  it("SMN-17: tích để gắn, bỏ tích để gỡ nhóm lựa chọn trong một lệnh; thiếu nhóm đi kèm hay còn phần nhận nhân thì nói vì sao", async () => {
    let lan = 0;
    const goi = moTrang({ ghi: () => [{ status: 400, body: { code: "invalid_request", field: "attach" } }, { status: 409, body: { code: "menu_item_needs_option_group" } }, { status: 200, body: { menu_item_id: 11, option_group_ids: [5, 7] } }][lan++] });
    const { ngan, f } = await moForm("Bánh cuốn trứng", "Sửa khách chọn", "Khách chọn Bánh cuốn trứng");
    expect(within(f).getAllByRole<HTMLInputElement>("checkbox").map((x) => x.checked)).toEqual([true, true, false]);
    go(f, "Lý do", "nhầm nhóm"); luu(f, "Lưu nhóm");
    expect(await within(f).findByText(/Chưa đổi gì/)).toBeTruthy(); expect(ghi(goi)).toEqual([]);
    tich(f, "Rau"); tich(f, "Lượng nhân");
    expect(within(f).getByText(/không còn Lượng nhân.*thôi tính/)).toBeTruthy();
    luu(f, "Lưu nhóm"); expect(await within(f).findByText(/Gắn cả nhóm kia nữa/)).toBeTruthy();
    luu(f, "Lưu nhóm"); expect(await within(f).findByText(/phải giữ nhóm để khách chọn nhân/)).toBeTruthy();
    luu(f, "Lưu nhóm");
    await trong(ngan, "Khách chọn").findByText("Đã lưu. Đã gắn Rau. Đã gỡ Lượng nhân.");
    expect(ghi(goi).at(-1)).toEqual({ method: "PUT", path: "/menu-items/11/option-groups", body: { attach: [7], detach: [6], reason: "nhầm nhóm" } });
  });

  it("SMN-01 A5: thành phần chưa có trạm thì nói bếp không thấy, và gắn được; đơn dở chặn thì nói đợi", async () => {
    let lan = 0;
    const goi = moTrang({ doc: () => ({ status: 200, body: { categories: [danhMuc(2, "Bánh cuốn", [{ menu_item_id: 11, item_name: "Bánh cuốn trứng", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: coTram(11).map((c) => ({ ...c, station_codes: [] })) }])], uncategorized_items: [] } }),
      ghi: () => ++lan === 1 ? { status: 409, body: { code: "menu_component_in_open_order" } } : { status: 200, body: { menu_component_id: 102, station_codes: ["quay"] } } });
    const { ngan, f } = await moForm("Bánh cuốn trứng", "Gắn trạm Trứng", "Trạm làm Trứng");
    tich(f, "Đứng quầy"); go(f, "Lý do", "quên"); luu(f, "Lưu trạm");
    expect((await within(f).findByRole("alert")).textContent).toMatch(/Đợi xong/);
    luu(f, "Lưu trạm");
    await trong(ngan, "Bếp làm").findByText(/Đã gắn Đứng quầy cho Trứng/);
    expect(ghi(goi).at(-1)).toEqual({ method: "PUT", path: "/menu-components/102/stations", body: { attach: ["quay"], detach: [], reason: "quên" } });
  });
  it("SMN-17 A7: đổi trạm gắn nhầm trong một lệnh; bỏ hết trạm thì không gửi", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_component_id: 102, station_codes: ["quay"] } }) });
    const { ngan, f } = await moForm("Bánh cuốn trứng", "Sửa trạm Trứng", "Trạm làm Trứng");
    go(f, "Lý do", "nhầm trạm"); luu(f, "Lưu trạm");
    expect((await within(f).findByRole("alert")).textContent).toBe("Chưa đổi gì.");
    tich(f, "Gấp bánh"); luu(f, "Lưu trạm");
    await waitFor(() => expect(tramSai(f)).toBe("true")); expect(ghi(goi)).toEqual([]);
    tich(f, "Đứng quầy"); luu(f, "Lưu trạm");
    await trong(ngan, "Bếp làm").findByText("Đã lưu. Đã gắn Đứng quầy cho Trứng. Đã gỡ Gấp bánh khỏi Trứng.");
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/menu-components/102/stations", body: { attach: ["quay"], detach: ["gap_banh"], reason: "nhầm trạm" } }]);
  });

  it("SMN-17: đang chọn trạm mà người khác gỡ một trạm thì lưu không gắn lại trạm ấy", async () => {
    let tram: ("trang_banh" | "gap_banh")[] = ["trang_banh", "gap_banh"];
    const goi = moTrang({ doc: () => ({ status: 200, body: { categories: [danhMuc(2, "Bánh cuốn", [{ menu_item_id: 11, item_name: "Bánh cuốn trứng", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: coTram(11).map((c) => ({ ...c, station_codes: tram })) }])], uncategorized_items: [] } }),
      ghi: () => ({ status: 200, body: { menu_component_id: 102, station_codes: ["trang_banh", "quay"] } }) });
    const { f } = await moForm("Bánh cuốn trứng", "Sửa trạm Trứng", "Trạm làm Trứng");
    tich(f, "Đứng quầy");
    const o = () => within(f).getByRole("checkbox", { name: "Gấp bánh" }).getAttribute("aria-checked");
    expect(o()).toBe("true");
    tram = ["trang_banh"];
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => expect(o()).toBe("false"));
    focusManager.setFocused(undefined);
    go(f, "Lý do", "thêm quầy"); luu(f, "Lưu trạm");
    await waitFor(() => expect(ghi(goi).at(-1)).toMatchObject({ path: "/menu-components/102/stations", body: { attach: ["quay"], detach: [] } }));
  });

  it("I018: ngừng bán nêu combo nghỉ theo rồi mới hỏi lý do; Enter không ngừng; combo đang vướng món khác không kể", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_item_id: 11, discontinued_at: "2026-10-23T05:00:00Z" } }) });
    const { ngan, f } = await moForm("Bánh cuốn trứng", "Ngừng bán món này", "Ngừng bán Bánh cuốn trứng");
    expect(await within(f).findByText("1 combo nghỉ theo, khách không thấy nữa:")).toBeTruthy();
    expect(within(f).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Combo 1"]);
    luu(f, "Ngừng bán"); await waitFor(() => expect(oSai(f, "Lý do ngừng bán")).toBe("true"));
    go(f, "Lý do ngừng bán", "Hết mùa");
    expect(fireEvent.keyDown(within(f).getByLabelText("Lý do ngừng bán"), { key: "Enter" })).toBe(false);
    expect(ghi(goi)).toEqual([]);
    fireEvent.submit(f); fireEvent.submit(f);
    expect(await within(ngan).findByText("Đã ngừng bán Bánh cuốn trứng.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-items/11/discontinuation", body: { reason: "Hết mùa" } }]);
    expect(soLanDoc(goi)).toBeGreaterThan(1);
  });

  it("T-243: bán lại nêu combo chưa trở lại và vì món nào; lời từ chối nói đúng chỗ", async () => {
    let tra: TraLoi = { status: 400, body: { code: "invalid_request", field: "reason" } };
    const goi = moTrang({ ghi: () => tra });
    const { ngan, f } = await moForm("Bánh cuốn thịt", "Bán lại món này", "Bán lại Bánh cuốn thịt");
    expect(within(ngan).queryByRole("button", { name: /Ngừng bán/ })).toBeNull();
    expect(await within(f).findByText("Không có combo nào trở lại theo.")).toBeTruthy();
    expect(within(f).getByText("Combo 4, còn Giò")).toBeTruthy();
    go(f, "Lý do bán lại", " Có hàng lại "); luu(f, "Bán lại");
    await waitFor(() => expect(oSai(f, "Lý do bán lại")).toBe("true"));
    tra = { status: 409, body: { code: "menu_item_not_discontinued" } }; luu(f, "Bán lại");
    await waitFor(() => expect(f.textContent).toMatch(/đang bán rồi/));
    tra = { status: 200, body: { menu_item_id: 10 } }; luu(f, "Bán lại");
    expect(await within(ngan).findByText("Đã bán lại Bánh cuốn thịt.")).toBeTruthy();
    expect(ghi(goi).at(-1)).toEqual({ method: "POST", path: "/menu-items/10/resumption", body: { reason: "Có hàng lại" } });
  });

  it("món ngừng bán: không bày giá, không thêm thành phần; vẫn sửa được tên", async () => {
    moTrang(); const ngan = await moCapNhat("Bánh cuốn thịt");
    expect(trong(ngan, "Giá").getByText(/đang ngừng bán/)).toBeTruthy();
    expect(within(ngan).queryByRole("button", { name: "Thêm thành phần" })).toBeNull();
    expect(within(ngan).getByRole("button", { name: "Sửa tên và danh mục" })).toBeTruthy();
  });

  it("đang ghi dở mà đóng hay mở phần khác thì hỏi; Ghi tiếp giữ chữ; Thôi thì không hỏi", async () => {
    moTrang(); const { ngan, f } = await moTen("Bánh cuốn trứng");
    go(f, "Tên món", "Đang gõ");
    const hoi = () => screen.findByRole("alertdialog", { name: "Bỏ phần đang ghi?" });
    fireEvent.keyDown(f, { key: "Escape" });
    fireEvent.click(within(await hoi()).getByRole("button", { name: "Ghi tiếp" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect((within(f).getByLabelText("Tên món") as HTMLInputElement).value).toBe("Đang gõ");
    fireEvent.click(within(ngan).getByRole("button", { name: "Đổi ảnh" }));
    fireEvent.click(within(await hoi()).getByRole("button", { name: "Bỏ" }));
    expect(await within(ngan).findByRole("form", { name: "Cập nhật ảnh Bánh cuốn trứng" })).toBeTruthy();
    fireEvent.change(within(ngan).getByLabelText("Lý do cập nhật"), { target: { value: "x" } });
    fireEvent.click(within(ngan).getByRole("button", { name: "Thôi" }));
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("T-257 — thêm thành phần", () => {
  async function moForm() {
    fireEvent.click(within(await moCapNhat("Bánh cuốn trứng")).getByRole("button", { name: "Thêm thành phần" }));
    return screen.findByRole("form", { name: "Thêm thành phần" });
  }
  it("I013: chọn thành phần từ món khác, chỉ gửi id và số lượng; bấm hai lần một lệnh, xong đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 201, body: { menu_item_id: 11, menu_component_id: 103, quantity: 2 } }) });
    const f = await moForm();
    go(f, "Thành phần", "103"); go(f, "Số lượng thành phần", "2"); go(f, "Lý do thêm thành phần", "  bổ sung  ");
    fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText(/Đã thêm thành phần\./);
    expect(ghi(goi)).toHaveLength(1);
    expect(ghi(goi)[0]).toMatchObject({ method: "POST", path: "/menu-items/11/components", body: {
      menu_component_id: 103, quantity: 2, reason: "bổ sung",
    } });
    expect(soLanDoc(goi)).toBeGreaterThan(1); expect(soLanDocGia(goi)).toBeGreaterThan(1);
  });
  it("I018: tạo mới bắt buộc trạm và lý do, rồi gửi đúng giá gốc chủ quán nhập", async () => {
    const goi = moTrang({ ghi: () => ({ status: 201, body: { menu_item_id: 11, menu_component_id: 104, quantity: 1 } }) });
    const f = await moForm();
    go(f, "Thành phần", "new"); go(f, "Tên thành phần mới", "  Rau  "); go(f, "Giá gốc (đồng)", "2000");
    fireEvent.submit(f);
    await waitFor(() => expect(tramSai(f)).toBe("true"));
    expect(oSai(f, "Lý do thêm thành phần")).toBe("true"); expect(ghi(goi)).toHaveLength(0);
    tich(f, "Canh, nước chấm"); tich(f, "Đứng quầy"); go(f, "Lý do thêm thành phần", "thêm rau"); fireEvent.submit(f);
    await screen.findByText(/Đã thêm thành phần\./);
    expect(ghi(goi)[0].body).toEqual({ quantity: 1, reason: "thêm rau", component: {
      name: "Rau", base_price_vnd: 2000, takes_filling: false, station_codes: ["quay", "canh"],
    } });
  });
  it("QC14: từ chối có field gắn đúng ô", async () => {
    const goi = moTrang({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "component.station_codes" } }) });
    const f = await moForm();
    go(f, "Thành phần", "new"); go(f, "Tên thành phần mới", "Rau"); go(f, "Giá gốc (đồng)", "2000");
    tich(f, "Canh, nước chấm"); tich(f, "Đứng quầy"); go(f, "Lý do thêm thành phần", "thêm rau"); fireEvent.submit(f);
    await waitFor(() => expect(tramSai(f)).toBe("true")); expect(ghi(goi)).toHaveLength(1);
  });
});

describe("SMN-14 — món chưa bán", () => {
  const nhap = { ...mau.categories[0].items[0], menu_item_id: 40, item_name: "Bánh cuốn cua", discontinued: true, first_sold_at: null };
  function moNhap(ghiTra: () => TraLoi, chuaBan: () => TraLoi | undefined = () => undefined) {
    let ban = false;
    return moTrang({ doc: () => ({ status: 200, body: { ...mau, uncategorized_items: [...mau.uncategorized_items, ban ? { ...nhap, discontinued: false, first_sold_at: "2026-12-30T01:00:00Z" } : nhap] } }),
      chuaBan: () => chuaBan() ?? ({ status: 200, body: { categories: [], items: ban ? [] : [{ ...menuMau.items[0], menu_item_id: 40, item_name: "Bánh cuốn cua" }], combos: [] } }), ghi: () => { const r = ghiTra(); ban = r.status === 200; return r; } });
  }
  it("ô riêng có số đếm, không lẫn với Ngừng bán; soát giá rồi Bắt đầu bán một chạm, bấm hai lần gửi một", async () => {
    const goi = moNhap(() => ({ status: 200, body: { menu_item_id: 40 } }));
    fireEvent.click(await screen.findByRole("button", { name: /^Ngừng bán/ }));
    expect(screen.queryByText("Bánh cuốn cua")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Chưa bán 1" }));
    expect(screen.getByText("Chưa bán, khách chưa thấy")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật Bánh cuốn cua" }));
    const d = await screen.findByRole("dialog", { name: "Bánh cuốn cua" });
    expect(within(await within(d).findByRole("list", { name: "Giá bán" })).getAllByRole("listitem")).toHaveLength(menuMau.items[0].prices.length);
    expect(within(d).queryByRole("button", { name: /Bán lại|Ngừng bán/ })).toBeNull();
    const nut = within(d).getByRole("button", { name: "Bắt đầu bán" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await within(d).findByText("Khách đã thấy Bánh cuốn cua trên menu.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-items/40/resumption", body: {} }]);
  });
  it("đọc giá món chưa bán hỏng thì nói và cho đọc lại ngay trong ngăn", async () => {
    let lan = 0;
    moNhap(() => ({ status: 200 }), () => ++lan === 1 ? { status: 500, body: { code: "internal_error" } } : undefined);
    fireEvent.click(await screen.findByRole("button", { name: /^Chưa bán/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Cập nhật Bánh cuốn cua" }));
    const d = await screen.findByRole("dialog", { name: "Bánh cuốn cua" });
    fireEvent.click(await within(d).findByRole("button", { name: "Đọc lại giá" }));
    expect(await within(d).findByRole("list", { name: "Giá bán" })).toBeTruthy();
  });
  it("bị từ chối thì nút còn đó và nói vì sao; tìm tên thì chỉ sang ô Chưa bán", async () => {
    moNhap(() => ({ status: 500, body: { code: "internal_error", message: "x" } }));
    fireEvent.change(await screen.findByLabelText("Tìm tên món"), { target: { value: "cua" } });
    fireEvent.click(await screen.findByRole("button", { name: "Sang ô Chưa bán" }));
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật Bánh cuốn cua" }));
    const d = await screen.findByRole("dialog", { name: "Bánh cuốn cua" });
    fireEvent.click(within(d).getByRole("button", { name: "Bắt đầu bán" }));
    expect(await within(d).findByRole("alert")).toBeTruthy();
    expect(within(d).getByRole("button", { name: "Bắt đầu bán" })).toBeTruthy();
  });
});
