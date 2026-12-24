import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FormDangNhap } from "./form-dang-nhap";
import { voiBackend } from "./test-utils";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("next/script", () => ({ default: () => null }));
let callback: (response: { credential: string }) => Promise<void>;
const initialize = vi.fn((options) => { callback = options.callback; });
const renderButton = vi.fn((element: HTMLElement) => { element.textContent = "Tiếp tục với Google"; });
const worker = { space: "nguoi_lam", person_id: 7, display_name: "Lan", role_code: "quay", is_owner: false, must_change_password: false, counter_duty_id: 0 };
const customer = { space: "khach", customer_account_id: 5, display_name: "Mai", phone: null, email: "mai@gmail.com", pending_email: null, delivery_name: null, delivery_phone: null, delivery_address: null };
beforeEach(() => {
  vi.clearAllMocks(); vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "test-client");
  window.google = { accounts: { id: { initialize, renderButton } } };
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); delete window.google; });

describe("T-278 đăng nhập Google chung", () => {
  it("chưa cấu hình thì nói rõ, giữ form mật khẩu, không vẽ Google giả", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    voiBackend(<FormDangNhap />, () => ({ status: 500 }));
    expect(screen.getByText(/Đăng nhập Google chưa được bật/)).toBeTruthy();
    expect(screen.getByLabelText("Mật khẩu")).toBeTruthy();
    expect(initialize).not.toHaveBeenCalled();
  });
  it.each([
    [worker, "/quay"],
    [{ ...worker, must_change_password: true }, "/doi-mat-khau"],
    [{ ...worker, is_owner: true, role_code: "owner" }, "/chu-quan"],
    [customer, "/khach/tai-khoan"],
  ])("đi đúng không gian/khung %j", async (response, destination) => {
    const calls = voiBackend(<FormDangNhap />, () => ({ status: 201, body: response }));
    expect(initialize).toHaveBeenCalled();
    await act(async () => { await callback({ credential: "signed-token" }); });
    await waitFor(() => expect(replace).toHaveBeenCalledWith(destination));
    expect(calls).toEqual([{ path: "/sessions/google", method: "POST", body: { credential: "signed-token", tai_quay: false } }]);
  });
  it("Google đọc giá trị tại quầy mới nhất và chặn callback trùng khi đang gửi", async () => {
    let release: (() => void) | undefined;
    const calls: unknown[] = [];
    const { ApiProvider } = await import("@/lib/api/provider");
    const { render } = await import("@testing-library/react");
    render(<ApiProvider fetch={async (r) => {
      calls.push(await r.json()); await new Promise<void>((resolve) => { release = resolve; });
      return new Response(JSON.stringify(worker), { status: 201, headers: { "content-type": "application/json" } });
    }}><FormDangNhap /></ApiProvider>);
    fireEvent.click(screen.getByLabelText(/Đăng nhập tại quầy/));
    let first: Promise<void>;
    await act(async () => { first = callback({ credential: "signed-token" }); });
    await waitFor(() => expect(calls).toHaveLength(1));
    await act(async () => { await callback({ credential: "duplicate-token" }); });
    expect(calls).toEqual([{ credential: "signed-token", tai_quay: true }]);
    await act(async () => { release?.(); await first; });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/quay"));
  });
  it("Google bị từ chối không chuyển trang và không tự thử lại", async () => {
    const calls = voiBackend(<FormDangNhap />, () => ({ status: 403, body: { code: "work_access_required" } }));
    await act(async () => { await callback({ credential: "signed-token" }); });
    expect(await screen.findByText(/chưa được cấp quyền làm việc/i)).toBeTruthy();
    expect(calls).toHaveLength(1); expect(replace).not.toHaveBeenCalled();
  });
});
