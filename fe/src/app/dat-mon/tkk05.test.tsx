// TKK-05 (ADR-156 điểm 8, Claude viết TRƯỚC code, L2): form đặt món điền sẵn địa chỉ mặc định của sổ, cho chọn địa chỉ
// khác đã nhớ; sửa ở form chỉ cho đơn ấy — không gọi cửa ghi nào của sổ; POST /online-orders không đổi. Bộ chọn chỉ có
// khi giao tận nơi và khách có sổ; trang QR (/ban/[ma]) không đổi — các test ban/*.test.tsx giữ phần ấy.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { clientBackend, guiDi, serverBackend, type TraLoi } from "../ban/mau-khach";
import DatMonPage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/dat-mon",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

const SO = "/customer-accounts/current/delivery-addresses";
const hoSo = { customer_account_id: 1, display_name: "Lan", phone: "0912000000", email: null, pending_email: null, has_password: true,
  delivery_name: null, delivery_phone: null, delivery_address: null };
const nha = { delivery_address_id: 11, label: "Nhà", recipient_name: "Lan nhận", recipient_phone: "0912345678", address: "5 Lò Sũ",
  is_default: false, created_at: "2031-01-10T01:00:00Z" };
const congTy = { delivery_address_id: 12, label: "Công ty", recipient_name: null, recipient_phone: "0987654321", address: "20 Tràng Thi",
  is_default: true, created_at: "2031-01-11T01:00:00Z" };

async function mo({ phien = { status: 200, body: hoSo } as TraLoi, so = { status: 200, body: { addresses: [nha, congTy] } } as TraLoi } = {}) {
  serverBackend();
  const trang = await DatMonPage();
  const b = clientBackend(undefined, (g) => g.path === "/online-orders" ? { status: 201, body: { sales_order_id: 88, channel_code: "delivery",
    handover_code: "door_delivery", status: "pending_confirmation", total_vnd: 46000, lines: [], customer_phone: "0", delivery_address: "x",
    customer_needed_at: null, customer_name: null, contact_note: null } } : { status: 599 });
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const tra = (r: TraLoi) => r === "mat-mang" ? Promise.reject(new TypeError("fetch failed"))
      : new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
    if (path === "/customer-sessions/current") return tra(phien);
    if (path === SO) { b.goi.push({ method: req.method, path, body: undefined }); return tra(so); }
    if (path === "/order-intake/status") return tra({ status: 200, body: { accepting_orders: true, reason: null, read_at: "2031-01-13T00:30:00Z", delivery_deferred: false } });
    return b.fetch(req);
  };
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
  await screen.findByRole("button", { name: "Thêm Bánh cuốn" });
  return b.goi;
}
const o = (ten: string) => screen.getByRole("textbox", { name: ten }) as HTMLInputElement;
const nhomSo = () => screen.queryByRole("radiogroup", { name: "Địa chỉ đã nhớ" });

describe("TKK-05 form đặt món dùng sổ địa chỉ", () => {
  it("điền sẵn địa chỉ mặc định của sổ (không phải dòng đầu), chọn sẵn nó trong bộ chọn", async () => {
    await mo();
    fireEvent.click(await screen.findByRole("radio", { name: "Giao tận nơi" }));
    expect(o("Tên").value).toBe("");
    expect(o("Số điện thoại").value).toBe("0987654321");
    expect(o("Địa chỉ giao").value).toBe("20 Tràng Thi");
    const nhom = nhomSo()!;
    expect(within(nhom).getAllByRole("radio").map((r) => r.closest("label")?.textContent))
      .toEqual(["Nhà5 Lò Sũ", "Công ty20 Tràng Thi", "Địa chỉ khác"]);
    expect((within(nhom).getByRole("radio", { name: /Công ty/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("chọn địa chỉ khác đã nhớ thì điền tên, số, địa chỉ của dòng ấy; gõ sửa thì chuyển sang Địa chỉ khác; chỉ GET sổ; thân gửi theo form", async () => {
    const goi = await mo();
    fireEvent.click(await screen.findByRole("radio", { name: "Giao tận nơi" }));
    fireEvent.click(within(nhomSo()!).getByRole("radio", { name: /Nhà/ }));
    expect([o("Tên").value, o("Số điện thoại").value, o("Địa chỉ giao").value]).toEqual(["Lan nhận", "0912345678", "5 Lò Sũ"]);
    fireEvent.change(o("Địa chỉ giao"), { target: { value: "5 Lò Sũ, tầng 2" } });
    expect((within(nhomSo()!).getByRole("radio", { name: "Địa chỉ khác" }) as HTMLInputElement).checked).toBe(true);
    expect(o("Tên").value).toBe("Lan nhận");
    fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
    const nut = () => screen.getByRole("button", { name: "Đặt đơn" }) as HTMLButtonElement;
    await waitFor(() => expect(nut().disabled).toBe(false));
    fireEvent.click(nut());
    await screen.findByText(/Đã đặt đơn 88/);
    expect(guiDi(goi).map((g) => g.path)).toEqual(["/online-orders"]);
    expect(guiDi(goi)[0].body).toMatchObject({ channel_code: "delivery", customer_phone: "0912345678", delivery_address: "5 Lò Sũ, tầng 2", customer_name: "Lan nhận" });
    expect(goi.filter((g) => g.path.startsWith(SO)).map((g) => g.method)).toEqual(["GET"]);
  });

  it("Địa chỉ khác xoá ô địa chỉ để gõ tay, giữ tên và số", async () => {
    await mo();
    fireEvent.click(await screen.findByRole("radio", { name: "Giao tận nơi" }));
    fireEvent.click(within(nhomSo()!).getByRole("radio", { name: "Địa chỉ khác" }));
    expect([o("Số điện thoại").value, o("Địa chỉ giao").value]).toEqual(["0987654321", ""]);
  });

  it("đến lấy không có bộ chọn địa chỉ; số điện thoại vẫn điền sẵn từ địa chỉ mặc định", async () => {
    await mo();
    fireEvent.click(await screen.findByRole("radio", { name: "Đến lấy" }));
    expect(nhomSo()).toBeNull();
    expect(o("Số điện thoại").value).toBe("0987654321");
  });

  it("không phiên: không đọc sổ, không bộ chọn, form trống", async () => {
    const goi = await mo({ phien: { status: 401, body: { code: "unauthenticated" } } });
    fireEvent.click(await screen.findByRole("radio", { name: "Giao tận nơi" }));
    expect(nhomSo()).toBeNull();
    expect(o("Địa chỉ giao").value).toBe("");
    expect(goi.some((g) => g.path === SO)).toBe(false);
  });

  it("sổ trống: không bộ chọn, form trống", async () => {
    await mo({ so: { status: 200, body: { addresses: [] } } });
    fireEvent.click(await screen.findByRole("radio", { name: "Giao tận nơi" }));
    expect(nhomSo()).toBeNull();
    expect(o("Số điện thoại").value).toBe("");
  });

  it("đọc sổ lỗi: báo một câu, vẫn đặt được bằng form trống", async () => {
    await mo({ so: "mat-mang" });
    expect(await screen.findByText("Chưa đọc được địa chỉ đã nhớ. Bạn vẫn có thể nhập địa chỉ để đặt món.")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
    expect(nhomSo()).toBeNull();
    expect(o("Địa chỉ giao").value).toBe("");
  });
});
