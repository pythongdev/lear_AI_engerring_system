// T-428 (ADR-153 Sửa đổi 2026-12-10, Claude viết TRƯỚC code, L2): đơn giao đặt trên web trong khung quán không đi ship
// (shop-facts §1 dòng Giờ nhận ship) vẫn nhận, khách được báo giao sau mốc cuối. Nguồn là delivery_deferred của
// GET /order-intake/status — giờ server, không đồng hồ máy. Câu báo nằm ở lớp /dat-mon (không trong PhieuKhach dùng chung
// với trang QR), không khoá nút đặt, còn đó sau khi gửi. Giờ trong câu đọc từ SHOP_DELIVERY_HOURS (ADR-153 điểm 3).
// Codex làm cho xanh, KHÔNG sửa kỳ vọng.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { SHOP_DELIVERY_HOURS } from "@/lib/seo";
import { clientBackend, serverBackend, type TraLoi } from "../ban/mau-khach";
import DatMonPage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/dat-mon",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

const CAU = `Quán đi giao trước ${SHOP_DELIVERY_HOURS.truoc} và sau ${SHOP_DELIVERY_HOURS.sau}. Đơn giao tận nơi đặt lúc này sẽ được giao sau ${SHOP_DELIVERY_HOURS.sau}.`;
const trangThai = (delivery_deferred: boolean): TraLoi => ({ status: 200, body: { accepting_orders: true, reason: null, read_at: "2031-01-13T00:30:00Z", delivery_deferred } });

async function mo(status: TraLoi | "mat-mang", gui?: Parameters<typeof clientBackend>[1]) {
  serverBackend();
  const trang = await DatMonPage();
  const b = clientBackend(undefined, gui);
  const goiStatus: string[] = [];
  const fetch = async (req: Request) => {
    if (new URL(req.url).pathname.replace(/^\/api/, "") === "/order-intake/status") {
      goiStatus.push(req.method);
      if (status === "mat-mang") throw new TypeError("fetch failed");
      return new Response(JSON.stringify(status.body), { status: status.status, headers: { "content-type": "application/json" } });
    }
    return b.fetch(req);
  };
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
  await screen.findByRole("button", { name: "Thêm Bánh cuốn" });
  return { goi: b.goi, goiStatus };
}

describe("T-428 câu báo giao sau giờ nhận ship", () => {
  it("SHOP_DELIVERY_HOURS chép đúng dòng Giờ nhận ship của shop-facts", () => {
    expect(SHOP_DELIVERY_HOURS).toEqual({ truoc: "07:00", sau: "09:00" });
  });

  it("delivery_deferred true: có câu báo, đọc GET /order-intake/status, nút Đặt đơn không bị câu ấy khoá", async () => {
    const { goiStatus } = await mo(trangThai(true), () => ({ status: 201, body: { sales_order_id: 88, channel_code: "delivery",
      handover_code: "door_delivery", status: "pending_confirmation", total_vnd: 46000, lines: [], customer_phone: "0907777777",
      delivery_address: "5 Lò Sũ", customer_needed_at: null, customer_name: null, contact_note: null } }));
    const bao = await screen.findByText(CAU);
    expect(bao.closest("[role=status]")).toBeTruthy();
    expect(goiStatus).toContain("GET");
    fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Số điện thoại" }), { target: { value: "0907777777" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Địa chỉ giao" }), { target: { value: "5 Lò Sũ" } });
    fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
    const nut = screen.getByRole("button", { name: "Đặt đơn" }) as HTMLButtonElement;
    await waitFor(() => expect(nut.disabled).toBe(false));
    expect(screen.getByText(CAU)).toBeTruthy();
  });

  it("delivery_deferred false: không có câu báo", async () => {
    const { goiStatus } = await mo(trangThai(false));
    await waitFor(() => expect(goiStatus.length).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByText(CAU)).toBeNull();
  });

  it("đọc lỗi hay mất mạng: không có câu báo, trang vẫn đặt được", async () => {
    await mo({ status: 500, body: { code: "internal_error" } });
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByText(CAU)).toBeNull();
    cleanup();
    await mo("mat-mang");
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByText(CAU)).toBeNull();
  });
});
