// T-483 (chủ repo 2026-12-14): gửi lượt QR bị từ chối thì câu báo dính ngay trên ThanhGio (lớp qr-loi-gui), không nằm khuất
// cuối menu; chữ giữ nguyên của loiKhach. Gửi lại thành công thì câu báo biến mất.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { CAU_MAT_KET_NOI, QR_BAN_3, clientBackend, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useNhapKhach.getState().xoaHet();
});

const them = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  const ngan = screen.queryByRole("dialog");
  if (ngan?.getAttribute("data-component") === "NganChonMon") fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
};
async function guiBep() {
  const xemLai = () => screen.getByRole("button", { name: /^Xem lại/ }) as HTMLButtonElement;
  await waitFor(() => expect(xemLai().disabled).toBe(false));
  fireEvent.click(xemLai());
  const nut = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(nut().disabled).toBe(false));
  fireEvent.click(nut());
}

it("T-483: gửi bị từ chối — câu báo dính ngay trên ThanhGio; gửi lại thành công thì câu báo mất", async () => {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-loi-gui" }) });
  const b = clientBackend(undefined, (_g, lan) => lan === 1
    ? { status: 409, body: { code: "shop_not_seeing_orders", message: "x" } }
    : { status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "pending_confirmation", total_vnd: 41000, lines: [] } });
  render(<ApiProvider fetch={b.fetch}>{trang}</ApiProvider>);
  them("Thêm Canh");
  await guiBep();
  const bao = await screen.findByRole("alert");
  expect(bao.textContent).toBe(CAU_MAT_KET_NOI);
  expect(bao.classList.contains("qr-loi-gui")).toBe(true);
  expect(bao.nextElementSibling?.getAttribute("data-component")).toBe("ThanhGio");
  await guiBep();
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Đã gửi lượt gọi"));
  expect(document.querySelector(".qr-loi-gui")).toBeNull();
});

it("T-518: bàn chờ dọn từ chối lượt gọi — báo quán đang dọn, giỏ giữ nguyên món", async () => {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-cho-don" }) });
  const b = clientBackend(undefined, () => ({ status: 409, body: { code: "dining_table_needs_cleaning", message: "x" } }));
  render(<ApiProvider fetch={b.fetch}>{trang}</ApiProvider>);
  them("Thêm Canh");
  await guiBep();
  const bao = await screen.findByRole("alert");
  expect(bao.textContent).toBe("Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên.");
  expect(document.querySelector('[data-component="ThanhGio"]')?.textContent).toContain("1 món");
});
