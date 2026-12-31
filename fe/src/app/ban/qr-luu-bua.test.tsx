// VDB-19 A2 · A3 (work/backlog-vong-doi-ban.md): trả tiền xong thì "Lưu bữa này thành bộ món". Phiên đóng không đọc lại được,
// nên máy giữ danh sách món từ lúc phiên còn mở (chỉ mã món, lựa chọn, số lượng).
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import TheoDoiPage from "./[ma]/theo-doi/page";
import { BuaVuaAn } from "./_components/luu-bua";
import { QR_BAN_3, clientBackend, menuMau, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); focusManager.setFocused(undefined); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

type Phien = components["schemas"]["TableProgressSession"];
type Dong = components["schemas"]["PriceLine"];
type Menu = components["schemas"]["Menu"];
const A = "a".repeat(32), B = "b".repeat(32);
const dong = (menu_item_id: number, item_name: string, quantity: number, ids: number[] = []): Dong => ({ menu_item_id, item_name, quantity,
  unit_price_vnd: 0, line_total_vnd: 0, components: [], options: ids.map((id) => ({ menu_option_id: id, option_group_name: "g", option_name: "o", surcharge_vnd: 0 })) });
const phien = (lines: Dong[], x: Partial<Phien> = {}): Phien => ({ tables: ["3"], rating_ref: A, orders_ahead: null, lines, pending_lines: [], items: [],
  served_amount_vnd: 0, lines_total_vnd: 0, rounds: [{ round_no: 1, created_at: "2026-12-10T00:12:00Z", status: "kitchen_done", lines, items: [], total_vnd: 0 }], ...x });
// Hai lượt cùng gọi bánh cuốn chay: lưu thành một dòng.
const BUA = [dong(1, "Bánh cuốn", 2, [12]), dong(2, "Canh", 1), dong(1, "Bánh cuốn", 1, [12])];
const LUU = [{ menu_item_id: 1, quantity: 3, option_ids: [12] }, { menu_item_id: 2, quantity: 1, option_ids: [] }];

type May = { phien: Phien | null; khach: boolean; luu: { status: number; body: unknown }; goi: { path: string; body: Record<string, unknown> }[] };
const may = (p: Phien | null, x: Partial<May> = {}): May => ({ phien: p, khach: true,
  luu: { status: 200, body: { favourite_set_id: 9, kind: "da_luu", name: "x", image_key: null, lines: [] } }, goi: [], ...x });
function backend(m: May) {
  const b = clientBackend(undefined, () => ({ status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 10000, lines: [] } }));
  return async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    if (path.endsWith("/progress")) return Response.json({ table_label: "3", read_at: "2026-12-10T00:41:00Z", session: m.phien });
    if (path === "/customer-sessions/current") return m.khach ? Response.json({ display_name: "Tên khách", phone: null, email: null })
      : Response.json({ code: "unauthenticated", message: "x" }, { status: 401 });
    if (path === "/customer-accounts/current/favourites") return m.khach ? Response.json({ lines: [], sets: [] }) : Response.json({ code: "unauthenticated", message: "x" }, { status: 401 });
    if (path === "/customer-accounts/current/favourite-sets") {
      m.goi.push({ path, body: JSON.parse(await req.clone().text()) });
      return Response.json(m.luu.body as object, { status: m.luu.status });
    }
    return b.fetch(req);
  };
}
function khoi(m: May, ma = "ma-3", menu: Menu = menuMau) {
  return render(<ApiProvider fetch={backend(m)}><BuaVuaAn ma={ma} menu={menu} /></ApiProvider>);
}
const docLai = () => act(async () => { focusManager.setFocused(false); focusManager.setFocused(true); });
const nghi = () => act(async () => { await new Promise((r) => setTimeout(r, 40)); });
const vung = () => screen.findByRole("region", { name: "Bữa vừa ăn ở bàn này" });
const khongCo = () => expect(screen.queryByRole("region", { name: "Bữa vừa ăn ở bàn này" })).toBeNull();
const NUT = "Lưu bữa này thành bộ món";
// Đọc một lần với phiên còn mở rồi đóng tab: đúng cảnh khách ăn xong mới mở lại.
async function an(p: Phien, ma = "ma-3") {
  const r = khoi(may(p), ma);
  await nghi();
  r.unmount();
}

it("A2: phiên còn mở thì chưa mời; phiên đóng thì mời, lưu đúng món đã duyệt, gộp dòng trùng, không gửi lượt chờ duyệt", async () => {
  const m = may(phien(BUA, { pending_lines: [dong(2, "Canh", 5)] }));
  khoi(m);
  await nghi();
  khongCo();
  m.phien = null;
  await docLai();
  const k = await vung();
  expect(k.textContent).toContain("Bánh cuốn (Chay) ×3, Canh ×1");
  fireEvent.click(await within(k).findByRole("button", { name: NUT }));
  await waitFor(() => expect(m.goi).toHaveLength(1));
  expect(m.goi[0].body).toEqual({ kind: "da_luu", name: "Bữa 10/12 07:12", lines: LUU });
  expect((await within(k).findByRole("status")).textContent).toContain("Đã lưu thành bộ “Bữa 10/12 07:12”. Lần sau thêm cả bộ bằng một lần chạm.");
  expect(within(k).queryByRole("button", { name: NUT })).toBeNull();
});

it("A2: lưu rồi thì mở lại trang không mời lưu lần nữa", async () => {
  await an(phien(BUA));
  const r = khoi(may(null));
  fireEvent.click(await within(await vung()).findByRole("button", { name: NUT }));
  await screen.findByText(/Đã lưu thành bộ/);
  r.unmount();
  khoi(may(null));
  await nghi();
  khongCo();
});

it("A2: chưa đăng nhập thì mời đăng nhập; quay lại sau khi đăng nhập vẫn còn bữa; máy chỉ giữ mã món, không giữ tên", async () => {
  await an(phien(BUA));
  const r = khoi(may(null, { khach: false }));
  const k = await vung();
  expect((await within(k).findByRole("link", { name: "Đăng nhập để lưu bữa này thành bộ món" })).getAttribute("href")).toBe("/dang-nhap");
  expect(within(k).queryByRole("button", { name: NUT })).toBeNull();
  const giu = Object.values(window.localStorage).join("");
  expect(giu).not.toContain("Bánh cuốn");
  expect(giu).not.toContain("Tên khách");
  r.unmount();
  const m = may(null);
  khoi(m);
  fireEvent.click(await within(await vung()).findByRole("button", { name: NUT }));
  await waitFor(() => expect(m.goi[0]?.body.lines).toEqual(LUU));
});

it("A2: hết phiên đăng nhập lúc bấm lưu thì đổi sang lời mời đăng nhập, không mất bữa", async () => {
  await an(phien(BUA));
  khoi(may(null, { luu: { status: 401, body: { code: "unauthenticated", message: "x" } } }));
  const k = await vung();
  fireEvent.click(await within(k).findByRole("button", { name: NUT }));
  expect(await within(k).findByRole("link", { name: "Đăng nhập để lưu bữa này thành bộ món" })).toBeTruthy();
  expect(k.textContent).toContain("Canh ×1");
});

it("A2: bàn khác không thấy bữa của bàn này", async () => {
  await an(phien(BUA));
  khoi(may(null), "ma-4");
  await nghi();
  khongCo();
});

it("A2: không giữ mãi — quá ba giờ thì không mời và xoá khỏi máy", async () => {
  await an(phien(BUA));
  const luc = Date.now();
  vi.spyOn(Date, "now").mockReturnValue(luc + 3 * 60 * 60 * 1000 + 1000);
  khoi(may(null));
  await nghi();
  khongCo();
  expect(Object.values(window.localStorage).join("")).not.toContain("menu_item_id");
});

it("A2: quầy huỷ hết các lượt (phiên còn mở, không còn món) rồi đóng thì không mời lưu", async () => {
  const m = may(phien(BUA));
  khoi(m);
  await nghi();
  m.phien = phien([], { rounds: [] });
  await docLai();
  await nghi();
  m.phien = null;
  await docLai();
  await nghi();
  khongCo();
});

it("A2: quầy không nhận lượt nào (chỉ có lượt chờ) rồi đóng thì không mời lưu", async () => {
  await an(phien([], { pending_lines: BUA }));
  khoi(may(null));
  await nghi();
  khongCo();
});

it("A2: nhóm khác ngồi vào bàn (máy này không gọi) thì vẫn mời lưu bữa của mình", async () => {
  await an(phien(BUA));
  await an(phien([dong(2, "Canh", 9)], { rating_ref: B }));
  khoi(may(null));
  expect((await vung()).textContent).toContain("Bánh cuốn (Chay) ×3, Canh ×1");
});

it("A2: máy gửi lượt của bữa mới thì bữa mới thay bữa cũ", async () => {
  await an(phien(BUA));
  serverBackend(QR_BAN_3);
  const m = may(null);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-3" }) });
  render(<ApiProvider fetch={backend(m)}>{trang}</ApiProvider>);
  await vung();
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  const ngan = screen.queryByRole("dialog"); if (ngan) fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
  fireEvent.click(within(document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!).getByRole("button", { name: "Xem lại" }));
  const gui = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(gui().disabled).toBe(false));
  // Lượt mới còn chờ duyệt: bữa cũ đã nhường chỗ, dù bữa mới chưa có món nào được duyệt.
  m.phien = phien([], { rating_ref: B, pending_lines: [dong(2, "Canh", 9)] });
  fireEvent.click(gui());
  await screen.findByText(/Đã gửi lượt gọi/);
  await waitFor(khongCo);
  m.phien = phien([dong(2, "Canh", 9)], { rating_ref: B });
  await docLai();
  await nghi();
  khongCo();
  m.phien = null;
  await docLai();
  await waitFor(async () => expect((await vung()).textContent).toContain("Canh ×9"));
  expect((await vung()).textContent).not.toContain("Bánh cuốn");
});

it("A2: lưu rồi mà bàn đã có nhóm khác ăn thì máy không nhận bữa của nhóm ấy làm của mình", async () => {
  await an(phien(BUA));
  const r = khoi(may(null));
  fireEvent.click(await within(await vung()).findByRole("button", { name: NUT }));
  await screen.findByText(/Đã lưu thành bộ/);
  r.unmount();
  await an(phien([dong(2, "Canh", 9)], { rating_ref: B }));
  khoi(may(null));
  await nghi();
  khongCo();
});

it("A2: khách chỉ mở trang Theo dõi món trong lúc ăn cũng giữ được bữa", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ table_label: "3", read_at: "2026-12-10T00:41:00Z", session: phien(BUA) }));
  const trang = await TheoDoiPage({ params: Promise.resolve({ ma: "ma-3" }) });
  const r = render(<ApiProvider fetch={backend(may(phien(BUA)))}>{trang}</ApiProvider>);
  await nghi();
  r.unmount();
  khoi(may(null));
  expect((await vung()).textContent).toContain("Canh ×1");
});

it("A2: combo giữ đúng suất và lựa chọn", async () => {
  const suat = (id: number, ten: string, q: number, ids: number[] = []) => dong(id, ten, q, ids);
  const combo: Dong = { menu_combo_id: 7, item_name: "Suất đầy đủ", quantity: 2, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [],
    portions: [suat(1, "Bánh cuốn", 4, [11, 21]), suat(2, "Canh", 2)] };
  const menu: Menu = { ...menuMau, combos: [{ menu_combo_id: 7, name: "Suất đầy đủ", price_vnd: 1, image_url: null,
    items: [{ menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, option_groups: menuMau.items[0].option_groups, surcharges: [] },
      { menu_item_id: 2, item_name: "Canh", quantity: 1, option_groups: [], surcharges: [] }] }] };
  await an(phien([combo]));
  const m = may(null);
  khoi(m, "ma-3", menu);
  const k = await vung();
  expect(k.textContent).toContain("Suất đầy đủ (4 × Bánh cuốn · 2 × Canh) ×2");
  fireEvent.click(await within(k).findByRole("button", { name: NUT }));
  await waitFor(() => expect(m.goi[0]?.body.lines).toEqual([{ menu_combo_id: 7, quantity: 2,
    portions: [{ menu_item_id: 1, quantity: 4, option_ids: [11, 21] }, { menu_item_id: 2, quantity: 2, option_ids: [] }] }]));
});

it("A2: dòng thiếu mã món thì không dựng bộ (không đoán theo tên)", async () => {
  const thieu = { ...dong(1, "Bánh cuốn", 1), menu_item_id: undefined };
  await an(phien([thieu, dong(2, "Canh", 1)]));
  khoi(may(null));
  await nghi();
  khongCo();
});

it("A3: bữa hơn 20 dòng món thì báo giới hạn, không có nút lưu", async () => {
  await an(phien(Array.from({ length: 21 }, (_, i) => dong(100 + i, `Món ${i}`, 1))));
  khoi(may(null));
  const k = await vung();
  expect(k.textContent).toContain("Bữa này có 21 dòng món, một bộ chỉ lưu tối đa 20 dòng.");
  expect(within(k).queryByRole("button", { name: NUT })).toBeNull();
  expect(within(k).getByRole("link", { name: "Lập bộ ở trang Yêu thích" }).getAttribute("href")).toBe("/khach/yeu-thich");
});

it("A3: đủ số bộ thì có câu báo của backend, bữa còn đó để lưu lại sau", async () => {
  await an(phien(BUA));
  khoi(may(null, { luu: { status: 422, body: { code: "favourite_limit_reached", message: "x" } } }));
  const k = await vung();
  fireEvent.click(await within(k).findByRole("button", { name: NUT }));
  expect((await within(k).findByRole("alert")).textContent).toBe("Đã chạm giới hạn món yêu thích hoặc bộ món. Hãy bớt món hoặc xoá bớt bộ rồi thử lại.");
  expect(within(k).getByRole("link", { name: "Xem bộ món đã lưu" }).getAttribute("href")).toBe("/khach/yeu-thich");
  expect(within(k).getByRole("button", { name: NUT })).toBeTruthy();
});
