// T-595 — lỗi thấy khi đi thử ở /dat-mon (docs/product/test-senerio/): nút mờ không nói vì sao, quán đóng không báo, món hết bán.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { focusManager } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { clientBackend, guiDi, menuMau, serverBackend, type TraLoi } from "../ban/mau-khach";
import DatMonPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/dat-mon", useSearchParams: () => new URLSearchParams() }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); focusManager.setFocused(undefined); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

async function mo(reason: string | null = null, gui?: () => TraLoi) {
  serverBackend();
  const trang = await DatMonPage();
  const b = clientBackend(undefined, gui);
  render(<ApiProvider fetch={async (req: Request) => new URL(req.url).pathname.endsWith("/order-intake/status")
    ? Response.json({ accepting_orders: reason === null, reason, read_at: "2031-01-13T10:30:00Z", delivery_deferred: false }) : b.fetch(req)}>{trang}</ApiProvider>);
  await screen.findByRole("button", { name: "Thêm Bánh cuốn" });
}
const nut = () => screen.getByRole("button", { name: "Đặt đơn" }) as HTMLButtonElement;
const lyDo = () => { const id = nut().getAttribute("aria-describedby"); return id ? document.getElementById(id)!.textContent : null; };
const go = (ten: string, value: string) => fireEvent.change(screen.getByRole("textbox", { name: ten }), { target: { value } });

it("KOL-6: nút mờ thì nói đúng ô còn thiếu, đủ thì hết câu ấy", async () => {
  await mo();
  expect(lyDo()).toBe("Bạn chưa chọn món nào.");
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  expect(lyDo()).toBe("Còn thiếu: cách nhận hàng, số điện thoại.");
  fireEvent.click(screen.getByRole("radio", { name: "Đến lấy" }));
  expect(lyDo()).toBe("Còn thiếu: số điện thoại, giờ cần hàng.");
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  expect(lyDo()).toBe("Còn thiếu: số điện thoại, địa chỉ giao.");
  go("Địa chỉ giao", "5 Lò Sũ");
  go("Số điện thoại", "12");
  expect(lyDo()).toBe("Còn thiếu: số điện thoại đủ số để quán gọi lại.");
  await new Promise((r) => setTimeout(r, 30));
  expect(nut().disabled).toBe(true);
  go("Số điện thoại", "+84 907 777 777");
  await waitFor(() => expect(nut().disabled).toBe(false));
  expect(lyDo()).toBeNull();
});

it("KOL-9: quán chưa nhận đơn thì nói ngay khi mở trang, kèm giờ bán; đang nhận thì không có câu ấy", async () => {
  await mo("outside_selling_hours");
  const bao = (await screen.findByText(/Quán chưa nhận đơn lúc này/)).closest("[role=status]")!;
  expect(bao.textContent).toBe("Ngoài giờ bán. Quán chưa nhận đơn lúc này, bạn vẫn xem được menu. Giờ bán 06:00–11:00.");
  cleanup();
  await mo();
  await new Promise((r) => setTimeout(r, 30));
  expect(screen.queryByText(/Quán chưa nhận đơn lúc này/)).toBeNull();
});

it("CHU-2: món vừa ngừng bán thì câu báo gọi tên món", async () => {
  await mo(null, () => ({ status: 409, body: { code: "menu_item_discontinued", message: "x", field: "lines[0].menu_item_id" } }));
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  go("Số điện thoại", "0907777777"); go("Địa chỉ giao", "5 Lò Sũ");
  await waitFor(() => expect(nut().disabled).toBe(false));
  fireEvent.click(nut());
  expect((await screen.findByText(/đã hết bán/)).textContent).toBe("Canh đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại.");
});

it("CHU-2: mất mạng, menu đọc lại bỏ mất món vừa ngừng bán, bấm Gửi lại thì câu báo vẫn gọi đúng món ấy", async () => {
  serverBackend();
  const trang = await DatMonPage();
  let hetBanh = false, lan = 0;
  const b = clientBackend(undefined, () => ++lan === 1 ? "mat-mang" : { status: 409, body: { code: "menu_item_discontinued", message: "x", field: "lines[0].menu_item_id" } });
  render(<ApiProvider fetch={async (req: Request) => {
    const path = new URL(req.url).pathname;
    if (path.endsWith("/order-intake/status")) return Response.json({ accepting_orders: true, reason: null, read_at: "2031-01-13T10:30:00Z", delivery_deferred: false });
    if (path.endsWith("/menu") && hetBanh) return Response.json({ ...menuMau, items: menuMau.items.filter((m) => m.menu_item_id !== 1) });
    return b.fetch(req);
  }}>{trang}</ApiProvider>);
  fireEvent.click(await screen.findByRole("button", { name: "Thêm Bánh cuốn" }));
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  go("Số điện thoại", "0907777777"); go("Địa chỉ giao", "5 Lò Sũ");
  await waitFor(() => expect(nut().disabled).toBe(false));
  fireEvent.click(nut());
  const lai = await screen.findByRole("button", { name: "Gửi lại" });
  hetBanh = true;
  focusManager.setFocused(false); focusManager.setFocused(true);
  await waitFor(() => expect(screen.queryByRole("button", { name: "Thêm Bánh cuốn" })).toBeNull());
  fireEvent.click(lai);
  expect((await screen.findByText(/đã hết bán/)).textContent).toBe("Bánh cuốn đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại.");
  const [mot, hai] = guiDi(b.goi);
  expect(hai.body).toEqual(mot.body);
});

it("KOL-6: xoá trắng ô số lượng thì cũng nói vì sao nút mờ", async () => {
  await mo();
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  go("Số điện thoại", "0907777777"); go("Địa chỉ giao", "5 Lò Sũ");
  await waitFor(() => expect(nut().disabled).toBe(false));
  fireEvent.change(screen.getAllByRole("spinbutton", { name: "Số lượng" }).at(-1)!, { target: { value: "" } });
  expect(nut().disabled).toBe(true);
  expect(lyDo()).toBe("Còn thiếu: số lượng món.");
});

it("KOL-6: chủ quán ẩn lựa chọn đang nằm trong giỏ thì nói món nào cần chọn lại", async () => {
  serverBackend();
  const trang = await DatMonPage();
  const b = clientBackend();
  let an = false;
  const menuAn = { ...menuMau, items: menuMau.items.map((m) => m.menu_item_id !== 1 ? m : { ...m, prices: m.prices.filter((p) => !p.option_ids.includes(11)),
    option_groups: m.option_groups.map((g) => ({ ...g, options: g.options.filter((o) => o.menu_option_id !== 11) })) }) };
  render(<ApiProvider fetch={async (req: Request) => {
    const path = new URL(req.url).pathname;
    if (path.endsWith("/order-intake/status")) return Response.json({ accepting_orders: true, reason: null, read_at: "2031-01-13T10:30:00Z", delivery_deferred: false });
    return path.endsWith("/menu") && an ? Response.json(menuAn) : b.fetch(req);
  }}>{trang}</ApiProvider>);
  fireEvent.click(await screen.findByRole("button", { name: "Thêm Bánh cuốn" }));
  fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
  go("Số điện thoại", "0907777777"); go("Địa chỉ giao", "5 Lò Sũ");
  await waitFor(() => expect(nut().disabled).toBe(false));
  an = true;
  focusManager.setFocused(false); focusManager.setFocused(true);
  await waitFor(() => expect(lyDo()).toBe("Chưa có giá cho Bánh cuốn với lựa chọn này. Bạn bỏ món này rồi chọn lại."));
  expect(nut().disabled).toBe(true);
});
