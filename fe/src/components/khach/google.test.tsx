import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { DangNhapKhach } from "./dang-nhap";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("next/script", () => ({ default: () => null }));
let callback: (response: { credential: string }) => void;
const initialize = vi.fn((options) => { callback = options.callback; });
const renderButton = vi.fn((element: HTMLElement) => { element.textContent = "Tiếp tục với Google"; });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "client-test");
  window.google = { accounts: { id: { initialize, renderButton } } };
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); delete window.google; });
function mo(status = 201, dangKy = false) {
  const calls: { path: string; method: string; body: unknown }[] = [];
  render(<ApiProvider fetch={async (request) => {
    calls.push({ path: new URL(request.url).pathname, method: request.method, body: await request.json() });
    return new Response(JSON.stringify(status === 201 ? {
      customer_account_id: 1, display_name: "Lan", email: "lan@gmail.com", phone: null,
      delivery_name: null, delivery_phone: null, delivery_address: null,
    } : { code: "email_taken" }), { status, headers: { "content-type": "application/json" } });
  }}><DangNhapKhach dangKy={dangKy} /></ApiProvider>);
  return calls;
}
describe("T-267 Google cho khách", () => {
  it("không Client ID thì không vẽ nút hoặc dòng ngăn", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", ""); mo();
    expect(screen.queryByLabelText("Tiếp tục với Google")).toBeNull();
    expect(screen.queryByText("hoặc")).toBeNull(); expect(initialize).not.toHaveBeenCalled();
  });
  it.each([false, true])("callback gửi credential và chuyển tài khoản, đăng ký=%s", async (dangKy) => {
    const calls = mo(201, dangKy);
    expect(initialize).toHaveBeenCalledWith({ client_id: "client-test", callback: expect.any(Function) });
    expect(renderButton).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ text: "continue_with", locale: "vi" }));
    await act(async () => { callback({ credential: "signed-google-token" }); });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/khach/tai-khoan"));
    expect(calls).toEqual([{ path: "/api/customer-sessions/google", method: "POST", body: { credential: "signed-google-token" } }]);
  });
  it("email_taken hướng dẫn dùng mật khẩu", async () => {
    mo(409);
    await act(async () => { callback({ credential: "token" }); });
    expect(await screen.findByText("Gmail này đã có tài khoản đặt bằng mật khẩu. Hãy đăng nhập bằng mật khẩu.")).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("T-278 nối Google vào tài khoản khách đã đăng nhập", () => {
  it("gửi credential tới cửa liên kết, không mở lại phiên hoặc chuyển trang", async () => {
    const { TaiKhoanKhach } = await import("./tai-khoan");
    const calls: { method: string; path: string; body: unknown }[] = [];
    const profile = { customer_account_id: 8, display_name: "Lan", phone: null, email: "lan@gmail.com", pending_email: null, delivery_name: null, delivery_phone: null, delivery_address: null };
    render(<ApiProvider fetch={async (request) => {
      const body = await request.text();
      calls.push({ method: request.method, path: new URL(request.url).pathname, body: body ? JSON.parse(body) : null });
      return new Response(JSON.stringify(profile), { status: 200, headers: { "content-type": "application/json" } });
    }}><TaiKhoanKhach /></ApiProvider>);
    await screen.findByRole("region", { name: "Liên kết Google" });
    await waitFor(() => expect(initialize).toHaveBeenCalled());
    await act(async () => { callback({ credential: "link-token" }); });
    expect(await screen.findByText("Đã liên kết Google với tài khoản của bạn.")).toBeTruthy();
    expect(calls.filter((c) => c.method === "POST")).toEqual([{ method: "POST", path: "/api/customer-accounts/current/google-link", body: { credential: "link-token" } }]);
    expect(replace).not.toHaveBeenCalled();
  });
  it("Gmail đang chờ xác nhận thì chưa cho nối Google", async () => {
    const { TaiKhoanKhach } = await import("./tai-khoan");
    render(<ApiProvider fetch={async () => new Response(JSON.stringify({ customer_account_id: 8, display_name: "Lan", phone: null, email: null, pending_email: "lan@gmail.com", delivery_name: null, delivery_phone: null, delivery_address: null }), { status: 200, headers: { "content-type": "application/json" } })}><TaiKhoanKhach /></ApiProvider>);
    expect(await screen.findByText(/Xác nhận Gmail trước khi liên kết Google/)).toBeTruthy();
    expect(initialize).not.toHaveBeenCalled();
  });
});
