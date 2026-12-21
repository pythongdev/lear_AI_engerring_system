import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { TaiKhoanKhach } from "./tai-khoan";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/khach/tai-khoan" }));
afterEach(cleanup);
beforeEach(() => replace.mockReset());

type Profile = components["schemas"]["CustomerProfile"];
type DiaChi = components["schemas"]["DeliveryAddress"];
type Goi = { method: string; path: string; body: unknown };
type Reply = { status: number; body: unknown };
const profile: Profile = {
  customer_account_id: 1, display_name: "Nguyễn Thị Ngọc Lan", phone: "0912345678", email: "lan@gmail.com", pending_email: null,
  has_password: true, delivery_name: "Lan nhận", delivery_phone: "0987654321", delivery_address: "5 Lò Sũ",
};
const dc = (id: number, label: string, is_default = false): DiaChi => ({
  delivery_address_id: id, label, recipient_name: null, recipient_phone: "0912345678", address: `${id} Lò Sũ`, is_default, created_at: "2026-12-01T00:00:00Z",
});
const SO = [dc(1, "Nhà", true), dc(2, "Cơ quan")];
const ok = { status: 200, body: { status: "ok" } };
const SO_PATH = "/customer-accounts/current/delivery-addresses";
function mo(p: Profile = profile, so: DiaChi[] = SO, reply?: (g: Goi) => Reply | Promise<Reply> | undefined) {
  const calls: Goi[] = [];
  render(<ApiProvider fetch={async (req) => {
    const raw = await req.text();
    const g = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: raw ? JSON.parse(raw) : undefined };
    calls.push(g);
    const r = (reply && await reply(g)) ?? (g.method === "GET" ? { status: 200, body: g.path === SO_PATH ? { addresses: so } : p } : ok);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><TaiKhoanKhach /></ApiProvider>);
  return calls;
}
const ghi = (calls: Goi[]) => calls.filter((g) => g.method !== "GET");
const doc = (calls: Goi[], path: string) => calls.filter((g) => g.method === "GET" && g.path === path).length;
// Tìm trong ngăn đang mở: tiêu đề mục "Địa chỉ giao" của trang cũng là nhãn của một vùng.
const trongNgan = () => screen.queryByRole("dialog") ?? document.body;
function dien(label: string | RegExp, value: string) { fireEvent.change(within(trongNgan()).getByLabelText(label), { target: { value } }); }
const ngan = () => screen.getByRole("dialog");
const bam = (name: string | RegExp, trong: HTMLElement = ngan()) => fireEvent.click(within(trong).getByRole("button", { name }));

describe("TKK-03 thẻ danh tính và lối tắt", () => {
  it.each([
    ["  Nguyễn   Thị ngọc lan  ", "NL"], ["đặng ánh", "ĐÁ"], ["Lan", "L"], ["   ", "KH"], ["Khách thử (dev)", "KT"], ["(dev) 123", "KH"],
  ])("chữ cái đầu của %j là %s; không có đổi ảnh", async (display_name, initials) => {
    mo({ ...profile, display_name });
    const header = await screen.findByRole("region", { name: "Thông tin hồ sơ" });
    expect(within(header).getByText(initials).getAttribute("aria-hidden")).toBe("true");
    expect(within(header).getByRole("heading").textContent).toBe(display_name.trim() || "Khách hàng");
    expect(within(header).getByText("Đăng nhập bằng mật khẩu")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /ảnh/i })).toBeNull();
  });
  it("Của tôi có hai liên kết Đơn đã đặt · Yêu thích", async () => {
    mo();
    expect((await screen.findByRole("link", { name: /Đơn đã đặt/ })).getAttribute("href")).toBe("/khach/don");
    expect(screen.getByRole("link", { name: /Yêu thích/ }).getAttribute("href")).toBe("/khach/yeu-thich");
  });
});

describe("TKK-03 thông tin đăng nhập", () => {
  it("ba dòng hiện giá trị; thiếu số hiện Chưa có và nút Thêm", async () => {
    mo({ ...profile, phone: null });
    expect(await screen.findByRole("button", { name: `Sửa tên, hiện là ${profile.display_name}` })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Thêm số điện thoại" }).textContent).toContain("Chưa có");
    expect(screen.getByRole("button", { name: "Đổi Gmail, hiện là lan@gmail.com" })).toBeTruthy();
  });
  it("đổi tên không hỏi mật khẩu, gửi PUT display-name rồi đọc lại phiên", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: /Sửa tên/ }));
    expect(screen.queryByLabelText("Mật khẩu hiện tại")).toBeNull();
    dien("Tên của bạn", "  Ngọc  "); bam("Lưu tên");
    await screen.findByText("Đã lưu tên.");
    expect(ghi(calls)).toEqual([{ method: "PUT", path: "/customer-accounts/current/display-name", body: { display_name: "Ngọc" } }]);
    expect(doc(calls, "/customer-sessions/current")).toBe(2);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("đổi số thiếu mật khẩu không gọi cửa; trùng số và sai mật khẩu hiện dưới đúng ô", async () => {
    let lan = 0;
    const calls = mo(profile, SO, (g) => g.method === "PUT"
      ? (++lan === 1 ? { status: 409, body: { code: "phone_taken", field: "phone" } } : { status: 401, body: { code: "login_failed" } }) : undefined);
    fireEvent.click(await screen.findByRole("button", { name: /Đổi số điện thoại/ }));
    dien("Số điện thoại mới", "0987111222"); bam("Lưu số mới");
    expect(await screen.findByText("Gõ mật khẩu hiện tại.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
    dien("Mật khẩu hiện tại", "sai-mat-khau"); bam("Lưu số mới");
    expect(await screen.findByText("Số này đã có tài khoản khác dùng.")).toBeTruthy();
    expect(screen.getByLabelText("Số điện thoại mới").getAttribute("aria-invalid")).toBe("true");
    expect(ghi(calls)[0]).toEqual({ method: "PUT", path: "/customer-accounts/current/phone", body: { phone: "0987111222", current_password: "sai-mat-khau" } });
    bam("Lưu số mới");
    expect(await screen.findByText("Mật khẩu hiện tại chưa đúng.")).toBeTruthy();
    expect(screen.getByLabelText("Mật khẩu hiện tại").getAttribute("aria-invalid")).toBe("true");
  });
  it("hai lần bấm nhanh chỉ gửi một lời đổi Gmail; 202 báo đã gửi thư", async () => {
    let tra: (r: Reply) => void = () => {};
    const calls = mo(profile, SO, (g) => g.method === "PUT" ? new Promise<Reply>((r) => { tra = r; }) : undefined);
    fireEvent.click(await screen.findByRole("button", { name: /Đổi Gmail/ }));
    dien("Gmail mới", "moi@gmail.com"); dien("Mật khẩu hiện tại", "abcdefgh");
    const form = ngan().querySelector("form")!;
    fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toEqual({ email: "moi@gmail.com", current_password: "abcdefgh" });
    tra({ status: 202, body: { ...profile, pending_email: "moi@gmail.com" } });
    expect(await screen.findByText("Đã gửi thư xác nhận tới moi@gmail.com.")).toBeTruthy();
  });
  it("Gmail chờ hiện dưới dòng Gmail kèm Gửi lại thư; quá hạn mức báo thử lại sau", async () => {
    const calls = mo({ ...profile, pending_email: "moi@gmail.com" }, SO,
      (g) => g.method === "POST" ? { status: 429, body: { code: "verification_rate_limited" } } : undefined);
    const vung = await screen.findByRole("region", { name: "Xác nhận Gmail" });
    expect(vung.textContent).toContain("moi@gmail.com đang chờ xác nhận");
    expect(vung.textContent).toContain("vẫn đăng nhập bằng Gmail cũ");
    fireEvent.click(within(vung).getByRole("button", { name: "Gửi lại thư xác nhận" }));
    expect(await screen.findByText("Đã gửi nhiều lần, thử lại sau một giờ.")).toBeTruthy();
    expect(ghi(calls)).toEqual([{ method: "POST", path: "/customer-accounts/current/email-verification", body: undefined }]);
  });
  it("tài khoản Google: không có ô mật khẩu, chưa bấm Google thì báo, không gọi cửa", async () => {
    const calls = mo({ ...profile, has_password: false });
    expect((await screen.findByRole("region", { name: "Thông tin hồ sơ" })).textContent).toContain("Đăng nhập bằng Google");
    fireEvent.click(screen.getByRole("button", { name: /Đổi số điện thoại/ }));
    expect(screen.queryByLabelText("Mật khẩu hiện tại")).toBeNull();
    expect(within(ngan()).getByText("Tài khoản này tạo bằng Google nên không có mật khẩu.")).toBeTruthy();
    dien("Số điện thoại mới", "0987111222"); bam("Lưu số mới");
    expect(await screen.findByText("Bấm Xác nhận bằng Google trước khi lưu.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
  });
});

describe("TKK-03 sổ địa chỉ", () => {
  it("hiện n/5, nhãn Mặc định và nút Đặt mặc định ở địa chỉ khác", async () => {
    mo();
    expect(await screen.findByText("2/5 địa chỉ")).toBeTruthy();
    const nha = screen.getByRole("article", { name: "Địa chỉ Nhà" });
    expect(within(nha).getByText("Mặc định")).toBeTruthy();
    expect(within(nha).queryByRole("button", { name: /mặc định/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Đặt Cơ quan làm mặc định" })).toBeTruthy();
  });
  it("sổ trống hiện lời mời; thêm gửi POST đúng thân, tên người nhận trống thành null, rồi đọc lại sổ và phiên", async () => {
    const calls = mo(profile, []);
    expect(await screen.findByText("Chưa có địa chỉ nào")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Thêm địa chỉ" }));
    expect(within(ngan()).getByText("Địa chỉ đầu tiên tự thành địa chỉ mặc định.")).toBeTruthy();
    expect((within(trongNgan()).getByLabelText("Số điện thoại người nhận") as HTMLInputElement).value).toBe("0912345678");
    bam("Thêm địa chỉ");
    expect(await screen.findByText("Đặt một tên gợi nhớ.")).toBeTruthy();
    expect(screen.getByText("Gõ địa chỉ giao.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
    dien("Tên gợi nhớ", " Nhà "); dien("Địa chỉ giao", "12 Hào Nam"); bam("Thêm địa chỉ");
    await screen.findByText("Đã thêm địa chỉ Nhà.");
    expect(ghi(calls)).toEqual([{ method: "POST", path: SO_PATH, body: { label: "Nhà", recipient_name: null, recipient_phone: "0912345678", address: "12 Hào Nam" } }]);
    expect(doc(calls, SO_PATH)).toBe(2);
    expect(doc(calls, "/customer-sessions/current")).toBe(2);
  });
  it("đủ 5 thì nút Thêm khoá kèm lời", async () => {
    mo(profile, [1, 2, 3, 4, 5].map((i) => dc(i, `Chỗ ${i}`, i === 1)));
    const them = await screen.findByRole("button", { name: "Thêm địa chỉ" });
    expect(them.hasAttribute("disabled")).toBe(true);
    expect(them.getAttribute("aria-describedby")).toBe("tk-them-goi-y");
    expect(document.getElementById("tk-them-goi-y")!.textContent).toBe("Đã đủ 5 địa chỉ. Bỏ bớt một địa chỉ để thêm địa chỉ mới.");
  });
  it("sửa điền sẵn rồi PUT; lỗi field gắn vào ô", async () => {
    const calls = mo(profile, SO, (g) => g.method === "PUT"
      ? { status: 400, body: { code: "identifier_invalid", field: "recipient_phone" } } : undefined);
    fireEvent.click(await screen.findByRole("button", { name: "Sửa địa chỉ Cơ quan" }));
    expect((screen.getByLabelText("Tên gợi nhớ") as HTMLInputElement).value).toBe("Cơ quan");
    dien("Số điện thoại người nhận", "12"); bam("Lưu địa chỉ");
    await waitFor(() => expect(within(trongNgan()).getByLabelText("Số điện thoại người nhận").getAttribute("aria-invalid")).toBe("true"));
    expect(ghi(calls)[0]).toMatchObject({ method: "PUT", path: `${SO_PATH}/2`, body: { label: "Cơ quan", recipient_phone: "12" } });
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
  it("bỏ địa chỉ hỏi lại kèm tên; Giữ không gọi cửa, Bỏ gọi removal", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Sửa địa chỉ Nhà" }));
    bam("Bỏ địa chỉ này");
    const hoi = await screen.findByRole("alertdialog");
    expect(within(hoi).getByText("Bỏ địa chỉ “Nhà”?")).toBeTruthy();
    expect(within(hoi).getByText(/địa chỉ thêm sớm nhất còn lại thành mặc định/)).toBeTruthy();
    bam("Giữ địa chỉ", hoi);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(ghi(calls)).toHaveLength(0);
    bam("Bỏ địa chỉ này"); bam("Bỏ địa chỉ", await screen.findByRole("alertdialog"));
    await screen.findByText("Đã bỏ địa chỉ Nhà.");
    expect(ghi(calls)).toEqual([{ method: "POST", path: `${SO_PATH}/1/removal`, body: undefined }]);
  });
  it("đặt mặc định gọi một lần rồi đọc lại sổ", async () => {
    const calls = mo();
    const nut = await screen.findByRole("button", { name: "Đặt Cơ quan làm mặc định" });
    fireEvent.click(nut); fireEvent.click(nut);
    await screen.findByText("Cơ quan là địa chỉ mặc định.");
    expect(ghi(calls)).toEqual([{ method: "POST", path: `${SO_PATH}/2/default`, body: undefined }]);
    expect(doc(calls, SO_PATH)).toBe(2);
  });
  it("đọc sổ lỗi hiện lỗi kèm Đọc lại, phần khác vẫn hiện", async () => {
    mo(profile, SO, (g) => g.method === "GET" && g.path === SO_PATH ? { status: 500, body: {} } : undefined);
    expect(await screen.findByRole("button", { name: "Đọc lại" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Sửa tên/ })).toBeTruthy();
  });
});

describe("TKK-03 bảo mật và xoá tài khoản", () => {
  it("tài khoản Google không có dòng Đổi mật khẩu (chủ repo 2026-12-21)", async () => {
    mo({ ...profile, has_password: false });
    await screen.findByRole("button", { name: "Đăng xuất" });
    expect(screen.queryByRole("button", { name: /Đổi mật khẩu/ })).toBeNull();
  });
  it("đổi mật khẩu kiểm 8 ký tự trên máy, gửi PUT rồi giữ phiên", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: /Đổi mật khẩu/ }));
    dien("Mật khẩu hiện tại", "abcdefgh"); dien("Mật khẩu mới", "1234"); bam("Đổi mật khẩu");
    expect(await screen.findByText("Mật khẩu mới cần ít nhất 8 ký tự.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
    dien("Mật khẩu mới", "12345678"); bam("Đổi mật khẩu");
    await screen.findByText(/Các máy khác đã được đăng xuất/);
    expect(ghi(calls)).toEqual([{ method: "PUT", path: "/customer-accounts/current/password", body: { current_password: "abcdefgh", new_password: "12345678" } }]);
    expect(replace).not.toHaveBeenCalled();
  });
  it("nút hiện mật khẩu đổi kiểu ô và nhãn", async () => {
    mo();
    fireEvent.click(await screen.findByRole("button", { name: /Đổi mật khẩu/ }));
    const o = screen.getByLabelText("Mật khẩu hiện tại");
    expect(o.getAttribute("type")).toBe("password");
    fireEvent.click(within(ngan()).getAllByRole("button", { name: "Hiện mật khẩu" })[0]);
    expect(o.getAttribute("type")).toBe("text");
    expect(within(ngan()).getByRole("button", { name: "Ẩn mật khẩu" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("đăng xuất hỏi lại; Ở lại không gọi cửa", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));
    const hoi = await screen.findByRole("alertdialog");
    expect(within(hoi).getByText("Đăng xuất khỏi máy này?")).toBeTruthy();
    bam("Ở lại", hoi);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(ghi(calls)).toHaveLength(0);
  });
  it("xoá tài khoản: thiếu Tôi hiểu và mật khẩu thì báo; đủ thì hỏi lại, POST deletion rồi về đăng nhập", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: /Xoá tài khoản/ }));
    expect(within(ngan()).getByText(/tài khoản mới bắt đầu trống/)).toBeTruthy();
    bam("Xoá tài khoản");
    expect(await screen.findByText("Đánh dấu ô Tôi hiểu trước khi xoá.")).toBeTruthy();
    expect(screen.getByText("Gõ mật khẩu hiện tại.")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /Tôi hiểu/ })); dien("Mật khẩu hiện tại", "abcdefgh");
    bam("Xoá tài khoản");
    const hoi = await screen.findByRole("alertdialog");
    expect(within(hoi).getByText("Xoá hẳn tài khoản?")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(0);
    bam("Xoá tài khoản", hoi);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/dang-nhap"));
    expect(ghi(calls)).toEqual([{ method: "POST", path: "/customer-accounts/current/deletion", body: { current_password: "abcdefgh" } }]);
  });
  it("xoá sai mật khẩu quay về ngăn, lỗi dưới ô mật khẩu, không chuyển trang", async () => {
    mo(profile, SO, (g) => g.method === "POST" ? { status: 401, body: { code: "login_failed" } } : undefined);
    fireEvent.click(await screen.findByRole("button", { name: /Xoá tài khoản/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Tôi hiểu/ })); dien("Mật khẩu hiện tại", "sai-mat-khau");
    bam("Xoá tài khoản"); bam("Xoá tài khoản", await screen.findByRole("alertdialog"));
    expect(await screen.findByText("Mật khẩu hiện tại chưa đúng.")).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("TKK-03 đọc phiên", () => {
  it("401 khi đọc chuyển đăng nhập", async () => {
    mo(profile, SO, (g) => g.method === "GET" ? { status: 401, body: { code: "unauthenticated" } } : undefined);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/dang-nhap"));
  });
});
