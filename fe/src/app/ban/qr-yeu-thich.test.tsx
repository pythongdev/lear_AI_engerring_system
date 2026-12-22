// QR-09 (work/backlog-qr.md): dải "Yêu thích của bạn" trên Combo của màn QR — chỉ ở Tất cả khi ô tìm trống; bấm + thêm đúng
// dòng đã lưu (option_ids, số lượng); món tạm hết tắt nút kèm lý do; 401 mời đăng nhập; lỗi khác giữ menu và báo không đọc được.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { QR_BAN_3, clientBackend, guiDi, serverBackend, type Ghi, type TraLoi } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

const TIM = { sets: [], lines: [
  { favourite_line_id: 5, menu_item_id: 1, menu_combo_id: null, option_ids: [12], portions: [], quantity: 1, available: true, unavailable_code: null,
    item_name: "Bánh cuốn", option_names: ["Chay"] },
  { favourite_line_id: 6, menu_item_id: 2, menu_combo_id: null, option_ids: [], portions: [], quantity: 2, available: false, unavailable_code: "menu_item_discontinued",
    item_name: "Canh", option_names: [] },
] };
// Báo giá: mỗi dòng gửi lên một line_total_vnd (30.000đ mỗi phần) để thẻ và giỏ có giá thật từ "backend".
const baoGia: Ghi = (g) => {
  const ds = (g.body?.lines ?? []) as { quantity: number }[];
  return { status: 200, body: { lines: ds.map((d) => ({ item_name: "x", quantity: d.quantity, unit_price_vnd: 30000, line_total_vnd: 30000 * d.quantity, components: [], options: [] })), total_vnd: 30000 * ds.reduce((n, d) => n + d.quantity, 0) } };
};
const LUOT = { status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 30000, lines: [] } };

async function mo(tim: TraLoi) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-tim" }) });
  const b = clientBackend(baoGia, () => LUOT);
  const fetch = async (req: Request) => new URL(req.url).pathname.replace(/^\/api/, "") === "/customer-accounts/current/favourites"
    ? (tim === "mat-mang" ? Promise.reject(new TypeError("fetch failed")) : new Response(JSON.stringify(tim.body), { status: tim.status, headers: { "content-type": "application/json" } }))
    : b.fetch(req);
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
  return b;
}
const dai = () => within(screen.getByRole("region", { name: "Yêu thích của bạn" }));

it("QR-09: có yêu thích — thẻ có tên, lựa chọn, giá backend; + thêm đúng dòng và gửi đúng option_ids; món tạm hết tắt nút", async () => {
  const b = await mo({ status: 200, body: TIM });
  const nut = await dai().findByRole("button", { name: "Thêm Bánh cuốn Chay từ yêu thích" });
  expect(dai().getByText("Bánh cuốn")).toBeTruthy();
  expect(await dai().findByText("30.000đ")).toBeTruthy();
  expect(dai().getByRole("link", { name: "Xem hết" }).getAttribute("href")).toBe("/khach/yeu-thich");
  const het = dai().getByRole("button", { name: "Tạm hết hôm nay: Canh" }) as HTMLButtonElement;
  expect(het.disabled).toBe(true);
  expect(dai().getByText("Tạm hết hôm nay")).toBeTruthy();
  fireEvent.click(nut);
  expect(useNhapKhach.getState().gio["qr:ma-tim"]).toEqual([{ menu_item_id: 1, quantity: 1, option_ids: [12] }]);
  const xem = within(document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!).getByRole("button", { name: "Xem lại" });
  fireEvent.click(xem);
  const gui = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(gui().disabled).toBe(false));
  fireEvent.click(gui());
  await waitFor(() => expect(guiDi(b.goi)).toHaveLength(1));
  expect(guiDi(b.goi)[0].body?.lines).toEqual([{ menu_item_id: 1, quantity: 1, option_ids: [12] }]);
});

it("YEUTHICHMOI-13: món đã ngừng bán (không còn trên menu) vẫn hiện tên và lựa chọn backend trả, nút Tạm hết hôm nay tắt", async () => {
  await mo({ status: 200, body: { sets: [], lines: [{ favourite_line_id: 7, menu_item_id: 99, menu_combo_id: null, option_ids: [991], portions: [],
    quantity: 1, available: false, unavailable_code: "menu_item_discontinued", item_name: "Bánh cuốn tôm", option_names: ["Tôm"], image_url: null }] } });
  const het = await dai().findByRole("button", { name: "Tạm hết hôm nay: Bánh cuốn tôm" }) as HTMLButtonElement;
  expect(het.disabled).toBe(true);
  expect(dai().getByText("Tôm")).toBeTruthy();
  expect(screen.queryByText(/không còn trên thực đơn/)).toBeNull();
});

it("YEUTHICHMOI-14: món đã ngừng bán hiện ảnh backend trả cùng dòng, không phải khung Chưa có ảnh", async () => {
  await mo({ status: 200, body: { sets: [], lines: [{ favourite_line_id: 7, menu_item_id: 99, menu_combo_id: null, option_ids: [991], portions: [],
    quantity: 1, available: false, unavailable_code: "menu_item_discontinued", item_name: "Bánh cuốn tôm", option_names: ["Tôm"],
    image_url: "/menu-items/99/image" }] } });
  await dai().findByRole("button", { name: "Tạm hết hôm nay: Bánh cuốn tôm" });
  expect(dai().getByRole("img", { name: "Bánh cuốn tôm" }).getAttribute("src")).toContain("/api/menu-items/99/image");
  expect(dai().queryByRole("img", { name: "Chưa có ảnh Bánh cuốn tôm" })).toBeNull();
});

it("QR-09: chưa đăng nhập (401) — thẻ mời đăng nhập, không có Xem hết", async () => {
  await mo({ status: 401, body: { code: "unauthenticated", message: "x" } });
  expect(await dai().findByText("Đăng nhập để thấy món bạn hay gọi và thêm nhanh một chạm.")).toBeTruthy();
  expect(dai().getByRole("link", { name: "Đăng nhập" }).getAttribute("href")).toBe("/khach/dang-nhap");
  expect(dai().queryByRole("link", { name: "Xem hết" })).toBeNull();
});

it("QR-09: lỗi khác — menu vẫn gọi được, dải báo không đọc được và có Đọc lại", async () => {
  await mo("mat-mang");
  expect(await dai().findByText(/Chưa đọc được món yêu thích/)).toBeTruthy();
  expect(dai().getByRole("button", { name: "Đọc lại" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Thêm Bánh cuốn" })).toBeTruthy();
});

it("QR-09: dải chỉ ở Tất cả khi ô tìm trống; danh sách trống thì ẩn", async () => {
  await mo({ status: 200, body: TIM });
  await dai().findByRole("button", { name: "Thêm Bánh cuốn Chay từ yêu thích" });
  fireEvent.change(screen.getByRole("searchbox", { name: "Tìm món nhanh" }), { target: { value: "bánh" } });
  expect(screen.queryByRole("region", { name: "Yêu thích của bạn" })).toBeNull();
  cleanup(); useNhapKhach.getState().xoaHet();
  await mo({ status: 200, body: { sets: [], lines: [] } });
  await waitFor(() => expect(screen.getByRole("button", { name: "Thêm Bánh cuốn" })).toBeTruthy());
  await new Promise((r) => setTimeout(r, 20));
  expect(screen.queryByRole("region", { name: "Yêu thích của bạn" })).toBeNull();
});
