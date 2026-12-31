// Test hồi quy P4-10 (khách: đơn web giao · mang đi · đặt trước) — Claude viết TRƯỚC khi có code (L2). Người thi công làm
// cho xanh, KHÔNG sửa điều kiện kiểm. Giữ (ADR-102 điểm 1 dòng Khách · 3 · 4, I-024, I-008, shop-facts §2): menu lấy ở server
// cho từng request; kênh `delivery` cần địa chỉ, giờ cần hàng tuỳ chọn (đặt trước); kênh `pickup` cần giờ hẹn lấy; giờ đọc theo
// giờ quán (+07:00); thân gửi không bàn, không giá, không mang về; tổng là total_vnd tính thử mới nhất; một submission_code mỗi
// lần bấm, giữ cho Gửi lại; giỏ nháp không một số tiền nào; lời tạm dừng · mất kết nối · ngoài giờ là nguyên văn shop-facts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import { banTrenMay, maTrenMay } from "@/lib/khach/don-tren-may";
import { CAU_MAT_KET_NOI, CAU_TAM_DUNG, UUID, clientBackend, coGia, guiDi, menuMau, serverBackend, type Ghi, type TraLoi } from "../ban/mau-khach";
import { moNhanHang } from "./mo-nhan-hang";
import DatMonPage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/dat-mon",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useNhapKhach.getState().xoaHet();
  window.localStorage.clear();
});

async function mo(gui?: Ghi) {
  const server = serverBackend();
  const trang = await DatMonPage();
  const b = clientBackend(undefined, gui);
  render(<ApiProvider fetch={b.fetch}>{trang}</ApiProvider>);
  await screen.findByRole("button", { name: "Thêm Bánh cuốn" });
  return { server, goi: b.goi };
}
// Thứ trong giỏ đọc ở nháp: khối "Tóm tắt đơn hàng" đã thay bằng ngăn Xem lại (T-604).
const gio = () => useNhapKhach.getState().gio.web ?? [];
const tongNgan = () => screen.getByText("Tổng tạm tính").nextElementSibling?.textContent;
const nutDat = () => screen.getByRole("button", { name: "Đặt đơn" }) as HTMLButtonElement;
const donXong = (channel: "delivery" | "pickup") => ({ status: 201, body: { sales_order_id: 88, channel_code: channel,
  handover_code: channel === "delivery" ? "door_delivery" : "shop_pickup", status: "pending_confirmation", total_vnd: 46000, lines: [],
  customer_phone: "0907777777", delivery_address: channel === "delivery" ? "5 Lò Sũ" : null, customer_needed_at: null, customer_name: null, contact_note: null } });
async function dien(cach: "Giao tận nơi" | "Đến lấy") {
  await moNhanHang();
  fireEvent.click(screen.getByRole("radio", { name: cach }));
  fireEvent.change(screen.getByRole("textbox", { name: "Số điện thoại" }), { target: { value: "0907777777" } });
}

describe("đơn web — lấy trước ở server", () => {
  it("menu lấy ở server, không cache; lần vẽ đầu đã có món", async () => {
    const { server } = await mo();
    expect(server.map((g) => new URL(g.url).pathname)).toEqual(["/menu"]);
    expect(server.every((g) => g.cache === "no-store")).toBe(true);
    expect(screen.getByRole("button", { name: "Thêm Bánh cuốn" })).toBeTruthy();
  });
});

describe("đơn web — thông tin và gửi", () => {
  it("giao tận nơi: thiếu địa chỉ thì chưa đặt được; giờ cần hàng bỏ trống được; POST /online-orders đúng thân, không bàn, không giá", async () => {
    const { goi } = await mo(() => donXong("delivery"));
    await dien("Giao tận nơi");
    await waitFor(() => expect(tongNgan()).toBe("41.000đ"));
    expect(nutDat().disabled).toBe(true);
    expect(screen.getByText("Còn thiếu: địa chỉ giao.")).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Địa chỉ giao" }), { target: { value: "5 Lò Sũ" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Tên" }), { target: { value: "Anh Nam" } });
    await waitFor(() => expect(nutDat().disabled).toBe(false));
    fireEvent.click(nutDat());
    const bao = await screen.findByText("Đã đặt đơn 88 · tổng 46.000đ");
    expect(bao.getAttribute("role")).toBe("status");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [g] = guiDi(goi);
    expect(g.path).toBe("/online-orders");
    expect(g.body?.submission_code).toMatch(UUID);
    expect(maTrenMay()).toEqual([g.body?.submission_code]);
    expect(banTrenMay()).toBeNull(); // T-464: đơn web không ghi mã bàn
    expect(g.body).toMatchObject({ channel_code: "delivery", customer_phone: "0907777777", delivery_address: "5 Lò Sũ", customer_name: "Anh Nam",
      lines: [{ menu_item_id: 2, quantity: 1, option_ids: [] }] });
    expect(g.body?.customer_needed_at ?? null).toBeNull();
    for (const k of ["dining_table_id", "table_session_id", "handover_code"]) expect(g.body && k in g.body).toBe(false);
    expect(JSON.stringify(g.body)).not.toMatch(/is_takeaway/);
    expect(coGia(g.body)).toBe(false);
    expect(gio()).toEqual([]);
  });

  it("giao tận nơi đặt trước: giờ cần hàng gửi theo giờ quán", async () => {
    const { goi } = await mo(() => donXong("delivery"));
    await dien("Giao tận nơi");
    fireEvent.change(screen.getByRole("textbox", { name: "Địa chỉ giao" }), { target: { value: "5 Lò Sũ" } });
    fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-10-22T07:30" } });
    await waitFor(() => expect(nutDat().disabled).toBe(false));
    fireEvent.click(nutDat());
    await waitFor(() => expect(guiDi(goi)).toHaveLength(1));
    expect(Date.parse(String(guiDi(goi)[0].body?.customer_needed_at))).toBe(Date.parse("2026-10-22T07:30:00+07:00"));
  });

  it("đến lấy: không ô địa chỉ; thiếu giờ hẹn lấy thì chưa đặt được; đủ thì gửi pickup kèm giờ theo giờ quán", async () => {
    const { goi } = await mo(() => donXong("pickup"));
    await dien("Đến lấy");
    expect(screen.queryByRole("textbox", { name: "Địa chỉ giao" })).toBeNull();
    await waitFor(() => expect(tongNgan()).toBe("41.000đ"));
    expect(nutDat().disabled).toBe(true);
    expect(screen.getByText("Còn thiếu: giờ cần hàng.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-10-22T08:15" } });
    await waitFor(() => expect(nutDat().disabled).toBe(false));
    fireEvent.click(nutDat());
    await waitFor(() => expect(guiDi(goi)).toHaveLength(1));
    const b = guiDi(goi)[0].body!;
    expect(b.channel_code).toBe("pickup");
    expect(b.delivery_address ?? null).toBeNull();
    expect(Date.parse(String(b.customer_needed_at))).toBe(Date.parse("2026-10-22T08:15:00+07:00"));
  });

  it("mất phản hồi: chưa rõ kết quả, không tự gửi lại; Gửi lại giữ nguyên dấu và thân; bấm hai lần một lời gọi (I-024)", async () => {
    let xong!: (v: TraLoi) => void;
    const { goi } = await mo((_g, lan) => (lan === 1 ? "mat-mang" : new Promise<TraLoi>((r) => { xong = r; })));
    await dien("Đến lấy");
    fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-10-22T08:15" } });
    await waitFor(() => expect(nutDat().disabled).toBe(false));
    fireEvent.click(nutDat());
    const loi = await screen.findByText(/Chưa xác nhận được kết quả/);
    expect(loi.getAttribute("role")).toBe("alert");
    expect(loi.closest("[role=group]")).toBe(screen.getByRole("button", { name: "Gửi lại" }).closest("[role=group]"));
    // Chưa rõ kết quả thì thân đã chốt: không sửa được ô nào, không quay lại sửa giỏ.
    expect((screen.getByRole("textbox", { name: "Số điện thoại" }) as HTMLInputElement).matches(":disabled")).toBe(true);
    expect((screen.getByRole("button", { name: "Quay lại" }) as HTMLButtonElement).disabled).toBe(true);
    await new Promise((r) => setTimeout(r, 50));
    expect(guiDi(goi)).toHaveLength(1);
    expect(maTrenMay()).toEqual([]);
    const lai = screen.getByRole("button", { name: "Gửi lại" });
    fireEvent.click(lai);
    fireEvent.click(lai);
    await waitFor(() => expect(guiDi(goi)).toHaveLength(2));
    await act(async () => xong({ ...donXong("pickup"), status: 200 }));
    expect(await screen.findByText("Đã đặt đơn 88 · tổng 46.000đ")).toBeTruthy();
    expect(guiDi(goi)).toHaveLength(2);
    expect(guiDi(goi)[1].body).toEqual(guiDi(goi)[0].body);
    expect(maTrenMay()).toEqual([guiDi(goi)[0].body?.submission_code]);
  });

  it("lời từ chối của backend: tạm dừng, ngoài giờ, mất kết nối đúng nguyên văn; phiếu giữ nguyên", async () => {
    const ca: [string, string][] = [
      ["order_intake_paused", CAU_TAM_DUNG],
      ["outside_selling_hours", "Đơn chưa được gửi. Quán mở cửa 6h–11h sáng"],
      ["shop_not_seeing_orders", CAU_MAT_KET_NOI],
    ];
    for (const [code, chu] of ca) {
      await mo(() => ({ status: 409, body: { code, message: "x" } }));
      await dien("Đến lấy");
      fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-10-22T08:15" } });
      await waitFor(() => expect(nutDat().disabled).toBe(false));
      fireEvent.click(nutDat());
      const loi = await screen.findByText(chu);
      expect(loi.getAttribute("role")).toBe("alert");
      expect(loi.closest("[role=group]")).toBe(nutDat().closest("[role=group]"));
      expect(screen.queryByText(new RegExp(`Mã: ${code}`))).toBeNull();
      expect(maTrenMay()).toEqual([]);
      expect(gio()).toHaveLength(1);
      expect((screen.getByRole("textbox", { name: "Số điện thoại" }) as HTMLInputElement).value).toBe("0907777777");
      cleanup();
      vi.unstubAllGlobals();
      useNhapKhach.getState().xoaHet();
      window.localStorage.clear();
    }
  });

  it("giỏ nháp đơn web giữ khi quay lại và không một số tiền nào", async () => {
    await mo();
    fireEvent.click(screen.getByRole("button", { name: "Thêm Bánh cuốn" }));
    expect(coGia(useNhapKhach.getState())).toBe(false);
    cleanup();
    await mo();
    expect(screen.getByLabelText("Bánh cuốn: 1 trong giỏ")).toBeTruthy();
  });
});

describe("đơn web — nhắc canh (T-401)", () => {
  it("giỏ chưa có canh: ngăn Xem lại nhắc ngay đầu ngăn; Không lấy canh, tiếp tục thì vẫn đặt được, gửi một lần", async () => {
    const canh = menuMau.items[1];
    canh.item_name = "Canh bánh cuốn";
    try {
      const { goi } = await mo(() => donXong("pickup"));
      fireEvent.click(screen.getByRole("button", { name: "Thêm Bánh cuốn" }));
      fireEvent.click(screen.getByRole("button", { name: "Xem lại" }));
      expect(screen.getByText("Chưa chọn canh.")).toBeTruthy();
      const tiep = screen.getByRole("button", { name: "Không lấy canh, tiếp tục" }) as HTMLButtonElement;
      await waitFor(() => expect(tiep.disabled).toBe(false));
      fireEvent.click(tiep);
      fireEvent.click(screen.getByRole("radio", { name: "Đến lấy" }));
      fireEvent.change(screen.getByRole("textbox", { name: "Số điện thoại" }), { target: { value: "0907777777" } });
      fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-12-05T08:00" } });
      expect(guiDi(goi)).toHaveLength(0);
      await waitFor(() => expect(nutDat().disabled).toBe(false));
      fireEvent.click(nutDat());
      await waitFor(() => expect(guiDi(goi)).toHaveLength(1));
      expect(guiDi(goi)[0].path).toBe("/online-orders");
    } finally { canh.item_name = "Canh"; }
  });
});

describe("đơn web — khung chung với trang bàn (T-604)", () => {
  it("đầu màn, dải bước, ba dạng xem và thanh giỏ như trang bàn; không Wifi, không Theo dõi món; còn nút tim", async () => {
    await mo();
    expect(screen.getByRole("heading", { level: 1, name: "Đặt món" })).toBeTruthy();
    const buoc = () => [...screen.getByRole("list", { name: "Các bước đặt món", hidden: true }).querySelectorAll("li")].map((li) => [li.textContent, li.getAttribute("aria-current")]);
    expect(buoc()).toEqual([["1Chọn món", "step"], ["2Xem lại", null], ["3Nhận hàng", null]]);
    expect(screen.getByRole("group", { name: "Dạng xem menu" })).toBeTruthy();
    expect(screen.getByText("Giỏ đang trống")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Wifi" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Theo dõi món" })).toBeNull();
    expect(screen.getByRole("button", { name: "Thêm Bánh cuốn vào yêu thích" })).toBeTruthy();
    await moNhanHang();
    expect(buoc().map(([, dang]) => dang)).toEqual([null, null, "step"]);
  });

  it("thiếu gì nói nấy; Quay lại rồi Tiếp tục giữ nguyên chữ đã điền; đóng ngăn mở lại thì về bước Xem lại", async () => {
    await mo();
    await moNhanHang();
    expect(screen.getByText("Còn thiếu: cách nhận hàng, số điện thoại.")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Giao tận nơi" }));
    expect(screen.getByText("Còn thiếu: số điện thoại, địa chỉ giao.")).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Địa chỉ giao" }), { target: { value: "5 Lò Sũ" } });
    fireEvent.click(screen.getByRole("button", { name: "Quay lại" }));
    expect(screen.getByRole("dialog", { name: "Xem lại đơn" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    expect((screen.getByRole("textbox", { name: "Địa chỉ giao" }) as HTMLInputElement).value).toBe("5 Lò Sũ");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Xem lại" }));
    expect(screen.getByRole("dialog", { name: "Xem lại đơn" })).toBeTruthy();
  });

  it("cú chạm thứ hai của chạm đúp Tiếp tục không gửi đơn", async () => {
    const { goi } = await mo(() => donXong("pickup"));
    await dien("Đến lấy");
    fireEvent.change(screen.getByLabelText("Giờ cần hàng"), { target: { value: "2026-10-22T08:15" } });
    await waitFor(() => expect(nutDat().disabled).toBe(false));
    fireEvent.click(nutDat(), { detail: 2 });
    await new Promise((r) => setTimeout(r, 30));
    expect(guiDi(goi)).toHaveLength(0);
  });
});
