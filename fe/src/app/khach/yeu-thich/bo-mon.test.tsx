// YT-05: kiểm thêm lệnh ghi, bộ soạn và các đường lỗi (không thay test Claude).
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { YeuThichKhach } from "@/components/khach/yeu-thich";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { favouriteSetImageKeyValues } from "@/lib/api/schema";
import { ANH_BO, anhBo } from "@/components/khach/yeu-thich/anh-bo";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); });

const nhan = { option_group_id: 1, option_group_name: "Nhân", prerequisite_option_ids: [], options: [
  { menu_option_id: 11, option_name: "Thịt", is_default: true }, { menu_option_id: 12, option_name: "Chay", is_default: false },
] };
const luong = { option_group_id: 2, option_group_name: "Lượng nhân", prerequisite_option_ids: [11], options: [
  { menu_option_id: 21, option_name: "Thường", is_default: true }, { menu_option_id: 22, option_name: "Nhiều", is_default: false },
] };
const banh = { menu_item_id: 1, item_name: "Bánh cuốn", menu_category_id: 1, option_groups: [nhan, luong], prices: [] };
const canh = { menu_item_id: 2, item_name: "Canh", menu_category_id: 1, option_groups: [], prices: [] };
// YEUTHICHMOI-06: bước 3 chỉ bày canh đếm theo mức rau, nên bộ soạn chọn món này (combo vẫn dùng "Canh" ở trên).
const rau = { option_group_id: 3, option_group_name: "Rau", prerequisite_option_ids: [], options: [{ menu_option_id: 31, option_name: "Ít rau", is_default: true }] };
const canhRau = { menu_item_id: 3, item_name: "Canh ngót", menu_category_id: 1, option_groups: [rau], prices: [] };
const menu = { categories: [{ menu_category_id: 1, name: "Món lẻ" }], items: [banh, canh, canhRau], combos: [
  { menu_combo_id: 5, name: "Bữa sáng", price_vnd: 45000, items: [
    { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, option_groups: [nhan, luong], surcharges: [] },
    { menu_item_id: 2, item_name: "Canh", quantity: 1, option_groups: [], surcharges: [] },
  ] },
] };
const dong = (id: number, quantity = 1, available = true) => ({ favourite_line_id: id, menu_item_id: 1, menu_combo_id: null, option_ids: [11, 22], portions: [], quantity, available, unavailable_code: available ? null : "menu_item_discontinued" });
const combo = { favourite_line_id: 2, menu_item_id: null, menu_combo_id: 5, option_ids: [], quantity: 1, available: true, unavailable_code: null, portions: [
  { menu_item_id: 1, quantity: 1, option_ids: [12] }, { menu_item_id: 1, quantity: 1, option_ids: [11, 22] }, { menu_item_id: 2, quantity: 1, option_ids: [] },
] };
const data = { lines: [dong(1), combo], sets: [{ favourite_set_id: 7, kind: "rieng", name: "Bộ của mình", image_key: null, lines: [dong(3, 2)] }] };
type Goi = { method: string; path: string; body: Record<string, unknown> };
type Dap = { status: number; body: unknown };
const ok = (body: unknown = { status: "ok" }): Dap => ({ status: 200, body });
function mo(options: { doc?: () => Dap | Promise<Dap>; ghi?: (g: Goi) => Dap | Promise<Dap>; quote?: () => Dap } = {}) {
  const calls: Goi[] = [];
  const fetch = vi.fn(async (req: Request) => {
    const raw = await req.text();
    const g = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    const r = g.path === "/menu" ? ok(menu) : g.method === "GET" ? await (options.doc?.() ?? ok(data)) : g.path === "/price-quotes"
      ? options.quote?.() ?? ok({ total_vnd: 98765, lines: g.body.lines.map(() => ({ line_total_vnd: 12345 })) })
      : await (options.ghi?.(g) ?? ok());
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  });
  render(<ApiProvider fetch={fetch}><YeuThichKhach /></ApiProvider>);
  return {
    calls,
    ghi: () => calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes"),
    doc: () => calls.filter((g) => g.method === "GET" && g.path.endsWith("/favourites")),
  };
}
function bam(hop: HTMLElement, name: string) { fireEvent.click(within(hop).getByRole("button", { name })); }
function chonCanh(hop: HTMLElement) { bam(hop, "Chỉ chọn canh →"); bam(hop, "Thêm một bát canh ngót ít rau"); }
function denLuu(hop: HTMLElement) {
  const nav = within(hop).getByRole("navigation", { name: "Các bước dựng bộ món" });
  while (within(nav).getByRole("button", { current: "step" }).textContent !== "4. Đặt tên") {
    const current = within(nav).getByRole("button", { current: "step" }).textContent;
    bam(hop, current === "1. Chọn bánh" ? "Chọn nhân" : current === "2. Chọn nhân" ? "Chọn canh" : "Đặt tên");
  }
}
function moPhieu(hop: HTMLElement) {
  const nut = within(hop).queryByRole("button", { name: /^Phiếu bếp/ });
  if (nut) fireEvent.click(nut);
}
async function tao() {
  fireEvent.click(await screen.findByRole("button", { name: "Tạo món yêu thích" }));
  return screen.findByRole("dialog", { name: "Tạo món yêu thích" });
}

describe("YT-05 bộ món riêng", () => {
  it("bộ trống không cho đi tiếp; chọn một hàng lấy tổng đúng từ price-quotes", async () => {
    const r = mo(); const hop = await tao();
    expect(within(hop).getByText("Chưa chọn món")).toBeTruthy();
    expect(within(hop).getByRole("button", { name: "Chọn nhân" }).hasAttribute("disabled")).toBe(true);
    chonCanh(hop);
    expect(within(hop).getByText("1 dòng · 1 phần")).toBeTruthy();
    await within(hop).findByText("98.765đ");
    expect(r.calls.filter((g) => g.path === "/price-quotes").map((g) => g.body)).toContainEqual({ lines: [{ menu_item_id: 3, option_ids: [31], quantity: 1 }] });
  });
  it("tạo gửi kind rieng, tên, lựa chọn theo LuaChon và suất combo mặc định; đọc lại sau ghi", async () => {
    const r = mo(); const hop = await tao();
    fireEvent.click(within(hop).getAllByRole("button", { name: "Thêm Bánh cuốn" })[0]);
    fireEvent.click(within(hop).getAllByRole("button", { name: "Thêm Bữa sáng" })[0]);
    bam(hop, "Chọn nhân");
    const banh = within(hop).getByRole("region", { name: "Chọn nhân Bánh cuốn" });
    expect(within(banh).getByRole("group", { name: "Lượng nhân" })).toBeTruthy();
    fireEvent.click(within(banh).getByRole("radio", { name: "Chay" }));
    const banhMoi = within(hop).getByRole("region", { name: "Chọn nhân Bánh cuốn" });
    expect((within(banhMoi).getByRole("radio", { name: "Chay" }) as HTMLInputElement).checked).toBe(true);
    expect(within(banhMoi).queryByRole("group", { name: "Lượng nhân" })).toBeNull();
    denLuu(hop);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: "  Bữa trưa  " } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.doc()).toHaveLength(2));
    expect(r.ghi()).toEqual([{ method: "POST", path: "/customer-accounts/current/favourite-sets", body: {
      kind: "rieng", name: "Bữa trưa", image_key: null, lines: [
        { menu_item_id: 1, option_ids: [12], quantity: 1 },
        { menu_combo_id: 5, quantity: 1, portions: [
          { menu_item_id: 1, quantity: 2, option_ids: [11, 21] }, { menu_item_id: 2, quantity: 1, option_ids: [] },
        ] },
      ],
    } }]);
  });

  it.each(["", "   ", "a".repeat(61)])("tên không hợp lệ (%s) không gửi", async (name) => {
    const r = mo(); const hop = await tao();
    chonCanh(hop); denLuu(hop);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: name } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    // YEUTHICHMOI-06: câu tên chỉ là alert sau khi đã gõ; tên rỗng chưa gõ vẫn hiện câu lý do ngay trên hàng nút.
    expect(within(hop).getByText("Tên bộ cần từ 1 đến 60 ký tự.")).toBeTruthy();
    expect(r.ghi()).toHaveLength(0);
  });

  it("sửa bộ gửi PUT với tên và dòng mới, không gửi kind hoặc mã dòng; đọc lại", async () => {
    const r = mo();
    fireEvent.click(within(await screen.findByRole("article", { name: "Bộ của mình" })).getByRole("button", { name: "Sửa bộ Bộ của mình" }));
    const hop = await screen.findByRole("dialog", { name: "Sửa món yêu thích" });
    moPhieu(hop);
    expect(within(hop).getAllByRole("status", { name: "Số lượng Bánh cuốn" })[0].textContent).toBe("2");
    fireEvent.click(within(hop).getAllByRole("button", { name: "Tăng số lượng Bánh cuốn" })[0]);
    denLuu(hop);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: "Bộ mới" } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.doc()).toHaveLength(2));
    expect(r.ghi()).toEqual([{ method: "PUT", path: "/customer-accounts/current/favourite-sets/7", body: { name: "Bộ mới", image_key: null, lines: [{ menu_item_id: 1, option_ids: [11, 22], quantity: 3 }] } }]);
  });

  it.each(["rieng", "da_luu"])("xoá bộ %s gửi removal đúng mã rồi đọc lại", async (kind) => {
    let removed = false;
    const r = mo({ doc: () => ok({ ...data, sets: removed ? [] : [{ ...data.sets[0], kind }] }), ghi: () => { removed = true; return ok(); } });
    if (kind === "da_luu") fireEvent.click(await screen.findByRole("button", { name: /Bộ đã lưu/ }));
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    // YEUTHICHMOI-04: Xoá mở hộp hỏi lại có tên bộ; chỉ *Xoá bộ* mới gửi.
    fireEvent.click(within(bo).getByRole("button", { name: "Xoá bộ Bộ của mình" }));
    const hoi = await screen.findByRole("alertdialog", { name: "Xoá bộ “Bộ của mình”?" });
    expect(r.ghi()).toEqual([]);
    const nut = within(hoi).getByRole("button", { name: "Xoá bộ" });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(screen.queryByRole("article", { name: "Bộ của mình" })).toBeNull());
    expect(r.doc()).toHaveLength(2);
    expect(r.ghi()).toEqual([{ method: "POST", path: "/customer-accounts/current/favourite-sets/7/removal", body: undefined }]);
  });

  it("YEUTHICHMOI-04: Giữ bộ không gửi gì và trả tiêu điểm về nút Xoá", async () => {
    const r = mo();
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    const xoa = within(bo).getByRole("button", { name: "Xoá bộ Bộ của mình" });
    fireEvent.click(xoa);
    const hoi = await screen.findByRole("alertdialog", { name: "Xoá bộ “Bộ của mình”?" });
    expect(within(hoi).getByText("Bộ sẽ mất khỏi danh sách. Các món yêu thích lẻ vẫn giữ nguyên.")).toBeTruthy();
    fireEvent.click(within(hoi).getByRole("button", { name: "Giữ bộ" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(xoa));
    expect(r.ghi()).toEqual([]);
  });

  it("YEUTHICHMOI-04: thẻ bộ có ô ảnh trống, dòng N× kèm mô tả lựa chọn, chân N phần và giá báo giá", async () => {
    mo();
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    expect(within(bo).getByText("Thêm ảnh")).toBeTruthy();
    expect(within(bo).getByText("Bộ món riêng")).toBeTruthy();
    expect(within(bo).getByText("2×")).toBeTruthy();
    expect(within(bo).getByText("2 phần")).toBeTruthy();
    expect(within(bo).getByRole("button", { name: "Thêm vào giỏ" })).toBeTruthy();
  });

  it("YEUTHICHMOI-04: dòng hết bán trong bộ bị gạch và có nhãn Tạm hết", async () => {
    mo({ doc: () => ok({ ...data, sets: [{ ...data.sets[0], lines: [dong(3, 2), dong(8, 1, false)] }] }) });
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    const het = within(bo).getByText("Tạm hết");
    expect(het.parentElement?.querySelector(".yt-off")).toBeTruthy();
    expect(within(bo).getByText("3 phần")).toBeTruthy();
  });

  it("tên bộ rỗng sau khi bỏ khoảng trắng hoặc quá 60 ký tự không gửi; đúng 60 ký tự thì gửi tên đã bỏ khoảng trắng", async () => {
    const r = mo();
    const hop = await tao();
    chonCanh(hop); denLuu(hop);
    for (const ten of ["   ", "a".repeat(61)]) {
      fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: ten } });
      fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
      expect((await within(hop).findByRole("alert")).textContent).toBe("Tên bộ cần từ 1 đến 60 ký tự.");
    }
    expect(r.ghi()).toHaveLength(0);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: ` ${"b".repeat(60)} ` } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0].body).toMatchObject({ kind: "rieng", name: "b".repeat(60) });
  });

  it("favourite_limit_reached hiện câu tiếng Việt trong hộp, không đọc lại hay gửi ngầm", async () => {
    const r = mo({ ghi: () => ({ status: 422, body: { code: "favourite_limit_reached" } }) });
    const hop = await tao();
    chonCanh(hop); denLuu(hop);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: "Bộ sáng" } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    expect((await within(hop).findByRole("alert")).textContent).toBe("Đã chạm giới hạn món yêu thích hoặc bộ món. Hãy bớt món hoặc xoá bớt bộ rồi thử lại.");
    expect(r.ghi()).toHaveLength(1); expect(r.doc()).toHaveLength(1);
  });
});

describe("YT-05 lọc, giá và phiên", () => {
  it("YEUTHICH-07: lần đọc đầu giữ khung xương, thông báo tải và chỉ bày thẻ khi đọc xong", async () => {
    let tra!: (r: Dap) => void;
    const cho = new Promise<Dap>((resolve) => { tra = resolve; });
    mo({ doc: () => cho });
    const tai = screen.getByText("Đang tải món yêu thích…").closest('[role="status"]');
    expect(tai).toBeTruthy();
    expect(tai?.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByRole("button", { name: "Tạo món yêu thích" })).toBeNull();
    tra(ok(data));
    expect(await screen.findByRole("article", { name: "Bánh cuốn" })).toBeTruthy();
    expect(screen.queryByText("Đang tải món yêu thích…")).toBeNull();
  });
  it("YEUTHICH-07: danh sách rỗng giữ câu mời và liên kết Xem thực đơn", async () => {
    const r = mo({ doc: () => ok({ lines: [], sets: [] }) });
    // YEUTHICHMOI-01: câu mời thành tiêu đề + câu hướng dẫn theo bản thiết kế v2.
    const loiMoi = await screen.findByRole("heading", { name: "Bạn chưa lưu món yêu thích" });
    expect(loiMoi.parentElement?.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByText("Bấm tim ở món bất kỳ trong thực đơn, món sẽ hiện ở đây.")).toBeTruthy();
    const dem = screen.getByRole("list", { name: "Tóm tắt yêu thích" });
    expect(dem.textContent).toBe("0món yêu thích0còn bán hôm nay0bộ món");
    const link = screen.getByRole("link", { name: "Xem thực đơn" });
    expect(link.getAttribute("href")).toBe("/dat-mon");
    expect(link.getAttribute("data-slot")).toBe("button");
    expect(screen.queryByRole("article")).toBeNull();
    expect(r.calls.filter((g) => g.path === "/price-quotes")).toHaveLength(0);
  });
  it("ba tab đếm dòng tim; thẻ bộ và chân trang đếm phần, không hiện nút đọc lại thường trực", async () => {
    mo({ doc: () => ok({ ...data, lines: [...data.lines, dong(9, 4, false)] }) });
    await screen.findAllByRole("article", { name: "Bánh cuốn" });
    const tabs = screen.getByRole("group", { name: "Lọc món yêu thích" });
    expect(within(tabs).getByRole("button", { name: "Tất cả (3)", pressed: true })).toBeTruthy();
    expect(within(tabs).getByRole("button", { name: "Món lẻ (2)" })).toBeTruthy();
    expect(within(tabs).getByRole("button", { name: "Combo (1)" })).toBeTruthy();
    expect(within(await screen.findByRole("article", { name: "Bộ của mình" })).getByText("2 phần")).toBeTruthy();
    // YEUTHICHMOI-03: chân trang thành thanh dính "N phần · M món còn bán".
    expect(screen.getByText("2 phần · 2 món còn bán")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Đọc lại danh sách" })).toBeNull();
  });
  it("tab Món lẻ chỉ còn món, Combo chỉ còn combo; tổng không đổi theo lọc", async () => {
    mo(); await screen.findByRole("article", { name: "Bánh cuốn" });
    const list = screen.getByRole("region", { name: "Món yêu thích" });
    fireEvent.click(screen.getByRole("button", { name: "Món lẻ (1)" }));
    expect(within(list).getAllByRole("article")).toHaveLength(1);
    expect(within(list).getByRole("article", { name: "Bánh cuốn" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Combo (1)" }));
    expect(within(list).getAllByRole("article")).toHaveLength(1);
    expect(within(list).getByRole("article", { name: "Bữa sáng" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tất cả (2)" }));
    expect(within(list).getAllByRole("article")).toHaveLength(2);
    await screen.findAllByText("98.765đ");
  });

  it("giá lỗi sau lần đọc thành công thay giá cũ bằng chữ lỗi", async () => {
    let loi = false;
    mo({ quote: () => loi ? { status: 503, body: { code: "internal" } } : ok({ total_vnd: 98765, lines: [{ line_total_vnd: 12345 }, { line_total_vnd: 22222 }] }), doc: () => ok({ ...data, sets: [] }) });
    await screen.findByText("98.765đ"); loi = true;
    fireEvent.click(within(screen.getByRole("article", { name: "Bánh cuốn" })).getByRole("button", { name: "Tăng Bánh cuốn" }));
    await screen.findAllByText("Chưa tính được giá. Hãy thử lại.");
    expect(screen.getAllByRole("button", { name: "Thử lại giá" }).length).toBeGreaterThan(0);
    expect(screen.queryByText("98.765đ")).toBeNull();
    expect(screen.queryByText("12.345đ")).toBeNull();
  });

  it("đọc lại lỗi giữ bản cũ kèm mốc và nút Đọc lại", async () => {
    let loi = false;
    const r = mo({ doc: () => loi ? { status: 503, body: { code: "internal" } } : ok(data) });
    await screen.findByRole("article", { name: "Bánh cuốn" }); loi = true;
    fireEvent.click(within(screen.getByRole("article", { name: "Bánh cuốn" })).getByRole("button", { name: "Tăng Bánh cuốn" }));
    const canhBao = await screen.findByRole("alert");
    expect(canhBao.textContent).toContain("Đang hiện bản đọc lúc");
    expect(canhBao.parentElement?.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByRole("button", { name: "Đọc lại" })).toBeTruthy();
    expect(screen.getByRole("article", { name: "Bánh cuốn" })).toBeTruthy();
    loi = false;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(r.doc()).toHaveLength(3);
    expect(screen.getByRole("article", { name: "Bánh cuốn" })).toBeTruthy();
  });

  it("401 khi ghi mời đăng nhập, bỏ các thẻ, không lưu trình duyệt", async () => {
    const r = mo({ ghi: () => ({ status: 401, body: { code: "unauthenticated" } }) });
    fireEvent.click(within(await screen.findByRole("article", { name: "Bánh cuốn" })).getByRole("button", { name: "Bỏ Bánh cuốn khỏi yêu thích" }));
    expect((await screen.findByRole("link", { name: "Đăng nhập" })).getAttribute("href")).toBe("/khach/dang-nhap");
    expect(screen.queryByRole("article")).toBeNull();
    expect(r.ghi()).toHaveLength(1);
    expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0);
  });

  it("gửi một lệnh khi bấm nhanh nhiều lần; giữ khoá tới khi đọc lại xong", async () => {
    let resolve!: (r: Dap) => void;
    const r = mo({ ghi: () => new Promise((r) => { resolve = r; }) });
    const card = await screen.findByRole("article", { name: "Bánh cuốn" });
    const tang = within(card).getByRole("button", { name: "Tăng Bánh cuốn" });
    fireEvent.click(tang); fireEvent.click(tang); fireEvent.click(tang);
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(tang.hasAttribute("disabled")).toBe(true);
    resolve(ok()); await waitFor(() => expect(r.doc()).toHaveLength(2));
  });

  it("tăng combo giữ suất cũ và thêm suất mặc định đủ số combo", async () => {
    const r = mo(); const card = await screen.findByRole("article", { name: "Bữa sáng" });
    fireEvent.click(within(card).getByRole("button", { name: "Tăng Bữa sáng" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0].body).toEqual({ menu_combo_id: 5, quantity: 2, portions: [
      { menu_item_id: 1, quantity: 1, option_ids: [12] }, { menu_item_id: 1, quantity: 1, option_ids: [11, 22] },
      { menu_item_id: 1, quantity: 2, option_ids: [11, 21] }, { menu_item_id: 2, quantity: 2, option_ids: [] },
    ] });
  });

  it("thêm một dòng combo trải suất đúng hình giỏ, báo và dẫn tới giỏ", async () => {
    mo(); const card = await screen.findByRole("article", { name: "Bữa sáng" });
    fireEvent.click(within(card).getByRole("button", { name: "Thêm Bữa sáng vào giỏ" }));
    expect(useNhapKhach.getState().gio.web).toEqual([{ menu_combo_id: 5, quantity: 1, portions: [
      { menu_item_id: 1, option_ids: [12] }, { menu_item_id: 1, option_ids: [11, 22] }, { menu_item_id: 2, option_ids: [] },
    ] }]);
    expect(screen.getByText(/Đã thêm Bữa sáng vào giỏ hàng\./).getAttribute("role")).toBe("status");
    expect(screen.getByRole("link", { name: "Xem giỏ hàng" }).getAttribute("href")).toBe("/dat-mon");
  });

  it("sửa bộ có dòng hết bán không âm thầm bỏ dòng; yêu cầu khách bỏ rồi mới lưu", async () => {
    const r = mo({ doc: () => ok({ ...data, sets: [{ ...data.sets[0], lines: [dong(3, 1, false)] }] }) });
    fireEvent.click(within(await screen.findByRole("article", { name: "Bộ của mình" })).getByRole("button", { name: "Sửa bộ Bộ của mình" }));
    const hop = await screen.findByRole("dialog", { name: "Sửa món yêu thích" });
    chonCanh(hop); denLuu(hop);
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    expect(within(hop).getByRole("alert").textContent).toContain("Có món hết bán"); expect(r.ghi()).toHaveLength(0);
    moPhieu(hop); bam(hop, "Bỏ Bánh cuốn");
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0].body.lines).toEqual([{ menu_item_id: 3, option_ids: [31], quantity: 1 }]);
  });
});

describe("YEUTHICHMOI-10 ảnh bộ món (ADR-168)", () => {
  const nhom = (hop: HTMLElement, legend = "Ảnh của bộ · không bắt buộc") => within(hop).getByRole("group", { name: legend });
  it("A3: lưới lấy đúng danh sách khoá của hợp đồng, mỗi khoá một tệp trong /images/san-pham/", () => {
    expect(Object.keys(ANH_BO).sort()).toEqual([...favouriteSetImageKeyValues].sort());
    for (const k of favouriteSetImageKeyValues) expect(anhBo(k)).toMatch(/^\/images\/san-pham\/[a-z0-9-]+\.(jpe?g|png)$/);
  });

  it("A1: bước Đặt tên có nhóm radio thật, Không ảnh chọn sẵn, mỗi ô có tên; A2: POST gửi image_key đã chọn rồi đọc lại", async () => {
    const r = mo(); const hop = await tao();
    chonCanh(hop); denLuu(hop);
    const g = nhom(hop);
    expect(g.tagName).toBe("FIELDSET");
    const o = within(g).getAllByRole("radio");
    expect(o).toHaveLength(favouriteSetImageKeyValues.length + 1);
    expect((within(g).getByRole("radio", { name: "Không dùng ảnh" }) as HTMLInputElement).checked).toBe(true);
    for (const k of favouriteSetImageKeyValues) expect(within(g).getByRole("radio", { name: ANH_BO[k].ten })).toBeTruthy();
    fireEvent.click(within(g).getByRole("radio", { name: "Suất giò" }));
    const nhan = (within(nhom(hop)).getByRole("radio", { name: "Suất giò" }) as HTMLInputElement);
    expect(nhan.checked).toBe(true);
    expect(nhan.closest("label")?.hasAttribute("data-on")).toBe(true);
    fireEvent.change(within(hop).getByLabelText("Tên bộ món"), { target: { value: "Có ảnh" } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.doc()).toHaveLength(2));
    expect(r.ghi()).toHaveLength(1);
    expect(r.ghi()[0].body).toMatchObject({ kind: "rieng", name: "Có ảnh", image_key: "suat-gio" });
  });

  it("A2: sửa bộ có ảnh giữ ảnh cũ chọn sẵn và PUT gửi lại khoá ấy", async () => {
    const r = mo({ doc: () => ok({ ...data, sets: [{ ...data.sets[0], image_key: "gio" }] }) });
    fireEvent.click(within(await screen.findByRole("article", { name: "Bộ của mình" })).getByRole("button", { name: "Sửa bộ Bộ của mình" }));
    const hop = await screen.findByRole("dialog", { name: "Sửa món yêu thích" });
    denLuu(hop);
    expect((within(nhom(hop)).getByRole("radio", { name: "Giò" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0]).toMatchObject({ method: "PUT", path: "/customer-accounts/current/favourite-sets/7", body: { name: "Bộ của mình", image_key: "gio" } });
  });

  it("A2: ô ảnh của thẻ bộ mở ngăn Ảnh cho bộ; Dùng ảnh này gửi một PUT với tên + dòng hiện có rồi đọc lại", async () => {
    let anh: string | null = null;
    const r = mo({ doc: () => ok({ ...data, sets: [{ ...data.sets[0], image_key: anh }] }), ghi: (g) => { anh = g.body.image_key as string; return ok(); } });
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    expect(within(bo).getByText("Thêm ảnh")).toBeTruthy();
    fireEvent.click(within(bo).getByRole("button", { name: "Chọn ảnh cho bộ Bộ của mình" }));
    const ngan = await screen.findByRole("dialog", { name: "Ảnh cho bộ" });
    expect(within(ngan).getByText("Chọn một ảnh có sẵn cho bộ “Bộ của mình”. Chọn Không ảnh để để trống.")).toBeTruthy();
    fireEvent.click(within(nhom(ngan, "Ảnh có sẵn của quán")).getByRole("radio", { name: "Mâm combo" }));
    const dung = within(ngan).getByRole("button", { name: "Dùng ảnh này" });
    fireEvent.click(dung); fireEvent.click(dung);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Ảnh cho bộ" })).toBeNull());
    expect(r.ghi()).toEqual([{ method: "PUT", path: "/customer-accounts/current/favourite-sets/7", body: {
      name: "Bộ của mình", image_key: "mam-combo", lines: [{ menu_item_id: 1, option_ids: [11, 22], quantity: 2 }] } }]);
    expect(r.doc()).toHaveLength(2);
    // Sau đọc lại, ô ảnh hiện ảnh và đổi nhãn thành Đổi ảnh (không ghi tay cache).
    expect(await screen.findByRole("button", { name: "Đổi ảnh cho bộ Bộ của mình" })).toBeTruthy();
  });

  it("A2: chọn Không ảnh ở ngăn gửi image_key null; Huỷ không gửi gì", async () => {
    const r = mo({ doc: () => ok({ ...data, sets: [{ ...data.sets[0], image_key: "gio" }] }) });
    const bo = await screen.findByRole("article", { name: "Bộ của mình" });
    fireEvent.click(within(bo).getByRole("button", { name: "Đổi ảnh cho bộ Bộ của mình" }));
    let ngan = await screen.findByRole("dialog", { name: "Ảnh cho bộ" });
    fireEvent.click(within(ngan).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Ảnh cho bộ" })).toBeNull());
    expect(r.ghi()).toEqual([]);
    fireEvent.click(within(bo).getByRole("button", { name: "Đổi ảnh cho bộ Bộ của mình" }));
    ngan = await screen.findByRole("dialog", { name: "Ảnh cho bộ" });
    expect((within(ngan).getByRole("radio", { name: "Giò" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(within(ngan).getByRole("radio", { name: "Không dùng ảnh" }));
    fireEvent.click(within(ngan).getByRole("button", { name: "Dùng ảnh này" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0].body).toMatchObject({ name: "Bộ của mình", image_key: null });
  });

  it("A2: lỗi ghi ở ngăn giữ ngăn mở và báo theo mã", async () => {
    mo({ ghi: () => ({ status: 404, body: { code: "favourite_set_not_found", message: "x" } }) });
    fireEvent.click(within(await screen.findByRole("article", { name: "Bộ của mình" })).getByRole("button", { name: "Chọn ảnh cho bộ Bộ của mình" }));
    const ngan = await screen.findByRole("dialog", { name: "Ảnh cho bộ" });
    fireEvent.click(within(ngan).getByRole("button", { name: "Dùng ảnh này" }));
    expect(await within(ngan).findByRole("alert")).toHaveProperty("textContent", "Bộ món này không còn trong danh sách. Hãy đọc lại.");
  });

  it("A2: hộp Lưu thành bộ gửi image_key đã chọn", async () => {
    const r = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Lưu thành bộ" }));
    const hop = await screen.findByRole("dialog", { name: "Lưu bộ yêu thích" });
    expect((within(nhom(hop)).getByRole("radio", { name: "Không dùng ảnh" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(within(nhom(hop)).getByRole("radio", { name: "Bánh trứng" }));
    fireEvent.change(within(hop).getByLabelText("Tên bộ"), { target: { value: "Sáng nay" } });
    fireEvent.click(within(hop).getByRole("button", { name: "Lưu bộ" }));
    await waitFor(() => expect(r.ghi()).toHaveLength(1));
    expect(r.ghi()[0].body).toMatchObject({ kind: "da_luu", name: "Sáng nay", image_key: "banh-trung" });
  });
});
