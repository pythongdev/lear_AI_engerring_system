// QR-11 (work/backlog-qr.md): thẻ "Bàn N đã gọi" và ngăn Theo lượt · Tổng món đọc rounds của GET /qr-codes/{ma}/progress
// (cùng khoá với /theo-doi); gửi lượt mới thì đọc lại; đọc lại lỗi thì giữ số cũ và báo.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { QR_BAN_3, clientBackend, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

const tp = (ten: string, quantity = 1) => ({ menu_component_id: 1, component_name: ten, quantity, takes_filling: false, base_price_vnd: 0 });
const dong = (ten: string, quantity: number, comps: ReturnType<typeof tp>[], options: { option_name: string }[] = []) =>
  ({ menu_item_id: 1, item_name: ten, quantity, unit_price_vnd: 0, line_total_vnd: 0, components: comps,
    options: options.map((o, i) => ({ menu_option_id: i, option_group_name: "Nhân", surcharge_vnd: 0, ...o })) });
const LUOT1 = { round_no: 1, created_at: "2026-12-10T00:12:00Z", status: "kitchen_done", total_vnd: 72000, items: [],
  lines: [dong("Bánh cuốn", 2, [tp("Bánh cuốn", 3)], [{ option_name: "Thịt" }]), dong("Canh bánh cuốn", 2, [tp("Canh bánh cuốn")])] };
const LUOT2 = { round_no: 2, created_at: "2026-12-10T00:31:00Z", status: "awaiting_counter", total_vnd: 9000, items: [], lines: [dong("Giò bán rời", 1, [tp("Giò")])] };
const LUOT3 = { round_no: 3, created_at: "2026-12-10T00:40:00Z", status: "awaiting_counter", total_vnd: 10000, items: [], lines: [dong("Canh", 1, [])] };
// Tổng đã duyệt của server: chỉ LUOT1 khác awaiting_counter ⇒ 72000 ở mọi bộ lượt dưới đây.
const tienDo = (rounds: { status: string; total_vnd: number }[]) => ({ table_label: "3", read_at: "2026-12-10T00:41:00Z", session: { tables: ["3"], items: [], lines: [], lines_total_vnd: 72000,
  served_amount_vnd: 0, pending_lines: [], orders_ahead: 0, rounds } });
const LUOT_XONG = { status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 10000, lines: [] } };

// progress: lần đọc thứ n trả phan[n] (phần tử cuối lặp lại); "loi" ⇒ 500.
async function mo(phan: ({ status: string; total_vnd: number }[] | "loi")[]) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-bdg" }) });
  const b = clientBackend(undefined, () => LUOT_XONG);
  let lan = 0;
  const fetch = async (req: Request) => {
    if (!new URL(req.url).pathname.endsWith("/progress")) return b.fetch(req);
    const p = phan[Math.min(lan++, phan.length - 1)];
    return p === "loi" ? new Response(JSON.stringify({ code: "internal_error", message: "x" }), { status: 500, headers: { "content-type": "application/json" } })
      : Response.json(tienDo(p));
  };
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
}
const the = () => screen.getByRole("button", { name: /Bàn 3 đã gọi/ });
async function guiMotLuot() {
  const nut = screen.getByRole("button", { name: "Thêm Canh" }); fireEvent.click(nut);
  const ngan = screen.queryByRole("dialog"); if (ngan) fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
  fireEvent.click(within(document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!).getByRole("button", { name: "Xem lại" }));
  const gui = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(gui().disabled).toBe(false));
  fireEvent.click(gui());
  await screen.findByText(/Đã gửi lượt gọi/);
}

it("QR-11: phiên chưa có lượt thì không có thẻ", async () => {
  await mo([[]]);
  await waitFor(() => expect(screen.getByRole("button", { name: "Thêm Bánh cuốn" })).toBeTruthy());
  await new Promise((r) => setTimeout(r, 20));
  expect(screen.queryByRole("button", { name: /đã gọi/ })).toBeNull();
});

it("QR-11: hai lượt — thẻ đếm lượt, món, bát canh; tiền đã duyệt đọc từ server ở khối Bữa này (VDB-09); Theo lượt mới nhất trên cùng, giờ Việt Nam, trạng thái, tiền lượt", async () => {
  await mo([[LUOT1, LUOT2]]);
  await waitFor(() => expect(the().textContent).toContain("Bàn 3 đã gọi 2 lượt"));
  expect(the().textContent).toContain("3 món · 2 bát canh");
  expect(within(screen.getByText("Tạm tính cả bữa").parentElement!).getByText("72.000đ")).toBeTruthy();
  fireEvent.click(the());
  const ngan = within(screen.getByRole("dialog", { name: "Bàn 3 đã gọi" }));
  expect(ngan.getByRole("tab", { name: "Theo lượt" }).getAttribute("aria-selected")).toBe("true");
  const luot = ngan.getAllByRole("region").map((r) => r.getAttribute("aria-label"));
  expect(luot).toEqual(["Lượt 2", "Lượt 1"]);
  const l2 = within(ngan.getByRole("region", { name: "Lượt 2" }));
  expect(l2.getByText("Lượt 2 · 07:31")).toBeTruthy();
  expect(l2.getByText("Chờ quầy duyệt")).toBeTruthy();
  expect(l2.getByText("9.000đ")).toBeTruthy();
  const l1 = within(ngan.getByRole("region", { name: "Lượt 1" }));
  expect(l1.getByText("Bếp đã làm xong")).toBeTruthy();
  expect(l1.getByText("72.000đ")).toBeTruthy();
  fireEvent.click(ngan.getByRole("tab", { name: "Tổng món" }));
  expect(ngan.getByLabelText("Bánh cuốn: 6")).toBeTruthy();
  expect(ngan.getByLabelText("Giò: 1")).toBeTruthy();
  expect(ngan.getByLabelText("Bát canh: 2")).toBeTruthy();
  expect(within(ngan.getByText("Tạm tính cả bàn").parentElement!).getByText("72.000đ")).toBeTruthy();
  expect(ngan.getByText("Chưa gồm lượt đang chờ quầy duyệt.")).toBeTruthy();
  expect(ngan.getByRole("link", { name: "Theo dõi món" }).getAttribute("href")).toBe("/ban/ma-bdg/theo-doi");
});

it("QR-11: gửi lượt mới xong thì đọc lại và số lượt tăng", async () => {
  await mo([[LUOT1, LUOT2], [LUOT1, LUOT2, LUOT3]]);
  await waitFor(() => expect(the().textContent).toContain("2 lượt"));
  await guiMotLuot();
  await waitFor(() => expect(the().textContent).toContain("Bàn 3 đã gọi 3 lượt"));
});

it("QR-11: đọc lại lỗi thì giữ số cũ và báo số có thể đã cũ", async () => {
  await mo([[LUOT1, LUOT2], "loi"]);
  await waitFor(() => expect(the().textContent).toContain("2 lượt"));
  await guiMotLuot();
  expect(await screen.findByText("Chưa đọc lại được — đang hiện bản đọc lúc 07:41, có thể đã cũ.")).toBeTruthy();
  expect(the().textContent).toContain("Bàn 3 đã gọi 2 lượt");
});
