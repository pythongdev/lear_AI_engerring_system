// VDB-19 A1 (work/backlog-vong-doi-ban.md): "Thêm cả bộ" trên dải Yêu thích của màn QR — mọi dòng còn bán vào giỏ, nói rõ dòng
// hết hôm nay, giá là báo giá backend hôm nay, bấm hai lần không nhân đôi giỏ.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { PhieuKhach } from "./_components/phieu-khach";
import { QR_BAN_3, clientBackend, menuMau, serverBackend, type Ghi } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

const dong = (id: number, menu_item_id: number, item_name: string, quantity: number, option_ids: number[] = [], available = true) => ({
  favourite_line_id: id, menu_item_id, menu_combo_id: null, option_ids, portions: [], quantity, available,
  unavailable_code: available ? null : "menu_item_discontinued", item_name, option_names: option_ids.map((v) => v === 12 ? "Chay" : "Thịt"), image_url: null,
});
const BO = { favourite_set_id: 3, kind: "da_luu", name: "Bữa sáng quen", image_key: null,
  lines: [dong(31, 1, "Bánh cuốn", 2, [12]), dong(32, 2, "Canh", 1), dong(33, 99, "Giò", 3, [], false)] };
// Tổng của bộ là con số backend trả, cố ý không khớp phép cộng nào.
const baoGia: Ghi = (g) => {
  const ds = (g.body?.lines ?? []) as { quantity: number }[];
  return { status: 200, body: { lines: ds.map((d) => ({ item_name: "x", quantity: d.quantity, unit_price_vnd: 1000, line_total_vnd: 1000, components: [], options: [] })), total_vnd: 77000 } };
};

function backend(sets: unknown[]) {
  const b = clientBackend(baoGia);
  const fetch = async (req: Request) => new URL(req.url).pathname.replace(/^\/api/, "") === "/customer-accounts/current/favourites"
    ? Response.json({ lines: [], sets }) : b.fetch(req);
  return fetch;
}
async function mo(sets: unknown[] = [BO]) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-bo" }) });
  render(<ApiProvider fetch={backend(sets)}>{trang}</ApiProvider>);
}
const cacBo = async () => within(await screen.findByRole("list", { name: "Bộ món của bạn" }));
const nut = async () => (await cacBo()).getByRole("button", { name: /Bữa sáng quen/ }) as HTMLButtonElement;
const gio = () => useNhapKhach.getState().gio["qr:ma-bo"] ?? [];
const HAI_DONG = [{ menu_item_id: 1, quantity: 2, option_ids: [12] }, { menu_item_id: 2, quantity: 1, option_ids: [] }];

it("A1: thẻ bộ có tên, món, dòng hết hôm nay và giá hôm nay của backend; không có dòng tim thì vẫn hiện bộ", async () => {
  await mo();
  const bo = await cacBo();
  expect(bo.getByRole("heading", { name: "Bữa sáng quen" })).toBeTruthy();
  expect(bo.getByText("Bánh cuốn (Chay) ×2, Canh ×1")).toBeTruthy();
  expect(bo.getByText("Hết hôm nay, không thêm: Giò ×3")).toBeTruthy();
  expect(await bo.findByText("77.000đ")).toBeTruthy();
});

it("A1: Thêm cả bộ đưa đúng mọi dòng còn bán vào giỏ, giữ món đang có, và nói dòng nào không thêm", async () => {
  useNhapKhach.getState().them("qr:ma-bo", { menu_item_id: 1, quantity: 1, option_ids: [11, 21] });
  await mo();
  fireEvent.click(await nut());
  expect(gio()).toEqual([{ menu_item_id: 1, quantity: 1, option_ids: [11, 21] }, ...HAI_DONG]);
  expect(screen.getByText("Đã thêm bộ Bữa sáng quen vào giỏ. Hết hôm nay nên không thêm: Giò ×3.").getAttribute("role")).toBe("status");
});

it("A1: bấm hai lần liền không nhân đôi giỏ; bớt món khỏi giỏ thì thêm lại được", async () => {
  await mo();
  const n = await nut();
  fireEvent.click(n);
  fireEvent.click(n);
  expect(gio()).toEqual(HAI_DONG);
  expect(n.disabled).toBe(true);
  expect(n.textContent).toContain("Đã có trong giỏ");
  useNhapKhach.getState().sua("qr:ma-bo", []);
  await waitFor(() => expect(n.disabled).toBe(false));
  fireEvent.click(n);
  expect(gio()).toEqual(HAI_DONG);
});

it("A1: cả bộ hết hôm nay thì nút tắt", async () => {
  await mo([{ ...BO, lines: [dong(33, 99, "Giò", 3, [], false)] }]);
  expect((await nut()).disabled).toBe(true);
  expect((await cacBo()).getByText("Hết hôm nay, không thêm: Giò ×3")).toBeTruthy();
});

it("A1: trang đặt web không đổi — không có khối bộ món", async () => {
  render(<ApiProvider fetch={backend([BO])}><PhieuKhach initialMenu={menuMau} /></ApiProvider>);
  await new Promise((r) => setTimeout(r, 30));
  expect(screen.queryByRole("list", { name: "Bộ món của bạn" })).toBeNull();
});
