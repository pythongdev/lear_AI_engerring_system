import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNhapKhach } from "@/lib/nhap-khach";
import { ApiProvider } from "@/lib/api/provider";
import { DangNhapKhach } from "@/components/khach/dang-nhap";
import { TaiKhoanKhach } from "@/components/khach/tai-khoan";
import { DonKhach } from "@/components/khach/don";
import { CAU_GUI_KHACH, QuenMatKhauKhach, DatLaiMatKhauKhach } from "@/components/khach/quen-mat-khau";
import type { ReactElement } from "react";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/khach/tai-khoan", useSearchParams: () => new URLSearchParams("token=ma-trong-thu") }));
afterEach(() => { cleanup(); useNhapKhach.getState().xoaHet(); }); beforeEach(() => replace.mockReset());
const profile = { customer_account_id: 1, display_name: "Lan", phone: null, email: "lan@gmail.com", delivery_name: "Lan nhận", delivery_phone: "0912345678", delivery_address: "5 Lò Sũ" };
type Goi = { method: string; path: string; query: URLSearchParams; body: unknown };
function mo(ui: ReactElement, reply: (g: Goi) => { status: number; body: unknown }) {
  const calls: Goi[] = [];
  render(<ApiProvider fetch={async (req) => {
    const url = new URL(req.url); const raw = await req.text();
    const g = { method: req.method, path: url.pathname.replace(/^\/api/, ""), query: url.searchParams, body: raw ? JSON.parse(raw) : undefined };
    calls.push(g); const r = reply(g);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{ui}</ApiProvider>);
  return calls;
}
function dien(label: string | RegExp, value: string) { fireEvent.change(screen.getByLabelText(label), { target: { value } }); }
const ok = { status: 200, body: { status: "ok" } };
const unauthorized = { status: 401, body: { code: "unauthenticated" } };

describe("T-265 tài khoản khách", () => {
  it("đăng ký mở phiên rồi chuyển /khach/tai-khoan", async () => {
    useNhapKhach.setState({ gio: { "qr:ban-1": [{ menu_item_id: 2, quantity: 1, option_ids: [] }] } });
    const nhapQR = useNhapKhach.getState().gio["qr:ban-1"];
    const calls = mo(<DangNhapKhach dangKy />, () => ({ status: 201, body: profile }));
    dien("Tên", "Lan"); dien("Số điện thoại", "0912 345 678"); dien(/Mật khẩu/, "abcdefgh");
    fireEvent.click(screen.getByRole("button", { name: "Đăng ký" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/tai-khoan"));
    expect(useNhapKhach.getState().gio["qr:ban-1"]).toEqual(nhapQR);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ method: "POST", path: "/customer-accounts", body: { display_name: "Lan", phone: "0912 345 678", email: "", password: "abcdefgh" } });
  });
  it("đăng ký thiếu cả số và thư không gọi API", async () => {
    const calls = mo(<DangNhapKhach dangKy />, () => ok);
    dien("Tên", "Lan"); dien(/Mật khẩu/, "abcdefgh"); fireEvent.click(screen.getByRole("button", { name: "Đăng ký" }));
    expect(await screen.findByText("Nhập số điện thoại hoặc Gmail.")).toBeTruthy(); expect(calls).toHaveLength(0);
  });
  it("đăng nhập gửi nguyên định danh qua cửa khách", async () => {
    const calls = mo(<DangNhapKhach />, () => ({ status: 201, body: profile }));
    dien("Số điện thoại hoặc Gmail", " 0912 345 678 "); dien("Mật khẩu", "abcdefgh");
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/tai-khoan"));
    expect(calls[0]).toMatchObject({ path: "/customer-sessions", body: { identifier: " 0912 345 678 ", password: "abcdefgh" } });
  });
  it("tài khoản khi 401 chuyển /khach/dang-nhap, không lộ hồ sơ", async () => {
    mo(<TaiKhoanKhach />, () => unauthorized);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/dang-nhap"));
    expect(screen.queryByLabelText("Tên người nhận")).toBeNull();
  });
  it("sửa và xoá bộ giao gửi PUT; đọc lại sau ghi", async () => {
    let current = { ...profile }; let reads = 0;
    const calls = mo(<TaiKhoanKhach />, (g) => {
      if (g.method === "GET") { reads++; return { status: 200, body: current }; }
      current = { ...current, ...(g.body as object) }; return ok;
    });
    fireEvent.click(await screen.findByRole("button", { name: "Cập nhật thông tin" }));
    await screen.findByLabelText("Tên người nhận");
    expect(screen.getByText("Số điện thoại: Chưa có")).toBeTruthy();
    dien("Tên người nhận", "Ngọc"); fireEvent.click(screen.getByRole("button", { name: "Lưu thông tin giao" }));
    await screen.findByText("Đã lưu thông tin giao."); expect(reads).toBe(2);
    expect(calls[1]).toMatchObject({ method: "PUT", path: "/customer-accounts/current/delivery-profile", body: { delivery_name: "Ngọc", delivery_phone: "0912345678", delivery_address: "5 Lò Sũ" } });
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật thông tin" }));
    for (const label of ["Tên người nhận", "Số điện thoại người nhận", "Địa chỉ giao"]) dien(label, "");
    fireEvent.click(screen.getByRole("button", { name: "Lưu thông tin giao" }));
    await waitFor(() => expect(reads).toBe(3));
    expect(calls.filter((g) => g.method === "PUT")[1].body).toEqual({ delivery_name: "", delivery_phone: "", delivery_address: "" });
  });
  it("đổi mật khẩu giữ phiên, đăng xuất kết thúc phiên khách", async () => {
    const calls = mo(<TaiKhoanKhach />, (g) => g.method === "GET" ? { status: 200, body: profile } : ok);
    fireEvent.click(await screen.findByRole("button", { name: "Đổi mật khẩu" }));
    await screen.findByLabelText("Mật khẩu hiện tại"); dien("Mật khẩu hiện tại", "abcdefgh"); dien(/Mật khẩu mới/, "12345678");
    fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));
    await screen.findByText(/Các phiên khác đã kết thúc/);
    expect(replace).not.toHaveBeenCalled();
    expect(calls.find((g) => g.method === "PUT")).toMatchObject({ path: "/customer-accounts/current/password", body: { current_password: "abcdefgh", new_password: "12345678" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/dang-nhap"));
    expect(calls.some((g) => g.path === "/customer-sessions/current/end" && g.method === "POST")).toBe(true);
  });
  it("PUT hồ sơ hết phiên cũng chuyển đăng nhập", async () => {
    mo(<TaiKhoanKhach />, (g) => g.method === "GET" ? { status: 200, body: profile } : unauthorized);
    fireEvent.click(await screen.findByRole("button", { name: "Cập nhật thông tin" }));
    await screen.findByLabelText("Tên người nhận"); fireEvent.click(screen.getByRole("button", { name: "Lưu thông tin giao" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/dang-nhap"));
  });
  it("lịch sử hiện trang đầu, Xem thêm gửi next_before_id, null ẩn nút", async () => {
    const order = (id: number) => ({ sales_order_id: id, created_at: "2026-10-28T01:00:00Z", channel_code: "delivery", status: "pending_confirmation", total_vnd: 12345,
      lines: [{ item_name: "Canh", quantity: 2, unit_price_vnd: 6000, line_total_vnd: 12345, options: [], components: [] }], orders_ahead: null });
    const calls = mo(<DonKhach />, (g) => ({ status: 200, body: { orders: [order(g.query.has("before_id") ? 8 : 9)], next_before_id: g.query.has("before_id") ? null : 9 } }));
    // DKL-07: đơn đang theo dõi bày thành khối (Món bạn đã đặt), các đơn khác là dòng; Xem thêm đổi chữ thành Xem tất cả đơn đã đặt.
    const dangTheoDoi = await screen.findByRole("region", { name: "Đơn 9" });
    expect(within(dangTheoDoi).getByText("Tổng").parentElement!.textContent).toContain("12.345đ");
    expect(within(dangTheoDoi).getByRole("heading", { name: "Canh" }).closest('[data-component="DongMonDaDat"]')!.textContent).toMatch(/Số lượng\s*2/);
    fireEvent.click(screen.getByRole("button", { name: "Xem tất cả đơn đã đặt" }));
    await screen.findByRole("button", { name: "Theo dõi đơn #8" });
    expect(calls[1].query.get("before_id")).toBe("9"); expect(screen.queryByRole("button", { name: "Xem tất cả đơn đã đặt" })).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Theo dõi đơn #/ }).map((n) => n.getAttribute("aria-label"))).toEqual(["Theo dõi đơn #9", "Theo dõi đơn #8"]);
  });
  describe("T-403 đơn trên máy khi chưa đăng nhập (ADR-151)", () => {
    const MA1 = "11111111-1111-4111-8111-111111111111", MA2 = "22222222-2222-4222-8222-222222222222";
    const donMay = { sales_order_id: 7, created_at: "2026-12-05T01:00:00Z", channel_code: "pickup", status: "pending_confirmation", total_vnd: 41000,
      lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }], orders_ahead: null };
    beforeEach(() => window.localStorage.clear());
    it("401 có mã trên máy: tra bằng mã, hiện đơn, không chuyển đăng nhập", async () => {
      window.localStorage.setItem("don-tren-may", JSON.stringify([MA2, MA1]));
      const calls = mo(<DonKhach />, (g) => g.path === "/online-orders/lookup" ? { status: 200, body: { orders: [donMay] } } : unauthorized);
      expect(await screen.findByRole("region", { name: "Đơn 7" })).toBeTruthy();
      expect(within(screen.getByRole("region", { name: "Lượt của bạn" })).getByText(/Đến lấy ·/)).toBeTruthy(); // DKL-07: kênh và trạng thái ở thẻ lượt
      expect(within(screen.getByRole("region", { name: "Lượt của bạn" })).getByText("Chờ xác nhận")).toBeTruthy();
      expect(screen.getByText("Đơn đặt trên máy này")).toBeTruthy(); // DKL-08: chữ báo theo bản thiết kế
      expect(screen.getByRole("link", { name: "Đăng nhập" }).getAttribute("href")).toBe("/khach/dang-nhap");
      const tra = calls.filter((g) => g.path === "/online-orders/lookup");
      expect(tra).toHaveLength(1);
      expect(tra[0]).toMatchObject({ method: "POST", body: { submission_codes: [MA2, MA1] } });
      expect(replace).not.toHaveBeenCalled();
      expect(screen.queryByRole("button", { name: "Xem thêm" })).toBeNull();
    });
    it("401 không mã: câu báo rỗng, không gọi cửa tra, không chuyển đăng nhập", async () => {
      const calls = mo(<DonKhach />, () => unauthorized);
      expect(await screen.findByRole("heading", { name: "Bạn chưa có đơn nào" })).toBeTruthy(); // DKL-08: trạng thái rỗng
      expect(calls.some((g) => g.path === "/online-orders/lookup")).toBe(false);
      expect(replace).not.toHaveBeenCalled();
    });
    it("cửa tra lỗi: báo lỗi kèm Đọc lại, Đọc lại gọi tra lần nữa", async () => {
      window.localStorage.setItem("don-tren-may", JSON.stringify([MA1]));
      let lan = 0;
      const calls = mo(<DonKhach />, (g) => g.path !== "/online-orders/lookup" ? unauthorized
        : ++lan === 1 ? { status: 500, body: { code: "internal" } } : { status: 200, body: { orders: [donMay] } });
      fireEvent.click(await screen.findByRole("button", { name: "Đọc lại ngay" })); // DKL-08
      expect(await screen.findByRole("region", { name: "Đơn 7" })).toBeTruthy();
      expect(calls.filter((g) => g.path === "/online-orders/lookup")).toHaveLength(2);
    });
  });
  describe("T-464 lượt gọi tại bàn qua QR, không cần đăng nhập", () => {
    const luot = { round_no: 1, created_at: "2026-12-11T09:00:00Z", status: "in_kitchen", total_vnd: 41000,
      lines: [{ item_name: "Bánh cuốn", quantity: 1, unit_price_vnd: 41000, line_total_vnd: 41000, options: [], components: [] }] };
    const tienDo = (session: unknown) => ({ status: 200, body: { table_label: "3", read_at: "2026-12-11T09:01:00Z", session } });
    beforeEach(() => window.localStorage.clear());
    it("401, máy có mã bàn, phiên bàn có lượt: hiện khối Gọi tại bàn với trạng thái và link theo dõi", async () => {
      window.localStorage.setItem("ban-tren-may", "ma-3");
      const calls = mo(<DonKhach />, (g) => g.path === "/qr-codes/ma-3/progress"
        ? tienDo({ tables: ["3"], items: [], rounds: [luot], lines_total_vnd: 41000 }) : unauthorized);
      const khoi = await screen.findByRole("region", { name: "Gọi tại bàn" });
      expect(within(khoi).getByText("Gọi tại bàn 3")).toBeTruthy();
      expect(within(khoi).getByLabelText("Lượt 1").textContent).toMatch(/Lượt 1 · 16:00 · Bếp đang làm/);
      expect(within(khoi).getByRole("link", { name: "Theo dõi món" }).getAttribute("href")).toBe("/ban/ma-3/theo-doi");
      expect(calls.filter((g) => g.path === "/qr-codes/ma-3/progress")[0]).toMatchObject({ method: "GET" });
      expect(replace).not.toHaveBeenCalled();
      expect(within(khoi).queryByText(/Quán chưa xác nhận lượt gọi/)).toBeNull();
    });
    it("T-466: lượt chờ quầy duyệt hiện nhãn Quán chưa xác nhận và câu báo", async () => {
      window.localStorage.setItem("ban-tren-may", "ma-2");
      mo(<DonKhach />, (g) => g.path === "/qr-codes/ma-2/progress"
        ? tienDo({ tables: ["2"], items: [], rounds: [{ ...luot, status: "awaiting_counter" }], lines_total_vnd: 0 }) : unauthorized);
      const khoi = await screen.findByRole("region", { name: "Gọi tại bàn" });
      expect(within(khoi).getByLabelText("Lượt 1").textContent).toMatch(/Lượt 1 · 16:00 · Quán chưa xác nhận/);
      expect(within(khoi).getByText(/Quán chưa xác nhận lượt gọi của bàn/).getAttribute("role")).toBe("status");
    });
    it("phiên bàn đã đóng (session null): không hiện khối", async () => {
      window.localStorage.setItem("ban-tren-may", "ma-3");
      const calls = mo(<DonKhach />, (g) => g.path === "/qr-codes/ma-3/progress" ? tienDo(null) : unauthorized);
      expect(await screen.findByRole("heading", { name: "Bạn chưa có đơn nào" })).toBeTruthy(); // DKL-08: trạng thái rỗng
      await waitFor(() => expect(calls.some((g) => g.path === "/qr-codes/ma-3/progress")).toBe(true));
      expect(screen.queryByRole("region", { name: "Gọi tại bàn" })).toBeNull();
    });
  });
  it("quên mật khẩu báo rõ tài khoản chỉ có số; luôn cùng câu sau gửi", async () => {
    const calls = mo(<QuenMatKhauKhach />, () => ({ status: 202, body: { status: "ok" } }));
    expect(screen.getByText("Tài khoản chỉ có số điện thoại hiện chưa có cách lấy lại mật khẩu.")).toBeTruthy();
    for (const email of ["co@gmail.com", "khong@gmail.com"]) {
      dien("Gmail của tài khoản", email); fireEvent.click(screen.getByRole("button", { name: "Gửi mã đặt lại" }));
      expect(await screen.findByText(CAU_GUI_KHACH)).toBeTruthy();
      await waitFor(() => expect((screen.getByRole("button", { name: "Gửi mã đặt lại" }) as HTMLButtonElement).disabled).toBe(false));
    }
    expect(calls.every((g) => g.path === "/customer-password-reset-requests")).toBe(true);
  });
  it("đặt lại lấy token từ đường dẫn và gửi mật khẩu mới", async () => {
    const calls = mo(<DatLaiMatKhauKhach />, () => ok);
    expect((screen.getByLabelText("Mã đặt lại") as HTMLInputElement).value).toBe("ma-trong-thu");
    dien(/Mật khẩu mới/, "abcdefgh"); fireEvent.click(screen.getByRole("button", { name: "Đặt mật khẩu mới" }));
    await screen.findByText(/Mọi phiên cũ đã kết thúc/);
    expect(calls[0]).toMatchObject({ path: "/customer-password-resets", method: "POST", body: { token: "ma-trong-thu", new_password: "abcdefgh" } });
  });
});

it("T-265 lỗi có field gắn đúng ô; đăng nhập sai không chuyển trang", async () => {
  mo(<DangNhapKhach />, () => ({ status: 401, body: { code: "login_failed", field: "identifier" } }));
  dien("Số điện thoại hoặc Gmail", "0912345678"); dien("Mật khẩu", "abcdefgh");
  fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
  await waitFor(() => expect(screen.getByLabelText("Số điện thoại hoặc Gmail").getAttribute("aria-invalid")).toBe("true"));
  expect(replace).not.toHaveBeenCalled();
});
it("T-265 gửi hai lần chỉ một lệnh đang bay; mất phản hồi không gửi lại ngầm", async () => {
  let reject!: (reason: Error) => void;
  const fetch = vi.fn(() => new Promise<Response>((_resolve, no) => { reject = no; }));
  render(<ApiProvider fetch={fetch}><DangNhapKhach /></ApiProvider>);
  dien("Số điện thoại hoặc Gmail", "0912345678"); dien("Mật khẩu", "abcdefgh");
  const form = screen.getByRole("button", { name: "Đăng nhập" }).closest("form")!;
  fireEvent.submit(form); fireEvent.submit(form);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  reject(new Error("offline"));
  expect((await screen.findByRole("alert")).textContent).toContain("chưa rõ yêu cầu đã tới chưa");
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("T-484 đăng nhập và đăng ký giữ liên kết chuyển trang, chữ dẫn và một lần gọi", () => {
  const calls = mo(<DangNhapKhach />, () => ok);
  const nav = screen.getByRole("navigation", { name: "Tài khoản" });
  expect(within(nav).getByRole("link", { name: "Đăng ký tài khoản" }).getAttribute("href")).toBe("/khach/dang-ky");
  expect(within(nav).getByRole("link", { name: "Quên mật khẩu" }).getAttribute("href")).toBe("/khach/quen-mat-khau");
  expect(within(screen.getByRole("list", { name: "Lợi ích khi có tài khoản" })).getAllByRole("listitem").map((li) => li.textContent))
    .toEqual(["Nhớ thông tin giao", "Xem lại đơn đã đặt"]);
  expect(screen.getByText("Bạn vẫn có thể đặt món khi chưa đăng nhập.")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "Đăng nhập" })).getByRole("button", { name: "Đăng nhập" })).toBeTruthy();
  expect(calls).toHaveLength(0);
  cleanup();
  mo(<DangNhapKhach dangKy />, () => ok);
  expect(screen.getByRole("link", { name: "Đã có tài khoản — đăng nhập" }).getAttribute("href")).toBe("/khach/dang-nhap");
  expect(within(screen.getByRole("region", { name: "Đăng ký" })).getByText("Khai ít nhất số điện thoại hoặc Gmail.")).toBeTruthy();
});
it("T-495 đăng ký: số điện thoại và Gmail thành một nhóm trước nút gửi; Hiện mật khẩu đổi type, thân lệnh không đổi", async () => {
  const calls = mo(<DangNhapKhach dangKy />, () => ({ status: 201, body: profile }));
  const nhom = screen.getByRole("group", { name: "Khai ít nhất số điện thoại hoặc Gmail." });
  expect(within(nhom).getByLabelText("Số điện thoại")).toBeTruthy();
  expect(within(nhom).getByLabelText("Gmail")).toBeTruthy();
  const nut = screen.getByRole("button", { name: "Đăng ký" });
  expect(nhom.compareDocumentPosition(nut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const mk = screen.getByLabelText(/Mật khẩu/) as HTMLInputElement;
  expect(mk.type).toBe("password");
  fireEvent.click(screen.getByRole("checkbox", { name: "Hiện mật khẩu" }));
  expect(mk.type).toBe("text");
  fireEvent.click(screen.getByRole("checkbox", { name: "Hiện mật khẩu" }));
  expect(mk.type).toBe("password");
  dien("Tên", "Lan"); dien("Gmail", "lan@gmail.com"); dien(/Mật khẩu/, "abcdefgh");
  fireEvent.click(nut);
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(calls[0]).toMatchObject({ path: "/customer-accounts", body: { display_name: "Lan", phone: "", email: "lan@gmail.com", password: "abcdefgh" } });
});
