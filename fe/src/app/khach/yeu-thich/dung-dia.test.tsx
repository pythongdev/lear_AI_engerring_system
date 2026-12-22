import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { HopSuaBo, type HopBo } from "@/components/khach/yeu-thich/hop-bo";
import type { Dong, DongGui, Menu } from "@/components/khach/yeu-thich/du-lieu";

const nhan = { option_group_id: 1, option_group_name: "NHÂN", prerequisite_option_ids: [], options: [
  { menu_option_id: 11, option_name: "Thịt", is_default: true }, { menu_option_id: 12, option_name: "Chay", is_default: false },
] };
const rau = { option_group_id: 2, option_group_name: "Rau", prerequisite_option_ids: [], options: [
  { menu_option_id: 21, option_name: "Cải", is_default: true }, { menu_option_id: 22, option_name: "Ngót", is_default: false },
] };
const menu: Menu = { categories: [], items: [
  { menu_item_id: 17, item_name: " BÁNH  CUỐN ", image_url: "/menu-items/17/image", menu_category_id: 1, option_groups: [nhan], prices: [{ option_ids: [11], unit_price_vnd: 17000 }] },
  { menu_item_id: 18, item_name: "Bánh trứng chín", menu_category_id: 1, option_groups: [nhan], prices: [] },
  { menu_item_id: 19, item_name: "Giò bán rời", menu_category_id: 1, option_groups: [], prices: [] },
  { menu_item_id: 20, item_name: "Canh", menu_category_id: 1, option_groups: [rau], prices: [] },
], combos: [{ menu_combo_id: 5, name: "Combo ba bánh", image_url: null, price_vnd: 55555, items: [
  { menu_item_id: 17, item_name: "Bánh cuốn", quantity: 3, option_groups: [nhan], surcharges: [] },
  { menu_item_id: 19, item_name: "Giò bán rời", quantity: 1, option_groups: [], surcharges: [] },
] }] };
const tim: Dong = { favourite_line_id: 1, menu_item_id: 17, menu_combo_id: null, quantity: 1, option_ids: [12], portions: [], available: true, unavailable_code: null, image_url: null,
  item_name: "Bánh cuốn", option_names: menu.items.flatMap((m) => m.option_groups).flatMap((g) => g.options).filter((o) => o.menu_option_id === 12).map((o) => o.option_name) };
const bo = (lines: Dong[]): HopBo => ({ kind: "rieng", bo: { favourite_set_id: 7, kind: "rieng", name: "Bộ của tôi", image_key: null, lines } });
let reduce = false;
const animateCu = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
beforeEach(() => {
  reduce = false;
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({ matches: query.includes("reduced-motion") && reduce, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => {
  cleanup(); useNhapKhach.getState().xoaHet(); vi.unstubAllGlobals();
  if (animateCu) Object.defineProperty(Element.prototype, "animate", animateCu); else Reflect.deleteProperty(Element.prototype, "animate");
});
type Goi = { method: string; path: string; body?: { lines?: DongGui[] } };
type Dap = { status?: number; body: unknown };
function mo({ hop = { kind: "rieng" }, thucDon = menu, favourites = [tim], respond }: {
  hop?: HopBo; thucDon?: Menu; favourites?: Dong[]; respond?: (g: Goi) => Dap | Promise<Dap>;
} = {}) {
  const calls: Goi[] = [], dong = vi.fn(), moiDangNhap = vi.fn();
  const fetch = vi.fn(async (req: Request) => {
    const raw = await req.text(), g: Goi = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    const r = await (respond?.(g) ?? { body: { total_vnd: 98765, lines: g.body?.lines?.map(() => ({ line_total_vnd: 12345 })) ?? [] } });
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { "content-type": "application/json" } });
  });
  render(<ApiProvider fetch={fetch}><HopSuaBo hop={hop} menu={thucDon} yeuThich={favourites} dong={dong} moiDangNhap={moiDangNhap} /></ApiProvider>);
  const dialog = screen.getByRole("dialog");
  return { dialog, calls, dong, moiDangNhap, writes: () => calls.filter((g) => g.path !== "/price-quotes") };
}
const bam = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const banh = () => fireEvent.click(screen.getAllByRole("button", { name: /Thêm BÁNH CUỐN/i })[0]);
function denLuu() { bam("Chọn nhân"); bam("Chọn canh"); bam("Đặt tên"); }

describe("T-386 A1/A2 màn dựng bộ món và các bước", () => {
  it("DialogContent dựng bộ món mang lớp yt-builder để áp CSS toàn màn", () => {
    const { dialog } = mo();
    expect(dialog.getAttribute("data-slot")).toBe("dialog-content");
    expect(dialog.classList.contains("yt-builder")).toBe(true);
  });
  it("bộ riêng toàn màn, Esc và nút đóng; da_luu giữ hộp cũ", () => {
    const rieng = mo();
    expect(rieng.dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText("THEO KHẨU VỊ CỦA BẠN")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" }); expect(rieng.dong).toHaveBeenCalledTimes(1);
    bam("Đóng màn dựng bộ món"); expect(rieng.dong).toHaveBeenCalledTimes(2);
    cleanup();
    const luu = mo({ hop: { kind: "da_luu", lines: [tim] } });
    expect(luu.dialog.classList.contains("yt-builder")).toBe(false);
    expect(screen.getByRole("textbox", { name: "Tên bộ" })).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Các bước dựng bộ món" })).toBeNull();
  });
  it("bốn bước đi tới, lùi và bấm số đã qua; thiếu món/tên thì đi tiếp mờ và có lý do", () => {
    mo();
    expect(screen.getByRole("button", { name: "Chọn nhân" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Hãy chọn ít nhất một món để tiếp tục.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /4\.\s*Đặt tên/ }).hasAttribute("disabled")).toBe(true);
    banh(); bam("Chọn nhân");
    expect(screen.getByRole("button", { current: "step" }).textContent).toBe("2. Chọn nhân");
    bam("Quay lại"); expect(screen.getByRole("button", { current: "step" }).textContent).toBe("1. Chọn bánh");
    bam(/2\.\s*Chọn nhân/); bam("Chọn canh"); bam("Đặt tên");
    expect(screen.getByRole("button", { name: "Lưu" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Tên bộ cần từ 1 đến 60 ký tự.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Tên bộ món"), { target: { value: "Bữa sáng" } });
    expect(screen.getByRole("button", { name: "Lưu" }).hasAttribute("disabled")).toBe(false);
    bam(/1\.\s*Chọn bánh/); expect(screen.getByRole("button", { current: "step" }).textContent).toBe("1. Chọn bánh");
  });
  it("nhóm Nhân bỏ dấu/hoa thường; món kèm có chip ngay dưới, dòng thả tim giữ đúng lựa chọn", async () => {
    const r = mo();
    expect(screen.getByRole("button", { name: "Thêm Bánh trứng chín" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Thêm Canh" })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: /Thêm BÁNH CUỐN/i })[1]);
    bam("Chọn nhân"); expect(screen.getByRole("radio", { name: "Chay" })).toBeTruthy();
    bam("Chọn canh"); bam("Thêm một bát canh ngót");
    await waitFor(() => expect(r.calls.map((g) => g.body)).toContainEqual({ lines: [
      { menu_item_id: 17, option_ids: [12], quantity: 1 }, { menu_item_id: 20, option_ids: [22], quantity: 1 },
    ] }));
  });
});

describe("T-508 không còn đĩa và đũa (chủ repo 2026-12-16)", () => {
  it("không vùng đĩa, không ảnh đĩa, không đũa bay dù trình duyệt có animate; ô chọn không kéo thả", () => {
    const animate = vi.fn(); Object.defineProperty(Element.prototype, "animate", { configurable: true, value: animate });
    const { dialog } = mo(); banh(); banh(); banh();
    expect(screen.queryByRole("region", { name: "Đĩa món đã chọn" })).toBeNull();
    expect(dialog.querySelector("img[data-anh], .yt-food-flight, .yt-plate-drop, [data-plate-target]")).toBeNull();
    expect(animate).not.toHaveBeenCalled();
    expect(screen.getAllByRole("button", { name: /Thêm BÁNH CUỐN/i })[0].getAttribute("draggable")).toBeNull();
    expect(screen.getByText("1 dòng · 3 phần")).toBeTruthy();
  });
  it("gộp dòng khi đổi nhân trùng; bánh trứng vẫn là dòng riêng trên phiếu", () => {
    mo(); banh();
    fireEvent.click(screen.getAllByRole("button", { name: /Thêm BÁNH CUỐN/i })[1]);
    bam("Thêm Bánh trứng chín"); bam("Chọn nhân");
    const dongChay = screen.getAllByRole("region", { name: /Chọn nhân BÁNH CUỐN/i })[1];
    fireEvent.click(within(dongChay).getByRole("radio", { name: "Thịt" }));
    expect(screen.getByText("2 dòng · 3 phần")).toBeTruthy();
  });
});

describe("T-386 A4/A5 phiếu, giá và lệnh ghi", () => {
  it("giá chờ/lỗi/thử lại; tiền dòng và tổng chỉ lấy đúng phản hồi POST", async () => {
    let resolve!: (v: Dap) => void, lan = 0;
    const r = mo({ respond: () => ++lan === 1 ? new Promise((r) => { resolve = r; }) : { body: { total_vnd: 98765, lines: [{ line_total_vnd: 12345 }] } } });
    banh();
    const tong = screen.getByRole("button", { name: /^Phiếu bếp/ });
    expect(within(tong).getByText("Đang tính giá…")).toBeTruthy();
    await waitFor(() => expect(r.calls).toHaveLength(1));
    await act(async () => resolve({ status: 503, body: { code: "internal" } }));
    expect(await within(tong).findByText("Chưa tính được giá. Hãy thử lại.")).toBeTruthy();
    bam("Thử lại giá"); await screen.findByText("98.765đ"); bam(/^Phiếu bếp/);
    expect(screen.getByText("12.345đ")).toBeTruthy();
    expect(r.calls).toEqual(Array.from({ length: 2 }, () => ({ method: "POST", path: "/price-quotes", body: { lines: [{ menu_item_id: 17, option_ids: [11], quantity: 1 }] } })));
  });
  it("YEUTHICHMOI-13: sửa bộ có món đã ngừng bán (không còn trên menu) — phiếu bếp ghi tên, lựa chọn backend trả; lưu không mang tên", async () => {
    const ngung: Dong = { ...tim, favourite_line_id: 3, menu_item_id: 99, option_ids: [991], available: false, unavailable_code: "menu_item_discontinued",
      item_name: "Bánh cuốn tôm", option_names: ["Tôm"] };
    const r = mo({ hop: bo([ngung, { ...tim, favourite_line_id: 2 }]) });
    bam(/^Phiếu bếp/);
    const het = screen.getByRole("region", { name: "Dòng 1: Bánh cuốn tôm" });
    expect(within(het).getByText("Tôm")).toBeTruthy();
    expect(screen.queryByText(/không còn trên thực đơn/)).toBeNull();
    bam(/Bỏ Bánh cuốn tôm/i); denLuu(); bam("Lưu");
    await waitFor(() => expect(r.writes()).toHaveLength(1));
    expect(JSON.stringify(r.writes()[0].body)).not.toMatch(/item_name|option_names/);
  });
  it("dòng hết bán vẫn trên phiếu, không gửi giá; ánh xạ giá các dòng còn bán, phải bỏ mới lưu", async () => {
    const r = mo({ hop: bo([{ ...tim, available: false }, { ...tim, favourite_line_id: 2, menu_item_id: 19, option_ids: [], quantity: 2 }]) });
    bam(/^Phiếu bếp/);
    const het = screen.getByRole("region", { name: /Dòng 1:/ });
    expect(within(het).getByText("Hết bán — bỏ trước khi lưu")).toBeTruthy();
    const con = screen.getByRole("region", { name: /Dòng 2:/ }); await within(con).findByText("12.345đ");
    expect(within(het).queryByText("12.345đ")).toBeNull();
    expect(r.calls[0].body).toEqual({ lines: [{ menu_item_id: 19, option_ids: [], quantity: 2 }] });
    denLuu(); expect(screen.getByRole("button", { name: "Lưu" }).hasAttribute("disabled")).toBe(true);
    bam(/Bỏ BÁNH CUỐN/i); bam("Lưu");
    await waitFor(() => expect(r.writes()).toHaveLength(1));
    expect(r.writes()[0]).toEqual({ method: "PUT", path: "/customer-accounts/current/favourite-sets/7", body: { name: "Bộ của tôi", image_key: null, lines: [{ menu_item_id: 19, option_ids: [], quantity: 2 }] } });
  });
  it("thêm vào giỏ chép các dòng còn bán, suất combo và báo link; không gửi lệnh ghi", () => {
    useNhapKhach.setState({ gio: { web: [{ menu_item_id: 19, option_ids: [], quantity: 1 }] } });
    const r = mo(); bam("Thêm Combo ba bánh"); denLuu(); bam("Vào giỏ");
    expect(useNhapKhach.getState().gio.web).toEqual([
      { menu_item_id: 19, option_ids: [], quantity: 1 },
      { menu_combo_id: 5, quantity: 1, portions: [
        { menu_item_id: 17, option_ids: [11] }, { menu_item_id: 17, option_ids: [11] }, { menu_item_id: 17, option_ids: [11] }, { menu_item_id: 19, option_ids: [] },
      ] },
    ]);
    expect(screen.getByText(/Đã thêm các món đã chọn vào giỏ hàng./).getAttribute("role")).toBe("status");
    expect(screen.getByRole("link", { name: "Xem giỏ hàng" }).getAttribute("href")).toBe("/dat-mon");
    expect(r.writes()).toHaveLength(0);
  });
  it("tối đa 20 dòng, số lượng 1–99; chặn thẻ dòng mới nhưng vẫn bỏ được dòng", () => {
    // YEUTHICHMOI-06: bước 3 chỉ còn canh, nên 21 món có nhân bày ở bước 1.
    const items = Array.from({ length: 21 }, (_, i) => ({ ...menu.items[0], menu_item_id: 100 + i, item_name: `Món ${i + 1}` }));
    const lines = items.slice(0, 20).map((m, i) => ({ ...tim, favourite_line_id: i, menu_item_id: m.menu_item_id, option_ids: [11], quantity: i === 0 ? 99 : 1 }));
    mo({ hop: bo(lines), thucDon: { ...menu, items }, favourites: [] });
    expect(screen.getByRole("button", { name: "Thêm Món 21" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Mỗi bộ chỉ có tối đa 20 dòng món.")).toBeTruthy();
    bam(/^Phiếu bếp/);
    expect(screen.getByRole("button", { name: "Tăng số lượng Món 1" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Giảm số lượng Món 2" }).hasAttribute("disabled")).toBe(true);
    bam("Bỏ Món 20"); expect(screen.getByRole("button", { name: "Thêm Món 21" }).hasAttribute("disabled")).toBe(false);
  });
  it("lưu khoá bấm nhanh và đóng/Esc; 401 mời đăng nhập", async () => {
    let resolve!: (r: Dap) => void;
    const r = mo({ respond: (g) => g.path === "/price-quotes" ? { body: { total_vnd: 2, lines: [{ line_total_vnd: 1 }] } } : new Promise((r) => { resolve = r; }) });
    banh(); denLuu(); fireEvent.change(screen.getByLabelText("Tên bộ món"), { target: { value: "  Bữa sáng  " } });
    const save = screen.getByRole("button", { name: "Lưu" }); fireEvent.click(save); fireEvent.click(save);
    await waitFor(() => expect(r.writes()).toHaveLength(1));
    bam("Đóng màn dựng bộ món"); fireEvent.keyDown(document, { key: "Escape" }); expect(r.dong).not.toHaveBeenCalled();
    expect(r.writes()[0]).toEqual({ method: "POST", path: "/customer-accounts/current/favourite-sets", body: { kind: "rieng", name: "Bữa sáng", image_key: null, lines: [{ menu_item_id: 17, option_ids: [11], quantity: 1 }] } });
    await act(async () => resolve({ status: 401, body: { code: "unauthenticated" } }));
    expect(r.moiDangNhap).toHaveBeenCalledTimes(1); expect(r.dong).not.toHaveBeenCalled();
  });
});

describe("YEUTHICH-08 thanh tiến trình, ô chọn, phiếu bếp gập và hàng nút", () => {
  it("bốn vạch có chữ, chỉ bước đã qua bấm được; ô chọn hiện số đã chọn", () => {
    mo();
    const nav = screen.getByRole("navigation", { name: "Các bước dựng bộ món" });
    expect(within(nav).getAllByRole("button").map((b) => b.textContent)).toEqual(["1. Chọn bánh", "2. Chọn nhân", "3. Chọn canh", "4. Đặt tên"]);
    expect(within(nav).getAllByRole("button").map((b) => b.hasAttribute("disabled"))).toEqual([false, true, true, true]);
    const o = screen.getAllByRole("region", { name: /Lựa chọn BÁNH CUỐN/i })[0];
    expect(o.getAttribute("data-count")).toBe("0");
    banh(); banh();
    expect(o.getAttribute("data-count")).toBe("2");
    expect(within(o).getByText("2")).toBeTruthy();
  });
  it("phiếu bếp là một hàng gập/mở; hàng nút là nhóm Quay lại · bước tiếp, bước 4 là Quay lại · Vào giỏ · Lưu", () => {
    mo(); banh();
    const phieu = screen.getByRole("button", { name: /^Phiếu bếp/ });
    expect(phieu.textContent).toContain("1 dòng · 1 phần");
    expect(phieu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(phieu); expect(phieu.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /^Bỏ /i })).toBeTruthy();
    const nhom = () => screen.getByRole("group", { name: "Chuyển bước dựng bộ món" });
    expect(within(nhom()).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Quay lại", "Chọn nhân"]);
    denLuu();
    expect(within(nhom()).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Quay lại", "Vào giỏ", "Lưu"]);
  });
});

describe("YEUTHICH-09 món kèm đếm theo từng lựa chọn, dòng 0đ hiện Miễn phí", () => {
  const canh0 = { ...menu.items[3], prices: [{ option_ids: [21], unit_price_vnd: 0 }, { option_ids: [22], unit_price_vnd: 0 }] };
  const thucDon = { ...menu, items: [menu.items[0], menu.items[1], menu.items[2], canh0] };
  // Giá giả của backend: dòng canh 0đ, dòng khác 12.345đ; tổng là số backend trả, không cộng ở đây.
  const respond = (g: Goi) => ({ body: { total_vnd: 12345, lines: g.body?.lines?.map((d) => ({ line_total_vnd: d.menu_item_id === 20 ? 0 : 12345 })) ?? [] } });
  it("+1 Cải, +2 Ngót thành hai dòng đúng option_ids; −1 về 0 bỏ dòng; dòng 0đ hiện Miễn phí, tổng vẫn là tiền", async () => {
    const r = mo({ thucDon, respond }); banh(); bam("Chọn nhân"); bam("Chọn canh");
    const khung = screen.getByRole("region", { name: "Canh" });
    expect(within(khung).getByText("Miễn phí")).toBeTruthy();
    expect(within(khung).getByText("Chọn bao nhiêu bát cũng được, mỗi bát một mức rau.")).toBeTruthy();
    expect(within(khung).getByText("(mặc định)").closest("li")?.textContent).toContain("Cải");
    expect(within(khung).getByRole("button", { name: "Bớt một bát canh cải" }).hasAttribute("disabled")).toBe(true);
    bam("Thêm một bát canh cải"); bam("Thêm một bát canh ngót"); bam("Thêm một bát canh ngót");
    expect(within(khung).getByText("Tổng: 3 bát")).toBeTruthy();
    await waitFor(() => expect(r.calls.at(-1)?.body?.lines).toEqual([
      { menu_item_id: 17, option_ids: [11], quantity: 1 }, { menu_item_id: 20, option_ids: [21], quantity: 1 }, { menu_item_id: 20, option_ids: [22], quantity: 2 },
    ]));
    expect(screen.getByRole("button", { name: /^Phiếu bếp/ }).textContent).toContain("3 dòng · 4 phần");
    bam(/^Phiếu bếp/);
    const dongCanh = await screen.findAllByRole("region", { name: /Dòng [23]: Canh/ });
    for (const d of dongCanh) expect(await within(d).findByText("Miễn phí")).toBeTruthy();
    expect(within(screen.getByRole("button", { name: /^Phiếu bếp/ })).getByText("12.345đ")).toBeTruthy();
    bam("Bớt một bát canh cải");
    expect(screen.getByRole("button", { name: /^Phiếu bếp/ }).textContent).toContain("2 dòng · 3 phần");
    await waitFor(() => expect(r.calls.at(-1)?.body?.lines).toEqual([
      { menu_item_id: 17, option_ids: [11], quantity: 1 }, { menu_item_id: 20, option_ids: [22], quantity: 2 },
    ]));
  });
  it("ô món ở bước chọn hiện Miễn phí khi mọi giá backend của món là 0", () => {
    // YEUTHICHMOI-06: Giò bán rời không còn ở bước 3 — chỉ thêm được từ ô *Từ món bạn đã thả tim* ở bước 1.
    const giaKhong = { ...menu.items[2], prices: [{ option_ids: [], unit_price_vnd: 0 }] };
    mo({ thucDon: { ...menu, items: [menu.items[0], giaKhong] }, favourites: [{ ...tim, favourite_line_id: 9, menu_item_id: 19, option_ids: [] }] });
    expect(within(screen.getByRole("region", { name: "Lựa chọn Giò bán rời" })).getByText("Miễn phí")).toBeTruthy();
  });
});

describe("YEUTHICHMOI-06 bước 3 Chọn canh, lý do nút tắt và tiêu điểm", () => {
  it("bước 3 tên Chọn canh ở thanh bước, tiêu đề và nút đi tiếp; chỉ có khung đếm canh, không ô món nào", () => {
    mo(); banh(); bam("Chọn nhân");
    expect(screen.getByRole("button", { name: "Chọn canh" })).toBeTruthy();
    bam("Chọn canh");
    expect(screen.getByRole("heading", { level: 2, name: "Chọn canh" })).toBeTruthy();
    expect(screen.getByRole("button", { current: "step" }).textContent).toBe("3. Chọn canh");
    const vung = screen.getByRole("region", { name: "Chọn canh" });
    expect(within(vung).queryAllByRole("button", { name: /^Thêm (?!một bát)/ })).toHaveLength(0);
    expect(within(vung).queryByRole("region", { name: "Lựa chọn Giò bán rời" })).toBeNull();
    expect(within(vung).getByRole("region", { name: "Canh" })).toBeTruthy();
  });
  it("nút Chỉ chọn canh đi thẳng tới bước 3", () => {
    mo(); bam("Chỉ chọn canh →");
    expect(screen.getByRole("button", { current: "step" }).textContent).toBe("3. Chọn canh");
  });
  it("lý do nút tắt nối aria-describedby; câu tên bộ chỉ đỏ sau khi gõ", () => {
    mo();
    const tiep = screen.getByRole("button", { name: "Chọn nhân" });
    const lyDo = document.getElementById(tiep.getAttribute("aria-describedby")!)!;
    expect(lyDo.textContent).toBe("Hãy chọn ít nhất một món để tiếp tục.");
    banh(); denLuu();
    const hint = () => screen.getByText("Tên bộ cần từ 1 đến 60 ký tự.");
    expect(hint().hasAttribute("data-loi")).toBe(false);
    expect(hint().getAttribute("role")).toBeNull();
    fireEvent.change(screen.getByLabelText("Tên bộ món"), { target: { value: "  " } });
    expect(hint().hasAttribute("data-loi")).toBe(true);
    expect(hint().getAttribute("role")).toBe("alert");
  });
  it("bấm ô chọn giữ tiêu điểm ở ô; bớt bát canh về 0 (nút tắt) thì tiêu điểm về tiêu đề bước", () => {
    mo();
    const o = screen.getAllByRole("button", { name: /Thêm BÁNH CUỐN/i })[0];
    o.focus(); fireEvent.click(o);
    expect(document.activeElement).toBe(o);
    bam("Chọn nhân"); bam("Chọn canh"); bam("Thêm một bát canh cải");
    const bot = screen.getByRole("button", { name: "Bớt một bát canh cải" });
    bot.focus(); fireEvent.click(bot);
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Chọn canh" }));
  });
});
