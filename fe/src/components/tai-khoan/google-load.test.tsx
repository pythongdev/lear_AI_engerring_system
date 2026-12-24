import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NutGoogle } from "@/components/shared/google-login";

let scriptError: (() => void) | undefined;
vi.mock("next/script", () => ({ default: ({ onError }: { onError: () => void }) => { scriptError = onError; return null; } }));
beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "test-client"); scriptError = undefined; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); delete window.google; });
describe("T-278 nạp Google", () => {
  it("đang nạp rồi lỗi script có thông báo, không gọi xác thực", async () => {
    const submit = vi.fn(); render(<NutGoogle onCredential={submit} />);
    expect(screen.getByText("Đang tải nút Google…")).toBeTruthy();
    await act(async () => { scriptError?.(); });
    expect(screen.getByRole("alert").textContent).toContain("Chưa tải được nút Google");
    expect(submit).not.toHaveBeenCalled();
    expect(screen.queryByText("Đang tải nút Google…")).toBeNull();
  });
  it("callback SDK cũ lấy handler mới nhất và bỏ qua khi control bị khoá", async () => {
    let callback: (inValue: { credential: string }) => void | Promise<void> = () => {};
    window.google = { accounts: { id: {
      initialize: (options) => { callback = options.callback; },
      renderButton: (element) => { element.textContent = "Tiếp tục với Google"; },
    } } };
    const old = vi.fn(async () => {}); const next = vi.fn(async () => {});
    const view = render(<NutGoogle onCredential={old} />);
    view.rerender(<NutGoogle onCredential={next} disabled />);
    await act(async () => { await callback({ credential: "blocked" }); });
    expect(next).not.toHaveBeenCalled();
    view.rerender(<NutGoogle onCredential={next} />);
    await act(async () => { await callback({ credential: "latest" }); });
    expect(next).toHaveBeenCalledExactlyOnceWith("latest"); expect(old).not.toHaveBeenCalled();
  });
});
