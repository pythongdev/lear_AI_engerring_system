import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { HopSuaBo, type HopBo } from "@/components/khach/yeu-thich/hop-bo";
import type { Dong, DongGui, Menu } from "@/components/khach/yeu-thich/du-lieu";

// YEUTHICHMOI-07 (U-139 đóng 2026-12-21): dòng combo chia nhân theo từng cái. Tên nhóm và lựa chọn như menu thật (shop-facts §4.4).
const nhan = { option_group_id: 1, option_group_name: "Nhân", prerequisite_option_ids: [], options: [
  { menu_option_id: 31, option_name: "Chay", is_default: false }, { menu_option_id: 32, option_name: "Thịt", is_default: true },
  { menu_option_id: 33, option_name: "Thịt + mộc nhĩ", is_default: false }, { menu_option_id: 34, option_name: "Mộc nhĩ", is_default: false },
] };
const luong = { option_group_id: 2, option_group_name: "Lượng nhân", prerequisite_option_ids: [32, 33, 34], options: [
  { menu_option_id: 41, option_name: "Thường", is_default: true }, { menu_option_id: 42, option_name: "Nhiều nhân", is_default: false },
] };
const menu: Menu = { categories: [], items: [
  { menu_item_id: 1, item_name: "Bánh cuốn", menu_category_id: 1, option_groups: [nhan, luong], prices: [{ option_ids: [32, 41], unit_price_vnd: 5000 }] },
  { menu_item_id: 2, item_name: "Bánh trứng", menu_category_id: 1, option_groups: [nhan, luong], prices: [] },
  { menu_item_id: 3, item_name: "Giò bán rời", menu_category_id: 1, option_groups: [], prices: [] },
], combos: [
  { menu_combo_id: 9, name: "Suất trứng", image_url: null, price_vnd: 20000, items: [
    { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 4, option_groups: [nhan, luong], surcharges: [] },
    { menu_item_id: 2, item_name: "Bánh trứng", quantity: 1, option_groups: [nhan, luong], surcharges: [] },
  ] },
  { menu_combo_id: 8, name: "Suất giò", image_url: null, price_vnd: 21000, items: [
    { menu_item_id: 1, item_name: "Bánh cuốn", quantity: 4, option_groups: [nhan, luong], surcharges: [] },
    { menu_item_id: 3, item_name: "Giò bán rời", quantity: 1, option_groups: [], surcharges: [] },
  ] },
] };
beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({ matches: query.includes("min-width"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); vi.unstubAllGlobals(); });
type Goi = { method: string; path: string; body?: { lines?: DongGui[]; name?: string } };
function mo({ hop = { kind: "rieng" } as HopBo, ghi }: { hop?: HopBo; ghi?: () => { status: number; body: unknown } } = {}) {
  const calls: Goi[] = [];
  const fetch = vi.fn(async (req: Request) => {
    const raw = await req.text(), g: Goi = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    const r = g.path !== "/price-quotes" && ghi ? ghi() : { status: 200, body: { total_vnd: 98765, lines: g.body?.lines?.map(() => ({ line_total_vnd: 12345 })) ?? [] } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  });
  render(<ApiProvider fetch={fetch}><HopSuaBo hop={hop} menu={menu} yeuThich={[]} dong={vi.fn()} moiDangNhap={vi.fn()} /></ApiProvider>);
  return { calls, quotes: () => calls.filter((g) => g.path === "/price-quotes"), writes: () => calls.filter((g) => g.path !== "/price-quotes") };
}
const bam = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const so = (nhan: string, mon = "bánh cuốn") => screen.getByLabelText(`Số cái ${mon} nhân ${nhan}`).textContent;
const lan = (n: number, name: string) => { for (let k = 0; k < n; k++) bam(name); };
const tongMon = (d: DongGui, mon: number) => (d.portions ?? []).filter((p) => p.menu_item_id === mon).reduce((n, p) => n + p.quantity, 0);

describe("YEUTHICHMOI-07 A1 chia nhân theo từng cái", () => {
  it("2 Suất trứng chia 4 Thịt + 4 Mộc nhĩ gửi hai suất bánh cuốn ×4 khác lựa chọn; chưa chia đủ thì tắt nút và không đem đi tính giá", async () => {
    const r = mo();
    bam("Thêm Suất trứng"); bam("Thêm Suất trứng"); bam("Chọn nhân");
    const the = screen.getByRole("region", { name: "Chọn nhân Suất trứng" });
    expect(within(the).getByRole("button", { name: "Cùng một nhân" }).getAttribute("aria-pressed")).toBe("true");
    bam("Chia theo từng cái");
    expect(within(the).getByRole("button", { name: "Chia theo từng cái" }).getAttribute("aria-pressed")).toBe("true");
    expect(within(the).getByRole("group", { name: "Bánh cuốn · 8 cái" })).toBeTruthy();
    expect(so("thịt")).toBe("8"); expect(so("thịt", "bánh trứng")).toBe("2");
    expect(screen.getByText("Đã chia đủ 8/8 cái")).toBeTruthy();
    // Đủ rồi thì nút thêm tắt.
    expect(screen.getByRole("button", { name: "Thêm một cái bánh cuốn nhân mộc nhĩ" }).hasAttribute("disabled")).toBe(true);
    lan(4, "Bớt một cái bánh cuốn nhân thịt");
    expect(screen.getByText("Còn 4 cái chưa chọn nhân · đã chia 4/8")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Chọn canh" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Suất trứng: còn 4 cái bánh cuốn chưa chọn nhân.")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Dòng 1: Suất trứng" })).getByText("Chia đủ nhân để tính giá")).toBeTruthy();
    lan(4, "Thêm một cái bánh cuốn nhân mộc nhĩ");
    expect(screen.getByText("Đã chia đủ 8/8 cái")).toBeTruthy();
    // Mọi lần tính giá chỉ gửi dòng đã đủ suất (backend từ chối combo_portions_mismatch nếu thiếu).
    await waitFor(() => expect(r.quotes().length).toBeGreaterThan(0));
    for (const q of r.quotes()) for (const d of q.body?.lines ?? []) expect(tongMon(d, 1)).toBe(4 * d.quantity);
    bam("Chọn canh"); bam("Đặt tên");
    fireEvent.change(screen.getByLabelText("Tên bộ món"), { target: { value: "Hai suất trứng" } });
    await act(async () => { bam("Lưu"); });
    await waitFor(() => expect(r.writes()).toHaveLength(1));
    expect(r.writes()[0].body?.lines).toEqual([{ menu_combo_id: 9, quantity: 2, portions: expect.arrayContaining([
      { menu_item_id: 1, quantity: 4, option_ids: [32, 41] }, { menu_item_id: 1, quantity: 4, option_ids: [34, 41] }, { menu_item_id: 2, quantity: 2, option_ids: [32, 41] },
    ]) }]);
    expect(r.writes()[0].body?.lines?.[0].portions).toHaveLength(3);
  });
  it("cái Chay bỏ Lượng nhân (luật 3); Lượng nhân chọn một lần cho cả dòng", () => {
    mo();
    bam("Thêm Suất giò"); bam("Chọn nhân"); bam("Chia theo từng cái");
    bam("Bớt một cái bánh cuốn nhân thịt"); bam("Thêm một cái bánh cuốn nhân chay");
    fireEvent.click(screen.getByRole("radio", { name: "Nhiều" }));
    const phieu = within(screen.getByRole("region", { name: "Dòng 1: Suất giò" }));
    expect(phieu.getByText(/1 × Bánh cuốn · Chay$/)).toBeTruthy();
    expect(phieu.getByText(/3 × Bánh cuốn · Thịt · Nhiều nhân$/)).toBeTruthy();
    expect(phieu.getByText(/1 × Giò bán rời$/)).toBeTruthy();
  });
  it("bộ đã lưu có suất khác nhân mở sẵn ở chế độ chia; về Cùng một nhân thì mọi suất một bộ lựa chọn", () => {
    const hop: HopBo = { kind: "rieng", bo: { favourite_set_id: 7, kind: "rieng", name: "Bộ cũ", image_key: null, lines: [{
      favourite_line_id: 1, menu_item_id: null, menu_combo_id: 9, quantity: 1, option_ids: [], available: true, unavailable_code: null,
      item_name: "Suất trứng", option_names: [], image_url: null, portions: [
        { menu_item_id: 1, quantity: 1, option_ids: [31], item_name: "Bánh cuốn", option_names: ["Chay"] },
        { menu_item_id: 1, quantity: 3, option_ids: [32, 41], item_name: "Bánh cuốn", option_names: ["Thịt", "Thường"] },
        { menu_item_id: 2, quantity: 1, option_ids: [34, 41], item_name: "Bánh trứng", option_names: ["Mộc nhĩ", "Thường"] },
      ] } as Dong] } };
    mo({ hop });
    bam("Chọn nhân");
    expect(screen.getByRole("button", { name: "Chia theo từng cái" }).getAttribute("aria-pressed")).toBe("true");
    expect(so("chay")).toBe("1"); expect(so("thịt")).toBe("3"); expect(so("mộc nhĩ", "bánh trứng")).toBe("1");
    bam("Cùng một nhân");
    const phieu = within(screen.getByRole("region", { name: "Dòng 1: Suất trứng" }));
    expect(phieu.getByText(/4 × Bánh cuốn · Chay$/)).toBeTruthy();
    expect(phieu.getByText(/1 × Bánh trứng · Chay$/)).toBeTruthy();
  });
});

describe("YEUTHICHMOI-07 A2 Hỗn hợp dùng hàm rải của trang QR", () => {
  it("1 Suất trứng → 3 bánh Thịt, 1 bánh + trứng Mộc nhĩ; 2 suất thì nhân đôi", () => {
    mo();
    bam("Thêm Suất trứng"); bam("Chọn nhân"); bam("Chia theo từng cái");
    bam("Hỗn hợp: nửa Thịt · nửa Mộc nhĩ");
    expect(so("thịt")).toBe("3"); expect(so("mộc nhĩ")).toBe("1");
    expect(so("thịt", "bánh trứng")).toBe("0"); expect(so("mộc nhĩ", "bánh trứng")).toBe("1");
    bam("Tăng số lượng Suất trứng");
    expect(screen.getByText("Còn 4 cái chưa chọn nhân · đã chia 4/8")).toBeTruthy();
    bam("Hỗn hợp: nửa Thịt · nửa Mộc nhĩ");
    expect(so("thịt")).toBe("6"); expect(so("mộc nhĩ")).toBe("2"); expect(so("mộc nhĩ", "bánh trứng")).toBe("2");
  });
});

describe("YEUTHICHMOI-07 A3 đổi số lượng dòng đã chia", () => {
  it("bớt thì gỡ từ cuối (Mộc nhĩ trước), thêm thì để khách chia phần mới", () => {
    mo();
    bam("Thêm Suất trứng"); bam("Thêm Suất trứng"); bam("Chọn nhân"); bam("Chia theo từng cái");
    bam("Hỗn hợp: nửa Thịt · nửa Mộc nhĩ");
    bam("Giảm số lượng Suất trứng");
    expect(so("thịt")).toBe("4"); expect(so("mộc nhĩ")).toBe("0"); expect(so("mộc nhĩ", "bánh trứng")).toBe("1");
    expect(screen.getAllByText("Đã chia đủ 4/4 cái")).toHaveLength(1);
    bam("Tăng số lượng Suất trứng");
    expect(screen.getByText("Suất trứng: còn 4 cái bánh cuốn chưa chọn nhân.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Chọn canh" }).hasAttribute("disabled")).toBe(true);
  });
});

describe("YEUTHICHMOI-07 A4 lời từ chối", () => {
  it("combo_portions_mismatch hiện lời tiếng Việt", async () => {
    mo({ ghi: () => ({ status: 422, body: { code: "combo_portions_mismatch" } }) });
    bam("Thêm Suất trứng"); bam("Chọn nhân"); bam("Chọn canh"); bam("Đặt tên");
    fireEvent.change(screen.getByLabelText("Tên bộ món"), { target: { value: "Thử" } });
    await act(async () => { bam("Lưu"); });
    expect(await screen.findByText("Số cái đã chia nhân chưa khớp số lượng combo. Hãy chia lại nhân của combo.")).toBeTruthy();
  });
});
