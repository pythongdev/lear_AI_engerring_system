// SMN-12 — ngăn Xếp thứ tự: một lần lưu gửi cả menu, trình đọc màn hình nghe vị trí mới, bản cũ bị từ chối thì bày lại bản mới.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { voiBackend } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import Page from "./page";

type DS = components["schemas"]["MenuCategoryList"];
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/san-pham", useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); docHong = false; });

const mon = (id: number, item_name: string) => ({ menu_item_id: id, item_name, components: [], discontinued: false, first_sold_at: "2026-09-01T00:00:00Z" });
const nhom = (id: number, name: string, items: DS["categories"][number]["items"]): DS["categories"][number] => ({ menu_category_id: id, name, person_id: 1,
  person_name: "Chủ", created_at: "2026-10-16T01:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, items });

let docHong = false;
async function mo(luu: (lan: number) => { status: number; body: unknown }) {
  let ds: DS = { categories: [nhom(1, "Món lẻ", [mon(11, "Bánh cuốn"), mon(12, "Giò"), mon(13, "Canh")]), nhom(2, "Đặc sản", [mon(21, "Bánh trứng")])], uncategorized_items: [mon(31, "Chả")] };
  const gui: unknown[] = [];
  voiBackend(<Page />, (g) => {
    if (g.path === "/menu-categories" && docHong) return { status: 500, body: { code: "internal_error", message: "x" } };
    if (g.path === "/menu-categories") return { status: 200, body: ds };
    if (g.path === "/menu") return { status: 200, body: { categories: [], items: [], combos: [] } };
    if (g.path === "/menu-combos") return { status: 200, body: { combos: [] } };
    if (g.path === "/menu-order") { gui.push(g.body); return luu(gui.length); }
    return { status: 200, body: { option_groups: [], lines: [] } };
  });
  fireEvent.click(await screen.findByRole("button", { name: "Xếp thứ tự" }));
  const hop = within(await screen.findByRole("dialog", { name: "Xếp thứ tự menu" }));
  return { gui, hop, doiDs: (moi: DS) => { ds = moi; }, bam: (ten: string) => fireEvent.click(hop.getByRole("button", { name: ten })),
    ten: () => within(hop.getByRole("list", { name: "Món trong Món lẻ" })).getAllByRole("listitem").map((x) => x.textContent) };
}

it("đổi chỗ món và nhóm rồi lưu một lần cho cả menu", async () => {
  const t = await mo(() => ({ status: 200, body: { categories: [], uncategorized_items: [] } }));
  const nutLuu = t.hop.getByRole<HTMLButtonElement>("button", { name: "Lưu thứ tự" });
  expect(nutLuu.disabled).toBe(true);
  t.bam("Đưa Canh lên");
  expect(t.ten()).toEqual(["Bánh cuốn", "Canh", "Giò"]);
  expect(t.hop.getByRole("status").textContent).toBe("Canh: món thứ 2 trên 3.");
  t.bam("Đưa Canh lên"); t.bam("Đưa Canh lên");
  expect(t.hop.getByRole("status").textContent).toBe("Canh đã ở đầu.");
  t.bam("Đưa nhóm Đặc sản lên");
  expect(t.hop.getByText("1 món chưa xếp danh mục đứng sau các nhóm này.")).toBeTruthy();
  fireEvent.click(nutLuu); fireEvent.click(nutLuu);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(t.gui).toEqual([{ categories: [{ menu_category_id: 2, menu_item_ids: [21] }, { menu_category_id: 1, menu_item_ids: [13, 11, 12] }] }]);
  expect(screen.getByText("Đã lưu thứ tự menu. Khách thấy đúng thứ tự này.")).toBeTruthy();
});

it("menu vừa có người đổi thì nói rõ, bày danh sách mới, không tự gửi lại", async () => {
  const t = await mo(() => ({ status: 409, body: { code: "menu_order_stale", message: "x" } }));
  t.bam("Đưa Giò lên");
  t.doiDs({ categories: [nhom(1, "Món lẻ", [mon(11, "Bánh cuốn"), mon(12, "Giò"), mon(13, "Canh"), mon(14, "Trứng tái")])], uncategorized_items: [] });
  fireEvent.click(t.hop.getByRole("button", { name: "Lưu thứ tự" }));
  expect((await t.hop.findByRole("alert")).textContent).toContain("Menu vừa có người đổi");
  await waitFor(() => expect(t.ten()).toEqual(["Bánh cuốn", "Giò", "Canh", "Trứng tái"]));
  expect(t.gui).toHaveLength(1);
});

it("menu đã đổi mà đọc lại cũng hỏng thì không gọi danh sách cũ là mới", async () => {
  const t = await mo(() => { docHong = true; return { status: 409, body: { code: "menu_order_stale", message: "x" } }; });
  t.bam("Đưa Giò lên");
  fireEvent.click(t.hop.getByRole("button", { name: "Lưu thứ tự" }));
  expect((await t.hop.findByRole("alert", {}, { timeout: 9000 })).textContent).toContain("chưa đọc được danh sách mới");
}, 12000);

it("đang xếp dở mà đóng thì hỏi trước", async () => {
  const t = await mo(() => ({ status: 200, body: {} }));
  t.bam("Đưa Giò lên");
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  expect(await screen.findByRole("alertdialog", { name: "Bỏ phần đang ghi?" })).toBeTruthy();
});
