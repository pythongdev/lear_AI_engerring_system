// Test hồi quy P4A-04 — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: danh sách món là đúng thứ backend trả từ GET /menu-categories, kể cả món ngừng bán và món chưa xếp; trang không
// cộng, không tính thử giá (ADR-086 — giá món do backend tính từ thành phần) — T-234 (chủ repo 2026-10-23) cho trang bày
// giá đọc từ GET /menu, đúng từng tổ hợp backend trả. T-238 (chủ repo 2026-10-23) thêm ngăn *Cập nhật* mỗi món: đổi tên,
// chuyển danh mục, đổi giá gốc thành phần, ngừng bán — hồi quy I-018 phía FE (mọi lệnh cập nhật mang lý do, thiếu lý do
// không gửi) và I-013 (FE không gửi giá món, chỉ giá gốc chủ quán gõ); ghi chờ backend xác nhận rồi đọc lại, không ghi
// tay cache (ADR-102 điểm 2); lời từ chối có field gắn đúng ô; bấm gửi hai lần chỉ gửi một lệnh (fe-02 §3).
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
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
  { option_group_id: 5, name: "Nhân", menu_item_ids: [11], prerequisite_option_ids: [], options: [
    { menu_option_id: 51, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null }] },
  { option_group_id: 6, name: "Lượng nhân", menu_item_ids: [11], prerequisite_option_ids: [51], options: [
    { menu_option_id: 61, name: "Thường", surcharge_vnd: 0, is_default: true, hidden_at: null }] },
  { option_group_id: 7, name: "Rau", menu_item_ids: [], prerequisite_option_ids: [], options: [
    { menu_option_id: 71, name: "Có rau", surcharge_vnd: 0, is_default: true, hidden_at: null }] },
];

// Cố ý không theo id hay chữ cái: trang giữ thứ tự backend, không tự xếp.
const mau: MenuCategoryList = {
  categories: [
    danhMuc(2, "Bánh cuốn", [
      { menu_item_id: 11, item_name: "Bánh cuốn trứng", components: coTram(11), discontinued: false },
      { menu_item_id: 10, item_name: "Bánh cuốn thịt", components: [], discontinued: true },
    ]),
    danhMuc(1, "Đồ uống", []),
  ],
  uncategorized_items: [{ menu_item_id: 20, item_name: "Chả quế", components: coTram(20), discontinued: false }],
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

// SMN-05: hai combo đang hiện và một combo đã ẩn cùng có Bánh cuốn trứng.
const comboMau: components["schemas"]["MenuComboList"] = { combos: [[1, null], [2, null], [3, "2026-12-01T01:00:00Z"]].map(([id, an]) => ({
  menu_combo_id: Number(id), name: `Combo ${id}`, price_vnd: 30000, image_url: null, person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z",
  hidden_at: an as string | null, hidden_by_person_id: null, hidden_by_name: null,
  items: [{ menu_item_id: 11, item_name: "Bánh cuốn trứng", quantity: 1 }] as never })) };

type TraLoi = { status: number; body?: unknown };
function moTrang(tl: { combo?: TraLoi; doc?: (lan: number) => TraLoi; menu?: (lan: number) => TraLoi; ghi?: (g: GoiDen) => TraLoi } = {}) {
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
    if (g.method === "GET" && g.path === "/menu-combos") return tl.combo ?? { status: 200, body: comboMau };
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
const soLanDoc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/menu-categories").length;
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
  return screen.findByRole("dialog", { name: `Cập nhật ${ten}` });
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
      .toEqual(["GET /menu", "GET /menu-categories", "GET /menu-combos"]));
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
  it("I004: ba bước, dùng lại Bánh cuốn và thêm thứ mới hai trạm; Nhân và Lượng nhân chọn sẵn; gửi đúng thân, hiện giá backend trả", async () => {
    const monMoi = { ...menuMau.items[0], menu_item_id: 30, item_name: "Bánh cuốn tôm" };
    const goi = moTrang({ ghi: taoDuoc, menu: (lan) => ({ status: 200, body: lan === 1 ? menuMau : { ...menuMau, items: [...menuMau.items, monMoi] } }) });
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
    expect(await screen.findByText(/Đã thêm món Bánh cuốn tôm\./)).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-items", body: {
      name: "Bánh cuốn tôm", menu_category_id: 1, option_group_ids: [5, 6], components: [
        { menu_component_id: 101, quantity: 2 },
        { name: "Tôm khô", base_price_vnd: 2000, quantity: 1, takes_filling: false, station_codes: ["quay", "gap_banh"] },
      ] } }]);
    const bang = await screen.findByRole("list", { name: "Giá Bánh cuốn tôm" });
    expect(within(bang).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Thịt35.000đ", "Chay30.000đ"]);
    expect(soLanDoc(goi)).toBe(2);
    expect(goi.some((g) => g.path === "/price-quotes")).toBe(false);
    bam(nganThem(), "Thêm ảnh");
    expect(screen.getByRole("form", { name: "Cập nhật ảnh Bánh cuốn tôm" })).toBeTruthy();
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

describe("trang sản phẩm — ngăn Cập nhật", () => {
  it("mở ngăn Cập nhật của món đang bán không báo trùng key", async () => {
    const loi = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      moTrang();
      const ngan = await moCapNhat("Bánh cuốn trứng");
      expect(await within(ngan).findByRole("form", { name: "Thêm thành phần" })).toBeTruthy();
      expect(loi.mock.calls.filter((args) => args.some((arg) => typeof arg === "string" && arg.includes("same key"))))
        .toEqual([]);
    } finally {
      loi.mockRestore();
    }
  });
});

describe("trang sản phẩm — đổi tên món", () => {
  async function moDoiTen(ten: string) {
    const ngan = await moCapNhat(ten);
    return within(ngan).getByRole("form", { name: `Đổi tên ${ten}` });
  }

  it("tên cũ điền sẵn; thiếu lý do thì không gửi", async () => {
    const goi = moTrang();
    const f = await moDoiTen("Bánh cuốn trứng");
    expect((within(f).getByLabelText("Tên mới") as HTMLInputElement).value).toBe("Bánh cuốn trứng");
    go(f, "Tên mới", "Bánh cuốn trứng gà");
    go(f, "Lý do", "   ");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên" }));
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("gửi tên và lý do tới đúng món, báo theo tên backend trả, đọc lại danh sách", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_item_id: 11, name: "Bánh cuốn trứng gà" } }) });
    const f = await moDoiTen("Bánh cuốn trứng");
    go(f, "Tên mới", "Bánh cuốn trứng gà");
    go(f, "Lý do", "Ghi rõ trứng gà");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên" }));
    expect(await screen.findByText("Đã đổi tên thành Bánh cuốn trứng gà.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{
      method: "PUT", path: "/menu-items/11", body: { name: "Bánh cuốn trứng gà", reason: "Ghi rõ trứng gà" },
    }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    await waitFor(() => expect(soLanDocGia(goi)).toBe(2));
    // Lưu xong ngăn vẫn mở để cập nhật tiếp.
    expect(screen.getByRole("dialog", { name: "Cập nhật Bánh cuốn trứng" })).toBeTruthy();
  });

  it("món ngừng bán vẫn đổi tên, chuyển danh mục được; có form bán lại thay form ngừng bán, không đổi giá ở đây", async () => {
    const goi = moTrang();
    const ngan = await moCapNhat("Bánh cuốn thịt");
    expect(within(ngan).getByRole("form", { name: "Đổi tên Bánh cuốn thịt" })).toBeTruthy();
    expect(within(ngan).getByRole("form", { name: "Chuyển danh mục Bánh cuốn thịt" })).toBeTruthy();
    expect(within(ngan).queryByRole("form", { name: /^Ngừng bán/ })).toBeNull();
    // T-243 (ADR-126 điểm 4): câu "Chưa có cách bán lại" nhường chỗ cho form Bán lại.
    expect(within(ngan).getByRole("form", { name: "Bán lại Bánh cuốn thịt" })).toBeTruthy();
    expect(ngan.textContent ?? "").not.toMatch(/Chưa có cách bán lại/);
    expect(ngan.textContent ?? "").toMatch(/không đổi giá ở đây/);
    expect(within(ngan).queryByRole("form", { name: /^Giá gốc/ })).toBeNull();
    expect(soLanThu(goi)).toBe(0);
  });

  it("tên trùng (409): lỗi gắn ô Tên mới", async () => {
    moTrang({ ghi: () => ({ status: 409, body: { code: "menu_item_name_conflict" } }) });
    const f = await moDoiTen("Chả quế");
    go(f, "Tên mới", "Bánh cuốn trứng");
    go(f, "Lý do", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên" }));
    await waitFor(() => expect(oSai(f, "Tên mới")).toBe("true"));
    expect(f.textContent ?? "").toMatch(/trùng/);
  });
});

describe("trang sản phẩm — chuyển danh mục", () => {
  async function formDanhMuc(ten: string) {
    const ngan = await moCapNhat(ten);
    return within(ngan).getByRole("form", { name: `Chuyển danh mục ${ten}` });
  }

  it("chọn được danh mục khác đang hiện, theo thứ backend; chuyển cần lý do, thiếu thì không gửi", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: danhMuc(1, "Đồ uống", []) }) });
    const f = await formDanhMuc("Bánh cuốn trứng");
    const chon = within(f).getByLabelText("Danh mục mới") as HTMLSelectElement;
    expect([...chon.options].filter((o) => o.value !== "").map((o) => [o.value, o.textContent])).toEqual([["1", "Đồ uống"]]);
    fireEvent.change(chon, { target: { value: "1" } });
    go(f, "Lý do chuyển", "   ");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu danh mục" }));
    await waitFor(() => expect(oSai(f, "Lý do chuyển")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
    go(f, "Lý do chuyển", "Xếp lại menu");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu danh mục" }));
    expect(await screen.findByText("Đã chuyển Bánh cuốn trứng sang Đồ uống.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{
      method: "PUT", path: "/menu-items/11/category", body: { menu_category_id: 1, reason: "Xếp lại menu" },
    }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("món chưa xếp: xếp lần đầu không hỏi lý do, thân lệnh chỉ có menu_category_id", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: danhMuc(2, "Bánh cuốn", []) }) });
    const f = await formDanhMuc("Chả quế");
    expect(within(f).queryByLabelText("Lý do chuyển")).toBeNull();
    const chon = within(f).getByLabelText("Danh mục mới") as HTMLSelectElement;
    expect([...chon.options].filter((o) => o.value !== "").map((o) => o.value)).toEqual(["2", "1"]);
    fireEvent.change(chon, { target: { value: "2" } });
    fireEvent.click(within(f).getByRole("button", { name: "Lưu danh mục" }));
    expect(await screen.findByText("Đã chuyển Chả quế sang Bánh cuốn.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/menu-items/20/category", body: { menu_category_id: 2 } }]);
  });

  it("chưa chọn danh mục: không gửi, đánh dấu ô Danh mục mới", async () => {
    const goi = moTrang();
    const f = await formDanhMuc("Bánh cuốn trứng");
    go(f, "Lý do chuyển", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu danh mục" }));
    await waitFor(() => expect(oSai(f, "Danh mục mới")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("danh mục đích vừa bị ẩn (409 menu_category_hidden): báo trong form và đọc lại danh sách", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "menu_category_hidden" } }) });
    const f = await formDanhMuc("Bánh cuốn trứng");
    fireEvent.change(within(f).getByLabelText("Danh mục mới"), { target: { value: "1" } });
    go(f, "Lý do chuyển", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu danh mục" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/không còn dùng được/));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
});

describe("trang sản phẩm — giá gốc thành phần", () => {
  async function formGia(mon: string, thanhPhan: string) {
    const ngan = await moCapNhat(mon);
    return within(ngan).findByRole("form", { name: `Giá gốc ${thanhPhan}` });
  }

  it("liệt kê thành phần đọc qua tính thử với tổ hợp đầu của món", async () => {
    const goi = moTrang();
    const ngan = await moCapNhat("Bánh cuốn trứng");
    expect(await within(ngan).findByRole("form", { name: "Giá gốc Bánh cuốn" })).toBeTruthy();
    expect(within(ngan).getByRole("form", { name: "Giá gốc Trứng" })).toBeTruthy();
    // SMN-03 A5: câu chung chung nhường chỗ cho tên món, tên combo ngay trong form.
    expect(ngan.textContent ?? "").not.toMatch(/mọi món dùng chung thành phần này đổi giá theo/);
    expect(await within(within(ngan).getByRole("form", { name: "Giá gốc Trứng" })).findByText("Đổi ngay")).toBeTruthy();
    const thu = goi.filter((g) => g.path === "/price-quotes");
    expect(thu).toHaveLength(1);
    expect(thu[0].body).toEqual({ lines: [{ menu_item_id: 11, quantity: 1, option_ids: [51] }] });
    // Giá gốc hiện tại điền sẵn đúng số backend trả.
    const f = within(ngan).getByRole("form", { name: "Giá gốc Bánh cuốn" });
    expect((within(f).getByLabelText("Giá gốc mới (đồng)") as HTMLInputElement).value).toBe("10000");
  });

  it("gửi đúng giá gốc chủ quán gõ và lý do, không gửi giá món; xong thì đọc lại menu, danh sách và tính thử", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_component_id: 102, base_price_vnd: 6000 } }) });
    const f = await formGia("Bánh cuốn trứng", "Trứng");
    go(f, "Giá gốc mới (đồng)", "6000");
    go(f, "Lý do đổi giá", "Trứng lên giá");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu giá" }));
    expect(await screen.findByText("Đã đổi giá gốc Trứng.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{
      method: "PUT", path: "/menu-components/102/base-price", body: { base_price_vnd: 6000, reason: "Trứng lên giá" },
    }]);
    await waitFor(() => expect(soLanDocGia(goi)).toBe(2));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    await waitFor(() => expect(soLanThu(goi)).toBe(2));
  });

  it("thiếu lý do, giá âm hoặc không nguyên: không gửi, đánh dấu đúng ô", async () => {
    const goi = moTrang();
    const f = await formGia("Bánh cuốn trứng", "Trứng");
    go(f, "Giá gốc mới (đồng)", "6000");
    go(f, "Lý do đổi giá", " ");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu giá" }));
    await waitFor(() => expect(oSai(f, "Lý do đổi giá")).toBe("true"));
    go(f, "Lý do đổi giá", "thử");
    for (const sai of ["-1", "1500.5", "abc"]) {
      go(f, "Giá gốc mới (đồng)", sai);
      fireEvent.click(within(f).getByRole("button", { name: "Lưu giá" }));
      await waitFor(() => expect(oSai(f, "Giá gốc mới (đồng)")).toBe("true"));
    }
    expect(ghi(goi)).toEqual([]);
  });

  it("lời từ chối có field base_price_vnd gắn ô Giá gốc mới", async () => {
    moTrang({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "base_price_vnd" } }) });
    const f = await formGia("Bánh cuốn trứng", "Trứng");
    go(f, "Giá gốc mới (đồng)", "6000");
    go(f, "Lý do đổi giá", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu giá" }));
    await waitFor(() => expect(oSai(f, "Giá gốc mới (đồng)")).toBe("true"));
  });

  it("bấm lưu giá hai lần liền chỉ gửi một lệnh", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_component_id: 102, base_price_vnd: 6000 } }) });
    const f = await formGia("Bánh cuốn trứng", "Trứng");
    go(f, "Giá gốc mới (đồng)", "6000");
    go(f, "Lý do đổi giá", "thử");
    const nut = within(f).getByRole("button", { name: "Lưu giá" });
    fireEvent.click(nut);
    fireEvent.click(nut);
    expect(await screen.findByText("Đã đổi giá gốc Trứng.")).toBeTruthy();
    expect(ghi(goi)).toHaveLength(1);
  });
});

describe("trang sản phẩm — ngừng bán", () => {
  async function formNgung(ten: string) {
    const ngan = await moCapNhat(ten);
    return within(ngan).getByRole("form", { name: `Ngừng bán ${ten}` });
  }

  it("thiếu lý do thì không gửi; có lý do thì gửi đúng thân, báo và đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_item_id: 11, discontinued_at: "2026-10-23T05:00:00Z" } }) });
    const f = await formNgung("Bánh cuốn trứng");
    fireEvent.click(within(f).getByRole("button", { name: "Ngừng bán" }));
    await waitFor(() => expect(oSai(f, "Lý do ngừng bán")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
    go(f, "Lý do ngừng bán", "Hết mùa");
    fireEvent.click(within(f).getByRole("button", { name: "Ngừng bán" }));
    expect(await screen.findByText("Đã ngừng bán Bánh cuốn trứng.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{
      method: "POST", path: "/menu-items/11/discontinuation", body: { reason: "Hết mùa" },
    }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    await waitFor(() => expect(soLanDocGia(goi)).toBe(2));
  });

  it("món đã ngừng bán ở backend (409 menu_item_discontinued): báo và đọc lại danh sách", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "menu_item_discontinued" } }) });
    const f = await formNgung("Bánh cuốn trứng");
    go(f, "Lý do ngừng bán", "Hết mùa");
    fireEvent.click(within(f).getByRole("button", { name: "Ngừng bán" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/đã ngừng bán/i));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
});

// T-243 — bán lại món đã ngừng (ADR-126, U-104 đóng 2026-10-24): POST /menu-items/{id}/resumption thân { reason }. Claude viết
// TRƯỚC khi có code. Hợp đồng màn: món ngừng bán có form "Bán lại <tên>" (ô "Lý do bán lại" bắt buộc, nút "Bán lại"); món đang bán
// không có form ấy; xong báo "Đã bán lại <tên>." và đọc lại danh sách cùng giá; 409 menu_item_not_discontinued báo món đang bán
// và đọc lại; bấm hai lần chỉ một lệnh.
describe("T-243 — bán lại món đã ngừng", () => {
  async function formBanLai(ten: string) {
    const ngan = await moCapNhat(ten);
    return within(ngan).getByRole("form", { name: `Bán lại ${ten}` });
  }

  it("I018: thiếu lý do thì không gửi; có lý do thì gửi đúng thân một lần, báo và đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { menu_item_id: 10 } }) });
    const f = await formBanLai("Bánh cuốn thịt");
    fireEvent.click(within(f).getByRole("button", { name: "Bán lại" }));
    await waitFor(() => expect(oSai(f, "Lý do bán lại")).toBe("true"));
    go(f, "Lý do bán lại", "   ");
    fireEvent.click(within(f).getByRole("button", { name: "Bán lại" }));
    await waitFor(() => expect(oSai(f, "Lý do bán lại")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
    go(f, "Lý do bán lại", "  Có hàng lại  ");
    fireEvent.submit(f); fireEvent.submit(f);
    expect(await screen.findByText("Đã bán lại Bánh cuốn thịt.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-items/10/resumption", body: { reason: "Có hàng lại" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    await waitFor(() => expect(soLanDocGia(goi)).toBe(2));
  });

  it("món đang bán không có form bán lại", async () => {
    moTrang();
    const ngan = await moCapNhat("Bánh cuốn trứng");
    expect(within(ngan).queryByRole("form", { name: /^Bán lại/ })).toBeNull();
    expect(within(ngan).getByRole("form", { name: "Ngừng bán Bánh cuốn trứng" })).toBeTruthy();
  });

  it("món đã được bán lại ở nơi khác (409 menu_item_not_discontinued): báo món đang bán và đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "menu_item_not_discontinued" } }) });
    const f = await formBanLai("Bánh cuốn thịt");
    go(f, "Lý do bán lại", "Có hàng lại");
    fireEvent.click(within(f).getByRole("button", { name: "Bán lại" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/đang bán/i));
    expect(f.textContent ?? "").not.toMatch(/menu_item_not_discontinued/);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("thiếu lý do ở backend (400 field=reason): lỗi gắn ô Lý do bán lại", async () => {
    moTrang({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "reason" } }) });
    const f = await formBanLai("Bánh cuốn thịt");
    go(f, "Lý do bán lại", "x");
    fireEvent.click(within(f).getByRole("button", { name: "Bán lại" }));
    await waitFor(() => expect(oSai(f, "Lý do bán lại")).toBe("true"));
  });
});

describe("T-257 — thêm thành phần", () => {
  async function moForm() {
    await moCapNhat("Bánh cuốn trứng");
    return screen.findByRole("form", { name: "Thêm thành phần" });
  }
  it("I013: chọn thành phần từ món khác, chỉ gửi id và số lượng; bấm hai lần một lệnh, xong đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 201, body: { menu_item_id: 11, menu_component_id: 103, quantity: 2 } }) });
    const f = await moForm();
    go(f, "Thành phần", "103"); go(f, "Số lượng thành phần", "2"); go(f, "Lý do thêm thành phần", "  bổ sung  ");
    fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText("Đã thêm thành phần.");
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
    await screen.findByText("Đã thêm thành phần.");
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
