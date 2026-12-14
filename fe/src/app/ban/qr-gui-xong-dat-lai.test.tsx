// T-482 (chủ repo 2026-12-14): gửi bếp thành công ở /ban/[ma] thì màn gọi món về trạng thái ban đầu — giỏ trống, ô tìm rỗng,
// dạng xem khách đã chọn giữ nguyên, dải bước ở Chọn món; lời báo đã gửi vẫn còn. Gửi bị từ chối thì không đặt lại gì.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { QR_BAN_3, clientBackend, serverBackend, type Ghi } from "./mau-khach";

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
const tim = () => screen.getByRole("searchbox", { name: "Tìm món nhanh" }) as HTMLInputElement;
const nutDang = (ten: string) => within(screen.getByRole("group", { name: "Dạng xem menu" })).getByRole("button", { name: ten });
const buocDangO = () => within(screen.getByRole("list", { name: "Các bước gọi món", hidden: true })).getAllByRole("listitem", { hidden: true })
  .filter((li) => li.getAttribute("aria-current") === "step").map((li) => li.textContent?.replace(/^\d/, ""));

async function soanRoiGui(gui: Ghi) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-dat-lai" }) });
  render(<ApiProvider fetch={clientBackend(undefined, gui).fetch}>{trang}</ApiProvider>);
  them("Thêm Canh");
  fireEvent.click(nutDang("Gọn"));
  fireEvent.change(tim(), { target: { value: "canh" } });
  const xemLai = () => screen.getByRole("button", { name: /^Xem lại/ }) as HTMLButtonElement;
  await waitFor(() => expect(xemLai().disabled).toBe(false));
  fireEvent.click(xemLai());
  const guiBep = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(guiBep().disabled).toBe(false));
  fireEvent.click(guiBep());
}

it("T-482: gửi bếp thành công thì giỏ trống, ô tìm rỗng, dạng xem Gọn giữ, bước về Chọn món; lời báo đã gửi còn", async () => {
  await soanRoiGui(() => ({ status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 41000, lines: [] } }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Đã gửi lượt gọi"));
  expect(screen.getByText("Giỏ đang trống")).toBeTruthy();
  expect(tim().value).toBe("");
  expect(nutDang("Gọn").getAttribute("aria-pressed")).toBe("true");
  expect(document.querySelectorAll(".dang-gon").length).toBeGreaterThan(0);
  expect(buocDangO()).toEqual(["Chọn món"]);
  expect(Object.values(useNhapKhach.getState().gio).every((g) => !g?.length)).toBe(true);
});

it("T-482: gửi bị từ chối thì không đặt lại — giỏ, ô tìm và dạng xem giữ nguyên", async () => {
  await soanRoiGui(() => ({ status: 409, body: { code: "order_intake_paused", message: "x" } }));
  await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
  expect(screen.queryByText("Giỏ đang trống")).toBeNull();
  expect(tim().value).toBe("canh");
  expect(nutDang("Gọn").getAttribute("aria-pressed")).toBe("true");
});
