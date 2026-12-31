// QR-04 (work/backlog-qr.md): đầu màn QR theo bản thiết kế ban-qr-ui-ux-pro-max.html — dải ba bước Chọn món → Xem lại → Gửi bếp
// đổi theo hộp Xem lại và lúc đang gửi; ô tìm + danh mục nằm trong khối dính chỉ ở màn QR, trang web /dat-mon không đổi.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { PhieuKhach } from "./_components/phieu-khach";
import { QR_BAN_3, clientBackend, menuMau, serverBackend, type TraLoi } from "./mau-khach";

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

const buocDangO = () => within(screen.getByRole("list", { name: "Các bước gọi món", hidden: true })).getAllByRole("listitem", { hidden: true })
  .filter((li) => li.getAttribute("aria-current") === "step").map((li) => li.textContent?.replace(/^\d/, ""));

// QR-06: ở màn QR, Thêm mở ngăn đáy; xác nhận bằng Thêm vào giỏ với lựa chọn mặc định. Trang web thêm thẳng.
const them = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  const ngan = screen.queryByRole("dialog");
  if (ngan?.getAttribute("data-component") === "NganChonMon") fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
};

it("QR-04: dải bước ở Chọn món, mở Xem lại là bước 2, đóng thì về bước 1, đang gửi là bước 3", async () => {
  let tra!: (r: TraLoi) => void;
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-buoc" }) });
  const b = clientBackend(undefined, () => new Promise<TraLoi>((r) => { tra = r; }));
  render(<ApiProvider fetch={b.fetch}>{trang}</ApiProvider>);
  expect(buocDangO()).toEqual(["Chọn món"]);
  them("Thêm Canh");
  const datMon = () => screen.getByRole("button", { name: /Xem lại|Đang gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(datMon().disabled).toBe(false));
  fireEvent.click(datMon());
  expect(buocDangO()).toEqual(["Xem lại"]);
  fireEvent.click(screen.getByRole("button", { name: "Chọn thêm" }));
  expect(buocDangO()).toEqual(["Chọn món"]);
  fireEvent.click(datMon());
  fireEvent.click(screen.getByRole("button", { name: "Gửi bếp" }));
  await waitFor(() => expect(buocDangO()).toEqual(["Gửi bếp"]));
  tra({ status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 1, lines: [] } });
  await waitFor(() => expect(buocDangO()).toEqual(["Chọn món"]));
});

it("QR-04: ô tìm và danh mục nằm trong khối dính ở màn QR, vẫn lọc món; trang web cũng vậy, dải bước mang tên của trang web (T-604)", async () => {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-loc" }) });
  render(<ApiProvider fetch={clientBackend().fetch}>{trang}</ApiProvider>);
  const tim = screen.getByRole("searchbox", { name: "Tìm món nhanh" });
  expect(tim.closest(".loc-dinh")).not.toBeNull();
  fireEvent.change(tim, { target: { value: "zzz-khong-co" } });
  expect(screen.getByText("Không có món nào khớp.")).toBeTruthy();
  cleanup();
  render(<ApiProvider fetch={clientBackend().fetch}><PhieuKhach initialMenu={menuMau as never} /></ApiProvider>);
  expect(screen.getByRole("searchbox", { name: "Tìm món nhanh" }).closest(".loc-dinh")).not.toBeNull();
  expect(screen.queryByRole("list", { name: "Các bước gọi món" })).toBeNull();
  expect(screen.getByRole("list", { name: "Các bước đặt món" })).toBeTruthy();
});
