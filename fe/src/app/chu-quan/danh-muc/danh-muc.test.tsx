// Test hồi quy P4A-05 (danh mục). SMN-07 (2026-12-30): việc của danh mục mở từ trang Sản phẩm, trang cũ chuyển hướng; xếp món vào
// danh mục kiểm ở san-pham.test.tsx. Các lời hứa dưới đây giữ nguyên.
// Giữ: danh mục và món là đúng thứ backend trả từ GET /menu-categories (cùng khoá query với trang Sản phẩm); trang
// không gieo sẵn nhóm nào — chủ quán tự đặt (P4A-05 "Không lấy từ PAGES_INDEX"); không có nút xoá — ẩn có lý do, món
// về "Chưa xếp danh mục"; đổi tên và chuyển món từ danh mục khác bắt buộc lý do, xếp món chưa có danh mục thì không gửi
// lý do (hợp đồng PUT /menu-items/{id}/category); ghi chờ backend xác nhận rồi đọc lại, không ghi tay cache (ADR-102
// điểm 2); lời từ chối gắn đúng ô; bấm gửi hai lần chỉ gửi một lệnh (fe-02 §3).
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import Page from "../san-pham/page";
import TrangCu from "./page";

type MenuCategoryList = components["schemas"]["MenuCategoryList"];
type MenuCategory = components["schemas"]["MenuCategory"];

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/chu-quan/san-pham",
  redirect: (toi: string) => { throw new Error("redirect:" + toi); },
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

function danhMuc(id: number, name: string, items: MenuCategory["items"]): MenuCategory {
  return {
    menu_category_id: id, name, person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z",
    hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, items,
  };
}

// Cố ý không theo id hay chữ cái: trang giữ thứ tự backend, không tự xếp.
const mau: MenuCategoryList = {
  categories: [
    danhMuc(2, "Bánh cuốn", [
      { menu_item_id: 11, item_name: "Bánh cuốn trứng", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] },
      { menu_item_id: 10, item_name: "Bánh cuốn thịt", discontinued: true, first_sold_at: "2026-09-01T00:00:00Z", components: [] },
    ]),
    danhMuc(1, "Đồ uống", []),
  ],
  uncategorized_items: [{ menu_item_id: 20, item_name: "Chả quế", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] }],
};

type TraLoi = { status: number; body?: unknown };
function moTrang(tl: { doc?: (lan: number) => TraLoi; ghi?: (g: GoiDen) => TraLoi } = {}) {
  let lan = 0;
  return voiBackend(<Page />, (g) => {
    if (g.method === "GET" && g.path === "/menu-categories") {
      lan += 1;
      return tl.doc ? tl.doc(lan) : { status: 200, body: mau };
    }
    if (g.method !== "GET") return tl.ghi ? tl.ghi(g) : { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
// SMN-13: một lượt đọc trang gửi hai lệnh, danh mục đang dùng và danh mục đã ẩn.
const soLanDoc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/menu-categories").length / 2;
const ghi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET");

function go(o: HTMLElement, nhan: string, giaTri: string) {
  fireEvent.change(within(o).getByLabelText(nhan), { target: { value: giaTri } });
}
const oSai = (o: HTMLElement, nhan: string) => within(o).getByLabelText(nhan).getAttribute("aria-invalid");
const danhMucMau = (b: MenuCategory) => ({ ...b, items: [] });
async function moThem() {
  fireEvent.click(await screen.findByRole("button", { name: "Thêm danh mục" }));
  return screen.findByRole("form", { name: "Thêm danh mục" });
}
async function moViec(ten: string, nut: string, form: string) {
  fireEvent.click(await screen.findByRole("button", { name: `Việc của danh mục ${ten}` }));
  fireEvent.click(within(await screen.findByRole("dialog", { name: `Danh mục ${ten}` })).getByRole("button", { name: nut }));
  return screen.findByRole("form", { name: form });
}

it("SMN-07: dấu trang cũ /chu-quan/danh-muc về trang Sản phẩm", () => { expect(() => TrangCu()).toThrow("redirect:/chu-quan/san-pham"); });

it("SMN-07: nhóm Chưa xếp danh mục không có việc nào; danh mục trống nói khách chưa thấy; không có nút xoá", async () => {
  moTrang(); await screen.findByRole("button", { name: "Việc của danh mục Bánh cuốn" });
  expect(screen.queryByRole("button", { name: /Việc của danh mục Chưa xếp/ })).toBeNull();
  expect(screen.getByRole("region", { name: "Đồ uống" }).textContent).toMatch(/Khách chưa thấy danh mục này/);
  expect(screen.queryByRole("button", { name: /xoá|xóa/i })).toBeNull();
});

it("chưa có danh mục nào vẫn thêm được danh mục", async () => {
  moTrang({ doc: () => ({ status: 200, body: { categories: [], uncategorized_items: [] } }) });
  expect(await moThem()).toBeTruthy();
});

describe("thêm danh mục", () => {
  it("gửi đúng thân một lần, không hỏi lý do, báo theo tên backend trả, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 201, body: danhMucMau(danhMuc(3, "Đặc sản", [])) }) });
    const f = await moThem();
    expect(within(f).queryByLabelText("Lý do")).toBeNull();
    fireEvent.submit(f); await waitFor(() => expect(oSai(f, "Tên danh mục")).toBe("true")); expect(ghi(goi)).toEqual([]);
    go(f, "Tên danh mục", "  Đặc sản "); fireEvent.submit(f); fireEvent.submit(f);
    expect(await screen.findByText(/Đã thêm danh mục Đặc sản/)).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-categories", body: { name: "Đặc sản" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
  it.each([[409, "menu_category_name_taken", /trùng/], [500, "la", /Chưa xác nhận được kết quả|Không lưu được/]])("%s %s: giữ chữ đã gõ, không tự gửi lại", async (status, code, chu) => {
    const goi = moTrang({ ghi: () => ({ status, body: { code } }) });
    const f = await moThem();
    go(f, "Tên danh mục", "Đồ uống"); fireEvent.submit(f);
    await waitFor(() => expect(f.textContent).toMatch(chu));
    if (status === 409) expect(oSai(f, "Tên danh mục")).toBe("true");
    expect((within(f).getByLabelText("Tên danh mục") as HTMLInputElement).value).toBe("Đồ uống"); expect(ghi(goi)).toHaveLength(1);
  });
});

describe("đổi tên và ẩn danh mục", () => {
  it("I018: đổi tên cần lý do; gửi tới đúng danh mục; tên trùng về ô Tên mới", async () => {
    let trung = true;
    const goi = moTrang({ ghi: () => trung ? { status: 409, body: { code: "menu_category_name_taken" } } : { status: 200, body: danhMucMau(danhMuc(2, "Món chính", [])) } });
    const f = await moViec("Bánh cuốn", "Đổi tên", "Đổi tên danh mục Bánh cuốn");
    expect((within(f).getByLabelText("Tên mới") as HTMLInputElement).value).toBe("Bánh cuốn");
    go(f, "Tên mới", "Món chính"); fireEvent.submit(f);
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true")); expect(ghi(goi)).toEqual([]);
    go(f, "Lý do", "gọn hơn"); fireEvent.submit(f);
    await waitFor(() => expect(oSai(f, "Tên mới")).toBe("true"));
    trung = false; fireEvent.submit(f);
    expect(await screen.findByText("Đã đổi tên danh mục thành Món chính.")).toBeTruthy();
    expect(ghi(goi).at(-1)).toEqual({ method: "PUT", path: "/menu-categories/2", body: { name: "Món chính", reason: "gọn hơn" } });
  });
  it("I018: ẩn nói mấy món chuyển sang Món khác và vẫn bán; cần lý do; danh mục vừa ẩn ở nơi khác thì báo và đọc lại", async () => {
    let da = true;
    const goi = moTrang({ ghi: () => da ? { status: 409, body: { code: "menu_category_hidden" } } : { status: 200, body: danhMucMau(danhMuc(2, "Bánh cuốn", [])) } });
    const f = await moViec("Bánh cuốn", "Ẩn nhóm này", "Ẩn danh mục Bánh cuốn");
    expect(f.textContent).toContain("2 món chuyển sang nhóm Món khác trên menu khách và vẫn bán như cũ.");
    fireEvent.submit(f); await waitFor(() => expect(oSai(f, "Lý do")).toBe("true")); expect(ghi(goi)).toEqual([]);
    go(f, "Lý do", "gộp"); fireEvent.submit(f);
    await waitFor(() => expect(f.textContent).toMatch(/không còn dùng được/)); await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    da = false; fireEvent.submit(f);
    expect(await screen.findByText("Đã ẩn danh mục Bánh cuốn. Các món vẫn bán.")).toBeTruthy();
    expect(ghi(goi).at(-1)).toEqual({ method: "POST", path: "/menu-categories/2/hiding", body: { reason: "gộp" } });
  });
});

describe("SMN-13 — hiện lại danh mục đã ẩn", () => {
  const cu = { ...danhMuc(9, "Mùa đông", [{ menu_item_id: 30, item_name: "Cháo", discontinued: false, first_sold_at: "2026-09-01T00:00:00Z", components: [] }]), hidden_at: "2026-10-25T01:00:00Z" };
  const doc = () => ({ status: 200, body: { ...mau, categories: [...mau.categories, cu] } });
  async function moHien(tra: () => TraLoi) {
    const goi = moTrang({ doc, ghi: tra });
    fireEvent.click(await screen.findByText("1 danh mục đã ẩn"));
    fireEvent.click(screen.getByRole("button", { name: "Hiện lại Mùa đông" }));
    return { goi, f: await screen.findByRole("form", { name: "Hiện lại danh mục Mùa đông" }) };
  }
  it("nêu món nào về lại, cần lý do, gửi một lần", async () => {
    const { goi, f } = await moHien(() => ({ status: 200, body: { ...cu, hidden_at: null } }));
    expect(f.textContent).toContain("Cháo về lại danh mục này");
    const nut = within(f).getByRole("button", { name: "Hiện lại" });
    fireEvent.click(nut);
    await waitFor(() => expect(oSai(f, "Lý do")).toBe("true"));
    go(f, "Lý do", "Trời lạnh");
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã hiện lại danh mục Mùa đông, về đúng chỗ cũ trên menu.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/menu-categories/9/unhiding", body: { reason: "Trời lạnh" } }]);
  });
  it("trùng tên thì nói phải đổi tên danh mục đang hiện", async () => {
    const { f } = await moHien(() => ({ status: 409, body: { code: "menu_category_name_taken", message: "x" } }));
    go(f, "Lý do", "Trời lạnh");
    fireEvent.click(within(f).getByRole("button", { name: "Hiện lại" }));
    await waitFor(() => expect(f.textContent).toContain("Đang có danh mục khác cũng tên Mùa đông"));
  });
});
