// QR-08 (work/backlog-qr.md): trong ngăn Xem lại, mục gập "Xem tổng số bánh, giò, trứng" quy giỏ ra số từ báo giá backend
// (components của món, portions[].components của combo, nhân quantity) — FE không chép số bánh mỗi suất.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, menuMau, type Ghi } from "./mau-khach";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

type Dong = components["schemas"]["PriceLine"];
const tp = (id: number, ten: string, quantity = 1) => ({ menu_component_id: id, component_name: ten, quantity, takes_filling: ten === "Bánh cuốn", base_price_vnd: 0 });
const mon = (ten: string, quantity: number, comps: ReturnType<typeof tp>[]): Dong =>
  ({ menu_item_id: 1, item_name: ten, quantity, unit_price_vnd: 0, line_total_vnd: 0, components: comps, options: [] });
// Combo "Đầy đủ" = 3 bánh + 1 trứng + 1 giò mỗi combo (shop-facts §4.5); portions đã đủ số phần × số combo.
const dayDu = (n: number): Dong => ({ menu_combo_id: 9, item_name: "Đầy đủ trứng chín", quantity: n, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [],
  portions: [mon("Bánh cuốn", 3 * n, [tp(1, "Bánh cuốn")]), mon("Bánh trứng chín", n, [tp(2, "Trứng chín")]), mon("Giò bán rời", n, [tp(3, "Giò")])] });
const suatGio = mon("Suất giò", 1, [tp(3, "Giò"), tp(1, "Bánh cuốn", 4)]);
// Báo giá giả: số combo theo quantity của dòng 1 trong thân gửi lên.
const baoGiaGia: Ghi = (g) => {
  const ds = (g.body?.lines ?? []) as { quantity: number }[];
  return { status: 200, body: { lines: [dayDu(ds[0]?.quantity ?? 1), suatGio], total_vnd: 99000 } };
};

function mo() {
  useNhapKhach.setState({ gio: { "qr:ma-dem": [{ menu_item_id: 1, quantity: 2, option_ids: [11, 21] }, { menu_item_id: 2, quantity: 1, option_ids: [] }] } });
  render(<ApiProvider fetch={clientBackend(baoGiaGia).fetch}><PhieuKhach ma="ma-dem" nhan="3" initialMenu={menuMau as never} /></ApiProvider>);
  fireEvent.click(within(document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!).getByRole("button", { name: "Xem lại" }));
  return within(screen.getByRole("dialog", { name: "Xem lại · Bàn 3" }));
}
const muc = () => document.querySelector<HTMLDetailsElement>('[data-component="DemThanhPhan"]')!;

it("QR-08: 2 Đầy đủ trứng chín + 1 Suất giò ra 10 bánh · 2 trứng · 3 giò; mục đóng tới khi bấm", async () => {
  const ngan = mo();
  expect(muc().open).toBe(false);
  expect(await ngan.findByText("10 bánh cuốn · 2 trứng · 3 giò")).toBeTruthy();
  fireEvent.click(ngan.getByText("Xem tổng số bánh, giò, trứng"));
  expect(muc().open).toBe(true);
  expect(ngan.getByLabelText("Bánh cuốn: 10")).toBeTruthy();
  expect(ngan.getByLabelText("Trứng: 2")).toBeTruthy();
  expect(ngan.getByLabelText("Giò: 3")).toBeTruthy();
  expect(ngan.getByLabelText("Trứng theo loại").textContent).toBe("Trứng: 2 chín");
  expect(ngan.getByLabelText("Quy đổi dòng 1").textContent).toBe("Đầy đủ trứng chín ×26 bánh cuốn · 2 trứng · 2 giò");
  expect(ngan.getByLabelText("Quy đổi dòng 2").textContent).toBe("Suất giò ×14 bánh cuốn · 1 giò");
});

it("QR-08: đổi số lượng thì số cập nhật theo báo giá mới mà mục vẫn mở", async () => {
  const ngan = mo();
  await ngan.findByText("10 bánh cuốn · 2 trứng · 3 giò");
  fireEvent.click(ngan.getByText("Xem tổng số bánh, giò, trứng"));
  fireEvent.click(ngan.getByRole("button", { name: "Thêm một, dòng 1" }));
  expect(await ngan.findByText("13 bánh cuốn · 3 trứng · 4 giò")).toBeTruthy();
  await waitFor(() => expect(ngan.getByLabelText("Bánh cuốn: 13")).toBeTruthy());
  expect(muc().open).toBe(true);
});
