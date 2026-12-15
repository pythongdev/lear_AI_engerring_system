// T-485 (chủ repo 2026-12-15): trình duyệt đăng nhập tài khoản quán mà không ở ca quầy gửi lượt QR ⇒ backend trả
// not_on_counter_duty; màn báo câu riêng nói rõ cách gọi món như khách, không rơi về câu mặc định "kiểm tra lại thông tin".
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { CAU_TAI_KHOAN_QUAN } from "./_components/loi-khach";
import { QR_BAN_3, clientBackend, serverBackend } from "./mau-khach";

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

it("T-485: not_on_counter_duty khi gửi lượt QR ⇒ câu báo tài khoản quán, giỏ giữ nguyên", async () => {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-tai-khoan-quan" }) });
  render(<ApiProvider fetch={clientBackend(undefined, () => ({ status: 403, body: { code: "not_on_counter_duty", message: "x" } })).fetch}>{trang}</ApiProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  const xemLai = () => screen.getByRole("button", { name: /^Xem lại/ }) as HTMLButtonElement;
  await waitFor(() => expect(xemLai().disabled).toBe(false));
  fireEvent.click(xemLai());
  const gui = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(gui().disabled).toBe(false));
  fireEvent.click(gui());
  expect((await screen.findByRole("alert")).textContent).toBe(CAU_TAI_KHOAN_QUAN);
  expect(screen.queryByText("Giỏ đang trống")).toBeNull();
});
