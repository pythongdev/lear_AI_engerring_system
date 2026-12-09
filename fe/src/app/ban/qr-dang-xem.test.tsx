// QR-05 (work/backlog-qr.md): menu QR có ba dạng xem Thẻ · Danh sách · Gọn, mặc định Danh sách; dạng nào cũng đủ món,
// món đã có trong giỏ có viền cam và huy hiệu số. Trang web /dat-mon giữ thẻ ảnh to, không có nút chuyển dạng.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { PhieuKhach } from "./_components/phieu-khach";
import { QR_BAN_3, clientBackend, menuMau, serverBackend } from "./mau-khach";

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

const the = () => Array.from(document.querySelectorAll<HTMLElement>("[data-component=ProductCard], [data-component=ComboCard]"));
const tenThe = () => the().map((t) => t.querySelector("h3")?.textContent);

async function moQR() {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-dang" }) });
  render(<ApiProvider fetch={clientBackend().fetch}>{trang}</ApiProvider>);
}

// QR-06: ở màn QR, Thêm mở ngăn đáy; xác nhận bằng Thêm vào giỏ với lựa chọn mặc định. Trang web thêm thẳng.
const them = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  const ngan = screen.queryByRole("dialog");
  if (ngan?.getAttribute("data-component") === "NganChonMon") fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
};

it("QR-05: mặc định Danh sách; ba dạng cùng một danh sách món, chỉ đổi lớp bày", async () => {
  await moQR();
  const nhom = screen.getByRole("group", { name: "Dạng xem menu" });
  expect(within(nhom).getByRole("button", { name: "Danh sách" }).getAttribute("aria-pressed")).toBe("true");
  const goc = tenThe();
  expect(goc.length).toBeGreaterThan(0);
  expect(the().every((t) => t.classList.contains("dang-danh-sach"))).toBe(true);
  for (const [nut, lop] of [["Thẻ", "dang-the"], ["Gọn", "dang-gon"], ["Danh sách", "dang-danh-sach"]] as const) {
    fireEvent.click(within(nhom).getByRole("button", { name: nut }));
    expect(within(nhom).getByRole("button", { name: nut }).getAttribute("aria-pressed")).toBe("true");
    expect(tenThe()).toEqual(goc);
    expect(the().every((t) => t.classList.contains(lop))).toBe(true);
  }
});

it("QR-05: món trong giỏ có viền cam và huy hiệu đúng số, cộng mọi dòng cùng món", async () => {
  await moQR();
  const canh = () => the().find((t) => t.querySelector("h3")?.textContent === "Canh")!;
  expect(canh().classList.contains("co-trong-gio")).toBe(false);
  expect(screen.queryByLabelText("Canh: 1 trong giỏ")).toBeNull();
  them("Thêm Canh");
  expect(canh().classList.contains("co-trong-gio")).toBe(true);
  expect(screen.getByLabelText("Canh: 1 trong giỏ").textContent).toBe("1");
  them("Thêm Canh");
  expect(screen.getByLabelText("Canh: 2 trong giỏ").textContent).toBe("2");
});

it("QR-05: trang web không có nút chuyển dạng, thẻ không mang lớp dạng hay huy hiệu", () => {
  render(<ApiProvider fetch={clientBackend().fetch}><PhieuKhach initialMenu={menuMau as never} /></ApiProvider>);
  expect(screen.queryByRole("group", { name: "Dạng xem menu" })).toBeNull();
  expect(the().length).toBeGreaterThan(0);
  expect(the().some((t) => /dang-/.test(t.className))).toBe(false);
});
