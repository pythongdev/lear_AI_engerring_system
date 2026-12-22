// Test hồi quy YT-05 (trang Yêu thích của khách, ADR-145, I-045) — Claude viết TRƯỚC khi có code (L2, 2026-11-20). Người thi
// công làm cho xanh. T-367 bổ sung ca ảnh và PUT lựa chọn theo phiếu chủ repo; các ca YT-05 giữ nguyên.
//
// Hợp đồng màn Claude chốt:
//   - Component `YeuThichKhach` ở `@/components/khach/yeu-thich`; trang `/khach/yeu-thich` chỉ bọc nó (như /khach/don).
//   - Đọc ở trình duyệt qua ApiProvider: GET /customer-accounts/current/favourites và GET /menu (tên, lựa chọn).
//   - Giá CHỈ từ POST /price-quotes: một lần gọi cho mỗi nhóm (danh sách tim, mỗi bộ), thân chỉ gồm các dòng CÒN BÁN theo đúng
//     hình PriceLineRequest (món: menu_item_id + option_ids + quantity; combo: menu_combo_id + portions + quantity; không null, không
//     id dòng, không cờ). Giá dòng = lines[i].line_total_vnd, tổng nhóm = total_vnd của chính lần gọi ấy — FE không cộng tiền
//     (check-fe-rules cong-tien). Bảng giá trong GET /menu và price_vnd của combo không bao giờ hiện ra.
//   - Số tiền hiện thành một nút chữ riêng, đúng `tien()` của `dong-mon-da-ghi` (ví dụ "81.001đ"), không dính chữ khác.
//   - Mỗi dòng là một <article aria-label="{tên món hoặc combo}">; tên lấy từ item_name của dòng (ADR-169), kể cả món đã
//     ngừng bán không còn trên GET /menu (fixture: món 9 "Bánh cuốn tôm"). YEUTHICH-04: dòng available=false hiện "Tạm hết", "Không tính giá" và nút "Tạm hết hôm nay" bị khoá.
//   - Nút: "Bỏ {tên} khỏi yêu thích", "Tăng {tên}", "Thêm vào giỏ" (trong thẻ dòng và thẻ bộ), "Thêm tất cả vào giỏ", "Lưu thành bộ"
//     → hộp có ô "Tên bộ" và nút "Lưu bộ", nút mở "Bộ đã lưu". Bộ `rieng` nằm trong vùng "Bộ món của bạn"; bộ `da_luu` chỉ hiện
//     sau khi mở "Bộ đã lưu". Mỗi bộ là <article aria-label="{tên bộ}">.
//   - Thêm vào giỏ = chép dòng vào giỏ nháp chung `useNhapKhach` khoá "web" (dòng combo: mỗi suất một phần tử, như
//     `chon-mon-chi-tiet`), gộp với giỏ đang có; không chép giá.
//   - 401 khi đọc: mời đăng nhập (link tới /khach/dang-nhap), không tự chuyển trang, không gọi giá, không ghi gì vào localStorage.
//   - Ghi xong thì đọc lại danh sách; mất phản hồi khi ghi: báo "chưa rõ", không gửi lại ngầm.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { YeuThichKhach } from "@/components/khach/yeu-thich";
import { nhanBuoc } from "@/components/khach/yeu-thich/dung-dia";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => "/khach/yeu-thich",
  useSearchParams: () => new URLSearchParams(),
}));
beforeEach(() => { replace.mockReset(); window.localStorage.clear(); });
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); });

const nhan = { option_group_id: 5, option_group_name: "Nhân", prerequisite_option_ids: [], options: [
  { menu_option_id: 11, option_name: "Thịt", is_default: true }, { menu_option_id: 12, option_name: "Chay", is_default: false }] };
const luong = { option_group_id: 6, option_group_name: "Lượng nhân", prerequisite_option_ids: [11], options: [
  { menu_option_id: 21, option_name: "Thường", is_default: true }, { menu_option_id: 22, option_name: "Nhiều", is_default: false }] };
// Giá trong menu cố ý khác mọi số price-quotes trả: màn phải bày đúng số backend tính.
const menu = {
  categories: [{ menu_category_id: 1, name: "Món lẻ" }],
  items: [
    { menu_item_id: 1, item_name: "Bánh cuốn", image_url: "/menu-items/1/image", menu_category_id: 1, option_groups: [nhan, luong],
      prices: [{ option_ids: [11, 21], unit_price_vnd: 35000 }, { option_ids: [11, 22], unit_price_vnd: 40000 }, { option_ids: [12], unit_price_vnd: 30000 }] },
    { menu_item_id: 2, item_name: "Canh", menu_category_id: 1, option_groups: [], prices: [{ option_ids: [], unit_price_vnd: 10000 }] },
  ],
  combos: [{ menu_combo_id: 5, name: "Suất giò", price_vnd: 45000, items: [
    { menu_item_id: 2, item_name: "Canh", quantity: 1, option_groups: [], surcharges: [] },
    { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, option_groups: [nhan, luong], surcharges: [] },
  ] }],
};
// Tên backend đọc từ bảng thực đơn lúc đọc (ADR-169) — có cả món 9 và lựa chọn 91 đã ngừng bán, không có trên GET /menu.
const TEN: Record<number, string> = { 1: "Bánh cuốn", 2: "Canh", 9: "Bánh cuốn tôm" };
const TEN_CHON: Record<number, string> = { 11: "Thịt", 12: "Chay", 21: "Thường", 22: "Nhiều", 91: "Tôm" };
// Đường ảnh backend trả cùng dòng (ADR-170): món có ảnh tải lên, kể cả khi đã ngừng bán; chưa có ảnh là null.
const ANH: Record<number, string> = { 1: "/menu-items/1/image" };
const dongMon = (id: number, menu_item_id: number, option_ids: number[], quantity: number, available = true, unavailable_code: string | null = null) =>
  ({ favourite_line_id: id, menu_item_id, menu_combo_id: null, option_ids, portions: [], quantity, available, unavailable_code,
    item_name: TEN[menu_item_id], option_names: option_ids.map((v) => TEN_CHON[v]), image_url: ANH[menu_item_id] ?? null });
const suatCo = (menu_item_id: number, quantity: number, option_ids: number[]) =>
  ({ menu_item_id, quantity, option_ids, item_name: TEN[menu_item_id], option_names: option_ids.map((v) => TEN_CHON[v]) });
const dongCombo = { favourite_line_id: 102, menu_item_id: null, menu_combo_id: 5, option_ids: [], quantity: 1, available: true, unavailable_code: null,
  item_name: "Suất giò", option_names: [], image_url: null, portions: [suatCo(1, 2, [11, 21]), suatCo(2, 1, [])] };
const yeuThich = {
  lines: [dongMon(101, 1, [11, 22], 2), dongCombo, dongMon(103, 9, [], 1, false, "menu_item_discontinued")],
  sets: [
    { favourite_set_id: 7, kind: "rieng", name: "Bữa sáng của mình", lines: [dongMon(201, 2, [], 3)] },
    { favourite_set_id: 8, kind: "da_luu", name: "Cuối tuần", lines: [dongMon(301, 1, [12], 1)] },
  ],
};
// Thân price-quotes mong đợi cho từng nhóm, và câu trả lời giả của backend (chỉ tra bảng, không cộng).
const guiTim = [{ menu_item_id: 1, option_ids: [11, 22], quantity: 2 },
  { menu_combo_id: 5, quantity: 1, portions: [{ menu_item_id: 1, quantity: 2, option_ids: [11, 21] }, { menu_item_id: 2, quantity: 1, option_ids: [] }] }];
const guiBo7 = [{ menu_item_id: 2, option_ids: [], quantity: 3 }];
const guiBo8 = [{ menu_item_id: 1, option_ids: [12], quantity: 1 }];
const dap = (lines: number[], tong: number) => ({ lines: lines.map((v) => ({ item_name: "x", quantity: 1, unit_price_vnd: v, line_total_vnd: v, components: [], options: [] })), total_vnd: tong });
const bangGia: [unknown, ReturnType<typeof dap>][] = [
  [guiTim, dap([81001, 52003], 99991)],
  [guiBo7, dap([30007], 30009)],
  [guiBo8, dap([41001], 41003)],
];

type Goi = { method: string; path: string; body: unknown };
type Dap = { status: number; body?: unknown } | "mat-mang";
function mo(ghi: (g: Goi, lan: number) => Dap = () => ({ status: 200, body: { status: "ok" } }), doc: () => Dap = () => ({ status: 200, body: yeuThich })) {
  const calls: Goi[] = [];
  let lanGhi = 0;
  const fetch = vi.fn(async (req: Request) => {
    const raw = await req.text();
    const g: Goi = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    let r: Dap = { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    if (g.method === "GET" && g.path === "/menu") r = { status: 200, body: menu };
    else if (g.method === "GET" && g.path === "/customer-accounts/current/favourites") r = doc();
    else if (g.path === "/price-quotes") {
      const hit = bangGia.find(([gui]) => JSON.stringify(gui) === JSON.stringify((g.body as { lines: unknown }).lines));
      r = hit ? { status: 200, body: hit[1] } : { status: 599, body: { code: "than_tinh_gia_la" } };
    } else if (g.method !== "GET") r = ghi(g, ++lanGhi);
    if (r === "mat-mang") throw new TypeError("fetch failed");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  });
  render(<ApiProvider fetch={fetch}><YeuThichKhach /></ApiProvider>);
  return { calls, fetch };
}
const the = (name: string) => screen.findByRole("article", { name });
const tinhGia = (calls: Goi[]) => calls.filter((g) => g.path === "/price-quotes");
const docTim = (calls: Goi[]) => calls.filter((g) => g.method === "GET" && g.path === "/customer-accounts/current/favourites");
// So suất không theo thứ tự: mỗi suất thành chuỗi "món:lựa chọn đã xếp".
type Suat = { menu_item_id: number; option_ids: number[] };
const sxSuat = (lines: unknown) => (lines as Record<string, unknown>[]).map((d) => d.portions
  ? { ...d, portions: (d.portions as Suat[]).map((p) => `${p.menu_item_id}:${[...p.option_ids].sort((a, b) => a - b).join(",")}`).sort() } : d);

describe("YT-05 trang Yêu thích — đọc và giá", () => {
  it("YEUTHICH-04: bộ lọc có số dòng và trạng thái chọn, không đổi tổng hay gọi ghi", async () => {
    const { calls } = mo();
    await screen.findByText("99.991đ");
    const loc = screen.getByRole("group", { name: "Lọc món yêu thích" });
    expect(within(loc).getByRole("button", { name: "Tất cả (3)", pressed: true })).toBeTruthy();
    const mon = within(loc).getByRole("button", { name: "Món lẻ (2)", pressed: false });
    fireEvent.click(mon);
    expect(mon.getAttribute("aria-pressed")).toBe("true");
    const list = screen.getByRole("region", { name: "Món yêu thích" });
    expect(within(list).getAllByRole("article")).toHaveLength(2);
    expect(within(list).getByText("Tạm hết")).toBeTruthy();
    fireEvent.click(within(loc).getByRole("button", { name: "Combo (1)" }));
    expect(within(list).getAllByRole("article")).toHaveLength(1);
    expect(within(list).getByRole("article", { name: "Suất giò" })).toBeTruthy();
    expect(screen.getByText("99.991đ")).toBeTruthy();
    expect(calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes")).toHaveLength(0);
  });
  it("YEUTHICH-04: Thành phần của thẻ combo gập/mở, thêm giỏ vẫn chép đúng dòng", async () => {
    const { calls } = mo();
    const combo = await the("Suất giò");
    const nut = within(combo).getByRole("button", { name: "Thành phần" });
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    expect(within(combo).queryByRole("list")).toBeNull();
    fireEvent.click(nut);
    expect(nut.getAttribute("aria-expanded")).toBe("true");
    expect(within(combo).getByRole("list").id || within(combo).getByRole("list").closest("[id]")?.id).toBe(nut.getAttribute("aria-controls"));
    expect(within(combo).getByText("×2 Bánh cuốn · Thịt · Thường")).toBeTruthy();
    fireEvent.click(nut);
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    expect(within(combo).queryByRole("list")).toBeNull();
    fireEvent.click(within(combo).getByRole("button", { name: "Thêm Suất giò vào giỏ" }));
    expect(sxSuat(useNhapKhach.getState().gio.web)).toEqual(sxSuat([
      { menu_combo_id: 5, quantity: 1, portions: [{ menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 2, option_ids: [] }] },
    ]));
    expect(calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes")).toHaveLength(0);
  });
  it("giá dòng và tổng là đúng số price-quotes trả, không lấy từ menu hay dữ liệu yêu thích", async () => {
    const { calls } = mo();
    const banh = await the("Bánh cuốn");
    await within(banh).findByText("81.001đ");
    expect(within(banh).getByRole("button", { name: "Thịt · Nhiều" })).toBeTruthy();
    expect(within(await the("Suất giò")).getByText("52.003đ")).toBeTruthy();
    await screen.findByText("99.991đ");
    for (const sai of ["40.000đ", "80.000đ", "45.000đ", "133.004đ"]) expect(screen.queryByText(sai)).toBeNull();
    const gui = tinhGia(calls).map((g) => (g.body as { lines: unknown }).lines);
    expect(gui).toContainEqual(guiTim);
    for (const tu of ["favourite_line_id", "available", "null", "price", "vnd"]) expect(JSON.stringify(gui)).not.toContain(tu);
  });
  it("món hết bán: nhãn Tạm hết, không tính giá, nút thêm bị khoá, không gửi đi tính giá", async () => {
    const { calls } = mo();
    const het = await the("Bánh cuốn tôm");
    expect(within(het).getByText("Tạm hết")).toBeTruthy();
    expect(within(het).getByText("Không tính giá")).toBeTruthy();
    const nutThem = within(het).getByRole("button", { name: "Tạm hết hôm nay: Bánh cuốn tôm" });
    expect(nutThem.textContent).toBe("Tạm hết hôm nay");
    expect(nutThem.hasAttribute("disabled")).toBe(true);
    fireEvent.click(nutThem);
    expect(useNhapKhach.getState().gio.web ?? []).toHaveLength(0);
    expect(within(het).getByRole("button", { name: "Tăng Bánh cuốn tôm" }).hasAttribute("disabled")).toBe(true);
    expect(within(het).getByRole("button", { name: "Giảm Bánh cuốn tôm" }).hasAttribute("disabled")).toBe(true);
    expect(within(het).queryByText(/\d+\.\d{3}đ/)).toBeNull();
    await screen.findByText("99.991đ");
    expect(JSON.stringify(tinhGia(calls).map((g) => g.body))).not.toContain("\"menu_item_id\":9");
  });
  it("Thêm tất cả vào giỏ chép các dòng còn bán vào giỏ nháp web, gộp với giỏ đang có, không chép giá", async () => {
    useNhapKhach.setState({ gio: { web: [{ menu_item_id: 2, option_ids: [], quantity: 1 }], "qr:ban-1": [{ menu_item_id: 1, option_ids: [12], quantity: 1 }] } });
    mo();
    await screen.findByText("99.991đ");
    fireEvent.click(screen.getByRole("button", { name: "Thêm tất cả vào giỏ" }));
    await waitFor(() => expect(useNhapKhach.getState().gio.web).toHaveLength(3));
    const web = useNhapKhach.getState().gio.web;
    expect(sxSuat(web)).toEqual(sxSuat([
      { menu_item_id: 2, option_ids: [], quantity: 1 },
      { menu_item_id: 1, option_ids: [11, 22], quantity: 2 },
      { menu_combo_id: 5, quantity: 1, portions: [{ menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 2, option_ids: [] }] },
    ]));
    for (const tu of ["price", "vnd", "favourite"]) expect(JSON.stringify(web)).not.toContain(tu);
    expect(useNhapKhach.getState().gio["qr:ban-1"]).toEqual([{ menu_item_id: 1, option_ids: [12], quantity: 1 }]);
  });
});

describe("YT-05 trang Yêu thích — bộ món", () => {
  it("bộ riêng ở vùng Bộ món của bạn, tổng là total_vnd của bộ; Thêm vào giỏ đổ đúng các dòng của bộ", async () => {
    useNhapKhach.setState({ gio: { web: [{ menu_item_id: 2, option_ids: [], quantity: 1 }] } });
    mo();
    const vung = await screen.findByRole("region", { name: "Bộ món của bạn" });
    const bo = await within(vung).findByRole("article", { name: "Bữa sáng của mình" });
    await within(bo).findByText("30.009đ");
    expect(within(vung).queryByRole("article", { name: "Cuối tuần" })).toBeNull();
    fireEvent.click(within(bo).getByRole("button", { name: "Thêm vào giỏ" }));
    await waitFor(() => expect(useNhapKhach.getState().gio.web).toEqual([{ menu_item_id: 2, option_ids: [], quantity: 4 }]));
  });
  it("bộ đã lưu chỉ hiện sau khi mở Bộ đã lưu, kèm tổng của chính bộ ấy", async () => {
    mo();
    await the("Bánh cuốn");
    expect(screen.queryByRole("article", { name: "Cuối tuần" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Bộ đã lưu/ }));
    const bo = await the("Cuối tuần");
    await within(bo).findByText("41.003đ");
  });
  it("Lưu thành bộ gửi kind da_luu, tên đã nhập và chỉ các dòng còn bán; rồi đọc lại", async () => {
    const { calls } = mo((g) => g.path === "/customer-accounts/current/favourite-sets"
      ? { status: 201, body: { favourite_set_id: 9, kind: "da_luu", name: "Cả nhà", lines: [] } } : { status: 599 });
    await screen.findByText("99.991đ");
    fireEvent.click(screen.getByRole("button", { name: /Lưu thành bộ/ }));
    fireEvent.change(await screen.findByLabelText("Tên bộ"), { target: { value: "Cả nhà" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu bộ" }));
    await waitFor(() => expect(docTim(calls)).toHaveLength(2));
    const tao = calls.filter((g) => g.method === "POST" && g.path === "/customer-accounts/current/favourite-sets");
    expect(tao).toHaveLength(1);
    expect(tao[0].body).toEqual({ kind: "da_luu", name: "Cả nhà", image_key: null, lines: guiTim });
  });
});

describe("YT-05 trang Yêu thích — ghi", () => {
  it("thẻ món có ảnh, đổi lựa chọn phụ thuộc gửi PUT hình mới rồi đọc lại", async () => {
    const { calls } = mo((g) => g.method === "PUT" ? { status: 200, body: dongMon(101, 1, [12], 2) } : { status: 599 });
    const banh = await the("Bánh cuốn");
    const anh = within(banh).getByRole("img", { name: "Bánh cuốn" });
    expect(anh.getAttribute("src")).toContain("/api/menu-items/1/image");
    expect(within(await the("Suất giò")).getByRole("img", { name: "Suất giò" })).toBeTruthy();
    expect(within(banh).getByRole("button", { name: "Thêm Bánh cuốn vào giỏ" }).textContent).toBe("Thêm vào giỏ");
    fireEvent.click(within(banh).getByRole("button", { name: "Thịt · Nhiều" }));
    expect(within(banh).getByRole("group", { name: "Lượng nhân:" })).toBeTruthy();
    fireEvent.click(within(banh).getByRole("radio", { name: "Chay" }));
    await waitFor(() => expect(docTim(calls)).toHaveLength(2));
    expect(calls.filter((g) => g.method === "PUT")).toEqual([{ method: "PUT", path: "/customer-accounts/current/favourites/101", body: { menu_item_id: 1, option_ids: [12], quantity: 2 } }]);
  });
  it("Tăng gửi PUT dòng với đúng hình và số lượng mới, rồi đọc lại", async () => {
    const { calls } = mo((g) => g.method === "PUT" ? { status: 200, body: { ...dongMon(101, 1, [11, 22], 3) } } : { status: 599 });
    fireEvent.click(within(await the("Bánh cuốn")).getByRole("button", { name: "Tăng Bánh cuốn" }));
    await waitFor(() => expect(docTim(calls)).toHaveLength(2));
    const put = calls.filter((g) => g.method === "PUT");
    expect(put).toHaveLength(1);
    expect(put[0]).toMatchObject({ path: "/customer-accounts/current/favourites/101", body: { menu_item_id: 1, option_ids: [11, 22], quantity: 3 } });
  });
  it("Bỏ yêu thích gọi removal của đúng dòng rồi đọc lại; dòng biến mất", async () => {
    let boDi = false;
    const { calls } = mo((g) => { boDi = true; return g.path.endsWith("/101/removal") ? { status: 200, body: { status: "ok" } } : { status: 599 }; },
      () => ({ status: 200, body: boDi ? { ...yeuThich, lines: yeuThich.lines.slice(1) } : yeuThich }));
    const nutTim = within(await the("Bánh cuốn")).getByRole("button", { name: "Bỏ Bánh cuốn khỏi yêu thích" });
    expect(nutTim.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(nutTim);
    await waitFor(() => expect(screen.queryByRole("article", { name: "Bánh cuốn" })).toBeNull());
    const loc = screen.getByRole("group", { name: "Lọc món yêu thích" });
    expect(within(loc).getByRole("button", { name: "Tất cả (2)" })).toBeTruthy();
    expect(within(loc).getByRole("button", { name: "Món lẻ (1)" })).toBeTruthy();
    expect(within(loc).getByRole("button", { name: "Combo (1)" })).toBeTruthy();
    expect(calls.filter((g) => g.method === "POST" && g.path !== "/price-quotes").map((g) => g.path)).toEqual(["/customer-accounts/current/favourites/101/removal"]);
  });
  it("mất phản hồi khi ghi: báo chưa rõ, không gửi lại ngầm", async () => {
    const { calls } = mo(() => "mat-mang");
    fireEvent.click(within(await the("Bánh cuốn")).getByRole("button", { name: "Bỏ Bánh cuốn khỏi yêu thích" }));
    expect((await screen.findByRole("alert")).textContent).toContain("chưa rõ");
    await new Promise((r) => setTimeout(r, 50));
    expect(calls.filter((g) => g.path.endsWith("/removal"))).toHaveLength(1);
  });
});

describe("YEUTHICHMOI-01 lời mở, dải ba số đếm và thẻ mời", () => {
  it("DemNhanh đếm dòng tim, dòng còn bán và số bộ từ GET favourites", async () => {
    mo();
    const dem = await screen.findByRole("list", { name: "Tóm tắt yêu thích" });
    const o = within(dem).getAllByRole("listitem").map((li) => li.textContent);
    // 3 dòng tim (1 dòng hết bán), 2 bộ (một riêng, một đã lưu).
    expect(o).toEqual(["3món yêu thích", "2còn bán hôm nay", "2bộ món"]);
  });
  it("chưa đăng nhập: không có dải số đếm, thẻ mời có hai dòng lợi ích và nút Đăng nhập", async () => {
    mo(undefined, () => ({ status: 401, body: { code: "unauthenticated" } }));
    await screen.findByRole("link", { name: "Đăng nhập" });
    expect(screen.getByText("Thả tim món ở thực đơn, lần sau gọi lại ngay")).toBeTruthy();
    expect(screen.getByText("Gom món quen thành bộ, thêm cả bộ vào giỏ")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Tóm tắt yêu thích" })).toBeNull();
  });
});

describe("YEUTHICHMOI-02 thẻ món nằm ngang theo bản thiết kế v2", () => {
  it("nút thêm một món là nút viền; dòng hết bán có nhãn Tạm hết, Không tính giá, nút tắt và nhãn Không có lựa chọn", async () => {
    mo();
    const banh = await the("Bánh cuốn");
    expect(within(banh).getByRole("button", { name: "Thêm Bánh cuốn vào giỏ" }).getAttribute("data-variant")).toBe("outline");
    expect(within(banh).getByText("Món lẻ")).toBeTruthy();
    const het = await the("Bánh cuốn tôm");
    expect(within(het).getByText("Tạm hết")).toBeTruthy();
    expect(within(het).getByText("Không tính giá")).toBeTruthy();
    expect(within(het).getByText("Không có lựa chọn")).toBeTruthy();
    const nut = within(het).getByRole("button", { name: "Tạm hết hôm nay: Bánh cuốn tôm" }) as HTMLButtonElement;
    expect(nut.disabled).toBe(true);
    expect(nut.getAttribute("data-variant")).toBe("ghost");
    expect(within(await the("Suất giò")).getByText("Combo")).toBeTruthy();
  });
  it("dạng Danh sách: tên kèm ×số lượng, dòng hết bán ghi Tạm hết bằng chữ", async () => {
    mo();
    await screen.findByText("99.991đ");
    const vung = screen.getByRole("region", { name: "Món yêu thích" });
    fireEvent.click(within(within(vung).getByRole("group", { name: "Dạng hiển thị món yêu thích" })).getByRole("button", { name: "Danh sách" }));
    const banh = within(vung).getByRole("listitem", { name: "Bánh cuốn" });
    expect(within(banh).getByText("×2")).toBeTruthy();
    const het = within(vung).getByRole("listitem", { name: "Bánh cuốn tôm" });
    expect(within(het).getByText("Tạm hết")).toBeTruthy();
    expect((within(het).getByRole("button", { name: "Thêm Bánh cuốn tôm vào giỏ" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("YEUTHICHMOI-03 thanh dính đáy", () => {
  it("thanh có số phần, số món còn bán, tổng total_vnd của báo giá và hai nút; câu báo thêm giỏ nằm trên thanh", async () => {
    mo();
    await screen.findByText("99.991đ");
    const thanh = document.querySelector<HTMLElement>(".yt-bar")!;
    expect(within(thanh).getByText("3 phần · 2 món còn bán")).toBeTruthy();
    expect(within(thanh).getByText("99.991đ")).toBeTruthy();
    expect(within(thanh).getByRole("button", { name: "Lưu thành bộ" })).toBeTruthy();
    fireEvent.click(within(thanh).getByRole("button", { name: "Thêm tất cả vào giỏ" }));
    expect(within(thanh).getByRole("status").textContent).toContain("Đã thêm các món yêu thích vào giỏ hàng.");
    expect(within(thanh).getByRole("link", { name: "Xem giỏ hàng" }).getAttribute("href")).toBe("/dat-mon");
  });
  it("không có thanh khi chưa đăng nhập, khi danh sách rỗng và lúc tải lần đầu", async () => {
    mo(undefined, () => ({ status: 401, body: { code: "unauthenticated" } }));
    expect(document.querySelector(".yt-bar")).toBeNull();
    await screen.findByRole("link", { name: "Đăng nhập" });
    expect(document.querySelector(".yt-bar")).toBeNull();
    cleanup();
    mo(undefined, () => ({ status: 200, body: { lines: [], sets: [] } }));
    await screen.findByRole("heading", { name: "Bạn chưa lưu món yêu thích" });
    expect(document.querySelector(".yt-bar")).toBeNull();
  });
  it("chỉ còn dòng hết bán: hai nút tắt, không gọi tính giá", async () => {
    const { calls } = mo(undefined, () => ({ status: 200, body: { lines: [dongMon(103, 9, [], 1, false, "menu_item_discontinued")], sets: [] } }));
    await the("Bánh cuốn tôm");
    const thanh = document.querySelector<HTMLElement>(".yt-bar")!;
    expect((within(thanh).getByRole("button", { name: "Lưu thành bộ" }) as HTMLButtonElement).disabled).toBe(true);
    expect((within(thanh).getByRole("button", { name: "Thêm tất cả vào giỏ" }) as HTMLButtonElement).disabled).toBe(true);
    expect(within(thanh).getByText("Chưa có món còn bán")).toBeTruthy();
    expect(tinhGia(calls)).toHaveLength(0);
  });
});

describe("YT-05 trang Yêu thích — phiên và lỗi đọc", () => {
  it("chưa đăng nhập: mời đăng nhập, không tự chuyển trang, không tính giá, không lưu trên máy", async () => {
    const { calls } = mo(undefined, () => ({ status: 401, body: { code: "unauthenticated" } }));
    const link = await screen.findByRole("link", { name: /Đăng nhập/ });
    expect(link.getAttribute("href")).toBe("/khach/dang-nhap");
    expect(link.getAttribute("data-slot")).toBe("button");
    expect(link.closest("section")?.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByText("Đăng nhập để xem và lưu món yêu thích của bạn.")).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));
    expect(replace).not.toHaveBeenCalled();
    expect(tinhGia(calls)).toHaveLength(0);
    expect(screen.queryByRole("article")).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });
  it("đọc lỗi: hiện lỗi và nút Đọc lại; đọc lại được thì hiện danh sách", async () => {
    let lan = 0;
    mo(undefined, () => (++lan === 1 ? { status: 503, body: { code: "internal" } } : { status: 200, body: yeuThich }));
    fireEvent.click(await screen.findByRole("button", { name: "Đọc lại" }));
    expect(await the("Bánh cuốn")).toBeTruthy();
  });
});

describe("T-377 thẻ trong hộp món yêu thích", () => {
  it("mỗi thẻ có ảnh hoặc khung ảnh dự phòng; giá món từ thấp nhất và giá combo chỉ để xem", async () => {
    const { calls } = mo();
    await screen.findByText("99.991đ");
    const soLanTinhGia = tinhGia(calls).length;
    fireEvent.click(screen.getByRole("button", { name: "Tạo món yêu thích" }));
    const hop = await screen.findByRole("dialog", { name: "Tạo món yêu thích" });
    for (const card of within(hop).getAllByRole("region", { name: /^Lựa chọn/ })) {
      const ten = within(card).getByRole("heading", { level: 3 }).textContent!;
      expect(within(card).getByRole("img", { name: (name) => name === ten || name === `Chưa có ảnh ${ten}` })).toBeTruthy();
    }
    for (const banh of within(hop).getAllByRole("region", { name: "Lựa chọn Bánh cuốn" })) {
      expect(within(banh).getByRole("img", { name: "Bánh cuốn" }).getAttribute("src")).toContain("/api/menu-items/1/image");
      expect(within(banh).getByText("từ 30.000đ")).toBeTruthy();
    }
    // YEUTHICHMOI-06: bước 3 chỉ còn khung đếm canh theo mức rau; món kèm không nhóm lựa chọn (Canh ở đây) không còn ô.
    fireEvent.click(within(hop).getByRole("button", { name: "Chỉ chọn canh →" }));
    expect(within(hop).queryByRole("region", { name: "Lựa chọn Canh" })).toBeNull();
    fireEvent.click(within(hop).getByRole("button", { name: /1\.\s*Chọn bánh/ }));
    const combo = within(hop).getAllByRole("region", { name: "Lựa chọn Suất giò" })[0];
    expect(within(combo).getByRole("img", { name: "Suất giò" })).toBeTruthy();
    expect(within(combo).getByText("45.000đ")).toBeTruthy();
    expect(within(hop).getByText("Chưa chọn món")).toBeTruthy();
    expect(tinhGia(calls)).toHaveLength(soLanTinhGia);
  });

  it("Thành phần mở và đóng danh sách suất combo, không chọn dòng hay gửi lệnh", async () => {
    const { calls } = mo();
    await screen.findByText("99.991đ");
    fireEvent.click(screen.getByRole("button", { name: "Tạo món yêu thích" }));
    const hop = await screen.findByRole("dialog", { name: "Tạo món yêu thích" });
    const combo = within(hop).getAllByRole("region", { name: "Lựa chọn Suất giò" })[0];
    const nut = within(combo).getByRole("button", { name: "Thành phần" });
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    expect(within(combo).queryByRole("list")).toBeNull();
    fireEvent.click(nut);
    expect(nut.getAttribute("aria-expanded")).toBe("true");
    const suat = within(combo).getByRole("list");
    expect(within(suat).getByText("×2 Bánh cuốn · Thịt · Thường")).toBeTruthy();
    expect(within(suat).getByText("×1 Canh")).toBeTruthy();
    fireEvent.click(nut);
    expect(within(combo).queryByRole("list")).toBeNull();
    expect(within(hop).getByText("Chưa chọn món")).toBeTruthy();
    expect(calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes")).toHaveLength(0);
  });
});

describe("YEUTHICH-05 chuyển dạng xem Thẻ · Danh sách · Gọn", () => {
  it("đổi dạng danh sách tim giữ đủ số mục, cùng thứ tự; Tạm hết hiện ở cả ba dạng", async () => {
    const { calls } = mo();
    await screen.findByText("99.991đ");
    const vung = screen.getByRole("region", { name: "Món yêu thích" });
    const dang = within(vung).getByRole("group", { name: "Dạng hiển thị món yêu thích" });
    expect(within(dang).getByRole("button", { name: "Thẻ", pressed: true })).toBeTruthy();
    const ten = ["Bánh cuốn", "Suất giò", "Bánh cuốn tôm"];
    expect(within(vung).getAllByRole("article").map((a) => a.getAttribute("aria-label"))).toEqual(ten);
    expect(within(vung).getByText("Tạm hết")).toBeTruthy();

    fireEvent.click(within(dang).getByRole("button", { name: "Danh sách" }));
    expect(within(vung).queryAllByRole("article")).toHaveLength(0);
    expect(within(vung).getAllByRole("listitem").map((a) => a.getAttribute("aria-label"))).toEqual(ten);
    expect(within(vung).getByText("Tạm hết")).toBeTruthy();
    expect(within(vung).getByText("81.001đ")).toBeTruthy();

    fireEvent.click(within(dang).getByRole("button", { name: "Gọn" }));
    expect(within(vung).getByRole("list", { name: "Còn bán (2)" })).toBeTruthy();
    const het = within(vung).getByRole("list", { name: "Tạm hết (1)" });
    expect(within(het).getAllByRole("listitem").map((a) => a.getAttribute("aria-label"))).toEqual(["Bánh cuốn tôm"]);
    expect(within(vung).getAllByRole("listitem")).toHaveLength(3);
    expect(within(het).getByRole("button", { name: "Thêm Bánh cuốn tôm vào giỏ" }).hasAttribute("disabled")).toBe(true);
    expect(calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes")).toHaveLength(0);
  });

  it("nút thêm giỏ ở dạng Danh sách chép đúng dòng như dạng Thẻ", async () => {
    mo();
    await screen.findByText("99.991đ");
    const vung = screen.getByRole("region", { name: "Món yêu thích" });
    fireEvent.click(within(vung).getByRole("button", { name: "Danh sách" }));
    const combo = within(vung).getByRole("listitem", { name: "Suất giò" });
    fireEvent.click(within(combo).getByRole("button", { name: "Thêm Suất giò vào giỏ" }));
    expect(sxSuat(useNhapKhach.getState().gio.web)).toEqual(sxSuat([
      { menu_combo_id: 5, quantity: 1, portions: [{ menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 1, option_ids: [11, 21] }, { menu_item_id: 2, option_ids: [] }] },
    ]));
  });

  it("bộ món ở dạng Danh sách: tổng là total_vnd của bộ, nút thêm đổ đúng các dòng", async () => {
    mo();
    const vung = await screen.findByRole("region", { name: "Bộ món của bạn" });
    await within(vung).findByText("30.009đ");
    fireEvent.click(within(vung).getByRole("button", { name: "Danh sách" }));
    const bo = within(vung).getByRole("listitem", { name: "Bữa sáng của mình" });
    expect(within(bo).getByText("30.009đ")).toBeTruthy();
    fireEvent.click(within(bo).getByRole("button", { name: "Thêm Bữa sáng của mình vào giỏ" }));
    expect(useNhapKhach.getState().gio.web).toEqual([{ menu_item_id: 2, option_ids: [], quantity: 3 }]);
  });
});

describe("YEUTHICH-06 Bộ đã lưu và Lưu thành bộ là ngăn đáy", () => {
  it("Bộ đã lưu: focus vào trong, Esc đóng, trả focus về nút mở, đóng rồi không còn trong DOM", async () => {
    mo();
    await screen.findByText("99.991đ");
    const nutMo = screen.getByRole("button", { name: "Bộ đã lưu (1)" });
    nutMo.focus(); fireEvent.click(nutMo);
    const hop = await screen.findByRole("dialog", { name: "Bộ đã lưu" });
    expect(hop.classList.contains("yt-sheet")).toBe(true);
    await waitFor(() => expect(hop.contains(document.activeElement)).toBe(true));
    expect(within(hop).getByRole("button", { name: "Đóng Bộ đã lưu" })).toBeTruthy();
    fireEvent.keyDown(hop, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(nutMo));
    fireEvent.click(nutMo);
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Bộ đã lưu" })).getByRole("button", { name: "Đóng Bộ đã lưu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("Lưu thành bộ: lỗi tên trống ngay dưới ô, hàng Huỷ · Lưu bộ là một nhóm, không gửi gì", async () => {
    const { calls } = mo();
    await screen.findByText("99.991đ");
    fireEvent.click(screen.getByRole("button", { name: "Lưu thành bộ" }));
    const hop = await screen.findByRole("dialog", { name: "Lưu bộ yêu thích" });
    expect(hop.classList.contains("yt-sheet")).toBe(true);
    const nhom = within(hop).getByRole("group", { name: "Huỷ hoặc lưu bộ" });
    expect(within(nhom).getAllByRole("button").map((b) => b.textContent)).toEqual(["Huỷ", "Lưu bộ"]);
    fireEvent.click(within(nhom).getByRole("button", { name: "Lưu bộ" }));
    const o = within(hop).getByLabelText("Tên bộ");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    const loi = document.getElementById(o.getAttribute("aria-describedby") ?? "");
    expect(loi?.textContent).toBe("Tên bộ cần từ 1 đến 60 ký tự.");
    expect(calls.filter((g) => g.method !== "GET" && g.path !== "/price-quotes")).toHaveLength(0);
    fireEvent.click(within(nhom).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("YEUTHICHMOI-12 dải bốn bước ở khối Tạo món yêu thích", () => {
  it("danh sách có thứ tự nhãn Bốn bước dựng bộ món, tên bước cùng nguồn nhanBuoc của màn dựng, nằm trên nút Tạo", async () => {
    mo();
    const buoc = await screen.findByRole("list", { name: "Bốn bước dựng bộ món" });
    expect(buoc.tagName).toBe("OL");
    const ten = within(buoc).getAllByRole("listitem").map((li) => li.textContent);
    expect(ten).toEqual([...nhanBuoc]);
    expect(ten).toEqual(["Chọn bánh", "Chọn nhân", "Chọn canh", "Đặt tên"]);
    const nut = screen.getByRole("button", { name: "Tạo món yêu thích" });
    expect(buoc.compareDocumentPosition(nut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("chưa đăng nhập: không có dải bốn bước", async () => {
    mo(undefined, () => ({ status: 401, body: { code: "unauthenticated" } }));
    await screen.findByRole("link", { name: "Đăng nhập" });
    expect(screen.queryByRole("list", { name: "Bốn bước dựng bộ món" })).toBeNull();
  });
});

describe("YEUTHICHMOI-13 dòng rời thực đơn hiện tên backend trả (ADR-169)", () => {
  const ngung = {
    lines: [dongMon(401, 9, [91], 1, false, "menu_item_discontinued"),
      { favourite_line_id: 402, menu_item_id: null, menu_combo_id: 6, option_ids: [], quantity: 1, available: false, unavailable_code: "menu_item_discontinued",
        item_name: "Suất tôm", option_names: [], portions: [suatCo(9, 2, [91]), suatCo(2, 1, [])] }],
    sets: [{ favourite_set_id: 9, kind: "rieng", name: "Bộ có món ngừng", image_key: null, lines: [dongMon(501, 9, [91], 1, false, "menu_item_discontinued")] }],
  };
  it("thẻ món, thẻ combo và thẻ bộ hiện đúng tên món · lựa chọn đã ngừng bán; nút vẫn Tạm hết hôm nay", async () => {
    const { calls } = mo(undefined, () => ({ status: 200, body: ngung }));
    const mon = await the("Bánh cuốn tôm");
    expect(within(within(mon).getByRole("list", { name: "Lựa chọn" })).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Tôm"]);
    expect((within(mon).getByRole("button", { name: "Tạm hết hôm nay: Bánh cuốn tôm" }) as HTMLButtonElement).disabled).toBe(true);
    const combo = await the("Suất tôm");
    expect(combo.textContent).toContain("Bánh cuốn tôm · Tôm");
    const bo = await the("Bộ có món ngừng");
    expect(bo.textContent).toContain("Bánh cuốn tôm");
    expect(bo.textContent).toContain("Tôm");
    expect(document.body.textContent).not.toMatch(/không còn trên thực đơn/);
    expect(tinhGia(calls)).toHaveLength(0);
  });
  it("dạng Danh sách: dòng món, combo và dòng bộ ghi tên backend trả", async () => {
    mo(undefined, () => ({ status: 200, body: ngung }));
    await the("Bánh cuốn tôm");
    for (const nhom of screen.getAllByRole("group", { name: /^Dạng hiển thị/ })) fireEvent.click(within(nhom).getByRole("button", { name: "Danh sách" }));
    const mon = await screen.findByRole("listitem", { name: "Bánh cuốn tôm" });
    expect(mon.textContent).toContain("Tôm");
    expect(screen.getByRole("listitem", { name: "Suất tôm" }).textContent).toContain("2 × Bánh cuốn tôm");
    expect(screen.getByRole("listitem", { name: "Bộ có món ngừng" }).textContent).toContain("1 × Bánh cuốn tôm (Tạm hết)");
    expect(document.body.textContent).not.toMatch(/không còn trên thực đơn/);
  });
});

describe("YEUTHICHMOI-14 dòng đã ngừng bán hiện ảnh backend trả cùng dòng (ADR-170)", () => {
  const coAnh = {
    lines: [{ ...dongMon(401, 9, [91], 1, false, "menu_item_discontinued"), image_url: "/menu-items/9/image" },
      { favourite_line_id: 402, menu_item_id: null, menu_combo_id: 6, option_ids: [], quantity: 1, available: false, unavailable_code: "menu_combo_hidden",
        item_name: "Suất tôm", option_names: [], image_url: "/menu-combos/6/image", portions: [suatCo(9, 2, [91]), suatCo(2, 1, [])] },
      dongMon(403, 2, [], 1)],
    sets: [],
  };
  const anh = (vung: HTMLElement, ten: string) => within(vung).queryByRole("img", { name: ten })?.getAttribute("src") ?? null;
  it("thẻ món và thẻ combo đã rời thực đơn hiện ảnh tải lên, không phải khung Chưa có ảnh", async () => {
    mo(undefined, () => ({ status: 200, body: coAnh }));
    const mon = await the("Bánh cuốn tôm");
    expect(anh(mon, "Bánh cuốn tôm")).toContain("/api/menu-items/9/image");
    expect(within(mon).queryByRole("img", { name: "Chưa có ảnh Bánh cuốn tôm" })).toBeNull();
    expect(anh(await the("Suất tôm"), "Suất tôm")).toContain("/api/menu-combos/6/image");
  });
  it("image_url null thì không tra GET /menu để ghép ảnh tải lên", async () => {
    mo(undefined, () => ({ status: 200, body: { lines: [{ ...dongMon(404, 1, [11, 21], 1), image_url: null }], sets: [] } }));
    const mon = await the("Bánh cuốn");
    expect(anh(mon, "Bánh cuốn") ?? "").not.toContain("/api/menu-items/1/image");
  });
  it("dạng Danh sách cũng hiện ảnh dòng đã ngừng bán", async () => {
    mo(undefined, () => ({ status: 200, body: coAnh }));
    await the("Bánh cuốn tôm");
    for (const nhom of screen.getAllByRole("group", { name: /^Dạng hiển thị/ })) fireEvent.click(within(nhom).getByRole("button", { name: "Danh sách" }));
    expect(anh(await screen.findByRole("listitem", { name: "Bánh cuốn tôm" }), "Bánh cuốn tôm")).toContain("/api/menu-items/9/image");
    expect(anh(screen.getByRole("listitem", { name: "Suất tôm" }), "Suất tôm")).toContain("/api/menu-combos/6/image");
  });
});
