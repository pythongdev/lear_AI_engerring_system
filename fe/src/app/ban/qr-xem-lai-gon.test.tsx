// T-481 (work/backlog.md): ngăn Xem lại theo bản thiết kế docs/product/4-fe/thiet_ke/styke/xem-lai-ui-ux-pro-max.html —
// dòng phụ "N món · M bát canh", giá dòng 0đ hiện "Miễn phí", dòng lỗi hiện "—", lỗi giá là một khối ở đầu ngăn, tổng ở
// chân ngăn, Gửi bếp tắt thì nói vì sao (aria-describedby). Mọi số vẫn là số backend giả trả, màn không tự cộng.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, menuMau, type Ghi, type TraLoi } from "./mau-khach";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

function moMenu(tinhThu: Ghi) {
  const menu = structuredClone(menuMau) as components["schemas"]["Menu"];
  menu.items.push({ menu_item_id: 3, item_name: "Canh bánh cuốn", image_url: null, menu_category_id: null, option_groups: [
    { option_group_id: 7, option_group_name: "Rau", prerequisite_option_ids: [], options: [
      { menu_option_id: 31, option_name: "Không rau", is_default: false },
      { menu_option_id: 32, option_name: "Ít rau", is_default: true },
    ] },
  ], prices: [31, 32].map((id) => ({ option_ids: [id], unit_price_vnd: 0 })) } as never);
  const b = clientBackend(tinhThu);
  const fetchMenu: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).pathname.replace(/^\/api/, "") === "/menu") return Response.json(menu);
    return b.fetch(input instanceof Request ? input : new Request(input));
  };
  render(<ApiProvider fetch={fetchMenu}><PhieuKhach ma="ma-gon" nhan="3" initialMenu={menu} /></ApiProvider>);
}
const thanh = () => document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!;
const ngan = () => within(screen.getByRole("dialog", { name: "Xem lại · Bàn 3" }));
const chan = () => within(ngan().getByRole("group", { name: "Gửi lượt gọi" }));
function themBanhCuonKemCanh() {
  fireEvent.click(screen.getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }));
  const d = within(screen.getByRole("dialog", { name: "Bánh cuốn" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm một" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm một bát canh Ít rau" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm vào giỏ · kèm 1 bát canh" }));
  fireEvent.click(within(thanh()).getByRole("button", { name: "Xem lại" }));
}
// Báo giá giả: một dòng thì trả đúng một dòng (canh 0đ, món khác 52.000đ); cả giỏ thì 52.000đ.
const giaDong = (g: Parameters<Ghi>[0]): TraLoi => {
  const lines = g.body?.lines as { menu_item_id: number }[];
  const dong = lines.map((l) => ({ line_total_vnd: l.menu_item_id === 3 ? 0 : 52000 }));
  return { status: 200, body: { lines: dong, total_vnd: 52000 } };
};

it("T-481: dòng phụ đếm món, giá dòng màu chữ, canh 0đ hiện Miễn phí, tổng ở chân ngăn và Gửi bếp bật không lý do", async () => {
  moMenu(giaDong);
  themBanhCuonKemCanh();
  expect(ngan().getByText("2 món · 1 bát canh")).toBeTruthy();
  await waitFor(() => expect(ngan().getByLabelText("Giá dòng 1").textContent).toBe("52.000đ"));
  await waitFor(() => expect(ngan().getByLabelText("Giá dòng 2").textContent).toBe("Miễn phí"));
  await waitFor(() => expect(chan().getByText("Tổng tạm tính").nextElementSibling?.textContent).toBe("52.000đ"));
  const gui = chan().getByRole("button", { name: "Gửi bếp" }) as HTMLButtonElement;
  expect(gui.disabled).toBe(false);
  expect(gui.getAttribute("aria-describedby")).toBeNull();
  expect(ngan().queryByRole("alert")).toBeNull();
  // Dòng hai cột: − số + và xoá cùng một dòng, không có hàng riêng cho nút xoá.
  const dong1 = ngan().getByLabelText("Giá dòng 1").closest("li")!;
  expect(within(dong1).getByRole("button", { name: /^Xoá Bánh cuốn/ }).parentElement).toBe(dong1);
});

it("T-481: báo giá cả giỏ lỗi — một khối lỗi đầu ngăn có Tính lại, dòng lỗi hiện —, Gửi bếp tắt và nói vì sao", async () => {
  let loi = true;
  moMenu((g) => loi ? { status: 500, body: { code: "internal_error", message: "x" } } : giaDong(g));
  themBanhCuonKemCanh();
  const alert = await ngan().findByRole("alert");
  expect(within(alert).getByText("Chưa tính được giá")).toBeTruthy();
  expect(ngan().getAllByRole("alert")).toHaveLength(1);
  await waitFor(() => expect(ngan().getByLabelText("Giá dòng 1").textContent).toBe("—"));
  const gui = chan().getByRole("button", { name: "Gửi bếp" }) as HTMLButtonElement;
  expect(gui.disabled).toBe(true);
  expect(document.getElementById(gui.getAttribute("aria-describedby")!)?.textContent).toBe("Chưa gửi được vì quán chưa tính xong giá.");
  loi = false;
  fireEvent.click(within(alert).getByRole("button", { name: "Tính lại" }));
  await waitFor(() => expect(chan().getByText("Tổng tạm tính").nextElementSibling?.textContent).toBe("52.000đ"));
  await waitFor(() => expect(ngan().getByLabelText("Giá dòng 1").textContent).toBe("52.000đ"));
  expect(ngan().queryByRole("alert")).toBeNull();
  expect((chan().getByRole("button", { name: "Gửi bếp" }) as HTMLButtonElement).getAttribute("aria-describedby")).toBeNull();
});

it("T-481: đang tính tổng thì Gửi bếp tắt với lý do Đang tính giá", async () => {
  let xong!: (v: TraLoi) => void;
  moMenu((g) => (g.body?.lines as unknown[]).length === 1 ? giaDong(g) : new Promise<TraLoi>((r) => { xong = r; }));
  themBanhCuonKemCanh();
  const gui = chan().getByRole("button", { name: "Gửi bếp" }) as HTMLButtonElement;
  await waitFor(() => expect(document.getElementById(gui.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Đang tính giá, chờ một chút."));
  expect(gui.disabled).toBe(true);
  await act(async () => xong({ status: 200, body: { lines: [], total_vnd: 52000 } }));
  await waitFor(() => expect(gui.disabled).toBe(false));
  expect(gui.getAttribute("aria-describedby")).toBeNull();
});
