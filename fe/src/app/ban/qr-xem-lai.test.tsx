// QR-07 (work/backlog-qr.md): thanh giỏ dính "N món · M bát canh" + tổng từ báo giá; giỏ trống là viên nhỏ, chạm mở ngăn (T-602).
// Xem lại là ngăn đáy NganDay: dòng giỏ có − / + / xoá, tổng backend, chân ngăn Chọn thêm · Gửi bếp; đóng ngăn giữ giỏ.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { baoGia, clientBackend, menuMau, type TraLoi } from "./mau-khach";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

function moMenu(opts: { qr?: boolean; tinhThu?: () => TraLoi | Promise<TraLoi> } = {}) {
  const menu = structuredClone(menuMau) as components["schemas"]["Menu"];
  menu.items.push({ menu_item_id: 3, item_name: "Canh bánh cuốn", image_url: null, menu_category_id: null, option_groups: [
    { option_group_id: 7, option_group_name: "Rau", prerequisite_option_ids: [], options: [
      { menu_option_id: 31, option_name: "Không rau", is_default: false },
      { menu_option_id: 32, option_name: "Ít rau", is_default: true },
    ] },
  ], prices: [31, 32].map((id) => ({ option_ids: [id], unit_price_vnd: 0 })) } as never);
  const b = clientBackend(opts.tinhThu);
  const fetchMenu: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).pathname.replace(/^\/api/, "") === "/menu") return Response.json(menu);
    return b.fetch(input instanceof Request ? input : new Request(input));
  };
  render(<ApiProvider fetch={fetchMenu}>{opts.qr === false ? <PhieuKhach initialMenu={menu} /> : <PhieuKhach ma="ma-xem" nhan="3" initialMenu={menu} />}</ApiProvider>);
}
const thanh = () => document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!;
const nutXem = () => within(thanh()).getByRole("button", { name: "Xem lại" }) as HTMLButtonElement;
const ngan = () => within(screen.getByRole("dialog", { name: "Xem lại · Bàn 3" }));
const gio = () => useNhapKhach.getState().gio["qr:ma-xem"] ?? [];
function themBanhCuonKemCanh() {
  fireEvent.click(screen.getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }));
  const d = within(screen.getByRole("dialog", { name: "Bánh cuốn" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm một" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm một bát canh Ít rau" }));
  fireEvent.click(d.getByRole("button", { name: "Thêm vào giỏ · kèm 1 bát canh" }));
}

it("QR-07: giỏ trống thì thanh thu nhỏ; có món thì đếm món và bát canh, tổng chờ báo giá", async () => {
  let xong!: (v: TraLoi) => void;
  moMenu({ tinhThu: () => new Promise<TraLoi>((r) => { xong = r; }) });
  expect(thanh().classList.contains("thanh-gio--trong")).toBe(true);
  expect(within(thanh()).getByText("Giỏ đang trống")).toBeTruthy();
  themBanhCuonKemCanh();
  expect(thanh().classList.contains("thanh-gio--trong")).toBe(false);
  expect(within(thanh()).getByText("2 món · 1 bát canh")).toBeTruthy();
  await waitFor(() => expect(within(thanh()).getByText("Đang tính…")).toBeTruthy());
  expect(nutXem().disabled).toBe(false);
  await act(async () => xong(baoGia(70000)));
  expect(await within(thanh()).findByText("70.000đ")).toBeTruthy();
});

it("QR-07: ngăn Xem lại đổi số lượng, − tắt ở 1, xoá dòng; Chọn thêm và Esc đóng ngăn mà giữ giỏ", async () => {
  moMenu();
  themBanhCuonKemCanh();
  fireEvent.click(nutXem());
  expect(ngan().getByText("Bàn 3")).toBeTruthy();
  expect(ngan().getByLabelText("Số lượng dòng 1").textContent).toBe("2");
  fireEvent.click(ngan().getByRole("button", { name: "Bớt một, dòng 1" }));
  expect(gio()[0].quantity).toBe(1);
  expect((ngan().getByRole("button", { name: "Bớt một, dòng 1" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(ngan().getByRole("button", { name: "Thêm một, dòng 2" }));
  expect(gio()[1]).toEqual({ menu_item_id: 3, quantity: 2, option_ids: [32] });
  expect(await ngan().findByText("52.000đ")).toBeTruthy();
  fireEvent.click(ngan().getByRole("button", { name: "Chọn thêm" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(gio()).toHaveLength(2);
  fireEvent.click(nutXem());
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(gio()).toHaveLength(2);
  fireEvent.click(nutXem());
  fireEvent.click(ngan().getByRole("button", { name: "Xoá Canh bánh cuốn, dòng 2" }));
  expect(gio()).toEqual([{ menu_item_id: 1, quantity: 1, option_ids: [11, 21] }]);
  expect(ngan().getByRole("button", { name: "Không lấy canh, vẫn gửi" })).toBeTruthy();
});

it("T-604: trang web dùng cùng thanh giỏ dính", () => {
  moMenu({ qr: false });
  expect(document.querySelectorAll('[data-component="ThanhGio"]')).toHaveLength(1);
});

it("T-602: giỏ trống chạm vẫn mở ngăn nói giỏ trống, không nhắc canh, không gửi được; Enter ở ô tìm không bật ngăn", async () => {
  moMenu();
  expect(nutXem().type).toBe("button");
  fireEvent.submit(document.querySelector("form")!);
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(nutXem());
  expect(ngan().getByText(/Giỏ đang trống/)).toBeTruthy();
  expect(ngan().queryByText("Chưa chọn canh.")).toBeNull();
  expect((ngan().getByRole("button", { name: "Gửi bếp" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(ngan().getByRole("button", { name: "Chọn thêm" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  themBanhCuonKemCanh();
  expect(nutXem().type).toBe("submit");
});

it("T-606: huy hiệu trên biểu tượng giỏ là số món, không tính bát canh; giỏ trống là 0", () => {
  moMenu();
  const dem = () => thanh().querySelector(".thanh-gio__dem")!.textContent;
  expect(dem()).toBe("0");
  themBanhCuonKemCanh();
  expect(within(thanh()).getByText("2 món · 1 bát canh")).toBeTruthy();
  expect(dem()).toBe("2");
});

it("T-607: thanh chỉ hiện số — giỏ trống là 0 không có tiền; có món là số món và tiền viết k; chữ chỉ cho trình đọc màn hình", async () => {
  moMenu({ tinhThu: () => baoGia(1170000) });
  const tienHien = () => thanh().querySelector(".thanh-gio__tien")?.textContent;
  expect(tienHien()).toBeUndefined();
  expect(within(thanh()).getByText("Giỏ đang trống").closest(".sr-only")).not.toBeNull();
  expect(within(thanh()).getByText("Xem lại").className).toBe("sr-only");
  themBanhCuonKemCanh();
  await waitFor(() => expect(tienHien()).toBe("1.170k"));
  expect(within(thanh()).getByText("1.170.000đ").closest(".sr-only")).not.toBeNull();
});

it("T-607: tiền lẻ dưới nghìn giữ đủ số, không làm tròn", async () => {
  moMenu({ tinhThu: () => baoGia(26500) });
  themBanhCuonKemCanh();
  await waitFor(() => expect(thanh().querySelector(".thanh-gio__tien")?.textContent).toBe("26.500đ"));
});

it("T-613: giỏ trống có hình xe; có món thì không còn hình xe, đang tính là …, xong là 35k", async () => {
  let xong!: (v: TraLoi) => void;
  moMenu({ tinhThu: () => new Promise<TraLoi>((r) => { xong = r; }) });
  const xe = () => thanh().querySelector(".thanh-gio__ic");
  const tienHien = () => thanh().querySelector(".thanh-gio__tien")!;
  expect(xe()).not.toBeNull();
  themBanhCuonKemCanh();
  expect(xe()).toBeNull();
  expect(tienHien().textContent).toBe("…");
  await waitFor(() => expect(xong).toBeTypeOf("function"));
  await act(async () => xong(baoGia(35000)));
  await waitFor(() => expect(tienHien().textContent).toBe("35k"));
  expect(tienHien().classList.contains("thanh-gio__tien--dai")).toBe(false);
});
