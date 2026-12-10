// QR-10 (work/backlog-qr.md): bốn nút đầu màn QR mở cùng ngăn Giới thiệu quán; Chép gọi clipboard; huy hiệu đọc
// GET /order-intake/status; mọi số điện thoại, giờ, wifi đọc từ hằng số một chỗ ở lib/seo.ts (ADR-153 điểm 3).
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { QR_BAN_3, clientBackend, serverBackend, type TraLoi } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

async function mo(trangThai: TraLoi) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: "ma-gt" }) });
  const b = clientBackend();
  const fetch = async (req: Request) => new URL(req.url).pathname.replace(/^\/api/, "") === "/order-intake/status"
    ? (trangThai === "mat-mang" ? Promise.reject(new TypeError("fetch failed")) : new Response(JSON.stringify(trangThai.body), { status: trangThai.status, headers: { "content-type": "application/json" } }))
    : b.fetch(req);
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
}
const hang = () => within(screen.getByRole("group", { name: "Thông tin quán" }));
const nhanDau = () => hang().getAllByRole("button")[0].textContent;
const TT = (accepting_orders: boolean, reason: string | null) => ({ status: 200, body: { accepting_orders, reason, read_at: "2026-12-10T07:00:00+07:00", delivery_deferred: false } });

it("QR-10: bốn nút mở cùng ngăn Giới thiệu quán; ngăn có giờ, wifi, gọi ship, Zalo, địa chỉ", async () => {
  await mo(TT(true, null));
  await waitFor(() => expect(nhanDau()).toBe("Đang mở · 6:00–11:00"));
  const nut = hang().getAllByRole("button");
  expect(nut.map((b) => b.textContent)).toEqual(["Đang mở · 6:00–11:00", "Wifi", "Ship trước 7h · sau 9h", "Giới thiệu quán"]);
  for (const b of nut) {
    fireEvent.click(b);
    const ngan = within(screen.getByRole("dialog", { name: "Bánh cuốn Bà Thanh" }));
    expect(ngan.getByText("banhcuonbathanh5g")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  }
  fireEvent.click(nut[3]);
  const ngan = within(screen.getByRole("dialog", { name: "Bánh cuốn Bà Thanh" }));
  expect(ngan.getByText("06:00 – 11:00")).toBeTruthy();
  expect(ngan.getByText("Nghỉ Tết âm lịch, quán báo trước")).toBeTruthy();
  expect(ngan.getByText("Nhận ship trước 7:00 và sau 9:00")).toBeTruthy();
  expect(ngan.getByRole("link", { name: "Gọi" }).getAttribute("href")).toBe("tel:0382688666");
  expect(ngan.getByRole("link", { name: "Mở Zalo" }).getAttribute("href")).toBe("https://zalo.me/0382688666");
  expect(ngan.getAllByText("0382 688 666")).toHaveLength(2);
  expect(ngan.getByText("Số 14B6, ngõ 332 Hoàng Công Chất, Phú Diễn, Bắc Từ Liêm, Hà Nội")).toBeTruthy();
});

it("QR-10: nút Chép gọi clipboard với mật khẩu wifi và báo đã chép", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  await mo(TT(true, null));
  fireEvent.click(hang().getByRole("button", { name: "Wifi" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Chép mật khẩu wifi" }));
  expect(writeText).toHaveBeenCalledWith("0282688666");
  expect((await within(screen.getByRole("dialog")).findByRole("status")).textContent).toBe("Đã chép mật khẩu wifi");
});

it("QR-10: huy hiệu theo phép xét của server — ngoài giờ, tạm dừng; chưa đọc được thì chỉ hiện giờ bán", async () => {
  await mo(TT(false, "outside_selling_hours"));
  await waitFor(() => expect(nhanDau()).toBe("Ngoài giờ bán · 6:00–11:00"));
  cleanup();
  await mo(TT(false, "order_intake_paused"));
  await waitFor(() => expect(nhanDau()).toBe("Tạm dừng nhận món · 6:00–11:00"));
  cleanup();
  await mo("mat-mang");
  await new Promise((r) => setTimeout(r, 20));
  expect(nhanDau()).toBe("Giờ mở cửa · 6:00–11:00");
});

it("QR-10: không còn số điện thoại, giờ hay wifi viết thẳng trong component và trang giới thiệu", () => {
  for (const f of ["src/app/ban/_components/gioi-thieu-quan.tsx", "src/app/ban/_components/phieu-khach.tsx", "src/app/ban/_components/loi-khach.ts", "src/app/gioi-thieu/page.tsx"]) {
    // Múi giờ "+07:00" / "UTC+07:00" là quy ước dữ liệu, không phải giờ bán.
    const ma = readFileSync(f, "utf8").replaceAll("+07:00", "");
    expect(ma, f).not.toMatch(/0\d{9}/);
    expect(ma, f).not.toMatch(/0382 688 666/);
    for (const gio of ["06:00", "11:00", "07:00", "09:00", "banhcuonbathanh"]) expect(ma.includes(gio), `${f} chứa ${gio}`).toBe(false);
  }
});
