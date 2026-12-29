// T-568 (ADR-183 điểm 3–9): nút Google ở trang nhân viên, tự gắn và tự gỡ. Nút thật do Google vẽ nên test gọi thẳng callback.
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TrangCaNhan } from "@/components/shared/trang-ca-nhan";

import { FormDangNhap } from "./form-dang-nhap";
import { FormDoiMatKhau } from "./form-doi-mat-khau";
import { voiBackend, type GoiDen } from "./test-utils";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));
vi.mock("next/script", () => ({ default: () => null }));

let callback: ((r: { credential: string }) => void) | undefined;
beforeEach(() => {
  replace.mockReset();
  callback = undefined;
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "client-test");
  window.google = { accounts: { id: { initialize: (o) => { callback = o.callback; }, renderButton: vi.fn() } } };
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); delete window.google; });

const bamGoogle = () => act(async () => { callback!({ credential: "token-google" }); });
const phien = (p: object = {}) => ({
  person_id: 7, display_name: "Lan", role_code: "quay", is_owner: false, must_change_password: false, counter_duty_id: 0, google_linked: false, ...p,
});
const ghi = (goi: GoiDen[]) => goi.filter((g) => g.method !== "GET");

describe("D1, D2, D4 — nút Google ở trang đăng nhập nhân viên", () => {
  it.each([true, false])("gửi credential kèm tai_quay=%s của ô đang có rồi vào khung", async (quay) => {
    const goi = voiBackend(<FormDangNhap />, () => ({ status: 201, body: phien({ counter_duty_id: quay ? 3 : 0 }) }));
    if (quay) fireEvent.click(screen.getByLabelText(/Đăng nhập tại quầy/));
    await bamGoogle();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/quay"));
    expect(goi).toEqual([{ method: "POST", path: "/sessions/google", body: { credential: "token-google", tai_quay: quay } }]);
  });

  it("mật khẩu tạm ⇒ màn đổi mật khẩu", async () => {
    voiBackend(<FormDangNhap />, () => ({ status: 201, body: phien({ must_change_password: true }) }));
    await bamGoogle();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/doi-mat-khau"));
  });

  it("Google lạ (202) ⇒ báo đã gửi yêu cầu, ở lại trang", async () => {
    voiBackend(<FormDangNhap />, () => ({ status: 202, body: { status: "cho_duyet" } }));
    await bamGoogle();
    expect(await screen.findByText(/Đã gửi yêu cầu, chờ chủ quán duyệt/)).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it.each([
    ["account_pending", 409, /đang chờ chủ quán duyệt/],
    ["account_not_active", 409, /bị khoá hoặc bị từ chối/],
    ["email_taken", 409, /đăng nhập bằng mật khẩu, rồi gắn Google/],
    ["google_token_invalid", 401, /Chưa đăng nhập được bằng Google/],
    ["google_login_disabled", 503, /chưa sẵn sàng/],
  ])("từ chối %s ⇒ câu riêng, không đi đâu", async (code, status, chu) => {
    voiBackend(<FormDangNhap />, () => ({ status, body: { code } }));
    await bamGoogle();
    expect((await screen.findByRole("alert")).textContent).toMatch(chu);
    expect(replace).not.toHaveBeenCalled();
  });

  it("mất phản hồi ⇒ báo chưa rõ, đúng một lời gọi; bấm hai lần liền cũng một lời gọi", async () => {
    const goi = voiBackend(<FormDangNhap />, () => { throw new TypeError("mất mạng"); });
    await act(async () => { callback!({ credential: "a" }); callback!({ credential: "a" }); });
    expect((await screen.findByRole("alert")).textContent).toMatch(/chưa rõ yêu cầu đã tới chưa/);
    expect(goi).toHaveLength(1);
  });

  it("chưa có Client ID ⇒ không nút, form mật khẩu chạy như cũ", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    const goi = voiBackend(<FormDangNhap />, () => ({ status: 201, body: phien() }));
    expect(callback).toBeUndefined();
    expect(screen.queryByText("hoặc")).toBeNull();
    fireEvent.change(screen.getByLabelText("Số điện thoại hoặc Gmail"), { target: { value: "lan" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "mat-khau-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/quay"));
    expect(goi[0].path).toBe("/sessions");
  });
});

function caNhan(daGan: boolean, traLoi: (g: GoiDen) => { status: number; body?: unknown }) {
  let gan = daGan;
  return voiBackend(<TrangCaNhan khung="/quay" />, (g) => {
    if (g.path === "/sessions/current") return { status: 200, body: phien({ google_linked: gan }) };
    if (g.path === "/assigned-tasks/mine") return { status: 200, body: { assigned_tasks: [] } };
    if (g.path === "/leave-notices/mine") return { status: 200, body: { leave_notices: [] } };
    if (g.path === "/training-progress/current") return { status: 200, body: { sections: [], lessons: [], passed_count: 0, lesson_count: 0, next_training_lesson_id: null } };
    const r = traLoi(g);
    if (r.status === 200) gan = !gan;
    return r;
  });
}
const khoi = async () => within(await screen.findByRole("region", { name: "Tài khoản" }));
const goMatKhau = async (v: string) => fireEvent.change((await khoi()).getByLabelText("Mật khẩu hiện tại"), { target: { value: v } });

describe("D3 — tự gắn ở trang Cá nhân", () => {
  it("thiếu mật khẩu thì không gửi; đủ thì gửi một lời, đọc lại phiên và báo đã gắn", async () => {
    const goi = caNhan(false, () => ({ status: 200, body: { status: "ok" } }));
    await khoi();
    await bamGoogle();
    expect((await khoi()).getByText("Nhập mật khẩu hiện tại trước.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
    await goMatKhau("mat-khau-1");
    const truoc = goi.filter((g) => g.path === "/sessions/current").length;
    await bamGoogle();
    expect(await screen.findByText(/Đã gắn Google\. Lần sau/)).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/current/google-link", body: { credential: "token-google", current_password: "mat-khau-1" } }]);
    expect(goi.filter((g) => g.path === "/sessions/current").length).toBe(truoc + 1);
    expect(await screen.findByRole("button", { name: "Gỡ Google" })).toBeTruthy();
    expect(screen.queryByLabelText("Mật khẩu hiện tại")).toBeNull();
  });

  it("sai mật khẩu gắn vào ô mật khẩu", async () => {
    caNhan(false, () => ({ status: 401, body: { code: "invalid_credentials" } }));
    await goMatKhau("sai");
    await bamGoogle();
    const o = await screen.findByLabelText("Mật khẩu hiện tại");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    expect(screen.getByText("Mật khẩu hiện tại không đúng.")).toBeTruthy();
  });

  it.each([
    ["google_identity_taken", 409, /đang gắn với tài khoản khác/],
    ["login_temporarily_blocked", 429, /15 phút/],
    ["google_token_invalid", 401, /Chưa xác nhận được bằng Google/],
  ])("từ chối %s ⇒ câu riêng", async (code, status, chu) => {
    caNhan(false, () => ({ status, body: { code } }));
    await goMatKhau("mat-khau-1");
    await bamGoogle();
    expect((await screen.findByRole("alert")).textContent).toMatch(chu);
  });

  it("chưa có Client ID ⇒ không mời gắn, nhưng đã gắn thì vẫn gỡ được", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    caNhan(false, () => ({ status: 500 }));
    expect((await khoi()).queryByText(/Google/)).toBeNull();
    cleanup();
    caNhan(true, () => ({ status: 500 }));
    expect((await khoi()).getByRole("button", { name: "Gỡ Google" })).toBeTruthy();
  });
});

describe("D6 — tự gỡ", () => {
  const moGo = async () => fireEvent.click((await khoi()).getByRole("button", { name: "Gỡ Google" }));

  it("hỏi lại, gõ mật khẩu rồi mới gỡ; xong thì về trang đăng nhập nhân viên", async () => {
    const goi = caNhan(true, () => ({ status: 200, body: { status: "ok" } }));
    await moGo();
    expect(screen.getByText(/kể cả máy này/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận gỡ Google" }));
    expect(await screen.findByText("Nhập mật khẩu hiện tại trước.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
    await goMatKhau("mat-khau-1");
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận gỡ Google" }));
    fireEvent.click(screen.getByRole("button", { name: /gỡ/ }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"));
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/current/google-link/release", body: { current_password: "mat-khau-1" } }]);
  });

  it("chưa có mật khẩu ⇒ nói cách đặt mật khẩu trước, không đi đâu", async () => {
    caNhan(true, () => ({ status: 409, body: { code: "google_last_login_way" } }));
    await moGo();
    await goMatKhau("gi-cung-duoc");
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận gỡ Google" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Quên mật khẩu để đặt mật khẩu trước/);
    expect(replace).not.toHaveBeenCalled();
  });
});

it("D7 — đổi mật khẩu khi tài khoản chỉ có Google ⇒ chỉ đường đặt mật khẩu", async () => {
  voiBackend(<FormDoiMatKhau />, (g) => g.method === "GET" ? { status: 200, body: phien({ google_linked: true }) } : { status: 409, body: { code: "password_not_set" } });
  fireEvent.change(screen.getByLabelText("Mật khẩu hiện tại"), { target: { value: "gi-cung-duoc" } });
  fireEvent.change(screen.getByLabelText(/Mật khẩu mới/), { target: { value: "mat-khau-moi" } });
  fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/bấm Quên mật khẩu/);
});
