// Test hồi quy P4A-05 (combo) — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: giá combo là giá RIÊNG chủ quán đặt (shop-facts §8.9, U-092 đóng 2026-10-14; hợp đồng POST /menu-combos) — trang
// không cộng giá món; giá theo nhân là số POST /price-quotes trả trong một lời gọi, hỏng thì còn price_vnd (SMN-09, ADR-086); món trong combo chọn
// từ GET /menu-categories (cùng khoá query với trang Sản phẩm), món ngừng bán không chọn được; đổi giá và ẩn bắt buộc
// lý do; đổi giá trong giờ bán bị backend từ chối và trang nói đúng lý do; ô Đang bán là đúng combo GET /menu trả;
// ghi chờ backend xác nhận rồi đọc lại, không ghi tay cache (ADR-102 điểm 2); lời từ chối gắn đúng ô; bấm hai lần gửi một lệnh.
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import Page from "./page";
import { ApiProvider } from "@/lib/api/provider";

type MenuComboList = components["schemas"]["MenuComboList"];
type MenuCombo = components["schemas"]["MenuCombo"];
type MenuCategoryList = components["schemas"]["MenuCategoryList"];

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/chu-quan/combo",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function combo(id: number, name: string, price_vnd: number, items: MenuCombo["items"]): MenuCombo {
  return {
    image_url: null, menu_combo_id: id, name, price_vnd, person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z", price_set_at: "2026-11-02T01:00:00Z", first_sold_at: "2026-09-01T00:00:00Z",
    hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, items,
  };
}

// Giá combo cố ý KHÁC mọi phép cộng giá món: trang phải bày đúng số backend trả.
const mauCombo: MenuComboList = {
  combos: [
    combo(5, "Combo Đầy đủ", 45000, [
      { menu_item_id: 11, item_name: "Bánh cuốn trứng", quantity: 2, discontinued: false, surcharges: [
        { menu_option_id: 3, option_group_name: "Nhân", option_name: "Thịt", surcharge_vnd: 2000 },
      ], detached_option_groups: [] },
      { menu_item_id: 20, item_name: "Chả quế", quantity: 1, discontinued: true, surcharges: [], detached_option_groups: [] },
    ]),
    combo(4, "Combo Chay", 30000, [
      { menu_item_id: 12, item_name: "Bánh cuốn chay", quantity: 1, discontinued: false, surcharges: [], detached_option_groups: [] },
    ]),
  ],
};

const mauMon: MenuCategoryList = {
  categories: [{
    menu_category_id: 2, name: "Bánh cuốn", person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z",
    hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, items: [
      { menu_item_id: 11, item_name: "Bánh cuốn trứng", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] },
      { menu_item_id: 10, item_name: "Bánh cuốn thịt", discontinued: true, first_sold_at: "2026-09-01T00:00:00Z", components: [] },
      { menu_item_id: 12, item_name: "Bánh cuốn chay", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] },
    ],
  }],
  uncategorized_items: [{ menu_item_id: 20, item_name: "Chả quế", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] }],
};

// SMN-04: Bánh cuốn trứng có hai phần nhận nhân nên mức gợi ý 2.000đ là số backend đã nhân; Chả quế không mang nhóm nào.
const muc = (menu_option_id: number, option_group_name: string, option_name: string, surcharge_vnd: number) => ({ menu_option_id, option_group_name, option_name, surcharge_vnd });
const mauGoiY = { items: [
  { menu_item_id: 11, surcharges: [muc(1, "Nhân", "Chay", 0), muc(3, "Nhân", "Thịt", 2000)] },
  { menu_item_id: 12, surcharges: [muc(3, "Nhân", "Thịt", 1000)] },
] };
const mauMenu = { categories: [], combos: [], items: [
  { menu_item_id: 11, item_name: "Bánh cuốn trứng", option_groups: [], menu_category_id: 2, prices: [{ option_ids: [3], unit_price_vnd: 17000 }, { option_ids: [1], unit_price_vnd: 15000 }] },
  { menu_item_id: 20, item_name: "Chả quế", option_groups: [], menu_category_id: null, prices: [{ option_ids: [], unit_price_vnd: 11000 }] },
] };

type TraLoi = { status: number; body?: unknown };
function moTrang(tl: { doc?: (lan: number) => TraLoi; ghi?: (g: GoiDen) => TraLoi; goiY?: () => TraLoi; menu?: () => TraLoi; nhac?: unknown[] } = {}) {
  let lan = 0;
  return voiBackend(<Page />, (g) => {
    if (g.method === "GET" && g.path === "/menu-combos") {
      lan += 1;
      return tl.doc ? tl.doc(lan) : { status: 200, body: mauCombo };
    }
    if (g.method === "GET" && g.path === "/menu-categories") return { status: 200, body: mauMon };
    if (g.path === "/menu-combos/price-reviews") return { status: 200, body: { reviews: tl.nhac ?? [] } };
    if (g.path === "/price-changes") return { status: 200, body: { changes: [], next_before_id: null } };
    if (g.method === "GET" && g.path === "/menu-combos/surcharge-suggestions") return tl.goiY ? tl.goiY() : { status: 200, body: mauGoiY };
    if (g.method === "GET" && g.path === "/menu") return tl.menu ? tl.menu() : { status: 200, body: mauMenu };
    if (g.method === "POST" && g.path === "/price-quotes") return { status: 200, body: { lines: [], total_vnd: 41000 } };
    if (g.method !== "GET") return tl.ghi ? tl.ghi(g) : { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
const soLanDoc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/menu-combos").length;
const ghi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET" && x.path !== "/price-quotes");

function go(o: HTMLElement, nhan: string, giaTri: string) {
  fireEvent.change(within(o).getByLabelText(nhan), { target: { value: giaTri } });
}
const oSai = (o: HTMLElement, nhan: string) => within(o).getByLabelText(nhan).getAttribute("aria-invalid");
/** Dòng của combo, sang đúng ô lọc đang chứa nó: Combo Đầy đủ có Chả quế đang ngừng nên nằm ở ô Khách không thấy. */
async function dongCombo(ten: string) {
  const loc = await screen.findByRole("group", { name: "Lọc combo" });
  for (const o of within(loc).getAllByRole("button")) {
    const nut = screen.queryByRole("button", { name: `Xem ${ten}` });
    if (nut) return nut;
    fireEvent.click(o);
  }
  return screen.getByRole("button", { name: `Xem ${ten}` });
}
/** Chạm dòng combo rồi bấm Sửa combo hay Ẩn trong ngăn xem. */
async function mo(nhanNut: string) {
  const ten = nhanNut.replace(/^(Ẩn|Sửa) /, "");
  fireEvent.click(await dongCombo(ten));
  const nut = within(await screen.findByRole("dialog", { name: ten })).getByRole("button", { name: nhanNut.startsWith("Ẩn ") ? nhanNut : "Sửa combo" });
  await waitFor(() => expect(nut.hasAttribute("disabled")).toBe(false));
  fireEvent.click(nut);
  return screen.findByRole("form", { name: nhanNut.replace(/^Sửa /, "Cập nhật ") });
}
async function formLap() {
  const nutLap = await screen.findByRole("button", { name: "Lập combo" });
  await waitFor(() => expect(nutLap.hasAttribute("disabled")).toBe(false));
  fireEvent.click(nutLap);
  return screen.findByRole("form", { name: "Lập combo" });
}
const nutNgan = (ten: string) => within(screen.getByRole("dialog", { name: "Lập combo" })).getByRole("button", { name: ten });
const chonMon = (f: HTMLElement, id: string) => go(f, "Thêm món vào combo", id);
const buoc = (ten: string) => waitFor(() => expect(screen.getByRole("list", { name: "Các bước" }).querySelector('[aria-current="step"]')?.textContent).toContain(ten));
/** Đi tới bước Phụ thu với 2 Bánh cuốn trứng và 1 Chả quế, giá 35.000đ. */
async function toiPhuThu(gia = "35000") {
  const f = await formLap();
  go(f, "Tên combo", " Combo Nhỏ ");
  chonMon(f, "11"); chonMon(f, "20");
  fireEvent.click(within(f).getByRole("button", { name: "Thêm Bánh cuốn trứng" }));
  fireEvent.click(nutNgan("Tiếp")); await buoc("Giá");
  go(f, "Giá combo, chưa cộng phụ thu (đồng)", gia);
  fireEvent.click(nutNgan("Tiếp")); await buoc("Phụ thu");
  await within(f).findByLabelText("Thịt cho Bánh cuốn trứng (đồng)");
  return f;
}
const lapXong = () => ({ status: 201, body: combo(6, "Combo Nhỏ", 35000, []) });

describe("SMN-04 — mức gợi ý cũ không được dùng để lập combo", () => {
  it("I034: đã có bản cũ mà đọc lại lúc mở form bị hỏng thì báo và khoá lưu; đọc lại được thì lưu được", async () => {
    let lan = 0;
    const goi = moTrang({ ghi: lapXong, goiY: () => ++lan === 2 ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: lan === 1 ? { items: [] } : mauGoiY } });
    await dongCombo("Combo Đầy đủ");
    await waitFor(() => expect(lan).toBe(1));
    const f = await formLap();
    go(f, "Tên combo", "Mới"); chonMon(f, "11");
    fireEvent.click(nutNgan("Tiếp")); await buoc("Giá");
    go(f, "Giá combo, chưa cộng phụ thu (đồng)", "35000");
    fireEvent.click(nutNgan("Tiếp")); await buoc("Phụ thu");
    expect((await within(f).findByRole("alert")).textContent).toContain("Chưa đọc được mức của món lẻ");
    expect(nutNgan("Lưu combo").hasAttribute("disabled")).toBe(true);
    fireEvent.submit(f); expect(ghi(goi)).toHaveLength(0);
    fireEvent.click(within(f).getByRole("button", { name: "Đọc lại" }));
    expect(((await within(f).findByLabelText("Thịt cho Bánh cuốn trứng (đồng)")) as HTMLInputElement).value).toBe("2000");
    fireEvent.click(nutNgan("Lưu combo"));
    await waitFor(() => expect(ghi(goi)).toHaveLength(1));
    expect((ghi(goi)[0].body as { surcharges: unknown[] }).surcharges.length).toBeGreaterThan(0);
  });
});

describe("trang combo — danh sách", () => {
  it("bày combo đúng thứ backend kèm món, combo có món ngừng nêu món gây ra, mức phụ thu nằm trong ngăn xem (SMN-09 A1, A4)", async () => {
    moTrang();
    expect((await screen.findByRole("button", { name: "Xem Combo Chay" })).closest("li")?.textContent).toMatch(/1 bánh cuốn chay.*30\.000đ/);
    expect(screen.queryByRole("button", { name: "Xem Combo Đầy đủ" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Khách không thấy 1" }));
    const day = screen.getByRole("button", { name: "Xem Combo Đầy đủ" }).closest("li")!;
    expect(day.textContent).toContain("2 bánh cuốn trứng, 1 chả quế");
    expect(day.textContent).toContain("Khách không thấy, vì Chả quế đang ngừng bán");
    expect(day.textContent).toMatch(/45\.000đ/);
    expect(day.textContent).not.toMatch(/phụ thu|2\.000/);
    fireEvent.click(screen.getByRole("button", { name: "Xem Combo Đầy đủ" }));
    const d = await screen.findByRole("dialog", { name: "Combo Đầy đủ" });
    expect(within(d).getByRole("heading", { name: "Món trong combo" })).toBeTruthy();
    expect(d.textContent).toMatch(/Nhân, Thịt: \+2\.000đ mỗi suất/);
  });

  it("SMN-19: Xem như khách mở menu khách ở thẻ mới (combo.md §5)", async () => {
    moTrang();
    const a = await screen.findByRole("link", { name: /Xem như khách/ });
    expect([a.getAttribute("href"), a.getAttribute("target")]).toEqual(["/dat-mon", "_blank"]);
  });

  it("không có nút xoá, đổi tên, sửa món hay phụ thu rời — chỉnh sửa nằm trong hộp thoại", async () => {
    moTrang();
    await dongCombo("Combo Đầy đủ");
    expect(screen.queryByRole("button", { name: /xoá|xóa|đổi tên|sửa món|phụ thu/i })).toBeNull();
  });

  it("chưa có combo: nói chưa có, vẫn cho lập", async () => {
    moTrang({ doc: () => ({ status: 200, body: { combos: [] } }) });
    expect(await screen.findByText(/Chưa có combo/)).toBeTruthy();
    expect(await formLap()).toBeTruthy();
  });

  it("đọc lỗi: báo không đọc được", async () => {
    moTrang({ doc: () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(() => expect(screen.getByRole("alert").textContent ?? "").toMatch(/Chưa đọc được danh sách combo/));
  });
});

describe("trang combo — lập ba bước (SMN-04)", () => {
  it("món chọn được là món còn bán theo thứ tự backend; mức điền sẵn từ backend, sửa được từng ô; gửi một lệnh đủ món và mức", async () => {
    const goi = moTrang({ ghi: lapXong });
    const f = await formLap();
    const chon = within(f).getByLabelText("Thêm món vào combo") as HTMLSelectElement;
    expect([...chon.options].filter((o) => o.value !== "").map((o) => [o.value, o.textContent]))
      .toEqual([["11", "Bánh cuốn trứng"], ["12", "Bánh cuốn chay"], ["20", "Chả quế"]]);
    fireEvent.click(nutNgan("Thôi"));
    const g = await toiPhuThu();
    const o = (ten: string) => within(g).getByLabelText(`${ten} cho Bánh cuốn trứng (đồng)`) as HTMLInputElement;
    expect([o("Chay").value, o("Thịt").value]).toEqual(["0", "2000"]);
    expect(g.textContent).toContain("Nhân, đang cộng 0đ");
    expect(within(g).queryByRole("group", { name: /Chả quế/ })).toBeNull();
    go(g, "Thịt cho Bánh cuốn trứng (đồng)", "1500");
    const luu = nutNgan("Lưu combo");
    fireEvent.click(luu); fireEvent.click(luu);
    expect(await screen.findByText("Đã lập combo Combo Nhỏ, kèm phụ thu. Khách chưa thấy; soát xong thì mở combo ở ô Chưa bán và bấm Bắt đầu bán.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-combos", body: { name: "Combo Nhỏ", price_vnd: 35000,
      items: [{ menu_item_id: 11, quantity: 2 }, { menu_item_id: 20, quantity: 1 }],
      surcharges: [{ menu_item_id: 11, menu_option_id: 1, surcharge_vnd: 0 }, { menu_item_id: 11, menu_option_id: 3, surcharge_vnd: 1500 }] } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((within(await formLap()).getByLabelText("Tên combo") as HTMLInputElement).value).toBe("");
  });

  it("thiếu tên, thiếu món, giá hay mức không phải số đồng: đứng lại đúng bước, đánh dấu đúng ô, không gửi", async () => {
    const goi = moTrang();
    const f = await formLap();
    fireEvent.click(nutNgan("Tiếp"));
    await waitFor(() => expect(oSai(f, "Tên combo")).toBe("true"));
    expect(oSai(f, "Thêm món vào combo")).toBe("true");
    fireEvent.click(nutNgan("Thôi"));
    const g = await toiPhuThu();
    go(g, "Thịt cho Bánh cuốn trứng (đồng)", "-5");
    fireEvent.click(nutNgan("Lưu combo"));
    await waitFor(() => expect(oSai(g, "Thịt cho Bánh cuốn trứng (đồng)")).toBe("true"));
    fireEvent.click(nutNgan("Quay lại")); await buoc("Giá");
    for (const sai of ["1500.5", "0", ""]) {
      go(g, "Giá combo, chưa cộng phụ thu (đồng)", sai);
      fireEvent.click(nutNgan("Tiếp"));
      await waitFor(() => expect(oSai(g, "Giá combo, chưa cộng phụ thu (đồng)")).toBe("true"));
    }
    expect(ghi(goi)).toEqual([]);
  });

  it("giá mua rời là số tính thử của backend ở tổ hợp rẻ nhất; đọc không được thì để trống, vẫn đi tiếp được", async () => {
    const goi = moTrang();
    await toiPhuThu();
    fireEvent.click(nutNgan("Quay lại"));
    expect((await screen.findByText(/Mua rời từng món/)).textContent).toContain("41.000đ");
    expect(goi.find((g) => g.path === "/price-quotes")?.body).toEqual({ lines: [
      { menu_item_id: 11, quantity: 2, option_ids: [1] }, { menu_item_id: 20, quantity: 1, option_ids: [] }] });
    cleanup();
    moTrang({ menu: () => ({ status: 500, body: { code: "internal_error" } }) });
    expect(await toiPhuThu()).toBeTruthy();
    fireEvent.click(nutNgan("Quay lại")); await buoc("Giá");
    expect(screen.queryByText(/Mua rời/)).toBeNull();
  });

  it("chưa đọc được mức món lẻ thì nói ra và không cho lưu combo 0đ phụ thu", async () => {
    const goi = moTrang({ goiY: () => ({ status: 500, body: { code: "internal_error" } }) });
    const f = await formLap();
    go(f, "Tên combo", "A"); chonMon(f, "11");
    fireEvent.click(nutNgan("Tiếp")); await buoc("Giá");
    go(f, "Giá combo, chưa cộng phụ thu (đồng)", "35000");
    fireEvent.click(nutNgan("Tiếp"));
    expect(await within(f).findByText(/Chưa đọc được mức của món lẻ/)).toBeTruthy();
    expect(nutNgan("Lưu combo").hasAttribute("disabled")).toBe(true);
    expect(ghi(goi)).toEqual([]);
  });

  it("lời từ chối về đúng chỗ: món vừa ngừng bán về bước Món kèm tên; mức sai gắn đúng ô", async () => {
    let lan = 0;
    const goi = moTrang({ ghi: () => ++lan === 1 ? { status: 409, body: { code: "menu_item_discontinued", field: "items[1].menu_item_id" } }
      : { status: 422, body: { code: "option_combination_invalid", field: "surcharges[1].menu_option_id" } } });
    const f = await toiPhuThu();
    fireEvent.click(nutNgan("Lưu combo"));
    expect(await within(f).findByText(/Chả quế: .*ngừng bán/)).toBeTruthy();
    await waitFor(() => expect(goi.filter((x) => x.method === "GET" && x.path === "/menu-categories").length).toBe(2));
    fireEvent.click(within(f).getByRole("button", { name: "Bỏ Chả quế" }));
    fireEvent.click(nutNgan("Tiếp")); await buoc("Giá");
    fireEvent.click(nutNgan("Tiếp")); await buoc("Phụ thu");
    fireEvent.click(nutNgan("Lưu combo"));
    await waitFor(() => expect(oSai(f, "Thịt cho Bánh cuốn trứng (đồng)")).toBe("true"));
    expect(oSai(f, "Chay cho Bánh cuốn trứng (đồng)")).toBeNull();
  });

  it("lập combo trùng tên cái đang hiện: về bước Món, báo ngay ở ô tên, giữ chữ đã gõ", async () => {
    moTrang({ ghi: () => ({ status: 409, body: { code: "menu_combo_name_taken", message: "x" } }) });
    const f = await toiPhuThu();
    fireEvent.click(nutNgan("Lưu combo"));
    expect(await within(f).findByText("Đang có combo khác cùng tên. Hãy đặt tên khác.")).toBeTruthy();
    const ten = within(f).getByLabelText<HTMLInputElement>("Tên combo");
    expect(ten.getAttribute("aria-invalid")).toBe("true"); expect(ten.value).not.toBe("");
  });

  it("phản hồi lạ: nói chưa xác nhận được kết quả, giữ dữ liệu, không tự gửi lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 500, body: { khong: "phai Error" } }) });
    const f = await toiPhuThu();
    fireEvent.click(nutNgan("Lưu combo"));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/chưa xác nhận được kết quả/i));
    expect((within(f).getByLabelText("Thịt cho Bánh cuốn trứng (đồng)") as HTMLInputElement).value).toBe("2000");
    expect(ghi(goi)).toHaveLength(1);
  });

  it("combo cũ chưa đặt mức cho món bán lẻ có cộng tiền: chi tiết nói phụ thu đang 0đ và chỗ đặt", async () => {
    moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Xem Combo Chay" }));
    expect(await within(await screen.findByRole("dialog")).findByText(/Phụ thu đang 0đ.*Đặt ở Sửa combo/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    fireEvent.click(await dongCombo("Combo Đầy đủ"));
    expect(within(await screen.findByRole("dialog")).queryByText(/Phụ thu đang 0đ/)).toBeNull();
  });
  it("SMN-19: combo đã có mức mà Topping vừa thêm nhân mới thì ngăn xem nêu tên nhân chưa đặt mức (combo.md §3 dòng 5)", async () => {
    moTrang({ goiY: () => ({ status: 200, body: { items: [{ menu_item_id: 11, surcharges: [muc(1, "Nhân", "Chay", 0), muc(3, "Nhân", "Thịt", 2000), muc(6, "Nhân", "Tôm", 6000)] }] } }) });
    fireEvent.click(await dongCombo("Combo Đầy đủ"));
    expect(await within(await screen.findByRole("dialog")).findByText("Tôm chưa đặt mức, đang cộng 0đ.")).toBeTruthy();
  });
  it("SMN-17 A4: món trong combo đã gỡ nhóm có đặt mức thì trang nói mức ấy không còn tính", async () => {
    const { combos: [dau, ...sau] } = mauCombo;
    moTrang({ doc: () => ({ status: 200, body: { combos: [{ ...dau, items: [{ ...dau.items[0], surcharges: [], detached_option_groups: ["Nhân"] }, dau.items[1]] }, ...sau] } }) });
    fireEvent.click(await dongCombo("Combo Đầy đủ"));
    expect(within(await screen.findByRole("dialog")).getByText(/Bánh cuốn trứng đã gỡ nhóm Nhân\. Mức phụ thu.*không còn tính/)).toBeTruthy();
  });
});

describe("trang combo — đổi giá và ẩn", () => {
  it("đổi giá: giá cũ điền sẵn; thiếu lý do thì không gửi", async () => {
    const goi = moTrang();
    const f = await mo("Sửa Combo Đầy đủ");
    expect((within(f).getByLabelText("Giá combo, chưa cộng phụ thu (đồng)") as HTMLInputElement).value).toBe("45000");
    go(f, "Giá combo, chưa cộng phụ thu (đồng)", "47000");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên, giá và món" }));
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("đổi giá: gửi số nguyên và lý do tới đúng combo, báo theo giá backend trả, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: combo(5, "Combo Đầy đủ", 47000, []) }) });
    const f = await mo("Sửa Combo Đầy đủ");
    go(f, "Giá combo, chưa cộng phụ thu (đồng)", "47000");
    go(f, "Lý do", "Giá nguyên liệu tăng");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên, giá và món" }));
    expect(await within(f).findByText("Đã lưu")).toBeTruthy();
    expect(ghi(goi)).toEqual([{
      method: "PUT", path: "/menu-combos/5", body: { name: "Combo Đầy đủ", price_vnd: 47000, items: [{ menu_item_id: 11, quantity: 2 }, { menu_item_id: 20, quantity: 1 }], reason: "Giá nguyên liệu tăng" },
    }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("đổi giá trong giờ bán (409 menu_combo_update_in_sales_hours): nói chỉ đổi được ngoài giờ bán, giữ dữ liệu", async () => {
    moTrang({ ghi: () => ({ status: 409, body: { code: "menu_combo_update_in_sales_hours" } }) });
    const f = await mo("Sửa Combo Chay");
    go(f, "Giá combo, chưa cộng phụ thu (đồng)", "32000");
    go(f, "Lý do", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên, giá và món" }));
    await waitFor(() => expect(f.textContent ?? "").toContain("Chỉ sửa món và giá combo ngoài giờ bán."));
    expect((within(f).getByLabelText("Giá combo, chưa cộng phụ thu (đồng)") as HTMLInputElement).value).toBe("32000");
  });

  it("combo vừa bị ẩn (409 menu_combo_hidden): báo và đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "menu_combo_hidden" } }) });
    const f = await mo("Sửa Combo Chay");
    go(f, "Lý do", "thử");
    fireEvent.click(within(f).getByRole("button", { name: "Lưu tên, giá và món" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/đã bị ẩn/));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("ẩn: bắt buộc lý do; gửi đúng thân, báo, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 200, body: { ...combo(4, "Combo Chay", 30000, []), hidden_at: "2026-10-19T01:00:00Z" } }) });
    const f = await mo("Ẩn Combo Chay");
    fireEvent.click(within(f).getByRole("button", { name: "Ẩn combo" }));
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
    go(f, "Lý do", "Không bán nữa");
    fireEvent.click(within(f).getByRole("button", { name: "Ẩn combo" }));
    expect(await screen.findByText("Đã ẩn combo Combo Chay.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-combos/4/hiding", body: { reason: "Không bán nữa" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
});

// T-211 (2026-10-19, Claude): mức phụ thu theo món nay ĐẶT được — câu "chỉ ĐỌC ở bước này" ở đầu file là của P4A-05.
// Lựa chọn theo món đọc từ GET /option-groups (menu_item_ids), bỏ lựa chọn đã ẩn; chỉ gửi cặp đã đổi, kèm lý do.
describe("trang combo — đặt phụ thu theo món (T-211)", () => {
  const nhom: components["schemas"]["OptionGroupsAdmin"] = { option_groups: [
    { option_group_id: 1, name: "Nhân", chooses_filling: true, menu_item_ids: [11, 12], prerequisite_option_ids: [], options: [
      { menu_option_id: 2, name: "Chay", surcharge_vnd: 0, is_default: false, hidden_at: null },
      { menu_option_id: 3, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null },
      { menu_option_id: 6, name: "Thịt + nấm", surcharge_vnd: 1000, is_default: false, hidden_at: "2026-10-19T03:00:00Z" },
    ] },
  ] };
  function moVoiNhom(ghiDen: (g: GoiDen) => TraLoi) {
    return voiBackend(<Page />, (g) => {
      if (g.method === "GET" && g.path === "/menu-combos") return { status: 200, body: mauCombo };
      if (g.method === "GET" && g.path === "/menu-categories") return { status: 200, body: mauMon };
      if (g.method === "GET" && g.path === "/option-groups") return { status: 200, body: nhom };
      if (g.method !== "GET") return ghiDen(g);
      return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    });
  }
  async function moForm() {
    await mo("Sửa Combo Đầy đủ");
    return screen.findByRole("form", { name: "Đặt phụ thu Combo Đầy đủ" });
  }

  it("bày lựa chọn theo món, đặt sẵn mức hiện có, không bày lựa chọn đã ẩn", async () => {
    moVoiNhom(() => ({ status: 599 }));
    const f = await moForm();
    expect((within(f).getByLabelText("Thịt cho Bánh cuốn trứng (đồng)") as HTMLInputElement).value).toBe("2000");
    expect((within(f).getByLabelText("Chay cho Bánh cuốn trứng (đồng)") as HTMLInputElement).value).toBe("");
    expect(within(f).queryByLabelText(/Thịt \+ nấm/)).toBeNull();
    expect(within(f).queryByLabelText(/Chả quế/)).toBeNull();
  });

  it("chỉ gửi cặp đã đổi kèm lý do, rồi đọc lại", async () => {
    const goi = moVoiNhom(() => ({ status: 200, body: mauCombo.combos[0] }));
    const f = await moForm();
    fireEvent.change(within(f).getByLabelText("Chay cho Bánh cuốn trứng (đồng)"), { target: { value: "500" } });
    fireEvent.change(within(f).getByLabelText("Lý do"), { target: { value: "Đặt mức chay" } });
    fireEvent.submit(f);
    await within(f).findByText("Đã lưu");
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/menu-combos/5/surcharges", body: { reason: "Đặt mức chay",
      surcharges: [{ menu_item_id: 11, menu_option_id: 2, surcharge_vnd: 500 }] } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("không đổi gì thì không gửi; trong giờ bán nói đúng lý do", async () => {
    const goi = moVoiNhom(() => ({ status: 409, body: { code: "menu_combo_surcharge_in_sales_hours" } }));
    const f = await moForm();
    fireEvent.change(within(f).getByLabelText("Lý do"), { target: { value: "Thử" } });
    fireEvent.submit(f);
    await waitFor(() => expect(f.textContent).toMatch(/Chưa đổi mức nào/));
    expect(ghi(goi)).toHaveLength(0);
    fireEvent.change(within(f).getByLabelText("Thịt cho Bánh cuốn trứng (đồng)"), { target: { value: "3000" } });
    fireEvent.submit(f);
    await waitFor(() => expect(f.textContent).toMatch(/Chỉ đặt phụ thu combo ngoài giờ bán/));
    expect(ghi(goi)).toHaveLength(1);
  });
});

describe("SMN-10 — Sửa combo báo trước", () => {
  const nhom = { option_groups: [{ option_group_id: 1, name: "Nhân", chooses_filling: true, menu_item_ids: [11, 12], prerequisite_option_ids: [], options: [
    { menu_option_id: 2, name: "Chay", surcharge_vnd: 0, is_default: false, hidden_at: null }, { menu_option_id: 3, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null }] }] };
  const haiMon = { ...mauCombo.combos[0], items: [mauCombo.combos[0].items[0], mauCombo.combos[1].items[0]] };
  const LY_DO = { trong: null, ngoai: "outside_selling_hours", tam: "order_intake_paused" } as const;
  function moGio(gio: () => keyof typeof LY_DO, ghiDen: (g: GoiDen) => TraLoi = () => ({ status: 200, body: haiMon }), goiY = { status: 200, body: { items: [{ menu_item_id: 11, surcharges: [{ menu_option_id: 2, surcharge_vnd: 0 }, { menu_option_id: 3, surcharge_vnd: 2500 }] }, { menu_item_id: 12, surcharges: [{ menu_option_id: 3, surcharge_vnd: 1000 }] }] } }) {
    return voiBackend(<Page />, (g) => {
      if (g.method !== "GET" && g.path !== "/price-quotes") return ghiDen(g);
      if (g.path === "/menu-combos") return { status: 200, body: { combos: [haiMon] } };
      if (g.path === "/menu-categories") return { status: 200, body: mauMon };
      if (g.path === "/menu-combos/price-reviews") return { status: 200, body: { reviews: [] } };
      if (g.path === "/price-changes") return { status: 200, body: { changes: [], next_before_id: null } };
      if (g.path === "/menu-combos/surcharge-suggestions") return goiY;
      if (g.path === "/order-intake/status") return { status: 200, body: { accepting_orders: gio() === "trong", reason: LY_DO[gio()], read_at: "2026-12-30T01:00:00Z", delivery_deferred: false } };
      return { status: 200, body: g.path === "/option-groups" ? nhom : mauMenu };
    });
  }
  const khoa = (ten: string) => screen.getByRole("button", { name: ten }).hasAttribute("disabled");
  const thit = () => screen.getByLabelText("Thịt cho Bánh cuốn trứng (đồng)") as HTMLInputElement;

  it("đang giờ bán: nói sửa được khi nào, khoá món, giá và phụ thu, ảnh vẫn lưu được (A1)", async () => {
    const goi = moGio(() => "trong");
    const f = await mo("Sửa Combo Đầy đủ");
    expect(await screen.findByText(/Đang giờ bán.*sửa được sau 11:00/)).toBeTruthy();
    expect([khoa("Lưu tên, giá và món"), khoa("Lưu phụ thu"), khoa("Lưu ảnh")]).toEqual([true, true, false]);
    go(f, "Lý do", "x"); fireEvent.submit(f);
    expect(ghi(goi)).toHaveLength(0);
  });
  it("tạm dừng nhận đơn thì không biết giờ: chỉ nhắc, không khoá (A1)", async () => {
    moGio(() => "tam");
    await mo("Sửa Combo Đầy đủ");
    expect(await screen.findByText("Tên, giá, món và phụ thu chỉ sửa được ngoài giờ bán.")).toBeTruthy();
    expect(khoa("Lưu tên, giá và món")).toBe(false);
  });
  it("hết giờ bán thì khoá tự gỡ, chữ đang ghi còn nguyên (A2)", async () => {
    let gio: keyof typeof LY_DO = "trong";
    moGio(() => gio);
    const f = await mo("Sửa Combo Đầy đủ");
    await screen.findByText(/Đang giờ bán/);
    go(f, "Tên combo", "Tên đang ghi");
    gio = "ngoai";
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => expect(khoa("Lưu tên, giá và món")).toBe(false));
    expect(screen.queryByText(/Đang giờ bán/)).toBeNull();
    expect((within(f).getByLabelText("Tên combo") as HTMLInputElement).value).toBe("Tên đang ghi");
    act(() => focusManager.setFocused(undefined));
  });
  it("phụ thu là bảng món theo cột kèm số suất; ô chưa đặt nói đang cộng 0đ (A3)", async () => {
    moGio(() => "ngoai");
    await mo("Sửa Combo Đầy đủ");
    const bang = await screen.findByRole("table", { name: "Phụ thu mỗi suất" });
    expect(within(bang).getAllByRole("columnheader").map((x) => x.textContent)).toEqual(["Lựa chọn", "Bánh cuốn trứng 2 suất", "Bánh cuốn chay 1 suất"]);
    expect(within(bang).getAllByRole("rowheader").map((x) => x.textContent)).toEqual(["ChayNhân", "ThịtNhân"]);
    expect(within(bang).getAllByText("chưa đặt, đang cộng 0đ")).toHaveLength(3);
  });
  it("Lấy mức của món lẻ chỉ điền ô, bấm lưu mới gửi đúng ô khác mức cũ; lưu xong ngăn còn mở, phần kia đang ghi dở còn nguyên (A4, A5)", async () => {
    const goi = moGio(() => "ngoai");
    const f = await mo("Sửa Combo Đầy đủ");
    go(f, "Tên combo", "Tên đang ghi");
    const nut = await screen.findByRole("button", { name: "Lấy mức của món lẻ" });
    fireEvent.click(nut);
    expect(thit().value).toBe("2500");
    expect(screen.getByText(/3 ô khác mức đang dùng.*chưa có gì được ghi/)).toBeTruthy();
    expect(ghi(goi)).toHaveLength(0);
    const pt = screen.getByRole("form", { name: "Đặt phụ thu Combo Đầy đủ" });
    go(pt, "Lý do", "theo món lẻ"); fireEvent.submit(pt);
    expect(await within(pt).findByText("Đã lưu")).toBeTruthy();
    expect(ghi(goi).map((g) => g.body)).toEqual([{ reason: "theo món lẻ", surcharges: [
      { menu_item_id: 11, menu_option_id: 2, surcharge_vnd: 0 }, { menu_item_id: 11, menu_option_id: 3, surcharge_vnd: 2500 }, { menu_item_id: 12, menu_option_id: 3, surcharge_vnd: 1000 }] }]);
    expect((within(f).getByLabelText("Tên combo") as HTMLInputElement).value).toBe("Tên đang ghi");
    fireEvent.click(within(screen.getByRole("dialog", { name: "Sửa Combo Đầy đủ" })).getByRole("button", { name: "Đóng" }));
    expect(await screen.findByRole("alertdialog", { name: "Bỏ phần đang ghi?" })).toBeTruthy();
  });
  it("chưa đọc được mức món lẻ thì không điền gì, cho đọc lại", async () => {
    moGio(() => "ngoai", undefined, { status: 500, body: { code: "internal_error" } } as never);
    await mo("Sửa Combo Đầy đủ");
    expect(await screen.findByRole("button", { name: "Chưa đọc được mức của món lẻ, đọc lại" })).toBeTruthy();
    expect(thit().value).toBe("2000");
  });
});

// T-249: bộ lọc và lựa chọn chỉ đổi cách bày dữ liệu, không phát sinh lệnh ghi.
describe("trang combo — lọc và chi tiết", () => {
  it("đọc cả combo ẩn bằng tham số include_hidden của API", async () => {
    const urls: URL[] = [];
    render(<ApiProvider fetch={async (req) => {
      const url = new URL(req.url);
      urls.push(url);
      const body = url.pathname.endsWith("/menu-combos") ? mauCombo : url.pathname.endsWith("/menu-categories") ? mauMon : { option_groups: [] };
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }}><Page /></ApiProvider>);
    await dongCombo("Combo Đầy đủ");
    expect(urls.find((url) => url.pathname.endsWith("/menu-combos"))?.searchParams.get("include_hidden")).toBe("true");
  });
  it("tìm không cần dấu, chỉ sang ô đang chứa combo; chạm dòng mở ngăn xem", async () => {
    const goi = moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Xem Combo Chay" }));
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Combo Chay" })).getByRole("button", { name: "Đóng" }));
    const tim = screen.getByRole("searchbox", { name: "Tìm tên combo" });
    fireEvent.change(tim, { target: { value: "DAY du" } });
    expect(screen.queryByRole("button", { name: "Xem Combo Chay" })).toBeNull();
    expect(screen.getByText("Combo Đầy đủ ở ô Khách không thấy.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sang ô Khách không thấy" }));
    expect(screen.getByRole("button", { name: "Xem Combo Đầy đủ" })).toBeTruthy();
    fireEvent.change(tim, { target: { value: "không khớp" } });
    expect(screen.getByText("Không có combo nào tên “không khớp” ở ô Khách không thấy.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
  });
  it("ba ô lọc có số đếm, mỗi combo ở đúng một ô; combo đã ẩn không sửa được", async () => {
    const [dayDu, chay] = mauCombo.combos;
    moTrang({ doc: () => ({ status: 200, body: { combos: [dayDu, chay, { ...dayDu, menu_combo_id: 7, name: "Combo Cũ", hidden_at: "2026-10-25T01:00:00Z" }] } }) });
    await screen.findByRole("button", { name: "Xem Combo Chay" });
    const ten = () => within(screen.getByRole("list", { name: "Danh sách combo" })).getAllByRole("button").map((b) => b.textContent);
    expect(ten()).toEqual(["Xem Combo Chay"]);
    expect(screen.getByRole("button", { name: "Đang bán 1" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Khách không thấy 1" }));
    expect(ten()).toEqual(["Xem Combo Đầy đủ"]);
    fireEvent.click(screen.getByRole("button", { name: "Đã ẩn 1" }));
    expect(ten()).toEqual(["Xem Combo Cũ"]);
    fireEvent.click(screen.getByRole("button", { name: "Xem Combo Cũ" }));
    expect(within(await screen.findByRole("dialog")).queryByRole("button", { name: /Sửa combo|Ẩn/ })).toBeNull();
  });
});

describe("SMN-14 — combo chưa bán", () => {
  const nhap = { ...mauCombo.combos[1], menu_combo_id: 8, name: "Combo Mới", hidden_at: "2026-10-25T01:00:00Z", first_sold_at: null };
  async function moNhap(ghiTra: () => TraLoi) {
    let ban = false;
    const goi = moTrang({ doc: () => ({ status: 200, body: { combos: [ban ? { ...nhap, hidden_at: null, first_sold_at: "2026-10-26T01:00:00Z" } : nhap] } }), ghi: () => { const r = ghiTra(); ban = r.status === 200; return r; } });
    expect(await screen.findByRole("button", { name: "Đã ẩn 0" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Chưa bán 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Xem Combo Mới" }));
    return { goi, d: await screen.findByRole("dialog") };
  }
  it("Bắt đầu bán một chạm, không hỏi lý do, bấm hai lần gửi một; sang ô Đang bán", async () => {
    const { goi, d } = await moNhap(() => ({ status: 200, body: { ...nhap, hidden_at: null } }));
    const nut = within(d).getByRole("button", { name: "Bắt đầu bán" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Khách đã thấy Combo Mới trên menu.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-combos/8/unhiding", body: {} }]);
    expect(screen.getByRole("button", { name: "Đang bán 1" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("trùng tên thì ở lại ngăn và nói rõ; sửa được trước khi bán", async () => {
    const { d } = await moNhap(() => ({ status: 409, body: { code: "menu_combo_name_taken", message: "x" } }));
    fireEvent.click(within(d).getByRole("button", { name: "Bắt đầu bán" }));
    expect((await within(d).findByRole("alert")).textContent).toContain("cùng tên");
    fireEvent.click(within(d).getByRole("button", { name: "Sửa combo" }));
    const sua = await screen.findByRole("dialog", { name: "Sửa Combo Mới" });
    expect(sua.textContent).not.toMatch(/giờ bán/);
    expect((within(sua).getByRole("button", { name: "Lưu tên, giá và món" }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("SMN-15 — combo cần xem lại giá", () => {
  it("khối nhắc nằm trên danh sách; Sửa giá mở đúng combo", async () => {
    const c = mauCombo.combos[0];
    moTrang({ nhac: [{ menu_combo_id: c.menu_combo_id, name: c.name, price_vnd: c.price_vnd, review_code: "d", reasons: [
      { kind: "component_price", name: "Giò", item_name: null, from_vnd: 8000, to_vnd: 9000, from_quantity: null, to_quantity: null, changed_at: "2026-12-30T02:00:00Z" }] }] });
    const k = await screen.findByRole("region", { name: "Combo cần xem lại giá" });
    expect(k.textContent).toContain("Giá gốc Giò từ 8.000đ lên 9.000đ");
    const nut = within(k).getByRole<HTMLButtonElement>("button", { name: `Sửa giá ${c.name}` });
    await waitFor(() => expect(nut.disabled).toBe(false));
    fireEvent.click(nut);
    expect((await screen.findByRole("dialog")).textContent).toContain(`Sửa ${c.name}`);
  });
});

describe("SMN-13 — hiện lại combo", () => {
  const an = "2026-10-25T01:00:00Z";
  async function moHien(ghiTra: () => TraLoi) {
    let daHien = false;
    const cu = { ...mauCombo.combos[0], menu_combo_id: 7, name: "Combo Cũ" };
    const goi = moTrang({ doc: () => ({ status: 200, body: { combos: [{ ...cu, hidden_at: daHien ? null : an }] } }), ghi: () => { const r = ghiTra(); daHien = r.status === 200; return r; } });
    fireEvent.click(await screen.findByRole("button", { name: "Đã ẩn 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Xem Combo Cũ" }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hiện lại combo" }));
    const f = await screen.findByRole("form", { name: "Hiện lại Combo Cũ" });
    expect(f.textContent).toContain("đặt từ ngày 02/11/2026");
    return { goi, f };
  }
  it("cần lý do; hiện xong mở sẵn phần giá, nói giá đặt từ ngày nào và món nào làm khách chưa thấy", async () => {
    const { goi, f } = await moHien(() => ({ status: 200, body: { ...mauCombo.combos[0], menu_combo_id: 7, name: "Combo Cũ" } }));
    const nut = within(f).getByRole("button", { name: "Hiện lại combo" });
    fireEvent.click(nut);
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
    go(f, "Lý do", "Bán lại");
    fireEvent.click(nut); fireEvent.click(nut);
    const sua = await screen.findByRole("dialog", { name: "Sửa Combo Cũ" });
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-combos/7/unhiding", body: { reason: "Bán lại" } }]);
    expect(sua.textContent).toMatch(/Combo đã hiện lại với giá 45\.000đ, đặt từ ngày 02\/11\/2026.*Khách chưa thấy combo, vì Chả quế đang ngừng bán/);
    expect(within(sua).getByLabelText(/^Giá combo/)).toBeTruthy();
  });
  it("trùng tên thì nói phải đổi tên cái đang hiện", async () => {
    const { f } = await moHien(() => ({ status: 409, body: { code: "menu_combo_name_taken", message: "x" } }));
    go(f, "Lý do", "Bán lại");
    fireEvent.click(within(f).getByRole("button", { name: "Hiện lại combo" }));
    await waitFor(() => expect(f.textContent).toContain("Đang có combo khác cũng tên Combo Cũ. Đổi tên hoặc ẩn combo ấy trước"));
  });
});

describe("SMN-09 — giá theo nhân", () => {
  const nhom = (id: number, option_group_name: string, prerequisite_option_ids: number[], options: [number, string, boolean][]) => ({ option_group_id: id, option_group_name, prerequisite_option_ids,
    options: options.map(([menu_option_id, option_name, is_default]) => ({ menu_option_id, option_name, is_default })) });
  const nhan = [nhom(2, "Lượng nhân", [3, 5], [[8, "Thường", true], [9, "Nhiều nhân", false]]), nhom(1, "Nhân", [], [[1, "Chay", false], [3, "Thịt", true], [5, "Mộc nhĩ", false]])];
  const menuCombo = { categories: [], items: [], combos: [{ menu_combo_id: 4, name: "Combo Chay", price_vnd: 30000, image_url: null, items: [
    { menu_item_id: 12, item_name: "Bánh cuốn chay", quantity: 3, option_groups: nhan, surcharges: [], detached_option_groups: [] },
    { menu_item_id: 30, item_name: "Canh", quantity: 1, option_groups: [nhom(3, "Rau", [], [[20, "Ít rau", true]])], surcharges: [], detached_option_groups: [] }] }] };
  const suat = (nhanIds: number[]) => ({ menu_combo_id: 4, quantity: 1, portions: [{ menu_item_id: 12, quantity: 3, option_ids: nhanIds }, { menu_item_id: 30, quantity: 1, option_ids: [20] }] });
  function moGia(gia: TraLoi) {
    return voiBackend(<Page />, (g) => {
      if (g.path === "/menu-combos") return { status: 200, body: mauCombo };
      if (g.path === "/menu-categories") return { status: 200, body: mauMon };
      if (g.path === "/menu") return { status: 200, body: menuCombo };
      if (g.path === "/price-quotes") return gia;
      if (g.path === "/menu-combos/price-reviews") return { status: 200, body: { reviews: [] } };
      if (g.path === "/price-changes") return { status: 200, body: { changes: [], next_before_id: null } };
      return { status: 200, body: g.path === "/option-groups" ? { option_groups: [] } : mauGoiY };
    });
  }
  it("một lời gọi cho cả danh sách: giá to là nhân mặc định, dưới là chay và nhiều nhân, đúng số backend (A2)", async () => {
    const goi = moGia({ status: 200, body: { total_vnd: 0, lines: [34000, 30000, 38000].map((line_total_vnd) => ({ line_total_vnd })) } });
    expect(await screen.findByText("34.000đ")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Xem Combo Chay" }).closest("li")?.textContent).toMatch(/34\.000đ Thịt.*Chay 30\.000đ, Nhiều nhân 38\.000đ/);
    expect(goi.filter((g) => g.path === "/price-quotes").map((g) => g.body)).toEqual([{ lines: [suat([3, 8]), suat([1]), suat([3, 9])] }]);
    expect(goi.filter((g) => g.path === "/menu")).toHaveLength(1);
  });
  it("ô Đang bán là đúng danh sách combo của GET /menu (A1)", async () => {
    moGia({ status: 500, body: { code: "internal_error" } });
    const ds = await screen.findByRole("list", { name: "Danh sách combo" });
    expect(within(ds).getAllByRole("button").map((b) => b.textContent)).toEqual(menuCombo.combos.map((c) => `Xem ${c.name}`));
  });
  it("đọc giá hỏng: vẫn thấy combo và giá đặt, nói rõ, không có số khác (A3)", async () => {
    moGia({ status: 500, body: { code: "internal_error" } });
    expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được giá theo nhân");
    const dong = screen.getByRole("button", { name: "Xem Combo Chay" }).closest("li")!;
    expect(dong.textContent?.match(/\d[\d.]*đ/g)).toEqual(["30.000đ"]);
    expect(dong.textContent).toContain("giá đặt");
  });
});

describe("T-309 — cập nhật từng combo", () => {
  it("mỗi combo có nút cập nhật; form điền sẵn và gửi tên, giá, thành phần cùng lý do", async () => {
    const goi = moTrang({ ghi: (g) => g.method === "PUT" && g.path === "/menu-combos/5"
      ? { status: 200, body: combo(5, "Combo Đầy đủ mới", 52000, [
        { menu_item_id: 11, item_name: "Bánh cuốn trứng", quantity: 3, discontinued: false, surcharges: [], detached_option_groups: [] },
        { menu_item_id: 12, item_name: "Bánh cuốn chay", quantity: 1, discontinued: false, surcharges: [], detached_option_groups: [] },
      ]) } : { status: 599, body: { code: "khong_co_trong_hop_dong" } } });
    await dongCombo("Combo Đầy đủ");
    const form = await mo("Sửa Combo Đầy đủ");
    expect((within(form).getByLabelText("Tên combo") as HTMLInputElement).value).toBe("Combo Đầy đủ");
    expect((within(form).getByLabelText("Giá combo, chưa cộng phụ thu (đồng)") as HTMLInputElement).value).toBe("45000");
    go(form, "Tên combo", "Combo Đầy đủ mới");
    go(form, "Giá combo, chưa cộng phụ thu (đồng)", "52000");
    fireEvent.click(within(form).getByRole("button", { name: "Thêm Bánh cuốn trứng" }));
    fireEvent.click(within(form).getByRole("button", { name: "Bỏ Chả quế" }));
    go(form, "Thêm món vào combo", "12");
    go(form, "Lý do", "Đổi thực đơn");
    fireEvent.click(within(form).getByRole("button", { name: "Lưu tên, giá và món" }));
    expect(await within(form).findByText("Đã lưu")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/menu-combos/5", body: {
      name: "Combo Đầy đủ mới", price_vnd: 52000, reason: "Đổi thực đơn",
      items: [{ menu_item_id: 11, quantity: 3 }, { menu_item_id: 12, quantity: 1 }],
    } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
});

describe("T-315 — sửa combo và ảnh", () => {
  it("mở đúng combo và đủ ba phần có lý do riêng", async () => {
    const goi = voiBackend(<Page />, (g) => {
      if (g.path === "/menu-combos") return { status: 200, body: mauCombo };
      if (g.path === "/menu-categories") return { status: 200, body: mauMon };
      if (g.path === "/menu-combos/price-reviews") return { status: 200, body: { reviews: [] } };
      if (g.path === "/price-changes") return { status: 200, body: { changes: [], next_before_id: null } };
      if (g.path === "/menu-combos/surcharge-suggestions") return { status: 200, body: mauGoiY };
      if (g.path === "/menu") return { status: 200, body: mauMenu };
      if (g.path === "/order-intake/status") return { status: 200, body: { accepting_orders: false, reason: "outside_selling_hours", read_at: "2026-12-30T06:00:00Z", delivery_deferred: false } };
      return { status: 200, body: { option_groups: [{ option_group_id: 1, name: "Nhân", chooses_filling: true, menu_item_ids: [12],
        prerequisite_option_ids: [], options: [{ menu_option_id: 3, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null }] }] } };
    });
    const form = await mo("Sửa Combo Chay");
    expect((within(form).getByLabelText("Tên combo") as HTMLInputElement).value).toBe("Combo Chay");
    const dialog = screen.getByRole("dialog", { name: "Sửa Combo Chay" });
    for (const name of ["Tên, giá và món", "Ảnh combo", "Phụ thu theo món"]) expect(within(dialog).getByRole("region", { name })).toBeTruthy();
    const anh = within(dialog).getByRole("form", { name: "Cập nhật ảnh Combo Chay" });
    const phuThu = await within(dialog).findByRole("form", { name: "Đặt phụ thu Combo Chay" });
    go(form, "Lý do", "đổi món");
    go(anh, "Lý do cập nhật ảnh", "đổi ảnh");
    go(phuThu, "Thịt cho Bánh cuốn chay (đồng)", "2000");
    fireEvent.submit(phuThu);
    await waitFor(() => expect(oSai(phuThu, "Lý do")).toBe("true"));
    expect(ghi(goi)).toHaveLength(0);
    go(phuThu, "Lý do", "đổi phụ thu");
    expect((within(form).getByLabelText("Lý do") as HTMLInputElement).value).toBe("đổi món");
    expect((within(anh).getByLabelText("Lý do cập nhật ảnh") as HTMLInputElement).value).toBe("đổi ảnh");
    expect((within(phuThu).getByLabelText("Lý do") as HTMLInputElement).value).toBe("đổi phụ thu");
  });

  it("nút Sửa combo ở chi tiết mở hộp thoại, thay hai nút giá và phụ thu rời", async () => {
    moTrang();
    await dongCombo("Combo Đầy đủ");
    fireEvent.click(screen.getByRole("button", { name: "Xem Combo Đầy đủ" }));
    const detail = screen.getByRole("dialog", { name: "Combo Đầy đủ" });
    expect(within(detail).queryByRole("button", { name: /Đổi giá|Đặt phụ thu/ })).toBeNull();
    const sua = within(detail).getByRole("button", { name: "Sửa combo" });
    await waitFor(() => expect(sua.hasAttribute("disabled")).toBe(false));
    fireEvent.click(sua);
    expect(await screen.findByRole("dialog", { name: "Sửa Combo Đầy đủ" })).toBeTruthy();
    expect(screen.getByRole("form", { name: "Cập nhật Combo Đầy đủ" })).toBeTruthy();
  });

  it("ảnh null dùng ảnh sẵn; tải có xem trước, gửi đúng multipart và lý do, đọc lại hiện ảnh trên thẻ", async () => {
    const URLGoc = URL;
    const revoke = vi.fn();
    vi.stubGlobal("URL", class extends URLGoc {
      static createObjectURL = vi.fn(() => "blob:anh-combo");
      static revokeObjectURL = revoke;
    });
    const phan: [string, string | Blob][] = [];
    const setGoc = FormData.prototype.set;
    vi.spyOn(FormData.prototype, "set").mockImplementation(function (this: FormData, ...args: [string, string | Blob, string?]) {
      phan.push([args[0], args[1]]);
      return Reflect.apply(setGoc, this, args.filter((a) => a !== undefined));
    });
    let daTai = false;
    const writes: { path: string; method: string; contentType: string | null }[] = [];
    render(<ApiProvider fetch={async (req) => {
      const path = new URL(req.url).pathname.replace(/^\/api/, "");
      if (req.method !== "GET") {
        writes.push({ path, method: req.method, contentType: req.headers.get("content-type") });
        daTai = true;
        return Response.json({ menu_combo_id: 5, image_url: "/menu-combos/5/image" });
      }
      if (path === "/menu-combos") return Response.json({ combos: [{ ...mauCombo.combos[0], image_url: daTai ? "/menu-combos/5/image" : null }] });
      if (path === "/menu-categories") return Response.json(mauMon);
      if (path === "/menu-combos/price-reviews") return Response.json({ reviews: [] });
      if (path === "/price-changes") return Response.json({ changes: [], next_before_id: null });
      if (path === "/menu-combos/surcharge-suggestions") return Response.json(mauGoiY);
      if (path === "/menu") return Response.json(mauMenu);
      return Response.json({ option_groups: [] });
    }}><Page /></ApiProvider>);
    const card = (await dongCombo("Combo Đầy đủ")).closest("li")!;
    expect(within(card).getByRole("img", { name: "Combo Đầy đủ" }).getAttribute("src")).toContain("suat-day-du.jpeg");
    const comboForm = await mo("Sửa Combo Đầy đủ");
    go(comboForm, "Lý do", "lý do tên giá riêng");
    const form = screen.getByRole("form", { name: "Cập nhật ảnh Combo Đầy đủ" });
    fireEvent.submit(form);
    expect(await within(form).findByRole("alert")).toBeTruthy();
    expect(writes).toHaveLength(0);
    const file = new File(["ảnh combo"], "combo.webp", { type: "image/webp" });
    fireEvent.change(within(form).getByLabelText(/Ảnh mới/), { target: { files: [file] } });
    expect(within(form).getByRole("img", { name: "Xem trước ảnh Combo Đầy đủ" }).getAttribute("src")).toBe("blob:anh-combo");
    fireEvent.submit(form);
    expect(writes).toHaveLength(0);
    go(form, "Lý do cập nhật ảnh", "  ảnh mới chụp  ");
    fireEvent.submit(form);
    fireEvent.submit(form);
    await within(screen.getByRole("region", { name: "Ảnh combo" })).findByText("Đã lưu");
    expect(writes).toEqual([{ path: "/menu-combos/5/image", method: "PUT", contentType: expect.stringMatching(/^multipart\/form-data;/) }]);
    expect(phan).toEqual([["file", file], ["reason", "ảnh mới chụp"]]);
    expect((within(comboForm).getByLabelText("Lý do") as HTMLInputElement).value).toBe("lý do tên giá riêng");
    fireEvent.click(within(screen.getByRole("dialog", { name: "Sửa Combo Đầy đủ" })).getByRole("button", { name: "Đóng" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Bỏ" }));
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Combo Đầy đủ" })).getByRole("button", { name: "Đóng" }));
    expect(within(card).getByRole("img", { name: "Combo Đầy đủ" }).getAttribute("src")).toMatch(/^\/api\/menu-combos\/5\/image\?v=/);
    expect(revoke).toHaveBeenCalledWith("blob:anh-combo");
    vi.unstubAllGlobals();
  });
});

describe("trang combo — ba dạng xem", () => {
  it("Thẻ, Danh sách, Gọn cùng combo, cùng giá; dạng Gọn không kể món", async () => {
    moTrang();
    for (const dang of ["Thẻ", "Danh sách", "Gọn"]) {
      fireEvent.click(await screen.findByRole("button", { name: dang }));
      const dong = within(screen.getByRole("list", { name: "Danh sách combo" })).getAllByRole("listitem");
      expect(dong).toHaveLength(1);
      expect(dong[0].textContent).toMatch(/Combo Chay.*30\.000đ/);
      expect(/1 bánh cuốn chay/.test(dong[0].textContent ?? "")).toBe(dang !== "Gọn");
    }
  });
});
