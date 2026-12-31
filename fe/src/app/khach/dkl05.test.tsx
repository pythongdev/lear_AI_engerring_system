// DKL-05 — Claude viết TRƯỚC khi có code (L1). Thẻ lượt của bạn (TheLuotCuaBan) và bốn bước (CacBuocDon) cho đơn đang
// theo dõi. Chữ theo bản thiết kế don-khach-luot-ui-ux-pro-max.html và lời chủ repo DKL-01 (a) — từ chối/huỷ thì cảm ơn và
// báo quán sẽ gọi điện, bỏ "Bạn chưa phải trả tiền".
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { DonKhach } from "@/components/khach/don";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/khach/don", useSearchParams: () => new URLSearchParams() }));
beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

const don = (status: string, orders_ahead: number | null, channel_code = "delivery") => ({ sales_order_id: 52, created_at: "2026-12-17T01:00:00Z", channel_code, status,
  total_vnd: 41000, lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }], orders_ahead });
async function mo(d: ReturnType<typeof don>) {
  render(<ApiProvider fetch={async () => new Response(JSON.stringify({ orders: [d], next_before_id: null }), { status: 200, headers: { "content-type": "application/json" } })}><DonKhach /></ApiProvider>);
  const the = await screen.findByRole("region", { name: "Lượt của bạn" });
  return the;
}
const THAM_KHAO = /Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội\./;
const cacBuoc = () => screen.queryByRole("list", { name: "Các bước của đơn" });
const buocHienTai = () => within(cacBuoc()!).getAllByRole("listitem").filter((li) => li.getAttribute("aria-current") === "step").map((li) => li.textContent);

describe("DKL-05 thẻ lượt của bạn", () => {
  it("confirmed + 3 lượt trước: câu lớn, câu tham khảo, ô 3 · LƯỢT TRƯỚC, hàng đầu kênh · Đơn #id + nhãn", async () => {
    const the = await mo(don("confirmed", 3));
    expect(the.getAttribute("aria-live")).toBe("polite");
    expect(within(the).getByRole("heading", { name: "Còn 3 lượt trước bạn" })).toBeTruthy();
    expect(within(the).getByText(THAM_KHAO)).toBeTruthy();
    expect(within(the).getByText("LƯỢT TRƯỚC")).toBeTruthy();
    expect(within(the).getByText(/Giao tận nơi ·/)).toBeTruthy();
    expect(within(the).getByText("Đơn #52")).toBeTruthy();
    expect(within(the).getByText("Đã xác nhận")).toBeTruthy();
    expect(buocHienTai()).toEqual(["Quán nhận"]);
  });

  it("0 lượt trước: Bạn là lượt kế tiếp", async () => {
    const the = await mo(don("in_progress", 0));
    expect(within(the).getByRole("heading", { name: "Bạn là lượt kế tiếp" })).toBeTruthy();
    expect(within(the).getByText(THAM_KHAO)).toBeTruthy();
    expect(buocHienTai()).toEqual(["Đang làm"]);
  });

  it("pending_confirmation: Quán đang xem đơn của bạn, không câu tham khảo, bước Đã gửi", async () => {
    const the = await mo(don("pending_confirmation", null));
    expect(within(the).getByRole("heading", { name: "Quán đang xem đơn của bạn" })).toBeTruthy();
    expect(within(the).getByText("CHỜ NHẬN")).toBeTruthy();
    expect(within(the).queryByText(THAM_KHAO)).toBeNull();
    expect(buocHienTai()).toEqual(["Đã gửi"]);
  });

  it("đang làm nhưng đã ra hết việc (orders_ahead null): ĐÃ RA HẾT, đến lấy thì mời tới lấy", async () => {
    const the = await mo(don("in_progress", null, "pickup"));
    expect(within(the).getByText("ĐÃ RA HẾT")).toBeTruthy();
    expect(within(the).getByRole("heading", { name: "Món đã xong, mời bạn tới lấy" })).toBeTruthy();
    expect(within(the).queryByText(THAM_KHAO)).toBeNull();
  });

  it("delivered (giao tận nơi): Đơn đã giao tới bạn, bốn bước đều xong, không bước nào aria-current", async () => {
    const the = await mo(don("delivered", null));
    expect(within(the).getByRole("heading", { name: "Đơn đã giao tới bạn" })).toBeTruthy();
    expect(within(the).getByText("XONG")).toBeTruthy();
    expect(within(cacBuoc()!).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Đã gửi", "Quán nhận", "Đang làm", "Đã giao"]);
    expect(buocHienTai()).toEqual([]);
  });

  it("completed (đến lấy): Bạn đã nhận món, bước cuối Đã lấy", async () => {
    const the = await mo(don("completed", null, "pickup"));
    expect(within(the).getByRole("heading", { name: "Bạn đã nhận món" })).toBeTruthy();
    expect(within(cacBuoc()!).getAllByRole("listitem").at(-1)!.textContent).toBe("Đã lấy");
  });

  it("rejected: không có bốn bước; cảm ơn và báo quán sẽ gọi điện; không câu Bạn chưa phải trả tiền", async () => {
    const the = await mo(don("rejected", null));
    expect(within(the).getByRole("heading", { name: "Quán không nhận được đơn này" })).toBeTruthy();
    expect(within(the).getByText("TỪ CHỐI")).toBeTruthy();
    expect(within(the).getByText(/Cảm ơn bạn đã đặt món/)).toBeTruthy();
    expect(within(the).getByText(/gọi điện/)).toBeTruthy();
    expect(screen.queryByText(/chưa phải trả tiền/)).toBeNull();
    expect(cacBuoc()).toBeNull();
  });

  it("cancelled: Đơn đã huỷ, ĐÃ HUỶ, không có bốn bước", async () => {
    const the = await mo(don("cancelled", null));
    expect(within(the).getByRole("heading", { name: "Đơn đã huỷ" })).toBeTruthy();
    expect(within(the).getByText("ĐÃ HUỶ")).toBeTruthy();
    expect(cacBuoc()).toBeNull();
  });

  it("VDB-13: món đã chuyển vào bàn thì nói bàn nào, không nói đơn huỷ hay sẽ gọi điện", async () => {
    const the = await mo({ ...don("cancelled", null, "pickup"), seated_table_label: "5" } as ReturnType<typeof don>);
    expect(within(the).getByRole("heading", { name: "Món của bạn đã chuyển vào Bàn 5" })).toBeTruthy();
    expect(within(the).getByText("Đã vào bàn")).toBeTruthy();
    expect(the.textContent).not.toMatch(/huỷ|gọi điện/i);
    expect(cacBuoc()).toBeNull();
  });
  it("VDB-13: đơn đến lấy đang làm có lời mời ngồi lại, đơn giao thì không", async () => {
    expect((await mo(don("in_progress", 1, "pickup"))).textContent).toContain("Muốn ngồi ăn tại quán? Tới quán, nói số đơn 52 với quầy.");
    cleanup();
    expect((await mo(don("in_progress", 1))).textContent).not.toContain("Muốn ngồi ăn");
  });

  it("8 lượt trước: 6 hình người + +2 → Bạn, hàng ẩn với trình đọc màn hình", async () => {
    const the = await mo(don("confirmed", 8));
    const hang = the.querySelector('[data-component="HangLuot"]')!;
    expect(hang.getAttribute("aria-hidden")).toBe("true");
    expect(hang.querySelectorAll('[data-nguoi]')).toHaveLength(6);
    expect(hang.textContent).toContain("+2");
    expect(hang.textContent).toContain("Bạn");
  });

  it("3 lượt trước: 3 hình, không +N", async () => {
    const the = await mo(don("confirmed", 3));
    const hang = the.querySelector('[data-component="HangLuot"]')!;
    expect(hang.querySelectorAll('[data-nguoi]')).toHaveLength(3);
    expect(hang.textContent).not.toMatch(/\+\d/);
  });
});
