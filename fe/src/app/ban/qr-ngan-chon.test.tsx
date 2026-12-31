// QR-06 (work/backlog-qr.md): màn QR bấm Thêm mở ngăn đáy — nhóm lựa chọn từ menu (ẩn theo điều kiện), mặc định is_default,
// số lượng − / + (− tắt ở 1), khối Canh bánh cuốn ba mức rau; xác nhận ra dòng giỏ đúng option_ids và trả focus về nút Thêm.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, menuMau } from "./mau-khach";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

function moMenu(qr = true) {
  const menu = structuredClone(menuMau) as components["schemas"]["Menu"];
  menu.items.push({ menu_item_id: 3, item_name: "Canh bánh cuốn", image_url: null, menu_category_id: null, option_groups: [
    { option_group_id: 7, option_group_name: "Rau", prerequisite_option_ids: [], options: [
      { menu_option_id: 31, option_name: "Không rau", is_default: false },
      { menu_option_id: 32, option_name: "Ít rau", is_default: true },
      { menu_option_id: 33, option_name: "Nhiều rau", is_default: false },
    ] },
  ], prices: [31, 32, 33].map((id) => ({ option_ids: [id], unit_price_vnd: 0 })) } as never,
  { menu_item_id: 4, item_name: "Giò", image_url: null, menu_category_id: null, option_groups: [], prices: [{ option_ids: [], unit_price_vnd: 15000 }] } as never);
  const b = clientBackend();
  const fetchMenu: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).pathname.replace(/^\/api/, "") === "/menu") return Response.json(menu);
    return b.fetch(input instanceof Request ? input : new Request(input));
  };
  render(<ApiProvider fetch={fetchMenu}>{qr ? <PhieuKhach ma="ma-ngan" nhan="3" initialMenu={menu} /> : <PhieuKhach initialMenu={menu} />}</ApiProvider>);
}
const ngan = () => within(screen.getByRole("dialog", { name: "Bánh cuốn" }));
const gio = () => useNhapKhach.getState().gio["qr:ma-ngan"] ?? [];
// T-476: dạng Danh sách mở ngăn bằng "Chi tiết ›" (tên "Chọn lựa chọn …"); + thêm thẳng.
const moNgan = (ten: string) => { const nut = screen.getByRole("button", { name: `Chọn lựa chọn ${ten}` }); nut.focus(); fireEvent.click(nut); return nut; };

it("QR-06: thẻ không còn nhóm lựa chọn; ngăn mặc định theo is_default, chọn Chay thì ẩn Lượng nhân", () => {
  moMenu();
  expect(screen.queryByRole("radio")).toBeNull();
  moNgan("Bánh cuốn");
  expect((ngan().getByRole("radio", { name: "Thịt" }) as HTMLInputElement).checked).toBe(true);
  expect((ngan().getByRole("radio", { name: "Vừa" }) as HTMLInputElement).checked).toBe(true);
  expect(ngan().getByRole("group", { name: /Lượng nhân/ })).toBeTruthy();
  fireEvent.click(ngan().getByRole("radio", { name: "Chay" }));
  expect(ngan().queryByRole("group", { name: /Lượng nhân/ })).toBeNull();
});

it("QR-06: thêm món kèm 2 bát Ít rau ra hai dòng giỏ đúng option_ids; nút đổi chữ; focus trả về nút mở ngăn", async () => {
  moMenu();
  const nut = moNgan("Bánh cuốn");
  expect(ngan().getByText("Giỏ chưa có canh. Chọn luôn ở đây cho tiện.")).toBeTruthy();
  expect(ngan().getByText("miễn phí")).toBeTruthy();
  const bot = ngan().getByRole("button", { name: "Bớt một" }) as HTMLButtonElement;
  expect(bot.disabled).toBe(true);
  fireEvent.click(ngan().getByRole("button", { name: "Thêm một" }));
  expect(ngan().getByLabelText("Số lượng trong ngăn").textContent).toBe("2");
  expect(bot.disabled).toBe(false);
  fireEvent.click(ngan().getByRole("button", { name: "Thêm một bát canh Ít rau" }));
  fireEvent.click(ngan().getByRole("button", { name: "Thêm một bát canh Ít rau" }));
  fireEvent.click(ngan().getByRole("button", { name: "Thêm vào giỏ · kèm 2 bát canh" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(gio()).toEqual([
    { menu_item_id: 1, quantity: 2, option_ids: [11, 21] },
    { menu_item_id: 3, quantity: 2, option_ids: [32] },
  ]);
  await waitFor(() => expect(document.activeElement).toBe(nut));
  moNgan("Bánh cuốn");
  expect(ngan().getByText("Giỏ đang có 2 bát canh. Chọn thêm nếu cần.")).toBeTruthy();
  fireEvent.click(ngan().getByRole("button", { name: "Thêm vào giỏ" }));
  expect(gio()[0]).toEqual({ menu_item_id: 1, quantity: 3, option_ids: [11, 21] });
  expect(gio()).toHaveLength(2);
});

it("QR-06: Esc đóng ngăn, không thêm gì và trả focus; món không lựa chọn chỉ có Số lượng và Canh", async () => {
  moMenu();
  const nut = moNgan("Giò");
  const d = screen.getByRole("dialog", { name: "Giò" });
  expect(within(d).queryByRole("radio")).toBeNull();
  expect(within(d).getByRole("group", { name: "Số lượng" })).toBeTruthy();
  expect(within(d).getByRole("group", { name: /Canh bánh cuốn/ })).toBeTruthy();
  fireEvent.keyDown(d, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(gio()).toEqual([]);
  await waitFor(() => expect(document.activeElement).toBe(nut));
});

it("T-604: trang web dùng cùng ngăn Chi tiết; + thêm thẳng, không mở ngăn", () => {
  moMenu(false);
  fireEvent.click(screen.getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(useNhapKhach.getState().gio.web).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }));
  expect(within(screen.getByRole("dialog", { name: "Bánh cuốn" })).getByRole("radio", { name: "Chay" })).toBeTruthy();
});

// T-478 (mục T-473): ngăn Chi tiết theo bản thiết kế ba dạng — ô lựa chọn hai cột, khối canh kèm, chân ngăn dính chứa
// − số + (nhóm "Số lượng") và một nút Thêm vào giỏ; nút sáng/tối lên đầu màn QR bằng bản `dau` có sẵn của ChuyenGiaoDien.
it("T-478: chân ngăn dính có − số + và nút Thêm vào giỏ; ô lựa chọn hai cột", () => {
  moMenu();
  moNgan("Bánh cuốn");
  const d = screen.getByRole("dialog", { name: "Bánh cuốn" });
  const chan = d.querySelector<HTMLElement>(".ngan-chon__chan")!;
  expect(chan).toBeTruthy();
  expect(within(chan).getByRole("group", { name: "Số lượng" })).toBeTruthy();
  expect(within(chan).getByRole("button", { name: "Bớt một" })).toBeTruthy();
  expect(within(chan).getByRole("button", { name: "Thêm một" })).toBeTruthy();
  expect(within(chan).getByRole("button", { name: "Thêm vào giỏ" })).toBeTruthy();
  expect(d.querySelector(".ngan-chon__than .ngan-chon__them")).toBeNull();
  expect(d.querySelectorAll(".ngan-chon__than .menu-option-grid").length).toBeGreaterThan(0);
  fireEvent.click(within(chan).getByRole("button", { name: "Thêm một" }));
  expect(within(chan).getByLabelText("Số lượng trong ngăn").textContent).toBe("2");
});

it("T-478: nút sáng/tối nằm ở hàng đầu màn QR, trước Theo dõi món", () => {
  moMenu();
  const hang = document.querySelector<HTMLElement>(".qr-dau__hang")!;
  const nut = within(hang).getByRole("button", { name: /^Chuyển sang giao diện (tối|sáng)$/ });
  expect(nut.getAttribute("data-giao-dien")).toBe("dau");
  const theoDoi = within(hang).getByRole("link", { name: "Theo dõi món" });
  expect(nut.compareDocumentPosition(theoDoi) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
