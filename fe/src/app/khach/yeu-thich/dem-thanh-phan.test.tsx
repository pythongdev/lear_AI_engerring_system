// YEUTHICHMOI-05: nút *Xem tổng số bánh, giò, trứng* của thẻ bộ đếm từ báo giá backend (PriceLine.portions · components ·
// options) bằng demChiTiet ở fe/src/components/shared/dem-thanh-phan.ts — báo giá giả ở đây đã mang sẵn số suất, FE không nhân.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { YeuThichKhach } from "@/components/khach/yeu-thich";
import { demChiTiet } from "@/components/shared/dem-thanh-phan";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => "/khach/yeu-thich", useSearchParams: () => new URLSearchParams() }));
afterEach(() => cleanup());

const opt = (id: number, g: string, n: string) => ({ menu_option_id: id, option_group_name: g, option_name: n, surcharge_vnd: 0 });
const comp = (name: string, quantity: number) => ({ menu_component_id: 1, component_name: name, quantity, takes_filling: name !== "Canh bánh cuốn", base_price_vnd: 0 });
const THIT = opt(11, "Nhân", "Thịt"), MOC = opt(12, "Nhân", "Mộc nhĩ");
const suat = (item: string, q: number, options: ReturnType<typeof opt>[], components: ReturnType<typeof comp>[]) =>
  ({ item_name: item, quantity: q, unit_price_vnd: 0, line_total_vnd: 0, options, components });
// 2 Suất trứng: 4 bánh Thịt + 4 bánh Mộc nhĩ, 2 bánh trứng (chín) Mộc nhĩ, 2 bát canh Ít rau.
// 1 Suất giò: 3 bánh Thịt + 1 bánh Mộc nhĩ, 1 giò.
const baoGia = { total_vnd: 155000, lines: [
  { item_name: "Suất trứng", quantity: 2, unit_price_vnd: 55000, line_total_vnd: 110000, options: [], components: [], portions: [
    suat("Bánh cuốn", 4, [THIT], [comp("Bánh cuốn", 1)]), suat("Bánh cuốn", 4, [MOC], [comp("Bánh cuốn", 1)]),
    suat("Bánh trứng", 2, [MOC], [comp("Trứng chín", 1)]), suat("Canh bánh cuốn", 2, [opt(31, "Rau", "Ít rau")], [comp("Canh bánh cuốn", 1)])] },
  { item_name: "Suất giò", quantity: 1, unit_price_vnd: 45000, line_total_vnd: 45000, options: [], components: [], portions: [
    suat("Bánh cuốn", 3, [THIT], [comp("Bánh cuốn", 1)]), suat("Bánh cuốn", 1, [MOC], [comp("Bánh cuốn", 1)]), suat("Giò", 1, [], [comp("Giò", 1)])] },
] };

it("demChiTiet: 12 bánh cuốn (Thịt 7 · Mộc nhĩ 5), 2 trứng chín Mộc nhĩ, 1 giò, 2 bát canh Ít rau", () => {
  const d = demChiTiet(baoGia.lines as never);
  expect(d.banh).toBe(12);
  expect(d.banhTheoNhan).toEqual({ "Thịt": 7, "Mộc nhĩ": 5 });
  expect([d.trung, d.trungTheoLoai, d.trungTheoNhan]).toEqual([2, { "chín": 2 }, { "Mộc nhĩ": 2 }]);
  expect([d.gio, d.canh, d.canhTheoRau]).toEqual([1, 2, { "Ít rau": 2 }]);
});

const menu = { categories: [], items: [{ menu_item_id: 1, item_name: "Bánh cuốn", menu_category_id: 1, option_groups: [], prices: [] }], combos: [] };
const dong = (id: number, available = true) => ({ favourite_line_id: id, menu_item_id: 1, menu_combo_id: null, option_ids: [], portions: [], quantity: 1, available, unavailable_code: available ? null : "menu_item_discontinued" });
function mo(quote: () => Response | Promise<Response>, lines = [dong(1), dong(2, false)]) {
  const fetch = vi.fn(async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const j = (b: unknown) => new Response(JSON.stringify(b), { status: 200, headers: { "content-type": "application/json" } });
    if (path === "/menu") return j(menu);
    if (path === "/customer-accounts/current/favourites") return j({ lines: [], sets: [{ favourite_set_id: 7, kind: "rieng", name: "Bộ A", lines }] });
    if (path === "/price-quotes") return quote();
    return new Response("{}", { status: 599 });
  });
  render(<ApiProvider fetch={fetch}><YeuThichKhach /></ApiProvider>);
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json" } });

describe("YEUTHICHMOI-05 DemThanhPhan trên thẻ bộ", () => {
  it("nút đóng sẵn, aria-controls trỏ khối; mở ra bốn ô từ báo giá và câu không đếm dòng tạm hết", async () => {
    mo(() => json({ ...baoGia, lines: [baoGia.lines[0]] }));
    const bo = await screen.findByRole("article", { name: "Bộ A" });
    const nut = within(bo).getByRole("button", { name: "Xem tổng số bánh, giò, trứng" });
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    const khoi = document.getElementById(nut.getAttribute("aria-controls")!)!;
    expect(khoi.hidden).toBe(true);
    fireEvent.click(nut);
    expect(nut.getAttribute("aria-expanded")).toBe("true");
    const o = await within(bo).findByRole("group", { name: "Tổng thành phần" });
    expect(within(o).getByLabelText("Bánh cuốn: 8 cái").textContent).toContain("Thịt 4 · Mộc nhĩ 4");
    expect(within(o).getByLabelText("Bánh trứng: 2 quả").textContent).toContain("Chín 2");
    expect(within(o).getByLabelText("Canh bánh cuốn: 2 bát").textContent).toContain("Ít rau 2");
    expect(within(o).queryByLabelText(/^Giò/)).toBeNull();
    expect(within(o).getByText("Không đếm dòng tạm hết.")).toBeTruthy();
  });
  it("báo giá lỗi thì nói không đếm được, không đoán số", async () => {
    mo(() => json({ code: "x" }, 500));
    const bo = await screen.findByRole("article", { name: "Bộ A" });
    fireEvent.click(within(bo).getByRole("button", { name: "Xem tổng số bánh, giò, trứng" }));
    expect((await within(bo).findByText(/Chưa đếm được vì chưa tính được giá/))).toBeTruthy();
    expect(within(bo).queryByRole("group", { name: "Tổng thành phần" })).toBeNull();
  });
  it("đang tính giá thì ghi Đang tính…", async () => {
    mo(() => new Promise<Response>(() => {}));
    const bo = await screen.findByRole("article", { name: "Bộ A" });
    fireEvent.click(within(bo).getByRole("button", { name: "Xem tổng số bánh, giò, trứng" }));
    expect(within(bo).getByText("Đang tính…")).toBeTruthy();
  });
});
